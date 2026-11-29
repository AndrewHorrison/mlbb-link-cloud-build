'use strict';

const SUPABASE_URL = 'https://bojzhfriqqwougzncint.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_feJITfglgs4TB_T9hVETiw_tN9htfRy';
const SELECT_COLUMNS = [
  'id','slug','title','short_description','description','category',
  'minecraft_versions','cover_path','creator_name','creator_id','latest_version',
  'file_path','drive_file_id','file_name','file_size','instructions','is_premium',
  'lifetime_access_enabled','lifetime_price_mmk','download_count','view_count',
  'created_at','status'
].join(',');
const UPSTREAM_TIMEOUT_MS = 7500;

module.exports = async function handler(req,res) {
  res.setHeader('Vary','Accept-Encoding');
  res.setHeader('X-Content-Type-Options','nosniff');

  if (req.method !== 'GET') {
    res.setHeader('Allow','GET');
    return res.status(405).json({code:'METHOD_NOT_ALLOWED',message:'Only GET is supported.'});
  }

  // This endpoint only serves the public, already-published addon catalogue.
  // Reject cross-origin calls; ordinary same-origin browser GETs may omit Origin.
  const origin = req.headers.origin;
  if (origin) {
    try {
      const parsedOrigin = new URL(origin);
      const requestHost = String(req.headers.host || '').toLowerCase();
      const localDev = parsedOrigin.origin === 'http://localhost:3000';
      if (!localDev && parsedOrigin.host.toLowerCase() !== requestHost) {
        return res.status(403).json({code:'ORIGIN_NOT_ALLOWED',message:'This request origin is not allowed.'});
      }
    } catch (_) {
      return res.status(403).json({code:'ORIGIN_NOT_ALLOWED',message:'This request origin is not allowed.'});
    }
  }

  const upstream = new URL('/rest/v1/addons',SUPABASE_URL);
  upstream.search = new URLSearchParams({
    select:SELECT_COLUMNS,
    status:'eq.published',
    order:'created_at.desc',
    limit:'500'
  }).toString();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(),UPSTREAM_TIMEOUT_MS);

  try {
    const response = await fetch(upstream.toString(),{
      method:'GET',
      headers:{
        apikey:SUPABASE_PUBLISHABLE_KEY,
        Authorization:'Bearer ' + SUPABASE_PUBLISHABLE_KEY,
        Accept:'application/json'
      },
      signal:controller.signal
    });
    const body = await response.text();

    res.setHeader('Content-Type',response.headers.get('content-type') || 'application/json; charset=utf-8');
    res.setHeader('X-MineCyber-Library-Source','vercel-supabase-proxy');
    if (response.ok) {
      // The catalogue is public. Short CDN caching smooths regional network hiccups
      // without keeping a newly-published addon hidden for long.
      res.setHeader('Cache-Control','public, s-maxage=15, stale-while-revalidate=60, stale-if-error=300');
    } else {
      res.setHeader('Cache-Control','no-store');
    }
    return res.status(response.status).send(body);
  } catch (error) {
    res.setHeader('Cache-Control','no-store');
    const timedOut = error?.name === 'AbortError';
    return res.status(timedOut ? 504 : 502).json({
      code:timedOut ? 'LIBRARY_UPSTREAM_TIMEOUT' : 'LIBRARY_UPSTREAM_UNAVAILABLE',
      message:timedOut
        ? 'The addon library service did not respond in time. Please retry.'
        : 'The addon library service is temporarily unreachable.'
    });
  } finally {
    clearTimeout(timer);
  }
};

// Supabase is hosted in Tokyo. Run this read-only catalogue proxy close to it
// so browsers in Myanmar do not have to open the Supabase connection directly.
module.exports.config = { regions:['hnd1'] };
