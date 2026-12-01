'use strict';

const SUPABASE_URL = 'https://bojzhfriqqwougzncint.supabase.co';
const MAX_COVER_BYTES = 6 * 1024 * 1024;
const UPSTREAM_TIMEOUT_MS = 10000;

function sendError(res,status,code,message) {
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','no-store');
  return res.status(status).json({code,message});
}

function readPath(req) {
  const raw = req.query?.path;
  const path = Array.isArray(raw) ? raw[0] : raw;
  if (typeof path !== 'string' || path.length > 240) return '';
  if (!/^([0-9a-f-]{36})\/([A-Za-z0-9._-]{1,180})$/i.test(path)) return '';
  if (path.split('/').some(part => part === '.' || part === '..' || part.includes('..'))) return '';
  return path;
}

module.exports = async function handler(req,res) {
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cache-Control','public, s-maxage=3600, stale-while-revalidate=86400');
  res.setHeader('Cross-Origin-Resource-Policy','same-origin');

  if (!['GET','HEAD'].includes(req.method)) {
    res.setHeader('Allow','GET, HEAD');
    return sendError(res,405,'METHOD_NOT_ALLOWED','Cover images support GET and HEAD only.');
  }

  const path = readPath(req);
  if (!path) return sendError(res,400,'INVALID_COVER_PATH','The cover image path is invalid.');

  const encodedPath = path.split('/').map(segment => encodeURIComponent(segment)).join('/');
  const upstreamUrl = SUPABASE_URL + '/storage/v1/object/public/addon-covers/' + encodedPath;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(),UPSTREAM_TIMEOUT_MS);

  try {
    const upstream = await fetch(upstreamUrl,{
      method:req.method,
      headers:{Accept:'image/webp,image/png,image/jpeg,image/avif,image/*;q=0.8'},
      signal:controller.signal
    });

    if (!upstream.ok) {
      if (upstream.status === 404) return sendError(res,404,'COVER_NOT_FOUND','This cover image is no longer available.');
      return sendError(res,502,'COVER_SOURCE_ERROR','The cover image service could not return this image.');
    }

    const contentType = String(upstream.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (!['image/webp','image/png','image/jpeg','image/avif'].includes(contentType)) {
      return sendError(res,415,'UNSUPPORTED_COVER_TYPE','This cover image format is not supported.');
    }

    const declaredLength = Number(upstream.headers.get('content-length') || 0);
    if (declaredLength > MAX_COVER_BYTES) {
      return sendError(res,413,'COVER_TOO_LARGE','The cover image is too large to display.');
    }

    const bytes = req.method === 'HEAD' ? Buffer.alloc(0) : Buffer.from(await upstream.arrayBuffer());
    if (bytes.length > MAX_COVER_BYTES) {
      return sendError(res,413,'COVER_TOO_LARGE','The cover image is too large to display.');
    }

    res.statusCode = upstream.status;
    res.setHeader('Content-Type',contentType);
    res.setHeader('Content-Disposition','inline');
    if (declaredLength || bytes.length) res.setHeader('Content-Length',String(declaredLength || bytes.length));
    res.setHeader('X-MineCyber-Cover-Source','vercel-supabase-proxy');
    if (upstream.headers.get('etag')) res.setHeader('ETag',upstream.headers.get('etag'));
    return res.end(bytes);
  } catch (error) {
    const timeout = error?.name === 'AbortError';
    return sendError(res,timeout ? 504 : 502,
      timeout ? 'COVER_SOURCE_TIMEOUT' : 'COVER_SOURCE_UNAVAILABLE',
      timeout ? 'The cover image service timed out.' : 'The cover image service is temporarily unavailable.');
  } finally {
    clearTimeout(timer);
  }
};

module.exports.config = {regions:['hnd1']};
