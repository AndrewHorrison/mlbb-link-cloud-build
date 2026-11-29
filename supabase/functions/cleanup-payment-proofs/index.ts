import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-cleanup-token',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

function readNamedKey(envName: string, legacyName: string): string {
  const raw = Deno.env.get(envName);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      const value = parsed.default || Object.values(parsed)[0];
      if (value) return String(value);
    } catch {
      // Fall back to the legacy key if the environment value is not a JSON map.
    }
  }
  return Deno.env.get(legacyName) || '';
}

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return json({ error: 'METHOD_NOT_ALLOWED' }, 405);

  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const serviceKey = readNamedKey('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY');
  const cleanupToken = request.headers.get('x-cleanup-token') || '';

  if (!supabaseUrl || !serviceKey) {
    console.error('Payment proof cleanup is missing server configuration.');
    return json({ error: 'SERVER_NOT_CONFIGURED' }, 500);
  }
  if (!cleanupToken) return json({ error: 'UNAUTHORIZED' }, 401);

  // New Supabase sb_secret keys must be sent only via the apikey header,
  // not Authorization: Bearer. Legacy service_role JWTs keep their normal SDK behavior.
  const serviceFetch: typeof fetch = serviceKey.startsWith('sb_secret_')
    ? async (input, init) => {
        const headers = new Headers(input instanceof Request ? input.headers : undefined);
        new Headers(init?.headers).forEach((value, key) => headers.set(key, value));
        headers.delete('Authorization');
        headers.set('apikey', serviceKey);
        if (input instanceof Request) return fetch(new Request(input, { ...init, headers }));
        return fetch(input, { ...init, headers });
      }
    : fetch;

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: serviceFetch },
  });

  try {
    const { data: authorized, error: authError } = await admin.rpc(
      'verify_payment_proof_cleanup_token',
      { p_token: cleanupToken },
    );
    if (authError || authorized !== true) return json({ error: 'UNAUTHORIZED' }, 401);

    let deleted = 0;
    let batches = 0;
    const batchSize = 500;
    const maxBatchesPerRun = 20;

    while (batches < maxBatchesPerRun) {
      const { data: expired, error: listError } = await admin.rpc(
        'list_expired_payment_proofs',
        { p_batch_size: batchSize },
      );
      if (listError) throw new Error('Could not list expired payment proofs.');

      const paths = (expired || [])
        .map((row: { object_name?: string }) => String(row.object_name || ''))
        .filter((path: string) => path.length > 0);

      if (paths.length === 0) break;

      // Use Storage API to permanently remove each expired object.
      const { error: removeError } = await admin.storage.from('payment-proofs').remove(paths);
      if (removeError) throw new Error('Storage API could not remove expired payment proofs.');

      deleted += paths.length;
      batches += 1;
      if (paths.length < batchSize) break;
    }

    return json({
      ok: true,
      deleted,
      batches,
      moreMayRemain: batches === maxBatchesPerRun,
      retentionHours: 48,
    });
  } catch (error) {
    console.error('Payment proof cleanup failed:', error instanceof Error ? error.message : 'Unknown error');
    return json({ error: 'PAYMENT_PROOF_CLEANUP_FAILED' }, 500);
  }
});
