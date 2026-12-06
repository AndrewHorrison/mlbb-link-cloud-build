'use strict';

const crypto = require('crypto');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://bojzhfriqqwougzncint.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || 'sb_publishable_feJITfglgs4TB_T9hVETiw_tN9htfRy';
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const TELEGRAM_BOT_USERNAME = String(process.env.TELEGRAM_BOT_USERNAME || '').replace(/^@/,'');
function getSupabaseAdminKey() {
  const directSecret = String(process.env.SUPABASE_SECRET_KEY || '').trim();
  if (directSecret) return directSecret;

  const secretKeysRaw = String(process.env.SUPABASE_SECRET_KEYS || '').trim();
  if (secretKeysRaw) {
    try {
      const secretKeys = JSON.parse(secretKeysRaw);
      const selected = secretKeys && typeof secretKeys === 'object'
        ? (secretKeys.default || Object.values(secretKeys).find((value) => typeof value === 'string' && value.startsWith('sb_secret_')))
        : '';
      if (typeof selected === 'string' && selected.trim()) return selected.trim();
    } catch (_) {
      // Ignore malformed key maps and fall back to the legacy service-role variable.
    }
  }

  return String(process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SERVICE_ROLE_KEY || '').trim();
}
const SUPABASE_ADMIN_KEY = getSupabaseAdminKey();
const SUPABASE_ADMIN_KEY_IS_SECRET = SUPABASE_ADMIN_KEY.startsWith('sb_secret_');

function sendJson(res,status,payload) {
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  return res.status(status).json(payload);
}

function sameOrigin(req,res) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    const host = String(req.headers.host || '').toLowerCase();
    if (parsed.origin === 'http://localhost:3000' || parsed.host.toLowerCase() === host) return true;
  } catch (_) {}
  sendJson(res,403,{code:'ORIGIN_NOT_ALLOWED',message:'This request origin is not allowed.'});
  return false;
}

async function upstream(path,options,admin) {
  const key = admin ? SUPABASE_ADMIN_KEY : SUPABASE_PUBLISHABLE_KEY;
  const headers = {
    apikey:key,
    Accept:'application/json',
    ...(options && options.headers || {})
  };
  // New Supabase secret keys are opaque API keys, not JWTs. Send them only
  // in apikey; legacy service_role JWTs still need the Bearer header.
  if (!admin || !SUPABASE_ADMIN_KEY_IS_SECRET) {
    headers.Authorization = 'Bearer ' + key;
  }
  return fetch(new URL(path,SUPABASE_URL).toString(),{...(options || {}),headers});
}

function validTelegramPayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return false;
  const permitted = new Set(['id','first_name','last_name','username','photo_url','auth_date','hash']);
  if (Object.keys(payload).some((key) => !permitted.has(key))) return false;
  if (!/^\d{1,20}$/.test(String(payload.id || ''))) return false;
  if (!/^\d{1,10}$/.test(String(payload.auth_date || ''))) return false;
  if (!/^[a-f0-9]{64}$/i.test(String(payload.hash || ''))) return false;
  if (typeof payload.first_name !== 'string' || !payload.first_name.trim() || payload.first_name.length > 128) return false;
  if (payload.last_name != null && (typeof payload.last_name !== 'string' || payload.last_name.length > 128)) return false;
  if (payload.username != null && (typeof payload.username !== 'string' || !/^[A-Za-z0-9_]{5,32}$/.test(payload.username))) return false;
  if (payload.photo_url != null && (typeof payload.photo_url !== 'string' || payload.photo_url.length > 2048 || !/^https:\/\//i.test(payload.photo_url))) return false;
  return true;
}

function verifyTelegramPayload(payload) {
  if (!validTelegramPayload(payload)) return {ok:false,reason:'The Telegram profile data is incomplete or invalid.'};
  const authDate = Number(payload.auth_date);
  const now = Math.floor(Date.now()/1000);
  if (!Number.isSafeInteger(authDate) || authDate > now + 30 || now - authDate > 300) {
    return {ok:false,reason:'Telegram authorization expired. Please try again.'};
  }
  const dataCheckString = Object.keys(payload)
    .filter((key) => key !== 'hash')
    .sort()
    .map((key) => key + '=' + String(payload[key]))
    .join('\n');
  const secretKey = crypto.createHash('sha256').update(TELEGRAM_BOT_TOKEN).digest();
  const expected = crypto.createHmac('sha256',secretKey).update(dataCheckString).digest();
  const received = Buffer.from(payload.hash,'hex');
  if (received.length !== expected.length || !crypto.timingSafeEqual(received,expected)) {
    return {ok:false,reason:'Telegram could not verify this login. Please try again.'};
  }
  return {ok:true,authDate:new Date(authDate * 1000)};
}

async function readBody(req) {
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (_) { return null; }
  }
  return body && typeof body === 'object' && !Array.isArray(body) ? body : null;
}

