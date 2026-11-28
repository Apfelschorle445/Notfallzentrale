import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowRight, Headset, KeyRound, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { ROLE_META, type Role } from '@/lib/constants';
import { AuthShell } from '@/components/AuthShell';
import { Button, Field, Input } from '@/components/ui';

const ROLES: {id: Role;icon: typeof UserRound;text: string;}[] = [
{ id: 'einsatzkraft', icon: UserRound, text: 'Eigene Fahrzeuge & Status' },
{ id: 'leitstelle', icon: Headset, text: 'Einsätze & Alarmierung' },
{ id: 'admin', icon: ShieldCheck, text: 'Volle Verwaltung' }];


export default function Login() {
  const { signIn, user, loading } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>('einsatzkraft');
  const [robloxName, setRobloxName] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user && !busy) navigate('/', { replace: true });
  }, [loading, user, busy, navigate]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const res = await signIn(robloxName, password, role, code);
    setBusy(false);
    if (res.success) navigate('/', { replace: true });else
    setError(res.error ?? 'Anmeldung fehlgeschlagen');
  };

  return (
    <AuthShell>
			<div data-ev-id="ev_6da607fffc" className="fade-up flex flex-col gap-7">
				<div data-ev-id="ev_09ee696a6a" className="flex flex-col gap-2">
					<h1 data-ev-id="ev_e09ba07128" className="text-3xl font-bold text-balance">Zum Dienst anmelden</h1>
					<p data-ev-id="ev_dab9a00b37" className="text-sm text-muted-foreground">Wähle deine Rolle und melde dich mit deinem Roblox-Konto an.</p>
				</div>

				<form data-ev-id="ev_88b26be1a9" onSubmit={submit} className="flex flex-col gap-5">
					<div data-ev-id="ev_78b1ebdb2f" className="grid grid-cols-3 gap-2">
						{ROLES.map(({ id, icon: Icon, text }) => {
              const meta = ROLE_META[id];
              const active = role === id;
              return (
                <button data-ev-id="ev_4c1a45ce63"
                type="button"
                key={id}
                onClick={() => {
                  setRole(id);
                  setCode('');
                }}
                className="flex flex-col items-start gap-2 rounded-xl border p-3 text-left transition-all duration-200 hover:-translate-y-0.5"
                style={{
                  borderColor: active ? meta.color : '#ffffff12',
                  backgroundColor: active ? `${meta.color}14` : '#ffffff05',
                  boxShadow: active ? `0 0 30px -10px ${meta.color}` : undefined
                }}>
                  
									<Icon className="size-5" style={{ color: active ? meta.color : '#8593ad' }} />
									<span data-ev-id="ev_836380ebe8" className="text-xs font-semibold">{meta.label}</span>
									<span data-ev-id="ev_9f5fe8c848" className="hidden text-[10px] leading-snug text-muted-foreground sm:block">{text}</span>
								</button>);

            })}
					</div>

					<Field label="Roblox-Name">
						<Input value={robloxName} onChange={(e) => setRobloxName(e.target.value)} autoComplete="username" required />
					</Field>
					<Field label="Passwort">
						<Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
					</Field>
					{role !== 'einsatzkraft' &&
          <div data-ev-id="ev_2f1d34b1e9" className="fade-up">
							<Field label={`Zugangspasswort ${ROLE_META[role].label}`} hint="Wird zusätzlich zu deinem persönlichen Passwort benötigt.">
								<div data-ev-id="ev_8c467768c7" className="relative">
									<KeyRound className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
									<Input type="password" value={code} onChange={(e) => setCode(e.target.value)} className="pl-9" required />
								</div>
							</Field>
						</div>
          }

					{error && <div data-ev-id="ev_787bc2d0df" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</div>}

					<Button type="submit" variant="primary" size="lg" disabled={busy}>
						{busy ? 'Anmeldung läuft …' : `Als ${ROLE_META[role].label} anmelden`}
						<ArrowRight className="size-4" />
					</Button>
				</form>

				<p data-ev-id="ev_26f821258f" className="text-center text-sm text-muted-foreground">
					Noch kein Konto?{' '}
					<Link data-ev-id="ev_7b49ca0270" to="/registrieren" className="font-semibold text-primary hover:underline">
						Jetzt registrieren
					</Link>
				</p>
			</div>
		</AuthShell>);

}