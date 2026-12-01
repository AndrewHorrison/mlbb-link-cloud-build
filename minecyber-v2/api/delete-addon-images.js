'use strict';

const SUPABASE_URL = 'https://bojzhfriqqwougzncint.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_feJITfglgs4TB_T9hVETiw_tN9htfRy';
const UPSTREAM_TIMEOUT_MS = 8000;
const MAX_PATHS = 20;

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

function hasAuthenticatedJwt(authorization) {
  const match = String(authorization || '').match(/^Bearer\s+([A-Za-z0-9._-]{40,8192})$/i);
  if (!match) return false;
  const parts = match[1].split('.');
  if (parts.length !== 3) return false;
  try {
    const claims = JSON.parse(Buffer.from(parts[1],'base64url').toString('utf8'));
    return claims.role === 'authenticated' && typeof claims.sub === 'string';
  } catch (_) {
    return false;
  }
}

function validObjectPath(path) {
  return typeof path === 'string' &&
    path.length <= 240 &&
    /^([0-9a-f-]{36})\/([A-Za-z0-9._-]{1,180})$/i.test(path) &&
    !path.split('/').some(part => part === '.' || part === '..' || part.includes('..'));
}

module.exports = async function handler(req,res) {
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cache-Control','no-store');
  if (!sameOrigin(req,res)) return;

  if (req.method !== 'POST') {
    res.setHeader('Allow','POST');
    return sendJson(res,405,{code:'METHOD_NOT_ALLOWED',message:'Use POST to remove addon images.'});
  }

  const authorization = String(req.headers.authorization || '');
  if (!hasAuthenticatedJwt(authorization)) {
    return sendJson(res,401,{code:'AUTH_REQUIRED',message:'Sign in again before managing addon images.'});
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); }
    catch (_) { return sendJson(res,400,{code:'INVALID_JSON',message:'The image cleanup request was not valid JSON.'}); }
  }
  if (!body || typeof body !== 'object' || Array.isArray(body) ||
      !Array.isArray(body.paths) || !body.paths.length || body.paths.length > MAX_PATHS ||
      !body.paths.every(validObjectPath)) {
    return sendJson(res,400,{code:'INVALID_IMAGE_PATHS',message:'The image cleanup paths are invalid.'});
  }

  const paths = [...new Set(body.paths)];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(),UPSTREAM_TIMEOUT_MS);
  try {
    const upstream = await fetch(SUPABASE_URL + '/storage/v1/object/addon-covers',{
      method:'DELETE',
      headers:{
        apikey:SUPABASE_PUBLISHABLE_KEY,
        Authorization:authorization,
        'Content-Type':'application/json',
        Accept:'application/json'
      },
      body:JSON.stringify({prefixes:paths}),
      signal:controller.signal
    });
    const responseBody = await upstream.text();
    res.setHeader('Content-Type',upstream.headers.get('content-type') || 'application/json; charset=utf-8');
    res.setHeader('X-MineCyber-Image-Cleanup','vercel-authenticated-storage-proxy');
    return res.status(upstream.status).send(responseBody);
  } catch (error) {
    const timedOut = error?.name === 'AbortError';
    return sendJson(res,timedOut ? 504 : 502,{
      code:timedOut ? 'IMAGE_CLEANUP_TIMEOUT' : 'IMAGE_CLEANUP_UNAVAILABLE',
      message:timedOut
        ? 'The image cleanup service timed out. Try refreshing and editing the addon again.'
        : 'The image cleanup service is temporarily unavailable.'
    });
  } finally {
    clearTimeout(timer);
  }
};

module.exports.config = {regions:['hnd1']};
