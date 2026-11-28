import { useEffect, useState } from 'react';
import { Search, Users } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useData, type Profile } from '@/contexts/DataContext';
import { useToast } from '@/contexts/ToastContext';
import { CATEGORY_IDS, CATEGORY_META, ROLE_META, formatDateTime, type Category, type Role } from '@/lib/constants';
import { Badge, Card, EmptyState, Input, Select } from '@/components/ui';

export function AdminUsers() {
  const { profiles, ranks, vehicles, refreshProfiles } = useData();
  const { toast } = useToast();
  const [roles, setRoles] = useState<Record<string, Role>>({});
  const [q, setQ] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.
    from('user_roles').
    select('user_id, role').
    then(({ data }) => {
      const map: Record<string, Role> = {};
      (data ?? []).forEach((r) => map[r.user_id] = r.role as Role);
      setRoles(map);
    });
  }, [profiles.length]);

  const update = async (p: Profile, patch: {rank_id?: string | null;category?: string;discord_name?: string;}) => {
    if (!supabase) return;
    setSavingId(p.id);
    const { error } = await supabase.from('profiles').update(patch).eq('id', p.id);
    setSavingId(null);
    if (error) {
      toast({ title: 'Speichern fehlgeschlagen', body: error.message, tone: 'error' });
      return;
    }
    await refreshProfiles();
    toast({ title: `${p.roblox_name} aktualisiert`, tone: 'success' });
  };

  const list = profiles.filter((p) => `${p.roblox_name} ${p.discord_name}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <Card>
			<div data-ev-id="ev_66af2e4b1e" className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3">
				<div data-ev-id="ev_b640f865a9" className="flex items-center gap-2">
					<Users className="size-4 text-primary" />
					<h2 data-ev-id="ev_b18bfb8666" className="text-sm font-semibold">Personal ({profiles.length})</h2>
				</div>
				<div data-ev-id="ev_317f3edf38" className="relative w-full sm:w-64">
					<Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
					<Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Roblox- oder Discord-Name …" className="pl-9" />
				</div>
			</div>

			{list.length === 0 ?
      <EmptyState icon={<Users className="size-5" />} title="Keine Konten gefunden" /> :

      <div data-ev-id="ev_492ee80884" className="overflow-x-auto">
					<table data-ev-id="ev_db26eac742" className="w-full min-w-[760px] text-sm">
						<thead data-ev-id="ev_f1797f02c3">
							<tr data-ev-id="ev_68f28527b8" className="border-b border-white/[0.06] text-left text-xs text-muted-foreground">
								<th data-ev-id="ev_f92a6d3d08" className="px-4 py-2.5 font-medium">Roblox</th>
								<th data-ev-id="ev_c54526cd5f" className="px-4 py-2.5 font-medium">Discord</th>
								<th data-ev-id="ev_f349116775" className="px-4 py-2.5 font-medium">Dienst</th>
								<th data-ev-id="ev_ae2d863fda" className="px-4 py-2.5 font-medium">Rang</th>
								<th data-ev-id="ev_599f5314c9" className="px-4 py-2.5 font-medium">Letzte Rolle</th>
								<th data-ev-id="ev_98af46ee0a" className="px-4 py-2.5 font-medium">Fahrzeuge</th>
								<th data-ev-id="ev_1d40e23323" className="px-4 py-2.5 font-medium">Registriert</th>
							</tr>
						</thead>
						<tbody data-ev-id="ev_f11e77fcf2">
							{list.map((p) => {
              const role = roles[p.id] ?? 'einsatzkraft';
              const cat = CATEGORY_META[p.category as Category] ?? CATEGORY_META.feuerwehr;
              const ownVehicles = vehicles.filter((v) => v.owner_id === p.id).length;
              const rankOptions = ranks.filter((r) => !r.category || r.category === p.category);
              return (
                <tr data-ev-id="ev_d5f9a15c33" key={p.id} className={`border-b border-white/[0.04] transition hover:bg-white/[0.02] ${savingId === p.id ? 'opacity-60' : ''}`}>
										<td data-ev-id="ev_ea7dd6c0a0" className="px-4 py-2.5">
											<div data-ev-id="ev_ef264c7bd3" className="flex items-center gap-2.5">
												<span data-ev-id="ev_96c23635bc"
                      className="flex size-8 shrink-0 items-center justify-center rounded-md border text-xs font-bold"
                      style={{ borderColor: `${cat.color}66`, color: cat.color, backgroundColor: `${cat.color}18` }}>
                        
													{p.roblox_name.slice(0, 2).toUpperCase()}
												</span>
												<span data-ev-id="ev_0750e0a012" className="font-semibold">{p.roblox_name}</span>
											</div>
										</td>
										<td data-ev-id="ev_ea13275871" className="px-4 py-2.5 text-muted-foreground">{p.discord_name || '–'}</td>
										<td data-ev-id="ev_c510260525" className="px-4 py-2.5">
											<Select value={p.category} onChange={(e) => update(p, { category: e.target.value })} className="h-8 w-40 text-xs">
												{CATEGORY_IDS.map((c) =>
                      <option data-ev-id="ev_2d561bd230" key={c} value={c}>
														{CATEGORY_META[c].label}
													</option>
                      )}
											</Select>
										</td>
										<td data-ev-id="ev_209fb10972" className="px-4 py-2.5">
											<Select value={p.rank_id ?? ''} onChange={(e) => update(p, { rank_id: e.target.value || null })} className="h-8 w-44 text-xs">
												<option data-ev-id="ev_a32af7e145" value="">Ohne Rang</option>
												{rankOptions.map((r) =>
                      <option data-ev-id="ev_611150802b" key={r.id} value={r.id}>
														{r.name}
													</option>
                      )}
											</Select>
										</td>
										<td data-ev-id="ev_7ed4c40b6a" className="px-4 py-2.5">
											<Badge color={ROLE_META[role].color}>{ROLE_META[role].label}</Badge>
										</td>
										<td data-ev-id="ev_65e502d148" className="px-4 py-2.5 font-mono text-xs">{ownVehicles}</td>
										<td data-ev-id="ev_4b272b1832" className="px-4 py-2.5 text-xs text-muted-foreground">{formatDateTime(p.created_at)}</td>
									</tr>);

            })}
						</tbody>
					</table>
				</div>
      }
			<p data-ev-id="ev_6d7053b734" className="border-t border-white/[0.06] px-4 py-3 text-[11px] text-muted-foreground">
				Die Rolle wird bei jeder Anmeldung über die Rollenauswahl und das jeweilige Zugangspasswort festgelegt.
			</p>
		</Card>);

}