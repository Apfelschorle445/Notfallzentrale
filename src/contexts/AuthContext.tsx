import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/helpers';
import { robloxToEmail, normalizeRobloxName, type Category, type Role } from '@/lib/constants';

type Result = { success: boolean; error?: string };

export interface SignUpInput {
	robloxName: string;
	discordName: string;
	password: string;
	rankId: string;
	category: Category;
}

interface AuthContextType {
	user: User | null;
	profile: Tables<'profiles'> | null;
	role: Role | null;
	loading: boolean;
	isDispatcher: boolean;
	isAdmin: boolean;
	signIn: (robloxName: string, password: string, role: Role, code: string) => Promise<Result>;
	signUp: (input: SignUpInput) => Promise<Result & { needsConfirmation?: boolean }>;
	signOut: () => Promise<void>;
	refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

async function readFunctionError(error: unknown, fallback: string) {
	const ctx = (error as { context?: Response })?.context;
	if (ctx && typeof ctx.json === 'function') {
		try {
			const body = await ctx.json();
			if (body?.error) return String(body.error);
		} catch {
			/* ignore */
		}
	}
	return fallback;
}

function translateAuthError(msg: string) {
	if (msg.includes('Invalid login credentials')) return 'Roblox-Name oder Passwort ist falsch.';
	if (msg.includes('Email not confirmed')) return 'Konto ist noch nicht bestätigt.';
	if (msg.includes('User already registered')) return 'Dieser Roblox-Name ist bereits registriert.';
	if (msg.includes('Password should be')) return 'Das Passwort muss mindestens 6 Zeichen lang sein.';
	if (msg.toLowerCase().includes('email rate limit') || msg.toLowerCase().includes('rate limit')) {
		return 'Zu viele Registrierungsversuche. Bitte warte kurz und versuche es erneut.';
	}
	return msg;
}

export function AuthProvider({ children }: { children: ReactNode }) {
	const [user, setUser] = useState<User | null>(null);
	const [profile, setProfile] = useState<Tables<'profiles'> | null>(null);
	const [role, setRole] = useState<Role | null>(null);
	const [authLoading, setAuthLoading] = useState(true);
	const [profileLoading, setProfileLoading] = useState(false);
	const initialized = useRef(false);

	useEffect(() => {
		if (!supabase) {
			setAuthLoading(false);
			return;
		}
		if (initialized.current) return;
		initialized.current = true;

		supabase.auth.getUser().then(({ data }) => {
			setUser(data.user ?? null);
			setAuthLoading(false);
		});

		const {
			data: { subscription },
		} = supabase.auth.onAuthStateChange((_event, session) => {
			setUser(session?.user ?? null);
		});
		return () => subscription.unsubscribe();
	}, []);

	const loadProfile = useCallback(async (uid: string) => {
		if (!supabase) return;
		setProfileLoading(true);
		const [p, r] = await Promise.all([
			supabase.from('profiles').select('*').eq('id', uid).maybeSingle(),
			supabase.from('user_roles').select('role').eq('user_id', uid).maybeSingle(),
		]);
		setProfile(p.data ?? null);
		setRole((r.data?.role as Role | undefined) ?? 'einsatzkraft');
		setProfileLoading(false);
	}, []);

	useEffect(() => {
		if (!user) {
			setProfile(null);
			setRole(null);
			return;
		}
		void loadProfile(user.id);
	}, [user?.id, loadProfile]); // eslint-disable-line react-hooks/exhaustive-deps

	const signIn = useCallback(
		async (robloxName: string, password: string, wantedRole: Role, code: string): Promise<Result> => {
			if (!supabase) return { success: false, error: 'Datenbank nicht verbunden' };
			if (!normalizeRobloxName(robloxName)) return { success: false, error: 'Bitte Roblox-Namen eingeben.' };

			const { data, error } = await supabase.auth.signInWithPassword({ email: robloxToEmail(robloxName), password });
			if (error) return { success: false, error: translateAuthError(error.message) };
			if (!data.user) return { success: false, error: 'Anmeldung fehlgeschlagen' };

			const res = await supabase.functions.invoke('set-role', { body: { role: wantedRole, code } });
			if (res.error) {
				const msg = await readFunctionError(res.error, 'Rolle konnte nicht freigeschaltet werden.');
				await supabase.auth.signOut();
				setUser(null);
				return { success: false, error: msg };
			}

			setUser(data.user);
			await loadProfile(data.user.id);
			return { success: true };
		},
		[loadProfile],
	);

	const signUp = useCallback(async (input: SignUpInput) => {
		if (!supabase) return { success: false, error: 'Datenbank nicht verbunden' };
		const clean = normalizeRobloxName(input.robloxName);
		if (clean.length < 3) return { success: false, error: 'Der Roblox-Name muss mindestens 3 Zeichen haben.' };

		const res = await supabase.functions.invoke('register-account', {
			body: {
				robloxName: input.robloxName,
				discordName: input.discordName,
				password: input.password,
				rankId: input.rankId,
				category: input.category,
			},
		});
		if (res.error) {
			const msg = await readFunctionError(res.error, 'Konto konnte nicht angelegt werden.');
			return { success: false, error: translateAuthError(msg) };
		}

		const login = await supabase.auth.signInWithPassword({
			email: robloxToEmail(input.robloxName),
			password: input.password,
		});
		if (login.error) return { success: false, error: translateAuthError(login.error.message) };
		if (!login.data.user) return { success: false, error: 'Registrierung fehlgeschlagen' };

		setUser(login.data.user);
		await loadProfile(login.data.user.id);
		return { success: true };
	}, [loadProfile]);

	const signOut = useCallback(async () => {
		if (!supabase) return;
		await supabase.auth.signOut();
		setUser(null);
	}, []);

	const refreshProfile = useCallback(async () => {
		if (user) await loadProfile(user.id);
	}, [user, loadProfile]);

	const loading = authLoading || (!!user && (profileLoading || role === null));
	const isAdmin = role === 'admin';
	const isDispatcher = role === 'leitstelle' || role === 'admin';

	return (
		<AuthContext.Provider
			value={{ user, profile, role, loading, isDispatcher, isAdmin, signIn, signUp, signOut, refreshProfile }}
		>
			{children}
		</AuthContext.Provider>
	);
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
	const ctx = useContext(AuthContext);
	if (!ctx) throw new Error('useAuth must be used within AuthProvider');
	return ctx;
}
