import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { UserPlus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/helpers';
import { useAuth } from '@/contexts/AuthContext';
import { CATEGORY_IDS, CATEGORY_META, type Category } from '@/lib/constants';
import { AuthShell } from '@/components/AuthShell';
import { Button, Field, Input, Select } from '@/components/ui';

export default function Register() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [ranks, setRanks] = useState<Tables<'ranks'>[]>([]);
  const [robloxName, setRobloxName] = useState('');
  const [discordName, setDiscordName] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [category, setCategory] = useState<Category>('feuerwehr');
  const [rankId, setRankId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.
    from('ranks').
    select('*').
    order('sort_order').
    then(({ data }) => setRanks(data ?? []));
  }, []);

  const availableRanks = ranks.filter((r) => !r.category || r.category === category);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== password2) return setError('Die Passwörter stimmen nicht überein.');
    if (password.length < 6) return setError('Das Passwort muss mindestens 6 Zeichen lang sein.');
    setBusy(true);
    const res = await signUp({ robloxName, discordName, password, rankId, category });
    setBusy(false);
    if (!res.success) return setError(res.error ?? 'Registrierung fehlgeschlagen');
    if (res.needsConfirmation) {
      setInfo('Konto angelegt. Die Kontobestätigung ist aktiv – ein Administrator muss das Konto freigeben, bevor du dich anmelden kannst.');
      return;
    }
    navigate('/', { replace: true });
  };

  return (
    <AuthShell>
			<div data-ev-id="ev_5a45f25ce4" className="fade-up flex flex-col gap-7">
				<div data-ev-id="ev_a4dfae4880" className="flex flex-col gap-2">
					<h1 data-ev-id="ev_836f1f565f" className="text-3xl font-bold text-balance">Konto anlegen</h1>
					<p data-ev-id="ev_c64e864f4f" className="text-sm text-muted-foreground text-pretty">
						Neue Konten starten als Einsatzkraft. Für Leitstelle oder Administration meldest du dich danach mit dem jeweiligen Zugangspasswort an.
					</p>
				</div>

				{info ?
        <div data-ev-id="ev_b89bf14bf1" className="flex flex-col gap-4">
						<div data-ev-id="ev_50cd2250b2" className="rounded-md border border-accent/40 bg-accent/10 px-3 py-3 text-sm text-accent">{info}</div>
						<Link data-ev-id="ev_734033d6c0" to="/login" className="text-center text-sm font-semibold text-primary hover:underline">
							Zur Anmeldung
						</Link>
					</div> :

        <form data-ev-id="ev_dccf1c1ccb" onSubmit={submit} className="flex flex-col gap-4">
						<div data-ev-id="ev_42909f2643" className="grid gap-4 sm:grid-cols-2">
							<Field label="Roblox-Name">
								<Input value={robloxName} onChange={(e) => setRobloxName(e.target.value)} autoComplete="username" required />
							</Field>
							<Field label="Discord-Name">
								<Input value={discordName} onChange={(e) => setDiscordName(e.target.value)} required />
							</Field>
							<Field label="Passwort">
								<Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required />
							</Field>
							<Field label="Passwort wiederholen">
								<Input type="password" value={password2} onChange={(e) => setPassword2(e.target.value)} autoComplete="new-password" required />
							</Field>
						</div>

						<Field label="Dienst">
							<div data-ev-id="ev_081b0e853a" className="grid grid-cols-3 gap-2">
								{CATEGORY_IDS.map((c) => {
                const meta = CATEGORY_META[c];
                const active = c === category;
                return (
                  <button data-ev-id="ev_521f9729e6"
                  type="button"
                  key={c}
                  onClick={() => {
                    setCategory(c);
                    setRankId('');
                  }}
                  className="rounded-md border px-2 py-2.5 text-xs font-semibold transition"
                  style={{
                    borderColor: active ? meta.color : '#ffffff14',
                    backgroundColor: active ? `${meta.color}22` : 'transparent',
                    color: active ? meta.color : '#8593ad'
                  }}>
                    
											{meta.label}
										</button>);

              })}
							</div>
						</Field>

						<Field label="Rang" hint="Der Administrator kann deinen Rang später anpassen.">
							<Select value={rankId} onChange={(e) => setRankId(e.target.value)}>
								<option data-ev-id="ev_5879e74434" value="">Kein Rang</option>
								{availableRanks.map((r) =>
              <option data-ev-id="ev_f493d14ed6" key={r.id} value={r.id}>
										{r.name}
									</option>
              )}
							</Select>
						</Field>

						{error && <div data-ev-id="ev_f86a473ce8" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</div>}

						<Button type="submit" variant="primary" size="lg" disabled={busy}>
							<UserPlus className="size-4" />
							{busy ? 'Konto wird angelegt …' : 'Konto anlegen'}
						</Button>
					</form>
        }

				<p data-ev-id="ev_78246e8686" className="text-center text-sm text-muted-foreground">
					Schon registriert?{' '}
					<Link data-ev-id="ev_6c07aa3020" to="/login" className="font-semibold text-primary hover:underline">
						Zur Anmeldung
					</Link>
				</p>
			</div>
		</AuthShell>);

}