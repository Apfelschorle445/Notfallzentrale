import { useState } from 'react';
import { Plus, Search, Siren } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { CATEGORY_META, INCIDENT_STATUS_META, PRIORITY_META, formatDateTime, type Category } from '@/lib/constants';
import { IncidentDetail } from '@/components/IncidentDetail';
import { IncidentForm } from '@/components/IncidentForm';
import { MapView } from '@/components/MapView';
import { Badge, Button, Card, EmptyState, Input } from '@/components/ui';

const TABS = [
{ id: 'aktiv', label: 'Aktiv' },
{ id: 'abgeschlossen', label: 'Abgeschlossen' },
{ id: 'alle', label: 'Alle' }] as
const;

export default function Incidents() {
  const { isDispatcher } = useAuth();
  const { incidents, assignments } = useData();
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('aktiv');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const list = incidents.filter((i) => {
    if (tab === 'aktiv' && i.status === 'abgeschlossen') return false;
    if (tab === 'abgeschlossen' && i.status !== 'abgeschlossen') return false;
    return `${i.keyword} ${i.location_label} ${i.incident_no}`.toLowerCase().includes(q.toLowerCase());
  });
  const selected = incidents.find((i) => i.id === sel);

  return (
    <div data-ev-id="ev_d9c08e3413" className="flex flex-col gap-5">
			<div data-ev-id="ev_f137d6c03e" className="flex flex-wrap items-end justify-between gap-4">
				<div data-ev-id="ev_51003355b9">
					<h1 data-ev-id="ev_8c2143ff63" className="text-2xl font-bold">Einsätze</h1>
					<p data-ev-id="ev_71520772da" className="text-sm text-muted-foreground">Übersicht aller laufenden und vergangenen Einsätze.</p>
				</div>
				{isDispatcher &&
        <Button variant="primary" onClick={() => setFormOpen(true)}>
						<Plus className="size-4" />
						Neuer Einsatz
					</Button>
        }
			</div>

			<div data-ev-id="ev_8887a91c19" className="flex flex-wrap items-center gap-2">
				<div data-ev-id="ev_5a210e5c44" className="flex rounded-lg border border-white/[0.06] bg-white/[0.02] p-1">
					{TABS.map((t) =>
          <button data-ev-id="ev_4e72163bdf"
          key={t.id}
          onClick={() => setTab(t.id)}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${tab === t.id ? 'bg-white/10 text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
            
							{t.label}
						</button>
          )}
				</div>
				<div data-ev-id="ev_d395689d79" className="relative w-full sm:w-64">
					<Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
					<Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Stichwort, Ort, Nummer …" className="pl-9" />
				</div>
			</div>

			<div data-ev-id="ev_076688d057" className="grid gap-5 xl:grid-cols-[1fr_400px]">
				<Card className="overflow-hidden">
					{list.length === 0 ?
          <EmptyState icon={<Siren className="size-5" />} title="Keine Einsätze" /> :

          <div data-ev-id="ev_b2723c72f4" className="overflow-x-auto">
							<table data-ev-id="ev_95ee00a5a5" className="w-full min-w-[640px] text-sm">
								<thead data-ev-id="ev_086fb5401a">
									<tr data-ev-id="ev_e89e64d48d" className="border-b border-white/[0.06] text-left text-[11px] text-muted-foreground">
										<th data-ev-id="ev_6d4df09ec8" className="px-4 py-3 font-medium">Nr.</th>
										<th data-ev-id="ev_23fac2e47b" className="px-4 py-3 font-medium">Stichwort</th>
										<th data-ev-id="ev_a9fb4f37a7" className="px-4 py-3 font-medium">Ort</th>
										<th data-ev-id="ev_f57db98e3a" className="px-4 py-3 font-medium">Fzg.</th>
										<th data-ev-id="ev_83bd38c5ec" className="px-4 py-3 font-medium">Status</th>
										<th data-ev-id="ev_aed8d76264" className="px-4 py-3 font-medium">Eröffnet</th>
									</tr>
								</thead>
								<tbody data-ev-id="ev_58e6ab18ff">
									{list.map((i) => {
                  const c = CATEGORY_META[i.category as Category];
                  return (
                    <tr data-ev-id="ev_cc9710d3cc"
                    key={i.id}
                    onClick={() => setSel(i.id)}
                    className={`cursor-pointer border-b border-white/[0.04] transition ${sel === i.id ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'}`}>
                      
												<td data-ev-id="ev_70b5703466" className="px-4 py-3 font-mono text-xs font-bold" style={{ color: c.color }}>
													E-{String(i.incident_no).padStart(4, '0')}
												</td>
												<td data-ev-id="ev_3ba694cd91" className="px-4 py-3">
													<div data-ev-id="ev_a8807ad0aa" className="flex items-center gap-2">
														<span data-ev-id="ev_62e036d27e" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: PRIORITY_META[i.priority]?.color }} title={`Priorität ${PRIORITY_META[i.priority]?.label}`} />
														<span data-ev-id="ev_bf8e6824e6" className="font-medium">{i.keyword}</span>
													</div>
												</td>
												<td data-ev-id="ev_6b80b84902" className="max-w-40 truncate px-4 py-3 text-muted-foreground">{i.location_label || '–'}</td>
												<td data-ev-id="ev_3363b7dd0b" className="px-4 py-3 font-mono">{assignments.filter((a) => a.incident_id === i.id).length}</td>
												<td data-ev-id="ev_394dd4a522" className="px-4 py-3">
													<Badge color={INCIDENT_STATUS_META[i.status]?.color ?? '#fff'}>{INCIDENT_STATUS_META[i.status]?.label}</Badge>
												</td>
												<td data-ev-id="ev_074bd349b8" className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted-foreground">{formatDateTime(i.created_at)}</td>
											</tr>);

                })}
								</tbody>
							</table>
						</div>
          }
				</Card>

				<div data-ev-id="ev_e14eb075ba" className="flex flex-col gap-4">
					{selected ?
          <>
							<MapView onlyIncidentId={selected.id} selectedIncidentId={selected.id} />
							<Card className="p-4">
								<IncidentDetail key={selected.id} incident={selected} onClose={() => setSel(null)} />
							</Card>
						</> :

          <Card>
							<EmptyState icon={<Siren className="size-5" />} title="Einsatz auswählen" text="Wähle links einen Einsatz, um Details, Fahrzeuge und das Einsatztagebuch zu sehen." />
						</Card>
          }
				</div>
			</div>

			<IncidentForm open={formOpen} onClose={() => setFormOpen(false)} onCreated={(i) => setSel(i.id)} />
		</div>);

}