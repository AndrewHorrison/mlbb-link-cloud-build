'use strict';

const SUPABASE_URL = 'https://bojzhfriqqwougzncint.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_feJITfglgs4TB_T9hVETiw_tN9htfRy';
const SELECT_COLUMNS = [
  'id','slug','title','short_description','description','category',
  'minecraft_versions','cover_path','gallery_paths','creator_name','creator_id','latest_version',
  'file_path','drive_file_id','file_name','file_size','instructions','is_premium',
  'lifetime_access_enabled','lifetime_price_mmk','download_count','view_count',
  'created_at','status'
].join(',');
const UPSTREAM_TIMEOUT_MS = 7500;
const WRITE_TIMEOUT_MS = 6500;
const VERSION_TIMEOUT_MS = 1800;
const MAX_ADDON_BYTES = 10 * 1024 * 1024 * 1024;
const WRITE_FIELDS = [
  'title','slug','short_description','description','category','minecraft_versions',
  'cover_path','gallery_paths','creator_name','creator_id','latest_version','file_path','drive_file_id',
  'file_name','file_size','instructions','is_premium','status','updated_at',
  'lifetime_access_enabled','lifetime_price_mmk'
];

function sendJson(res,status,payload) {
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','no-store');
  return res.status(status).json(payload);
}

function checkSameOrigin(req,res) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const parsedOrigin = new URL(origin);
    const requestHost = String(req.headers.host || '').toLowerCase();
    const localDev = parsedOrigin.origin === 'http://localhost:3000';
    if (localDev || parsedOrigin.host.toLowerCase() === requestHost) return true;
  } catch (_) {}
  sendJson(res,403,{code:'ORIGIN_NOT_ALLOWED',message:'This request origin is not allowed.'});
  return false;
}

async function fetchText(url,options,timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(),timeoutMs);
  try {
    const response = await fetch(url,{...options,signal:controller.signal});
    // Read the complete body before clearing the timeout. This is important:
    // a fetch promise resolves at headers, but the body can still stall.
    const body = await response.text();
    return {response,body};
  } catch (error) {
    if (error?.name === 'AbortError') error.minecyberTimedOut = true;
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

function parseJson(text) {
  try { return text ? JSON.parse(text) : null; } catch (_) { return null; }
}

function cleanRecord(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const record = {};
  for (const field of WRITE_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(input,field)) record[field] = input[field];
  }
  if (!record.title || typeof record.title !== 'string' || !record.title.trim()) return null;
  if (!record.slug || typeof record.slug !== 'string' || !record.slug.trim()) return null;
  if (!record.creator_id || typeof record.creator_id !== 'string') return null;
  if (!record.file_name || typeof record.file_name !== 'string') return null;
  if (!record.drive_file_id || typeof record.drive_file_id !== 'string') return null;
  if (!record.cover_path || typeof record.cover_path !== 'string') return null;
  const fileSize = Number(record.file_size);
  if (!Number.isSafeInteger(fileSize) || fileSize < 0 || fileSize > MAX_ADDON_BYTES) return null;
  record.file_size = fileSize;
  if (record.gallery_paths !== undefined) {
    if (!Array.isArray(record.gallery_paths) || record.gallery_paths.length > 8) return null;
    const seen = new Set();
    for (const path of record.gallery_paths) {
      if (typeof path !== 'string' || path.length > 240 ||
          !/^([0-9a-f-]{36})\/[A-Za-z0-9._-]{1,180}$/i.test(path) ||
          path.split('/').some(part => part === '.' || part === '..' || part.includes('..')) ||
          seen.has(path)) return null;
      seen.add(path);
    }
  }
  record.status = 'published';
  return record;
}

