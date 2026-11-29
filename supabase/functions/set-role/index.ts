import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function respond(body: Record<string, string>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return respond({ error: 'Method not allowed' }, 405);

  const authorization = request.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) return respond({ error: 'Anmeldung erforderlich.' }, 401);

  const url = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !anonKey || !serviceRoleKey) {
    console.error('Supabase function environment is incomplete');
    return respond({ error: 'Rollenfreigabe ist nicht konfiguriert.' }, 500);
  }

  const token = authorization.slice('Bearer '.length);
  const authClient = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: { user }, error: authError } = await authClient.auth.getUser(token);
  if (authError || !user) return respond({ error: 'Anmeldung ist ungültig oder abgelaufen.' }, 401);

  let body: { role?: unknown; code?: unknown };
  try {
    body = await request.json();
  } catch {
    return respond({ error: 'Ungültige Anfrage.' }, 400);
  }

  const role = body.role;
  if (role !== 'einsatzkraft' && role !== 'leitstelle' && role !== 'admin') {
    return respond({ error: 'Ungültige Rolle.' }, 400);
  }
  if (role !== 'einsatzkraft') {
    const secretName = role === 'admin' ? 'ADMIN_ACCESS_CODE' : 'LEITSTELLE_ACCESS_CODE';
    const expectedCode = Deno.env.get(secretName);
    if (!expectedCode) {
      console.error(`${secretName} is not configured`);
      return respond({ error: 'Rollenfreigabe ist nicht konfiguriert.' }, 500);
    }
    if (typeof body.code !== 'string' || body.code !== expectedCode) {
      return respond({ error: 'Das Zugangspasswort ist falsch.' }, 403);
    }
  }

  const adminClient = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error } = await adminClient
    .from('user_roles')
    .upsert({ user_id: user.id, role }, { onConflict: 'user_id' });
  if (error) {
    console.error('Failed to update user role', error);
    return respond({ error: 'Rolle konnte nicht gespeichert werden.' }, 500);
  }

  return respond({ success: 'true' });
});