async function createOrFindTelegramUser(telegramUser) {
  const telegramId = String(telegramUser.id);
  const query = '/rest/v1/telegram_accounts?telegram_user_id=eq.' + encodeURIComponent(telegramId) + '&select=user_id&limit=1';
  const foundResponse = await upstream(query,{method:'GET'},true);
  if (!foundResponse.ok) throw new Error('Could not check the Telegram account mapping.');
  const found = await foundResponse.json();
  if (Array.isArray(found) && found[0]?.user_id) {
    const userResponse = await upstream('/auth/v1/admin/users/' + encodeURIComponent(found[0].user_id),{method:'GET'},true);
    if (!userResponse.ok) throw new Error('The linked MineCyber user account could not be loaded.');
    const userData = await userResponse.json();
    return {userId:userData.id,email:userData.email};
  }

  const email = 'telegram_' + telegramId + '@accounts.minecyber.app';
  const displayName = [telegramUser.first_name,telegramUser.last_name].filter(Boolean).join(' ').slice(0,120);
  const createResponse = await upstream('/auth/v1/admin/users',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({
      email,
      email_confirm:true,
      user_metadata:{
        auth_provider:'telegram',
        telegram_user_id:telegramId,
        telegram_username:telegramUser.username || '',
        full_name:displayName,
        avatar_url:telegramUser.photo_url || null
      }
    })
  },true);
  let user;
  if (createResponse.ok) {
    user = await createResponse.json();
  } else {
    const detail = await createResponse.json().catch(() => ({}));
    if (createResponse.status !== 422 && !/already|exists/i.test(String(detail.msg || detail.message || detail.code || ''))) {
      throw new Error(detail.message || detail.msg || 'Could not create a MineCyber account for this Telegram user.');
    }
    const lookup = await upstream('/rest/v1/profiles?email=eq.' + encodeURIComponent(email) + '&select=id&limit=1',{method:'GET'},true);
    if (!lookup.ok) throw new Error('Could not find the existing MineCyber profile for this Telegram account.');
    const rows = await lookup.json();
    if (!Array.isArray(rows) || !rows[0]?.id) throw new Error('A Telegram account with this ID already exists but is not linked yet. Please contact the Owner.');
    const userResponse = await upstream('/auth/v1/admin/users/' + encodeURIComponent(rows[0].id),{method:'GET'},true);
    if (!userResponse.ok) throw new Error('Could not load the existing Telegram account.');
    user = await userResponse.json();
  }

  const mappingResponse = await upstream('/rest/v1/telegram_accounts?on_conflict=telegram_user_id',{
    method:'POST',
    headers:{'Content-Type':'application/json','Prefer':'resolution=merge-duplicates,return=minimal'},
    body:JSON.stringify({
      telegram_user_id:telegramId,
      user_id:user.id,
      telegram_username:telegramUser.username || null,
      first_name:telegramUser.first_name,
      last_name:telegramUser.last_name || '',
      photo_url:telegramUser.photo_url || null
    })
  },true);
  if (!mappingResponse.ok) throw new Error('The Telegram account could not be securely linked to MineCyber.');
  return {userId:user.id,email:user.email || email};
}

