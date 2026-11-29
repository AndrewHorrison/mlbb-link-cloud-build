const SUPABASE_URL = 'https://bojzhfriqqwougzncint.supabase.co';
const SUPABASE_KEY = 'sb_publishable_feJITfglgs4TB_T9hVETiw_tN9htfRy';
const ALLOWED_AUTH_PATHS = new Set(['token','signup','user','logout','recover','verify','resend','otp','settings','health','.well-known/jwks.json']);
const ALLOWED_METHODS = new Set(['GET','POST','PUT','PATCH','DELETE']);

function isAllowedOrigin(origin) {
  if (!origin) return true;
  try {
    const url = new URL(origin);
    return url.origin === 'http://localhost:3000' ||
      (url.protocol === 'https:' && url.hostname.endsWith('.vercel.app'));
  } catch (_) { return false; }
}

module.exports = async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Vary','Origin');
  if (!isAllowedOrigin(req.headers.origin)) return res.status(403).json({code:'ORIGIN_NOT_ALLOWED',message:'This website origin is not allowed.'});
  if (req.method === 'OPTIONS') { res.setHeader('Allow','GET, POST, PUT, PATCH, DELETE, OPTIONS'); return res.status(204).end(); }
  if (!ALLOWED_METHODS.has(req.method)) { res.setHeader('Allow','GET, POST, PUT, PATCH, DELETE, OPTIONS'); return res.status(405).json({code:'METHOD_NOT_ALLOWED',message:'This Auth request method is not supported.'}); }
  const requestUrl = new URL(req.url,'https://' + (req.headers.host || 'localhost'));
  const authPath = String(requestUrl.searchParams.get('path') || '').replace(/^\/+|\/+$/g,'');
  if (!ALLOWED_AUTH_PATHS.has(authPath)) return res.status(404).json({code:'AUTH_PATH_NOT_ALLOWED',message:'This Auth endpoint is not available.'});
  const query = new URLSearchParams(requestUrl.searchParams);
  query.delete('path');
  const upstream = new URL('/auth/v1/' + authPath,SUPABASE_URL);
  upstream.search = query.toString();
  const headers = new Headers();
  for (const name of ['accept','authorization','content-type','x-client-info','x-supabase-api-version']) if (req.headers[name]) headers.set(name,req.headers[name]);
  headers.set('apikey',SUPABASE_KEY);
  let body;
  if (!['GET','HEAD'].includes(req.method)) {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    body = Buffer.concat(chunks);
  }
  try {
    const response = await fetch(upstream.toString(),{method:req.method,headers,body,redirect:'manual'});
    const payload = Buffer.from(await response.arrayBuffer());
    response.headers.forEach((value,key)=>{ if (['content-type','cache-control','www-authenticate'].includes(key.toLowerCase())) res.setHeader(key,value); });
    res.status(response.status).send(payload);
  } catch (error) {
    res.status(502).json({code:'AUTH_UPSTREAM_UNAVAILABLE',message:'The account service could not be reached.'});
  }
};
