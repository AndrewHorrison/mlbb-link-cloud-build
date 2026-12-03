import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Expose-Headers': 'Content-Disposition, Content-Length, Content-Range, X-MineCyber-Daily-Used',
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
});
const MAX_ADDON_BYTES = 10 * 1024 * 1024 * 1024;
const CHUNK_BYTES = 16 * 1024 * 1024;
const DOWNLOAD_TOKEN_TTL_SECONDS = 24 * 60 * 60;
let cachedDriveToken: { value: string; expiresAt: number } | null = null;

function base64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function fromBase64Url(value: string): Uint8Array {
  let base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) base64 += '=';
  const binary = atob(base64);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function pemToBytes(pem: string): Uint8Array {
  const body = pem
    .replace(/-----BEGIN PRIVATE KEY-----/g, '')
    .replace(/-----END PRIVATE KEY-----/g, '')
    .replace(/\s/g, '');
  const binary = atob(body);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function getDriveServiceAccount(): { email: string; privateKey: string } {
  let config: Record<string, unknown> | null = null;
  const jsonSecret = Deno.env.get('GOOGLE_SERVICE_ACCOUNT_JSON') || Deno.env.get('GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON');
  const base64Secret = Deno.env.get('GOOGLE_SERVICE_ACCOUNT_JSON_BASE64');
  if (jsonSecret) {
    try { config = JSON.parse(jsonSecret) as Record<string, unknown>; }
    catch { throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON_INVALID'); }
  } else if (base64Secret) {
    try { config = JSON.parse(atob(base64Secret)) as Record<string, unknown>; }
    catch { throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON_INVALID'); }
  }
  const email = String(config?.client_email || Deno.env.get('GOOGLE_SERVICE_ACCOUNT_EMAIL') || '').trim();
  const privateKey = String(config?.private_key || Deno.env.get('GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY') || '').trim();
  if (!email || !privateKey) throw new Error('GOOGLE_DRIVE_NOT_CONFIGURED');
  return { email, privateKey };
}

async function getDriveAccessToken(): Promise<string> {
  if (cachedDriveToken && cachedDriveToken.expiresAt > Date.now() + 60_000) return cachedDriveToken.value;
  const { email, privateKey } = getDriveServiceAccount();
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(new TextEncoder().encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' })));
  const claims = base64Url(new TextEncoder().encode(JSON.stringify({
    iss: email,
    scope: 'https://www.googleapis.com/auth/drive.readonly',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  })));
  const unsigned = header + '.' + claims;
  const normalizedKey = privateKey
    .replace(/^['"]|['"]$/g, '')
    .replace(/\\\\n/g, '\n')
    .replace(/\r\n/g, '\n');
  const key = await crypto.subtle.importKey(
    'pkcs8',
    pemToBytes(normalizedKey),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned));
  const assertion = unsigned + '.' + base64Url(new Uint8Array(signature));
  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });
  if (!tokenResponse.ok) {
    console.error('Google OAuth token request failed:', tokenResponse.status, await tokenResponse.text());
    throw new Error('GOOGLE_DRIVE_AUTH_FAILED');
  }
  const tokenData = await tokenResponse.json();
  if (!tokenData.access_token) throw new Error('GOOGLE_DRIVE_AUTH_FAILED');
  cachedDriveToken = {
    value: tokenData.access_token,
    expiresAt: Date.now() + Number(tokenData.expires_in || 3600) * 1000,
  };
  return cachedDriveToken.value;
}

async function signDownloadToken(payload: Record<string, unknown>, secret: string): Promise<string> {
  const encodedPayload = base64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(encodedPayload));
  return encodedPayload + '.' + base64Url(new Uint8Array(signature));
}

async function verifyDownloadToken(token: unknown, secret: string): Promise<Record<string, any> | null> {
  if (typeof token !== 'string' || token.length > 4096) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  try {
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify'],
    );
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      fromBase64Url(parts[1]),
      new TextEncoder().encode(parts[0]),
    );
    if (!valid) return null;
    const payload = JSON.parse(new TextDecoder().decode(fromBase64Url(parts[0])));
    if (!payload || typeof payload !== 'object') return null;
    if (!Number.isSafeInteger(payload.fileSize) || payload.fileSize <= 0 || payload.fileSize > MAX_ADDON_BYTES) return null;
    if (!Number.isInteger(payload.exp) || payload.exp <= Math.floor(Date.now() / 1000)) return null;
    if (typeof payload.userId !== 'string' || typeof payload.fileId !== 'string' || typeof payload.downloadId !== 'string') return null;
    if (!/^[A-Za-z0-9_-]{10,}$/.test(payload.fileId)) return null;
    if (!/^[0-9a-f-]{36}$/i.test(payload.downloadId)) return null;
    return payload;
  } catch {
    return null;
  }
}