module.exports = async function handler(req,res) {
  if (!sameOrigin(req,res)) return;
  if (req.method === 'GET') {
    if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_BOT_USERNAME) {
      return sendJson(res,200,{enabled:false,botUsername:''});
    }
    return sendJson(res,200,{enabled:true,botUsername:TELEGRAM_BOT_USERNAME});
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow','GET, POST');
    return sendJson(res,405,{code:'METHOD_NOT_ALLOWED',message:'Use GET or POST.'});
  }
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_BOT_USERNAME || !SUPABASE_ADMIN_KEY) {
    return sendJson(res,503,{code:'TELEGRAM_NOT_CONFIGURED',message:'Telegram login is not configured yet. The Owner needs to add the Telegram bot and Supabase server secrets in Vercel.'});
  }
  const body = await readBody(req);
  if (!body || !['login','link'].includes(body.action) || !validTelegramPayload(body.auth)) {
    return sendJson(res,400,{code:'INVALID_TELEGRAM_PAYLOAD',message:'The Telegram authorization data is invalid.'});
  }
  const verification = verifyTelegramPayload(body.auth);
  if (!verification.ok) return sendJson(res,401,{code:'TELEGRAM_VERIFICATION_FAILED',message:verification.reason});

  const replayCleanup = await upstream('/rest/v1/telegram_login_replays?expires_at=lt.' + encodeURIComponent(new Date().toISOString()),{method:'DELETE',headers:{Prefer:'return=minimal'}},true);
  if (!replayCleanup.ok) return sendJson(res,503,{code:'TELEGRAM_REPLAY_GUARD_UNAVAILABLE',message:'Telegram login security could not be checked. Please try again.'});
  const replay = await upstream('/rest/v1/telegram_login_replays',{
    method:'POST',
    headers:{'Content-Type':'application/json','Prefer':'return=minimal'},
    body:JSON.stringify({login_hash:body.auth.hash,auth_date:verification.authDate.toISOString(),expires_at:new Date(verification.authDate.getTime()+10*60*1000).toISOString()})
  },true);
  if (replay.status === 409) return sendJson(res,409,{code:'TELEGRAM_LOGIN_REPLAYED',message:'This Telegram login response has already been used. Reload the page and try again.'});
  if (!replay.ok) return sendJson(res,503,{code:'TELEGRAM_REPLAY_GUARD_UNAVAILABLE',message:'Telegram login security could not be checked. Please try again.'});

  const authorization = String(req.headers.authorization || '');
  if (body.action === 'link') {
    if (!/^Bearer\s+\S{20,8192}$/i.test(authorization)) return sendJson(res,401,{code:'AUTH_REQUIRED',message:'Sign in to MineCyber before linking Telegram.'});
    const currentResponse = await fetch(new URL('/auth/v1/user',SUPABASE_URL).toString(),{
      headers:{apikey:SUPABASE_PUBLISHABLE_KEY,Authorization:authorization,Accept:'application/json'}
    });
    if (!currentResponse.ok) return sendJson(res,401,{code:'AUTH_REQUIRED',message:'Your MineCyber session expired. Sign in again.'});
    const currentUser = await currentResponse.json();
    const telegramId = String(body.auth.id);
    const existingResponse = await upstream('/rest/v1/telegram_accounts?telegram_user_id=eq.' + encodeURIComponent(telegramId) + '&select=user_id&limit=1',{method:'GET'},true);
    if (!existingResponse.ok) return sendJson(res,503,{code:'TELEGRAM_LINK_CHECK_FAILED',message:'Could not check this Telegram account.'});
    const existingRows = await existingResponse.json();
    if (Array.isArray(existingRows) && existingRows[0]?.user_id && existingRows[0].user_id !== currentUser.id) {
      return sendJson(res,409,{code:'TELEGRAM_ALREADY_LINKED',message:'This Telegram account is already linked to a different MineCyber account.'});
    }
    const linked = await upstream('/rest/v1/telegram_accounts?on_conflict=telegram_user_id',{
      method:'POST',
      headers:{'Content-Type':'application/json','Prefer':'resolution=merge-duplicates,return=minimal'},
      body:JSON.stringify({
        telegram_user_id:telegramId,
        user_id:currentUser.id,
        telegram_username:body.auth.username || null,
        first_name:body.auth.first_name,
        last_name:body.auth.last_name || '',
        photo_url:body.auth.photo_url || null,
        updated_at:new Date().toISOString()
      })
    },true);
    if (!linked.ok) return sendJson(res,409,{code:'TELEGRAM_LINK_FAILED',message:'This Telegram account could not be linked. It may already be attached to another profile.'});
    return sendJson(res,200,{linked:true});
  }

  try {
    const identity = await createOrFindTelegramUser(body.auth);
    const linkResponse = await upstream('/auth/v1/admin/generate_link',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({type:'magiclink',email:identity.email,redirect_to:'https://minecyber-website.vercel.app/'})
    },true);
    const linkData = await linkResponse.json().catch(() => ({}));
    if (!linkResponse.ok || !linkData.hashed_token) {
      return sendJson(res,502,{code:'TELEGRAM_SESSION_FAILED',message:linkData.msg || linkData.message || 'MineCyber could not create a secure sign-in session.'});
    }
    return sendJson(res,200,{email:identity.email,token_hash:linkData.hashed_token});
  } catch (error) {
    return sendJson(res,502,{code:'TELEGRAM_LOGIN_FAILED',message:error.message || 'Telegram sign-in failed. Please try again.'});
  }
};

module.exports.config = {regions:['hnd1']};
