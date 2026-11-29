const SUPABASE_URL = 'https://bojzhfriqqwougzncint.supabase.co';
const SUPABASE_KEY = 'sb_publishable_feJITfglgs4TB_T9hVETiw_tN9htfRy';

const ALLOWED_ORIGINS = new Set([
  'https://minecyber-website.vercel.app',
  'https://minecyper-website.vercel.app',
  'https://minecyber-dragon-x4.vercel.app',
  'https://minecyper-dragon-x4.vercel.app',
  'http://localhost:3000'
]);

function setCors(req, res) {
  const origin = req.headers.origin;
  if (origin) {
    let allowed = ALLOWED_ORIGINS.has(origin);
    try {
      const url = new URL(origin);
      allowed = allowed || (url.protocol === 'https:' &&
        (url.hostname.startsWith('minecyper-') || url.hostname.startsWith('minecyber-')) &&
        url.hostname.endsWith('.vercel.app'));
    } catch (_) {}
    if (!allowed) return false;
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');
  return true;
}

module.exports = async function handler(req, res) {
  if (!setCors(req, res)) {
    return res.status(403).json({code:'ORIGIN_NOT_ALLOWED',message:'This website origin is not allowed.'});
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({code:'METHOD_NOT_ALLOWED',message:'Use POST to create an account.'});
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const username = String(body.username || '').trim().slice(0, 32);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({code:'INVALID_EMAIL',message:'Enter a valid email address.'});
  }
  if (password.length < 8) {
    return res.status(400).json({code:'WEAK_PASSWORD',message:'Use at least 8 characters for your password.'});
  }
  if (!username) {
    return res.status(400).json({code:'USERNAME_REQUIRED',message:'Please choose a username.'});
  }

  const redirectTo = String(body.redirectTo || '');
  const origin = req.headers.origin || '';
  let redirectUrl = '';
  if (redirectTo) {
    try {
      const candidate = new URL(redirectTo);
      const sameOrigin = origin && candidate.origin === origin;
      const productionOrigin = candidate.origin === 'https://minecyber-website.vercel.app' ||
        candidate.origin === 'https://minecyper-website.vercel.app' ||
        candidate.origin === 'https://minecyber-dragon-x4.vercel.app' ||
        candidate.origin === 'https://minecyper-dragon-x4.vercel.app';
      if (sameOrigin || productionOrigin) redirectUrl = candidate.toString();
    } catch (_) {}
  }

  const endpoint = new URL('/auth/v1/signup', SUPABASE_URL);
  if (redirectUrl) endpoint.searchParams.set('redirect_to', redirectUrl);

  try {
    const upstream = await fetch(endpoint, {
      method:'POST',
      headers:{
        'apikey':SUPABASE_KEY,
        'Authorization':'Bearer ' + SUPABASE_KEY,
        'Content-Type':'application/json',
        'Accept':'application/json',
        'X-Client-Info':'minecyber-signup-relay/1.0'
      },
      body:JSON.stringify({email,password,data:{username}})
    });
    const contentType = upstream.headers.get('content-type') || '';
    const result = contentType.includes('application/json')
      ? await upstream.json()
      : {message:await upstream.text()};
    return res.status(upstream.status).json(result);
  } catch (error) {
    // Never log account credentials or request bodies.
    console.error('MineCyber signup relay could not reach Supabase Auth:', error?.message || 'upstream fetch failed');
    return res.status(502).json({
      code:'AUTH_UPSTREAM_UNREACHABLE',
      message:'The account service could not be reached. Please try again.'
    });
  }
};