module.exports = async function handler(req,res) {
  res.setHeader('Vary','Accept-Encoding');
  res.setHeader('X-Content-Type-Options','nosniff');

  if (!checkSameOrigin(req,res)) return;
  if (!['GET','POST','PATCH'].includes(req.method)) {
    res.setHeader('Allow','GET, POST, PATCH');
    return sendJson(res,405,{code:'METHOD_NOT_ALLOWED',message:'Use GET, POST or PATCH.'});
  }

  // Public catalogue read. No user token is needed for already-published addons.
  if (req.method === 'GET') {
    const upstream = new URL('/rest/v1/addons',SUPABASE_URL);
    upstream.search = new URLSearchParams({
      select:SELECT_COLUMNS,status:'eq.published',order:'created_at.desc',limit:'500'
    }).toString();
    try {
      const {response,body} = await fetchText(upstream.toString(),{
        method:'GET',
        headers:{
          apikey:SUPABASE_PUBLISHABLE_KEY,
          Authorization:'Bearer ' + SUPABASE_PUBLISHABLE_KEY,
          Accept:'application/json'
        }
      },UPSTREAM_TIMEOUT_MS);
      res.setHeader('Content-Type',response.headers.get('content-type') || 'application/json; charset=utf-8');
      res.setHeader('X-MineCyber-Library-Source','vercel-supabase-proxy');
      res.setHeader('Cache-Control',response.ok
        ? 'public, s-maxage=15, stale-while-revalidate=60, stale-if-error=300'
        : 'no-store');
      return res.status(response.status).send(body);
    } catch (error) {
      return sendJson(res,error?.minecyberTimedOut ? 504 : 502,{
        code:error?.minecyberTimedOut ? 'LIBRARY_UPSTREAM_TIMEOUT' : 'LIBRARY_UPSTREAM_UNAVAILABLE',
        message:error?.minecyberTimedOut
          ? 'The addon library service did not respond in time. Please retry.'
          : 'The addon library service is temporarily unreachable.'
      });
    }
  }

  // Writes are forwarded with the caller's JWT, never a service-role key.
  // Postgres RLS remains the authority for who may create or edit addons.
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-MineCyber-Write-Source','vercel-authenticated-supabase-proxy');
  const authorization = String(req.headers.authorization || '');
  if (!/^Bearer\s+\S{20,8192}$/i.test(authorization)) {
    return sendJson(res,401,{code:'AUTH_REQUIRED',message:'Sign in again before saving an addon.'});
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); }
    catch (_) { return sendJson(res,400,{code:'INVALID_JSON',message:'The save request was not valid JSON.'}); }
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return sendJson(res,400,{code:'INVALID_BODY',message:'The save request is missing its data.'});
  }
  if (Buffer.byteLength(JSON.stringify(body),'utf8') > 48 * 1024) {
    return sendJson(res,413,{code:'REQUEST_TOO_LARGE',message:'The addon details are too large.'});
  }

  const action = req.method === 'POST' ? 'create' : 'update';
  if (body.action !== action) {
    return sendJson(res,400,{code:'INVALID_ACTION',message:'The requested save action is invalid.'});
  }
  const record = cleanRecord(body.record);
  if (!record) {
    return sendJson(res,400,{code:'INVALID_ADDON',message:'Some required addon details are missing or invalid.'});
  }

  const headers = {
    apikey:SUPABASE_PUBLISHABLE_KEY,
    Authorization:authorization,
    'Content-Type':'application/json',
    Accept:'application/vnd.pgrst.object+json',
    Prefer:'return=representation'
  };

  if (action === 'create') {
    const upstream = new URL('/rest/v1/addons',SUPABASE_URL);
    upstream.searchParams.set('select',SELECT_COLUMNS);
    try {
      const {response,body:responseBody} = await fetchText(upstream.toString(),{
        method:'POST',headers,body:JSON.stringify(record)
      },WRITE_TIMEOUT_MS);
      if (!response.ok) {
        res.setHeader('Content-Type',response.headers.get('content-type') || 'application/json; charset=utf-8');
        return res.status(response.status).send(responseBody);
      }
      const addon = parseJson(responseBody);
      if (!addon?.id) return sendJson(res,502,{code:'SAVE_CONFIRMATION_MISSING',message:'Supabase did not confirm the new addon record.'});

      // Version history is secondary. A failure here must not make a successfully
      // published addon look like a failed upload or leave the button spinning.
      let versionWarning = '';
      try {
        const versionUrl = new URL('/rest/v1/addon_versions',SUPABASE_URL);
        const versionBody = {
          addon_id:addon.id,
          version:record.latest_version || '1.0.0',
          changelog:'Initial release',
          file_path:record.file_path,
          drive_file_id:record.drive_file_id,
          file_name:record.file_name,
          file_size:record.file_size,
          created_by:record.creator_id
        };
        const versionResult = await fetchText(versionUrl.toString(),{
          method:'POST',
          headers:{
            apikey:SUPABASE_PUBLISHABLE_KEY,
            Authorization:authorization,
            'Content-Type':'application/json',
            Accept:'application/json',
            Prefer:'return=minimal'
          },
          body:JSON.stringify(versionBody)
        },VERSION_TIMEOUT_MS);
        if (!versionResult.response.ok) {
          const detail = parseJson(versionResult.body);
          versionWarning = detail?.message || detail?.hint || 'The addon was published, but its version history could not be saved.';
        }
      } catch (error) {
        versionWarning = error?.minecyberTimedOut
          ? 'The addon was published, but version history timed out.'
          : 'The addon was published, but version history could not be saved.';
      }

      return sendJson(res,201,{addon,versionWarning});
    } catch (error) {
      return sendJson(res,error?.minecyberTimedOut ? 504 : 502,{
        code:error?.minecyberTimedOut ? 'ADDON_SAVE_TIMEOUT' : 'ADDON_SAVE_UNAVAILABLE',
        message:error?.minecyberTimedOut
          ? 'The addon save service timed out. Refresh the library before submitting again.'
          : 'The addon save service is temporarily unreachable.'
      });
    }
  }

  const addonId = String(body.id || '');
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(addonId)) {
    return sendJson(res,400,{code:'INVALID_ADDON_ID',message:'The addon ID is invalid.'});
  }

  const updateUrl = new URL('/rest/v1/addons',SUPABASE_URL);
  updateUrl.searchParams.set('id','eq.' + addonId);
  updateUrl.searchParams.set('select',SELECT_COLUMNS);
  try {
    const {response,body:responseBody} = await fetchText(updateUrl.toString(),{
      method:'PATCH',headers,body:JSON.stringify(record)
    },WRITE_TIMEOUT_MS);
    if (!response.ok) {
      res.setHeader('Content-Type',response.headers.get('content-type') || 'application/json; charset=utf-8');
      return res.status(response.status).send(responseBody);
    }
    const addon = parseJson(responseBody);
    if (!addon?.id) {
      return sendJson(res,404,{code:'ADDON_NOT_FOUND_OR_FORBIDDEN',message:'The addon was not found or you do not have permission to edit it.'});
    }
    return sendJson(res,200,{addon});
  } catch (error) {
    return sendJson(res,error?.minecyberTimedOut ? 504 : 502,{
      code:error?.minecyberTimedOut ? 'ADDON_SAVE_TIMEOUT' : 'ADDON_SAVE_UNAVAILABLE',
      message:error?.minecyberTimedOut
        ? 'The addon save service timed out. Refresh the library before submitting again.'
        : 'The addon save service is temporarily unreachable.'
    });
  }
};

// Supabase is hosted in Tokyo. Keep this API route close to the database where supported.
module.exports.config = { regions:['hnd1'] };
