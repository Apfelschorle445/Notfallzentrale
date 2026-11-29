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

  const url = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !serviceRoleKey) {
    return respond({ error: 'Kontoregistrierung ist nicht konfiguriert.' }, 500);
  }

  let body: {
    robloxName?: unknown;
    discordName?: unknown;
    password?: unknown;
    rankId?: unknown;
    category?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return respond({ error: 'Ungültige Anfrage.' }, 400);
  }

  if (typeof body.robloxName !== 'string') {
    return respond({ error: 'Bitte Roblox-Namen eingeben.' }, 400);
  }

  const robloxName = body.robloxName.trim();
  const normalizedName = robloxName.toLowerCase().replace(/[^a-z0-9_.-]/g, '');
  if (normalizedName.length < 3) {
    return respond({ error: 'Der Roblox-Name muss mindestens 3 Zeichen haben.' }, 400);
  }
  if (typeof body.password !== 'string' || body.password.length < 6) {
    return respond({ error: 'Das Passwort muss mindestens 6 Zeichen lang sein.' }, 400);
  }
  if (typeof body.discordName !== 'string') {
    return respond({ error: 'Bitte Discord-Namen eingeben.' }, 400);
  }
  if (
    body.category !== 'feuerwehr'
    && body.category !== 'rettungsdienst'
    && body.category !== 'polizei'
  ) {
    return respond({ error: 'Ungültiger Dienst.' }, 400);
  }

  const rankId = typeof body.rankId === 'string' ? body.rankId : '';
  const adminClient = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await adminClient.auth.admin.createUser({
    email: `${normalizedName}@leitstelle-rp.de`,
    password: body.password,
    email_confirm: true,
    user_metadata: {
      roblox_name: robloxName,
      discord_name: body.discordName.trim(),
      rank_id: rankId,
      category: body.category,
    },
  });

  if (error) {
    if (error.message.includes('already been registered')) {
      return respond({ error: 'Dieser Roblox-Name ist bereits registriert.' }, 409);
    }
    console.error('Failed to create account', error);
    return respond({ error: 'Konto konnte nicht angelegt werden.' }, 500);
  }
  if (!data.user) return respond({ error: 'Registrierung fehlgeschlagen.' }, 500);

  return respond({ success: 'true' });
});
