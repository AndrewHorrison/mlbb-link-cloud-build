'use strict';

const SUPABASE_URL = 'https://bojzhfriqqwougzncint.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_feJITfglgs4TB_T9hVETiw_tN9htfRy';
const UPSTREAM_TIMEOUT_MS = 12000;
const REST_PATH_PATTERN = /^(?:[A-Za-z_][A-Za-z0-9_]*|rpc\/[A-Za-z_][A-Za-z0-9_]*)$/;

function sendJson(res,status,payload) {
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','no-store');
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
  sendJson(res,403,{code:'ORIGIN_NOT_ALLOWED',message:'This request origin is not allowed.'});
  return false;
}

module.exports = async function handler(req,res) {
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-MineCyber-Database-Proxy','vercel-supabase');

  if (!checkSameOrigin(req,res)) return;
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow','GET, HEAD, POST, PATCH, DELETE, OPTIONS');
    return res.status(204).end();
  }
  if (!['GET','HEAD','POST','PATCH','DELETE'].includes(req.method)) {
    res.setHeader('Allow','GET, HEAD, POST, PATCH, DELETE, OPTIONS');
    return sendJson(res,405,{code:'METHOD_NOT_ALLOWED',message:'This database request method is not supported.'});
  }

  const suppliedAuthorization = String(req.headers.authorization || '');
  if (suppliedAuthorization && !/^Bearer\\s+\\S{20,8192}$/i.test(suppliedAuthorization)) {
    return sendJson(res,401,{code:'AUTH_REQUIRED',message:'Your MineCyber login session is invalid. Sign in again.'});
  }
  if (!suppliedAuthorization && !['GET','HEAD'].includes(req.method)) {
    return sendJson(res,401,{code:'AUTH_REQUIRED',message:'Sign in again before saving MineCyber data.'});
  }
  // Public reads may use the publishable key; authenticated Owner requests
  // carry the real user JWT and continue to be checked by Supabase RLS.
  const authorization = suppliedAuthorization || 'Bearer ' + SUPABASE_PUBLISHABLE_KEY;

  const path = typeof req.query?.path === 'string' ? req.query.path.trim() : '';
  if (!REST_PATH_PATTERN.test(path)) {
    return sendJson(res,400,{code:'INVALID_DATABASE_PATH',message:'The database request path is invalid.'});
  }

  const incoming = new URL(req.url || '/', 'https://' + String(req.headers.host || 'localhost'));
  const upstream = new URL('/rest/v1/' + path.split('/').map(segment => encodeURIComponent(segment)).join('/'), SUPABASE_URL);
  incoming.searchParams.forEach((value,key) => {
    if (key !== 'path' && key !== '_vercel_share') upstream.searchParams.append(key,value);
  });

  const headers = {
    apikey:SUPABASE_PUBLISHABLE_KEY,
    Authorization:authorization,
    Accept:String(req.headers.accept || 'application/json')
  };
  const allowedHeaders = [
    'content-type','accept-profile','content-profile','prefer','range',
    'if-match','if-none-match','range-unit','x-client-info'
  ];
  for (const name of allowedHeaders) {
    const value = req.headers[name];
    if (typeof value === 'string' && value) headers[name] = value;
  }

  let body;
  if (!['GET','HEAD'].includes(req.method) && req.body !== undefined) {
    if (Buffer.isBuffer(req.body)) body = req.body;
    else if (typeof req.body === 'string') body = req.body;
    else body = JSON.stringify(req.body);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(),UPSTREAM_TIMEOUT_MS);
  try {
    const response = await fetch(upstream.toString(),{
      method:req.method,
      headers,
      body,
      redirect:'manual',
      signal:controller.signal
    });
    const data = req.method === 'HEAD' ? Buffer.alloc(0) : Buffer.from(await response.arrayBuffer());

    for (const name of [
      'content-type','content-range','accept-ranges','etag','location',
      'preference-applied','content-profile','retry-after'
    ]) {
      const value = response.headers.get(name);
      if (value) res.setHeader(name,value);
    }
    res.setHeader('X-MineCyber-Database-Proxy','vercel-supabase');
    return res.status(response.status).send(data);
  } catch (error) {
    const timedOut = error?.name === 'AbortError';
    return sendJson(res,timedOut ? 504 : 502,{
      code:timedOut ? 'DATABASE_UPSTREAM_TIMEOUT' : 'DATABASE_UPSTREAM_UNAVAILABLE',
      message:timedOut
        ? 'Supabase did not respond before the Owner dashboard request timed out.'
        : 'The MineCyber database connection is temporarily unavailable.'
    });
  } finally {
    clearTimeout(timer);
  }
};

module.exports.config = {regions:['hnd1']};