function readNamedKey(envName: string, legacyName: string): string | null {
  const raw = Deno.env.get(envName);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      return parsed.default || Object.values(parsed)[0] || null;
    } catch {
      // Older projects can keep the legacy single-key secret.
    }
  }
  return Deno.env.get(legacyName);
}

function safeFileName(value: unknown): string {
  return String(value || 'MineCyber-addon.zip').replace(/[\r\n"]/g, '_');
}

function driveFailureCode(status: number, errorText: string): string {
  let errorData: any = null;
  try { errorData = JSON.parse(errorText); } catch { /* Google may return plain text. */ }
  const googleMessage = String(errorData?.error?.message || '');
  const serviceDisabled = status === 403 && (
    errorData?.error?.details?.some((item: any) =>
      item?.reason === 'SERVICE_DISABLED' && item?.metadata?.service === 'drive.googleapis.com'
    ) ||
    errorData?.error?.errors?.some((item: any) => item?.reason === 'accessNotConfigured') ||
    googleMessage.includes('Google Drive API has not been used') ||
    googleMessage.includes('Google Drive API is disabled')
  );
  return serviceDisabled ? 'GOOGLE_DRIVE_API_DISABLED' : 'GOOGLE_DRIVE_FILE_NOT_ACCESSIBLE';
}

async function getDriveFileSize(accessToken: string, fileId: string): Promise<number> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25_000);
  let response: Response;
  try {
    response = await fetch(
      'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(fileId) +
        '?fields=id%2Csize%2Ctrashed&supportsAllDrives=true',
      {
        headers: { Authorization: 'Bearer ' + accessToken },
        signal: controller.signal,
      },
    );
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('GOOGLE_DRIVE_DOWNLOAD_RETRY');
    }
    throw new Error('GOOGLE_DRIVE_FILE_METADATA_FAILED');
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    const errorText = await response.text();
    if (response.status === 429 || response.status >= 500) {
      throw new Error('GOOGLE_DRIVE_DOWNLOAD_RETRY');
    }
    throw new Error(driveFailureCode(response.status, errorText));
  }

  const metadata = await response.json();
  if (metadata?.trashed) throw new Error('GOOGLE_DRIVE_FILE_NOT_ACCESSIBLE');
  const fileSize = Number(metadata?.size);
  if (!Number.isSafeInteger(fileSize) || fileSize <= 0) {
    throw new Error('GOOGLE_DRIVE_FILE_SIZE_MISSING');
  }
  if (fileSize > MAX_ADDON_BYTES) throw new Error('ADDON_FILE_TOO_LARGE');
  return fileSize;
}

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return json({ error: 'METHOD_NOT_ALLOWED' }, 405);

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = readNamedKey('SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY');
  const serviceKey = readNamedKey('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY');
  const authorization = request.headers.get('Authorization');
  if (!supabaseUrl || !anonKey || !serviceKey) return json({ error: 'SERVER_NOT_CONFIGURED' }, 500);
  if (!authorization) return json({ error: 'AUTH_REQUIRED' }, 401);

  let body: any;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'INVALID_REQUEST' }, 400);
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ error: 'INVALID_REQUEST' }, 400);

  const action = String(body.action || 'download');
  if (!['start', 'chunk', 'rollback', 'download'].includes(action)) return json({ error: 'INVALID_ACTION' }, 400);
  const addonId = String(body.addonId || '');
  if (action !== 'chunk' && action !== 'rollback' && !/^[0-9a-f-]{36}$/i.test(addonId)) {
    return json({ error: 'INVALID_ADDON_ID' }, 400);
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: authError } = await userClient.auth.getUser();
  if (authError || !userData.user) return json({ error: 'AUTH_REQUIRED' }, 401);

  const adminClient = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  if (action === 'chunk' || action === 'rollback') {
    const ticket = await verifyDownloadToken(body.downloadToken, serviceKey);
    if (!ticket || ticket.userId !== userData.user.id) return json({ error: 'DOWNLOAD_TOKEN_INVALID_OR_EXPIRED' }, 401);

    if (action === 'rollback') {
      const { error } = await adminClient.rpc('rollback_failed_download', {
        p_download_id: ticket.downloadId,
      });
      if (error) {
        console.error('Download rollback failed:', error.message);
        return json({ error: 'DOWNLOAD_ROLLBACK_FAILED' }, 500);
      }
      return json({ ok: true });
    }

    const start = Number(body.start);
    const end = Number(body.end);
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) ||
        start < 0 || end < start || end >= ticket.fileSize ||
        end - start + 1 > CHUNK_BYTES) {
      return json({ error: 'INVALID_DOWNLOAD_RANGE' }, 400);
    }

    try {
      const accessToken = await getDriveAccessToken();
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 140_000);
      let driveResponse: Response;
      try {
        driveResponse = await fetch(
          'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(ticket.fileId) + '?alt=media&supportsAllDrives=true',
          {
            headers: {
              Authorization: 'Bearer ' + accessToken,
              Range: 'bytes=' + start + '-' + end,
            },
            signal: controller.signal,
          },
        );
      } finally {
        clearTimeout(timer);
      }

      if (driveResponse.status !== 206) {
        const errorText = await driveResponse.text();
        if (driveResponse.status === 403 || driveResponse.status === 404) {
          return json({ error: driveFailureCode(driveResponse.status, errorText) }, 502);
        }
        console.error('Google Drive range request failed:', driveResponse.status);
        return json({
          error: driveResponse.status >= 500 || driveResponse.status === 429
            ? 'GOOGLE_DRIVE_DOWNLOAD_RETRY'
            : 'GOOGLE_DRIVE_RANGE_NOT_SUPPORTED',
        }, driveResponse.status === 429 ? 429 : 502);
      }

      const expectedContentRange = 'bytes ' + start + '-' + end + '/' + ticket.fileSize;
      const actualContentRange = driveResponse.headers.get('Content-Range');
      if (actualContentRange !== expectedContentRange || !driveResponse.body) {
        console.error('Google Drive returned an unexpected content range:', actualContentRange);
        try { await driveResponse.body?.cancel(); } catch { /* Ignore cancel errors. */ }
        return json({ error: 'GOOGLE_DRIVE_RANGE_MISMATCH' }, 502);
      }

      const headers = new Headers(corsHeaders);
      headers.set('Content-Type', 'application/octet-stream');
      headers.set('Content-Range', actualContentRange);
      headers.set('Content-Length', String(end - start + 1));
      headers.set('Cache-Control', 'private, no-store, max-age=0');
      headers.set('X-Content-Type-Options', 'nosniff');
      return new Response(driveResponse.body, { status: 206, headers });
    } catch (error) {
      console.error('Google Drive range streaming error:', error);
      return json({ error: error instanceof Error && error.name === 'AbortError'
        ? 'GOOGLE_DRIVE_DOWNLOAD_RETRY'
        : 'GOOGLE_DRIVE_DOWNLOAD_RETRY' }, 502);
    }
  }

  if (action === 'start') {
    const { data: reservation, error: reserveError } = await adminClient.rpc('reserve_addon_download', {
      p_addon_id: addonId,
      p_user_id: userData.user.id,
    });
    if (reserveError) {
      const message = reserveError.message || 'DOWNLOAD_NOT_ALLOWED';
      const status = message.includes('DAILY_LIMIT_REACHED') ? 429
        : (message.includes('PREMIUM_REQUIRED') || message.includes('LIFETIME_PURCHASE_REQUIRED')) ? 403
        : message.includes('ADDON_NOT_FOUND') ? 404
        : 400;
      return json({ error: message }, status);
    }

    const fileId = String(reservation?.drive_file_id || '');
    const downloadId = String(reservation?.download_id || '');
    const previousFileSize = Number(reservation?.file_size || 0);
    const rollbackReservation = async () => {
      if (!downloadId) return;
      const { error } = await adminClient.rpc('rollback_failed_download', { p_download_id: downloadId });
      if (error) console.error('Download reservation rollback failed:', error.message);
    };

    if (!/^[A-Za-z0-9_-]{10,}$/.test(fileId) || !/^[0-9a-f-]{36}$/i.test(downloadId)) {
      await rollbackReservation();
      return json({ error: 'ADDON_FILE_METADATA_INVALID' }, 500);
    }

    try {
      // The size entered in the owner form is only an estimate. Google Drive is
      // the source of truth, otherwise a stale size truncates the final chunks.
      const accessToken = await getDriveAccessToken();
      const fileSize = await getDriveFileSize(accessToken, fileId);

      if (fileSize !== previousFileSize) {
        const { error: syncError } = await adminClient
          .from('addons')
          .update({ file_size: fileSize })
          .eq('id', addonId);
        if (syncError) {
          console.error('Could not sync the actual Google Drive file size:', syncError.message);
        } else {
          console.info('Synced addon file size from Google Drive metadata:', addonId, previousFileSize, fileSize);
        }
      }

      const payload = {
        userId: userData.user.id,
        addonId,
        fileId,
        fileName: safeFileName(reservation.file_name),
        fileSize,
        downloadCount: Number(reservation.download_count ?? 0),
        downloadId,
        exp: Math.floor(Date.now() / 1000) + DOWNLOAD_TOKEN_TTL_SECONDS,
      };
      const downloadToken = await signDownloadToken(payload, serviceKey);
      return json({
        downloadToken,
        fileName: payload.fileName,
        fileSize,
        chunkSize: CHUNK_BYTES,
        downloadCount: payload.downloadCount,
        expiresIn: DOWNLOAD_TOKEN_TTL_SECONDS,
      });
    } catch (error) {
      await rollbackReservation();
      const code = error instanceof Error ? error.message : 'GOOGLE_DRIVE_FILE_METADATA_FAILED';
      const status = code === 'ADDON_FILE_TOO_LARGE' ? 413
        : code === 'GOOGLE_DRIVE_API_DISABLED' ? 503
        : 502;
      console.error('Could not verify Google Drive file metadata:', code);
      return json({ error: code }, status);
    }
  }

  // Compatibility for older cached clients that still request one streamed body.
  const { data: reservation, error: reserveError } = await adminClient.rpc('reserve_addon_download', {
    p_addon_id: addonId,
    p_user_id: userData.user.id,
  });
  if (reserveError) {
    const message = reserveError.message || 'DOWNLOAD_NOT_ALLOWED';
    const status = message.includes('DAILY_LIMIT_REACHED') ? 429
      : (message.includes('PREMIUM_REQUIRED') || message.includes('LIFETIME_PURCHASE_REQUIRED')) ? 403
      : message.includes('ADDON_NOT_FOUND') ? 404
      : 400;
    return json({ error: message }, status);
  }

  const rollback = async () => {
    if (reservation.download_id) {
      const { error } = await adminClient.rpc('rollback_failed_download', { p_download_id: reservation.download_id });
      if (error) console.error('Download rollback failed:', error.message);
    }
  };
  const fileId = String(reservation.drive_file_id || '');
  if (!/^[A-Za-z0-9_-]{10,}$/.test(fileId)) {
    await rollback();
    return json({ error: 'DRIVE_FILE_ID_MISSING' }, 500);
  }

  try {
    const accessToken = await getDriveAccessToken();
    const driveResponse = await fetch(
      'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(fileId) + '?alt=media&supportsAllDrives=true',
      { headers: { Authorization: 'Bearer ' + accessToken } },
    );
    if (!driveResponse.ok) {
      const errorText = await driveResponse.text();
      const failureCode = driveFailureCode(driveResponse.status, errorText);
      console.error('Google Drive download failed:', driveResponse.status, failureCode);
      await rollback();
      return json({ error: failureCode }, failureCode === 'GOOGLE_DRIVE_API_DISABLED' ? 503 : 502);
    }
    if (!driveResponse.body) {
      await rollback();
      return json({ error: 'GOOGLE_DRIVE_EMPTY_RESPONSE' }, 502);
    }

    const headers = new Headers(corsHeaders);
    headers.set('Content-Type', 'application/octet-stream');
    headers.set('Content-Disposition', 'attachment; filename="' + safeFileName(reservation.file_name) + '"');
    headers.set('Cache-Control', 'private, no-store, max-age=0');
    headers.set('X-MineCyber-Daily-Used', String(reservation.download_count ?? 0));
    const length = driveResponse.headers.get('Content-Length');
    if (length) headers.set('Content-Length', length);
    return new Response(driveResponse.body, { status: 200, headers });
  } catch (error) {
    console.error('Drive streaming error:', error);
    await rollback();
    return json({ error: error instanceof Error ? error.message : 'GOOGLE_DRIVE_DOWNLOAD_FAILED' }, 500);
  }
});
