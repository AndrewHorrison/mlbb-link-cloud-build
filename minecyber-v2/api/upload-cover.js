'use strict';

const SUPABASE_URL = 'https://bojzhfriqqwougzncint.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_feJITfglgs4TB_T9hVETiw_tN9htfRy';
const MAX_COVER_BYTES = 3 * 1024 * 1024;
const UPSTREAM_TIMEOUT_MS = 15000;

function sendJson(res,status,payload) {
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','no-store');
  return res.status(status).json(payload);
}

function sameOrigin(req,res) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    const host = String(req.headers.host || '').toLowerCase();
    const localDev = ['http://localhost:3000','http://127.0.0.1:3000'].includes(parsed.origin);
    if (localDev || parsed.host.toLowerCase() === host) return true;
  } catch (_) {}
  sendJson(res,403,{code:'ORIGIN_NOT_ALLOWED',message:'This request origin is not allowed.'});
  return false;
}

function getUserIdFromJwt(authorization) {
  const match = String(authorization || '').match(/^Bearer\s+([A-Za-z0-9._-]{40,8192})$/i);
  if (!match) return '';
  const parts = match[1].split('.');
  if (parts.length !== 3) return '';
  try {
    const claims = JSON.parse(Buffer.from(parts[1],'base64url').toString('utf8'));
    if (claims.role !== 'authenticated' || typeof claims.sub !== 'string') return '';
    return claims.sub;
  } catch (_) {
    return '';
  }
}

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > MAX_COVER_BYTES) {
      const error = new Error('Cover image exceeds the 3 MB upload limit after compression.');
      error.statusCode = 413;
      throw error;
    }
    chunks.push(buffer);
  }
  return Buffer.concat(chunks,size);
}

module.exports = async function handler(req,res) {
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cache-Control','no-store');

  if (!sameOrigin(req,res)) return;
  if (req.method !== 'POST') {
    res.setHeader('Allow','POST');
    return sendJson(res,405,{code:'METHOD_NOT_ALLOWED',message:'Use POST to upload a cover image.'});
  }

  const authorization = String(req.headers.authorization || '');
  const userId = getUserIdFromJwt(authorization);
  if (!userId) {
    return sendJson(res,401,{code:'AUTH_REQUIRED',message:'Your login session is missing or expired. Sign in again.'});
  }

  const path = String(req.headers['x-minecyber-cover-path'] || '');
  const pathMatch = path.match(/^([0-9a-f-]{36})\/([A-Za-z0-9._-]{1,120})$/i);
  if (!pathMatch || pathMatch[1].toLowerCase() !== userId.toLowerCase() || pathMatch[2].includes('..')) {
    return sendJson(res,400,{code:'INVALID_COVER_PATH',message:'The cover image path is invalid.'});
  }

  const contentType = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  if (!['image/jpeg','image/png','image/webp'].includes(contentType)) {
    return sendJson(res,415,{code:'UNSUPPORTED_IMAGE_TYPE',message:'Use a JPG, PNG or WebP cover image.'});
  }

  const contentLength = Number(req.headers['content-length'] || 0);
  if (contentLength > MAX_COVER_BYTES) {
    return sendJson(res,413,{code:'COVER_TOO_LARGE',message:'The compressed cover image must be 3 MB or smaller.'});
  }

  let image;
  try {
    image = await readBody(req);
  } catch (error) {
    return sendJson(res,error.statusCode || 400,{
      code:error.statusCode === 413 ? 'COVER_TOO_LARGE' : 'COVER_READ_FAILED',
      message:error.message || 'The cover image could not be read.'
    });
  }
  if (!image.length) {
    return sendJson(res,400,{code:'EMPTY_COVER',message:'The cover image was empty. Please choose it again.'});
  }

  const encodedPath = path.split('/').map(segment => encodeURIComponent(segment)).join('/');
  const upstream = SUPABASE_URL + '/storage/v1/object/addon-covers/' + encodedPath;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(),UPSTREAM_TIMEOUT_MS);

  try {
    const response = await fetch(upstream,{
      method:'POST',
      headers:{
        apikey:SUPABASE_PUBLISHABLE_KEY,
        Authorization:authorization,
        'Content-Type':contentType,
        'Cache-Control':'3600',
        'x-upsert':'false',
        Accept:'application/json'
      },
      body:image,
      signal:controller.signal
    });
    const responseBody = await response.text();
    res.setHeader('Content-Type',response.headers.get('content-type') || 'application/json; charset=utf-8');
    res.setHeader('X-MineCyber-Cover-Source','vercel-authenticated-storage-proxy');
    return res.status(response.status).send(responseBody);
  } catch (error) {
    const timedOut = error?.name === 'AbortError';
    return sendJson(res,timedOut ? 504 : 502,{
      code:timedOut ? 'COVER_UPSTREAM_TIMEOUT' : 'COVER_UPSTREAM_UNAVAILABLE',
      message:timedOut
        ? 'Supabase did not finish receiving the cover image in time. Please retry.'
        : 'The cover image service is temporarily unreachable.'
    });
  } finally {
    clearTimeout(timer);
  }
};

// Read the binary request body ourselves; the default JSON parser would corrupt it.
module.exports.config = {api:{bodyParser:false},regions:['hnd1']};
