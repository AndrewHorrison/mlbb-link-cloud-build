'use strict';
const SUPABASE_URL = 'https://bojzhfriqqwougzncint.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_feJITfglgs4TB_T9hVETiw_tN9htfRy';
const UPSTREAM_TIMEOUT_MS = 8000;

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
  } catch (_) { return ''; }
}
function validPath(path) {
  return typeof path === 'string' &&
    /^([0-9a-f-]{36})\/([A-Za-z0-9._-]{1,180})$/i.test(path) &&
    !path.split('/').some(part => part === '.' || part === '..' || part.includes('..'));
}
async function fetchUpstream(url,options) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(),UPSTREAM_TIMEOUT_MS);
  try {
    const response = await fetch(url,{...options,signal:controller.signal});
    const text = await response.text();
    return {response,text};
  } catch (error) {
    if (error?.name === 'AbortError') error.minecyberTimedOut = true;
    throw error;
  } finally { clearTimeout(timer); }
}
module.exports = async function handler(req,res) {
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cache-Control','no-store');
  if (!sameOrigin(req,res)) return;
  if (req.method === 'GET') {
    const authorization = String(req.headers.authorization || '');
    if (!getUserIdFromJwt(authorization)) return sendJson(res,401,{code:'AUTH_REQUIRED',message:'Sign in again before viewing payment proofs.'});
    const rawPath = req.query?.path;
    const proofPath = Array.isArray(rawPath) ? rawPath[0] : rawPath;
    if (!validPath(proofPath)) return sendJson(res,400,{code:'INVALID_PROOF_PATH',message:'The payment proof path is invalid.'});
    const encodedPath = proofPath.split('/').map(segment => encodeURIComponent(segment)).join('/');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(),UPSTREAM_TIMEOUT_MS);
    try {
      const upstream = await fetch(SUPABASE_URL + '/storage/v1/object/authenticated/payment-proofs/' + encodedPath,{
        method:'GET',
        headers:{apikey:SUPABASE_PUBLISHABLE_KEY,Authorization:authorization,Accept:'image/webp,image/png,image/jpeg'},
        signal:controller.signal
      });
      if (!upstream.ok) {
        const text = await upstream.text();
        let payload = {};
        try { payload = text ? JSON.parse(text) : {}; } catch (_) {}
        const missing = upstream.status === 404;
        return sendJson(res,upstream.status,{
          code:missing ? 'PROOF_MISSING' : 'PROOF_READ_FAILED',
          message:missing ? 'The proof image is missing or has expired.' : (payload.message || payload.error || 'The proof image could not be read.')
        });
      }
      const contentType = String(upstream.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
      if (!['image/webp','image/png','image/jpeg'].includes(contentType)) {
        return sendJson(res,415,{code:'UNSUPPORTED_PROOF_TYPE',message:'The stored proof is not a supported image.'});
      }
      const declaredLength = Number(upstream.headers.get('content-length') || 0);
      if (declaredLength > 3 * 1024 * 1024) return sendJson(res,413,{code:'PROOF_TOO_LARGE',message:'The payment screenshot is too large.'});
      const bytes = Buffer.from(await upstream.arrayBuffer());
      if (!bytes.length || bytes.length > 3 * 1024 * 1024) return sendJson(res,413,{code:'PROOF_TOO_LARGE',message:'The payment screenshot is empty or too large.'});
      res.statusCode = 200;
      res.setHeader('Content-Type',contentType);
      res.setHeader('Content-Disposition','inline');
      res.setHeader('Content-Length',String(bytes.length));
      res.setHeader('X-MineCyber-Proof-Source','same-origin-authenticated-storage-proxy');
      return res.end(bytes);
    } catch (error) {
      const timedOut = error?.name === 'AbortError';
      return sendJson(res,timedOut ? 504 : 502,{
        code:timedOut ? 'PROOF_UPSTREAM_TIMEOUT' : 'PROOF_UPSTREAM_UNAVAILABLE',
        message:timedOut ? 'The payment proof service timed out.' : 'The payment proof service is temporarily unavailable.'
      });
    } finally { clearTimeout(timer); }
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow','POST');
    return sendJson(res,405,{code:'METHOD_NOT_ALLOWED',message:'Use POST for this proof action.'});
  }
  const authorization = String(req.headers.authorization || '');
  if (!getUserIdFromJwt(authorization)) {
    return sendJson(res,401,{code:'AUTH_REQUIRED',message:'Sign in again before accessing payment proofs.'});
  }
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); }
    catch (_) { return sendJson(res,400,{code:'INVALID_JSON',message:'The proof request was not valid JSON.'}); }
  }
  if (!body || typeof body !== 'object' || Array.isArray(body) || !validPath(body.path)) {
    return sendJson(res,400,{code:'INVALID_PROOF_PATH',message:'The payment proof path is invalid.'});
  }
  const action = String(body.action || '');
  const encodedPath = body.path.split('/').map(segment => encodeURIComponent(segment)).join('/');
  const headers = {apikey:SUPABASE_PUBLISHABLE_KEY,Authorization:authorization,Accept:'application/json'};
  try {
    if (action === 'sign') {
      const upstream = SUPABASE_URL + '/storage/v1/object/sign/payment-proofs/' + encodedPath;
      const {response,text} = await fetchUpstream(upstream,{
        method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({expiresIn:3600})
      });
      let payload = {};
      try { payload = text ? JSON.parse(text) : {}; } catch (_) {}
      if (!response.ok) {
        const missing = response.status === 404 || response.status === 400;
        return sendJson(res,missing ? 404 : response.status,{
          code:missing ? 'PROOF_MISSING' : 'PROOF_SIGN_FAILED',
          message:missing ? 'The proof image is missing or has expired.' : (payload.message || payload.error || 'The proof image could not be opened.')
        });
      }
      const rawUrl = payload.signedURL || payload.signedUrl || payload.signed_url || '';
      if (!rawUrl) return sendJson(res,502,{code:'SIGNED_URL_MISSING',message:'Storage did not return a signed proof URL.'});
      const signedUrl = /^https?:\/\//i.test(rawUrl)
        ? rawUrl
        : SUPABASE_URL + (rawUrl.startsWith('/storage/v1/') ? rawUrl : '/storage/v1' + (rawUrl.startsWith('/') ? rawUrl : '/' + rawUrl));
      return sendJson(res,200,{signedUrl});
    }
    if (action === 'delete') {
      const upstream = SUPABASE_URL + '/storage/v1/object/payment-proofs';
      const {response,text} = await fetchUpstream(upstream,{
        method:'DELETE',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({prefixes:[body.path]})
      });
      if (!response.ok) {
        let payload = {};
        try { payload = text ? JSON.parse(text) : {}; } catch (_) {}
        const message = String(payload.message || payload.error || '');
        if (response.status === 404 || /not found|does not exist/i.test(message)) {
          return sendJson(res,200,{ok:true,alreadyMissing:true});
        }
        return sendJson(res,response.status,{code:'PROOF_DELETE_FAILED',message:message || 'The proof image could not be deleted.'});
      }
      return sendJson(res,200,{ok:true,deleted:true});
    }
    return sendJson(res,400,{code:'INVALID_ACTION',message:'The requested proof action is invalid.'});
  } catch (error) {
    const timedOut = error?.minecyberTimedOut;
    return sendJson(res,timedOut ? 504 : 502,{
      code:timedOut ? 'PROOF_UPSTREAM_TIMEOUT' : 'PROOF_UPSTREAM_UNAVAILABLE',
      message:timedOut ? 'The payment proof service timed out. Please retry.' : 'The payment proof service is temporarily unreachable.'
    });
  }
};
module.exports.config = {regions:['hnd1']};
