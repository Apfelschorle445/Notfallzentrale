import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router';
import { Bell, BellOff, Building2, FileText, LogOut, Map, Radio, ScrollText, ShieldCheck, Siren, Truck } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { useToast } from '@/contexts/ToastContext';
import { CATEGORY_META, ROLE_META, type Category } from '@/lib/constants';
import { playAttention, unlockAudio } from '@/lib/sound';
import { LiveClock } from '@/components/LiveClock';
import { PagerCenter } from '@/components/PagerCenter';
import { Badge } from '@/components/ui';

const NAV = [
{ to: '/', label: 'Lagekarte', icon: Map, end: true },
{ to: '/dienst', label: 'Mein Dienst', icon: Radio },
{ to: '/einsaetze', label: 'Einsätze', icon: Siren },
{ to: '/fahrzeuge', label: 'Fahrzeuge', icon: Truck },
{ to: '/berichte', label: 'Berichte', icon: FileText },
{ to: '/protokoll', label: 'Funkprotokoll', icon: ScrollText },
{ to: '/wachen', label: 'Wachen', icon: Building2, dispatcher: true },
{ to: '/admin', label: 'Administration', icon: ShieldCheck, admin: true }];


export function AppLayout() {
  const { profile, role, isAdmin, isDispatcher, signOut } = useAuth();
  const { ranks, pager, incidents } = useData();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [perm, setPerm] = useState<NotificationPermission | 'unsupported'>(
    typeof Notification === 'undefined' ? 'unsupported' : Notification.permission
  );

  const rank = ranks.find((r) => r.id === profile?.rank_id);
  const unread = pager.filter((p) => !p.read_at).length;
  const activeIncidents = incidents.filter((i) => i.status !== 'abgeschlossen').length;
  const roleMeta = role ? ROLE_META[role] : null;
  const catColor = CATEGORY_META[profile?.category as Category ?? 'feuerwehr']?.color;

  const enableNotifications = async () => {
    unlockAudio();
    playAttention();
    if (perm === 'unsupported') {
      toast({ title: 'Ton aktiviert', body: 'Dein Browser unterstützt keine Systembenachrichtigungen.' });
      return;
    }
    const p = await Notification.requestPermission();
    setPerm(p);
    toast({
      title: p === 'granted' ? 'Pager aktiv' : 'Benachrichtigungen blockiert',
      body: p === 'granted' ? 'Du wirst auch alarmiert, wenn der Tab im Hintergrund ist.' : 'Erlaube Benachrichtigungen in den Browser-Einstellungen.',
      tone: p === 'granted' ? 'success' : 'error'
    });
  };

  const logout = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  const items = NAV.filter((n) => (!n.admin || isAdmin) && (!n.dispatcher || isDispatcher));

  return (
    <div data-ev-id="ev_655c09de31" className="relative min-h-screen bg-background">
			<div data-ev-id="ev_a010f0f67c" className="no-print pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top_left,#ff3b4e14,transparent_50%),radial-gradient(ellipse_at_bottom_right,#22d3ee10,transparent_50%)]" />

			{/* Sidebar */}
			<aside data-ev-id="ev_6171a385e6" className="no-print fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-white/[0.06] bg-surface/60 backdrop-blur-2xl lg:flex">
				<div data-ev-id="ev_cc03d9cde3" className="flex items-center gap-3 px-5 py-5">
					<div data-ev-id="ev_ec413a8181" className="relative flex size-10 items-center justify-center rounded-lg bg-primary shadow-[0_0_30px_-4px_#ff3b4e]">
						<Siren className="size-5 text-white" />
					</div>
					<div data-ev-id="ev_9ac5781878" className="leading-tight">
						<p data-ev-id="ev_ce19a31255" className="text-sm font-bold">Leitstelle</p>
						<p data-ev-id="ev_ae55c3660e" className="text-[11px] text-muted-foreground">Einsatzleitsystem</p>
					</div>
				</div>
				<nav data-ev-id="ev_0ddd679156" className="flex flex-1 flex-col gap-1 px-3">
					{items.map(({ to, label, icon: Icon, end }) =>
          <NavLink data-ev-id="ev_836409012c"
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
          `group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${isActive ? 'bg-white/[0.06] font-semibold text-foreground' : 'text-muted-foreground hover:bg-white/[0.03] hover:text-foreground'}`
          }>
            
							{({ isActive }) =>
            <>
									{isActive && <span data-ev-id="ev_c6b47b0470" className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_10px_#ff3b4e]" />}
									<Icon className={`size-4 ${isActive ? 'text-primary' : ''}`} />
									<span data-ev-id="ev_20cbed0068" className="flex-1">{label}</span>
									{to === '/dienst' && unread > 0 &&
              <span data-ev-id="ev_dbb2f61173" className="rounded-md bg-primary px-1.5 text-[10px] font-bold text-white">{unread}</span>
              }
									{to === '/einsaetze' && activeIncidents > 0 &&
              <span data-ev-id="ev_3b7511db75" className="rounded-md bg-white/10 px-1.5 text-[10px] font-bold">{activeIncidents}</span>
              }
								</>
            }
						</NavLink>
          )}
				</nav>
				<div data-ev-id="ev_9bfc3c1fb5" className="m-3 flex flex-col gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
					<div data-ev-id="ev_56556b3ff8" className="flex items-center gap-3">
						<div data-ev-id="ev_27f164bd0a" className="flex size-9 items-center justify-center rounded-md border text-sm font-bold" style={{ borderColor: `${catColor}66`, color: catColor, backgroundColor: `${catColor}18` }}>
							{profile?.roblox_name?.slice(0, 2).toUpperCase()}
						</div>
						<div data-ev-id="ev_63053d4862" className="min-w-0 flex-1 leading-tight">
							<p data-ev-id="ev_c65d75315d" className="truncate text-sm font-semibold">{profile?.roblox_name}</p>
							<p data-ev-id="ev_21f96b75e7" className="truncate text-[11px] text-muted-foreground">{rank?.name ?? 'Ohne Rang'}</p>
						</div>
					</div>
					<div data-ev-id="ev_13d4b56f84" className="flex items-center justify-between">
						{roleMeta && <Badge color={roleMeta.color}>{roleMeta.label}</Badge>}
						<button data-ev-id="ev_2b23f2bf8a" onClick={logout} className="flex items-center gap-1.5 text-xs text-muted-foreground transition hover:text-primary">
							<LogOut className="size-3.5" />
							Abmelden
						</button>
					</div>
				</div>
			</aside>

			{/* Main */}
			<div data-ev-id="ev_623473b6ec" className="relative lg:pl-60">
				<header data-ev-id="ev_cd856ed00c" className="no-print sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-white/[0.06] bg-background/70 px-4 py-3 backdrop-blur-2xl sm:px-6">
					<div data-ev-id="ev_3e5bd9991a" className="flex items-center gap-3 lg:hidden">
						<div data-ev-id="ev_ec0134a1e0" className="flex size-9 items-center justify-center rounded-lg bg-primary shadow-[0_0_24px_-4px_#ff3b4e]">
							<Siren className="size-4 text-white" />
						</div>
						{roleMeta && <Badge color={roleMeta.color}>{roleMeta.label}</Badge>}
					</div>
					<div data-ev-id="ev_2a7b287490" className="hidden items-center gap-2 text-xs text-muted-foreground lg:flex">
						<span data-ev-id="ev_c593d45a2f" className="relative flex size-2">
							<span data-ev-id="ev_92da37fb86" className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
							<span data-ev-id="ev_6d915da1bd" className="relative inline-flex size-2 rounded-full bg-accent" />
						</span>
						Live verbunden · {activeIncidents} aktive Einsätze
					</div>
					<div data-ev-id="ev_34a6ec4993" className="flex items-center gap-2">
						<button data-ev-id="ev_1c931f0fe0"
            onClick={enableNotifications}
            className={`flex h-10 items-center gap-2 rounded-lg border px-3 text-xs font-medium transition ${perm === 'granted' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' : 'border-primary/40 bg-primary/10 text-primary hover:bg-primary/20'}`}
            title="Pager-Benachrichtigungen">
              
							{perm === 'granted' ? <Bell className="size-4" /> : <BellOff className="size-4" />}
							<span data-ev-id="ev_bd6d0c5090" className="hidden sm:inline">{perm === 'granted' ? 'Pager aktiv' : 'Pager aktivieren'}</span>
						</button>
						<LiveClock />
						<button data-ev-id="ev_4a2ae97fbd" onClick={logout} className="flex size-10 items-center justify-center rounded-lg border border-white/[0.06] text-muted-foreground hover:text-primary lg:hidden" aria-label="Abmelden">
							<LogOut className="size-4" />
						</button>
					</div>
				</header>

				<main data-ev-id="ev_b1829dd4cf" className="relative px-4 pb-28 pt-5 sm:px-6 lg:pb-10">
					<Outlet />
				</main>
			</div>

			{/* Mobile Navigation */}
			<nav data-ev-id="ev_ac4d720e0d" className="no-print fixed inset-x-0 bottom-0 z-40 flex overflow-x-auto border-t border-white/[0.06] bg-surface/90 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-2xl lg:hidden">
				{items.map(({ to, label, icon: Icon, end }) =>
        <NavLink data-ev-id="ev_11eb8db05b"
        key={to}
        to={to}
        end={end}
        className={({ isActive }) =>
        `relative flex min-w-[72px] flex-1 flex-col items-center gap-1 px-2 py-2.5 text-[10px] ${isActive ? 'text-primary' : 'text-muted-foreground'}`
        }>
          
						<Icon className="size-5" />
						<span data-ev-id="ev_6546b4dc05" className="whitespace-nowrap">{label}</span>
						{to === '/dienst' && unread > 0 && <span data-ev-id="ev_6cc5e82327" className="absolute right-4 top-1.5 size-2 rounded-full bg-primary" />}
					</NavLink>
        )}
			</nav>

			<PagerCenter />
		</div>);

}