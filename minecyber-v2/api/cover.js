'use strict';

const SUPABASE_URL = 'https://bojzhfriqqwougzncint.supabase.co';
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const UPSTREAM_TIMEOUT_MS = 10000;
const ALLOWED_TYPES = new Set(['image/jpeg','image/png','image/webp']);

function sendError(res,status,code,message) {
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','no-store');
  return res.status(status).json({code,message});
}

module.exports = async function handler(req,res) {
  res.setHeader('X-Content-Type-Options','nosniff');

  if (req.method !== 'GET') {
    res.setHeader('Allow','GET');
    return sendError(res,405,'METHOD_NOT_ALLOWED','Use GET to load a cover image.');
  }

  const path = typeof req.query?.path === 'string' ? req.query.path.trim() : '';
  const match = path.match(/^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/([A-Za-z0-9][A-Za-z0-9._-]{0,179}\.(?:png|jpe?g|webp))$/i);
  if (!match || match[2].includes('..')) {
    return sendError(res,400,'INVALID_COVER_PATH','The requested cover image path is invalid.');
  }

  const encodedPath = path.split('/').map(segment => encodeURIComponent(segment)).join('/');
  const upstreamUrl = SUPABASE_URL + '/storage/v1/object/public/addon-covers/' + encodedPath;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(),UPSTREAM_TIMEOUT_MS);

  try {
    const upstream = await fetch(upstreamUrl,{
      method:'GET',
      headers:{Accept:'image/avif,image/webp,image/*,*/*'},
      redirect:'follow',
      signal:controller.signal
    });

    if (!upstream.ok) {
      return sendError(res,upstream.status,'COVER_NOT_FOUND','This cover image is not available in storage.');
    }

    const contentType = String(upstream.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (!ALLOWED_TYPES.has(contentType)) {
      return sendError(res,502,'INVALID_COVER_TYPE','Storage returned an unsupported image format.');
    }

    const declaredLength = Number(upstream.headers.get('content-length') || 0);
    if (declaredLength > MAX_IMAGE_BYTES) {
      return sendError(res,413,'COVER_TOO_LARGE','The cover image is larger than the allowed size.');
    }

    const image = Buffer.from(await upstream.arrayBuffer());
    if (!image.length || image.length > MAX_IMAGE_BYTES) {
      return sendError(res,image.length ? 413 : 502,'INVALID_COVER_BODY','The cover image could not be loaded.');
    }

    res.setHeader('Content-Type',contentType);
    res.setHeader('Content-Length',String(image.length));
    res.setHeader('Cache-Control','public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
    res.setHeader('X-MineCyber-Cover-Source','vercel-storage-proxy');
    const etag = upstream.headers.get('etag');
    if (etag) res.setHeader('ETag',etag);
    return res.status(200).send(image);
  } catch (error) {
    const timedOut = error?.name === 'AbortError';
    return sendError(res,timedOut ? 504 : 502,
      timedOut ? 'COVER_UPSTREAM_TIMEOUT' : 'COVER_UPSTREAM_UNAVAILABLE',
      timedOut ? 'The cover image server took too long to respond.' : 'The cover image server is temporarily unavailable.');
  } finally {
    clearTimeout(timer);
  }
};

// Keep this route beside the Supabase project hosted in Tokyo.
module.exports.config = {regions:['hnd1']};
