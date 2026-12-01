'use strict';

const SUPABASE_URL = 'https://bojzhfriqqwougzncint.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_feJITfglgs4TB_T9hVETiw_tN9htfRy';
const MAX_CHUNK_BYTES = 16 * 1024 * 1024;

function sendJson(res,status,payload) {
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  return res.status(status).json(payload);
}

function checkSameOrigin(req,res) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    const host = String(req.headers.host || '').toLowerCase();
    const localDev = ['http://localhost:3000','http://127.0.0.1:3000'].includes(parsed.origin);
    if (localDev || parsed.host.toLowerCase() === host) return true;
  } catch (_) {}
  sendJson(res,403,{code:'ORIGIN_NOT_ALLOWED',message:'This download request origin is not allowed.'});
  return false;
}

function parseBody(req) {
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); }
    catch (_) { return null; }
  }
  return body && typeof body === 'object' && !Array.isArray(body) ? body : null;
}

function validateAction(body) {
  const action = String(body.action || '');
  if (!['start','chunk','rollback'].includes(action)) return 'INVALID_ACTION';
  if (action === 'start' && !/^[0-9a-f-]{36}$/i.test(String(body.addonId || ''))) return 'INVALID_ADDON_ID';
  if (action === 'chunk') {
    if (typeof body.downloadToken !== 'string' || !body.downloadToken || body.downloadToken.length > 4096) return 'INVALID_DOWNLOAD_TOKEN';
    const start = Number(body.start);
    const end = Number(body.end);
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) ||
        start < 0 || end < start || end - start + 1 > MAX_CHUNK_BYTES) return 'INVALID_DOWNLOAD_RANGE';
  }
  if (action === 'rollback' && (typeof body.downloadToken !== 'string' || !body.downloadToken || body.downloadToken.length > 4096)) {
    return 'INVALID_DOWNLOAD_TOKEN';
  }
  return '';
}

async function writeStreamToResponse(body,res) {
  const reader = body.getReader();
  try {
    while (true) {
      const {value,done} = await reader.read();
      if (done) break;
      if (!value?.byteLength) continue;
      if (!res.write(Buffer.from(value))) {
        await new Promise((resolve,reject) => {
          const onDrain = () => { cleanup(); resolve(); };
          const onError = error => { cleanup(); reject(error); };
          const cleanup = () => {
            res.off('drain',onDrain);
            res.off('error',onError);
            res.off('close',onClose);
          };
          const onClose = () => { cleanup(); reject(new Error('CLIENT_CONNECTION_CLOSED')); };
          res.once('drain',onDrain);
          res.once('error',onError);
          res.once('close',onClose);
        });
      }
    }
    res.end();
  } catch (error) {
    try { await reader.cancel(); } catch (_) {}
    throw error;
  }
}

module.exports = async function handler(req,res) {
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cache-Control','no-store');

  if (!checkSameOrigin(req,res)) return;
  if (req.method !== 'POST') {
    res.setHeader('Allow','POST');
    return sendJson(res,405,{code:'METHOD_NOT_ALLOWED',message:'Use POST for addon downloads.'});
  }

  const authorization = String(req.headers.authorization || '');
  if (!/^Bearer\s+[A-Za-z0-9._-]{40,8192}$/i.test(authorization)) {
    return sendJson(res,401,{code:'AUTH_REQUIRED',message:'Sign in again before downloading.'});
  }

  const body = parseBody(req);
  if (!body) return sendJson(res,400,{code:'INVALID_JSON',message:'The download request was not valid JSON.'});
  const validationError = validateAction(body);
  if (validationError) return sendJson(res,400,{code:validationError,message:'The download request was invalid.'});

  const action = String(body.action);
  const controller = new AbortController();
  const timeoutMs = action === 'chunk' ? 285000 : 25000;
  const timer = setTimeout(() => controller.abort(),timeoutMs);

  try {
    const upstream = await fetch(SUPABASE_URL + '/functions/v1/download-addon',{
      method:'POST',
      headers:{
        apikey:SUPABASE_PUBLISHABLE_KEY,
        Authorization:authorization,
        'Content-Type':'application/json',
        Accept:action === 'chunk' ? 'application/octet-stream, application/json' : 'application/json'
      },
      cache:'no-store',
      body:JSON.stringify(body),
      signal:controller.signal
    });

    const contentType = String(upstream.headers.get('content-type') || 'application/json').split(';')[0].trim();
    res.setHeader('Content-Type',contentType);
    res.setHeader('X-MineCyber-Download-Proxy','vercel-supabase-stream');
    res.statusCode = upstream.status;

    for (const header of [
      'content-range','content-disposition',
      'x-minecyber-daily-used','cache-control','retry-after'
    ]) {
      const value = upstream.headers.get(header);
      if (value && !(action === 'chunk' && header === 'content-range')) res.setHeader(header,value);
    }
    if (action !== 'chunk') {
      const contentLength = upstream.headers.get('content-length');
      if (contentLength) res.setHeader('Content-Length',contentLength);
    }

    if (action === 'chunk' && upstream.ok) {
      const range = upstream.headers.get('content-range') || '';
      const requestedStart = Number(body.start);
      const requestedEnd = Number(body.end);
      const expectedPrefix = 'bytes ' + requestedStart + '-' + requestedEnd + '/';
      if (upstream.status !== 206 || !range.startsWith(expectedPrefix) || !upstream.body) {
        const text = await upstream.text();
        let payload = {};
        try { payload = text ? JSON.parse(text) : {}; } catch (_) {}
        return sendJson(res,502,{
          code:'DOWNLOAD_RANGE_RESPONSE_INVALID',
          message:payload.message || payload.error || 'Google Drive returned an invalid partial download response.'
        });
      }
      res.setHeader('Content-Range',range);
      res.setHeader('Content-Length',String(requestedEnd - requestedStart + 1));
      return await writeStreamToResponse(upstream.body,res);
    }

    const text = await upstream.text();
    if (contentType === 'application/json' || !upstream.ok) {
      res.setHeader('Content-Type','application/json; charset=utf-8');
      return res.end(text);
    }
    return res.end(text);
  } catch (error) {
    if (res.headersSent) {
      res.destroy(error);
      return;
    }
    const timedOut = error?.name === 'AbortError';
    console.error('MineCyber download relay failed:',timedOut ? 'UPSTREAM_TIMEOUT' : (error?.message || 'UPSTREAM_ERROR'));
    return sendJson(res,timedOut ? 504 : 502,{
      code:timedOut ? 'DOWNLOAD_UPSTREAM_TIMEOUT' : 'DOWNLOAD_UPSTREAM_UNAVAILABLE',
      message:timedOut
        ? 'The download server took too long to respond. Please retry the current download.'
        : 'MineCyber could not reach the download server. Check your connection and retry.'
    });
  } finally {
    clearTimeout(timer);
  }
};

module.exports.config = {regions:['hnd1'],maxDuration:300};
