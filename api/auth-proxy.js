const SUPABASE_URL = 'https://bojzhfriqqwougzncint.supabase.co';
const SUPABASE_KEY = 'sb_publishable_feJITfglgs4TB_T9hVETiw_tN9htfRy';

const ALLOWED_AUTH_PATHS = new Set([
  'token',
  'user',
  'logout',
  'recover',
  'verify',
  'resend',
  'otp',
  'settings',
  'health',
  '.well-known/jwks.json'
]);
const ALLOWED_METHODS = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']);

function isAllowedOrigin(origin) {
  if (!origin) return true;
  try {
    const url = new URL(origin);
    if (url.origin === 'http://localhost:3000') return true;
    return url.protocol === 'https:' &&
      (url.hostname === 'minecyber-website.vercel.app' ||
       url.hostname === 'minecyper-website.vercel.app' ||
       url.hostname === 'minecyber-dragon-x4.vercel.app' ||
       url.hostname === 'minecyper-dragon-x4.vercel.app' ||
       ((url.hostname.startsWith('minecyber-') || url.hostname.startsWith('minecyper-')) &&
        url.hostname.endsWith('.vercel.app')));
  } catch (_) {
    return false;
  }
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Vary', 'Origin');

  if (!isAllowedOrigin(req.headers.origin)) {
    return res.status(403).json({code:'ORIGIN_NOT_ALLOWED',message:'This website origin is not allowed.'});
  }
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    return res.status(204).end();
  }
  if (!ALLOWED_METHODS.has(req.method)) {
    res.setHeader('Allow', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    return res.status(405).json({code:'METHOD_NOT_ALLOWED',message:'This Auth request method is not supported.'});
  }

  const requestUrl = new URL(req.url, 'https://' + (req.headers.host || 'localhost'));
  const authPath = String(requestUrl.searchParams.get('path') || '').split('/').filter(Boolean).join('/');
  if (!ALLOWED_AUTH_PATHS.has(authPath)) {
    return res.status(404).json({code:'AUTH_ROUTE_NOT_ALLOWED',message:'This Auth endpoint is not available through the website proxy.'});
  }

  const upstreamUrl = new URL('/auth/v1/' + authPath, SUPABASE_URL);
  requestUrl.searchParams.forEach((value, key) => {
    if (key !== 'path') upstreamUrl.searchParams.append(key, value);
  });

  const headers = new Headers();
  for (const name of ['accept','authorization','content-type','apikey','x-client-info','x-supabase-api-version']) {
    const value = req.headers[name];
    if (value) headers.set(name, Array.isArray(value) ? value[0] : value);
  }
  if (!headers.has('apikey')) headers.set('apikey', SUPABASE_KEY);

  let body;
  if (!['GET','HEAD'].includes(req.method) && req.body !== undefined) {
    body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    if (!headers.has('content-type')) headers.set('content-type', 'application/json');
  }

  try {
    const upstream = await fetch(upstreamUrl, {
      method: req.method,
      headers,
      body,
      redirect: 'manual'
    });
    const responseBody = await upstream.text();
    res.status(upstream.status);
    const contentType = upstream.headers.get('content-type');
    if (contentType) res.setHeader('Content-Type', contentType);
    const retryAfter = upstream.headers.get('retry-after');
    if (retryAfter) res.setHeader('Retry-After', retryAfter);
    return res.send(responseBody);
  } catch (error) {
    // Do not log request bodies, email addresses, passwords, or tokens.
    console.error('MineCyber Auth proxy could not reach Supabase:', error?.message || 'upstream fetch failed');
    return res.status(502).json({
      code:'AUTH_UPSTREAM_UNREACHABLE',
      message:'MineCyber could not reach the account service. Please try again.'
    });
  }
};
