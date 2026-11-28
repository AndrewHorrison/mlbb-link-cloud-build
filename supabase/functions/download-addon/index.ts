import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, 'Content-Type': 'application/json' },
});

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return json({ error: 'METHOD_NOT_ALLOWED' }, 405);

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const readNamedKey = (envName: string, legacyName: string) => {
    const raw = Deno.env.get(envName);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        return parsed.default || Object.values(parsed)[0] || null;
      } catch { /* Fall back to the legacy variable below. */ }
    }
    return Deno.env.get(legacyName);
  };
  const anonKey = readNamedKey('SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY');
  const serviceKey = readNamedKey('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY');
  const authorization = request.headers.get('Authorization');
  if (!supabaseUrl || !anonKey || !serviceKey || !authorization) {
    return json({ error: 'SERVER_NOT_CONFIGURED' }, 500);
  }

  let addonId: string;
  try {
    const body = await request.json();
    addonId = String(body?.addonId || '');
    if (!/^[0-9a-f-]{36}$/i.test(addonId)) return json({ error: 'INVALID_ADDON_ID' }, 400);
  } catch {
    return json({ error: 'INVALID_REQUEST' }, 400);
  }

  // Use the caller's JWT for auth and the quota RPC. Never trust a user ID from the request body.
  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: authError } = await userClient.auth.getUser();
  if (authError || !userData.user) return json({ error: 'AUTH_REQUIRED' }, 401);

  const { data: reservation, error: reserveError } = await userClient.rpc('reserve_addon_download', {
    p_addon_id: addonId,
  });
  if (reserveError) {
    const message = reserveError.message || 'DOWNLOAD_NOT_ALLOWED';
    const status = message.includes('DAILY_LIMIT_REACHED') ? 429
      : message.includes('PREMIUM_REQUIRED') ? 403
      : message.includes('ADDON_NOT_FOUND') ? 404 : 400;
    return json({ error: message }, status);
  }

  const adminClient = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: signed, error: signError } = await adminClient.storage
    .from('addon-files')
    .createSignedUrl(reservation.file_path, 60, { download: reservation.file_name || true });

  if (signError || !signed?.signedUrl) {
    if (reservation.download_id) {
      await adminClient.rpc('rollback_failed_download', { p_download_id: reservation.download_id });
    }
    return json({ error: 'COULD_NOT_CREATE_DOWNLOAD' }, 500);
  }

  return json({
    url: signed.signedUrl,
    fileName: reservation.file_name,
    dailyUsed: reservation.download_count,
    unlimited: reservation.unlimited,
  });
});