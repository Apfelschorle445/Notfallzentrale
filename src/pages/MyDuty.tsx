import { useEffect, useState } from 'react';
import { BellRing, Check, MapPin, Navigation, Plus, Radio, Send, Truck } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { useActions } from '@/hooks/use-actions';
import { useNow } from '@/hooks/use-now';
import { CATEGORY_META, STATUS_META, formatDateTime, formatDuration, incidentLabel, type Category } from '@/lib/constants';
import { routeProgress } from '@/lib/routing';
import { MapView } from '@/components/MapView';
import { StatusPad } from '@/components/StatusPad';
import { VehicleForm } from '@/components/VehicleForm';
import { Button, Card, CardHeader, CategoryBadge, EmptyState, Input, StatusChip } from '@/components/ui';

export default function MyDuty() {
  const { user, profile } = useAuth();
  const { vehicles, incidents, pager, ranks } = useData();
  const { acknowledgePager, addLog } = useActions();
  const now = useNow(1000);
  const mine = vehicles.filter((v) => v.owner_id === user?.id);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [radio, setRadio] = useState('');

  useEffect(() => {
    if (!activeId && mine.length) setActiveId(mine[0].id);
    if (activeId && !mine.some((v) => v.id === activeId)) setActiveId(mine[0]?.id ?? null);
  }, [mine, activeId]);

  const vehicle = mine.find((v) => v.id === activeId);
  const incident = incidents.find((i) => i.id === vehicle?.current_incident_id);
  const prog = vehicle ? routeProgress(vehicle, now) : null;
  const rank = ranks.find((r) => r.id === profile?.rank_id);

  const sendRadio = async () => {
    if (!radio.trim() || !vehicle) return;
    await addLog(`${vehicle.callsign}: ${radio.trim()}`, { vehicleId: vehicle.id, incidentId: vehicle.current_incident_id, kind: 'info' });
    setRadio('');
  };

  return (
    <div data-ev-id="ev_cefe444182" className="flex flex-col gap-5">
			<div data-ev-id="ev_4befcfe011" className="flex flex-wrap items-end justify-between gap-4">
				<div data-ev-id="ev_41d6caa6a3">
					<h1 data-ev-id="ev_2b5cb3b1fa" className="text-2xl font-bold">Mein Dienst</h1>
					<p data-ev-id="ev_0c66d11847" className="text-sm text-muted-foreground">
						{profile?.roblox_name} · {rank?.name ?? 'Ohne Rang'} · {CATEGORY_META[profile?.category as Category ?? 'feuerwehr']?.label}
					</p>
				</div>
				<Button variant="primary" onClick={() => setFormOpen(true)}>
					<Plus className="size-4" />
					Eigenes Fahrzeug
				</Button>
			</div>

			{mine.length === 0 ?
      <Card>
					<EmptyState icon={<Truck className="size-5" />} title="Du besetzt noch kein Fahrzeug" text="Lege dein eigenes Fahrzeug an oder lass dich von der Leitstelle einem Fahrzeug zuteilen." />
				</Card> :

      <>
					{mine.length > 1 &&
        <div data-ev-id="ev_302fdd8449" className="flex gap-2 overflow-x-auto pb-1">
							{mine.map((v) =>
          <button data-ev-id="ev_d550a5f935"
          key={v.id}
          onClick={() => setActiveId(v.id)}
          className={`flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-sm transition ${v.id === activeId ? 'border-primary/50 bg-primary/10' : 'border-white/[0.06] bg-white/[0.02] hover:border-white/15'}`}>
            
									<StatusChip status={v.status} size="sm" />
									{v.callsign}
								</button>
          )}
						</div>
        }

					{vehicle &&
        <div data-ev-id="ev_17ac96c344" className="grid gap-5 xl:grid-cols-[420px_1fr]">
							<div data-ev-id="ev_e7957aaa57" className="flex flex-col gap-5">
								<Card className="relative overflow-hidden p-5">
									<div data-ev-id="ev_06af1aaf48" className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full opacity-25 blur-3xl" style={{ backgroundColor: STATUS_META[vehicle.status]?.color }} />
									<div data-ev-id="ev_7495588167" className="relative flex items-center gap-4">
										<StatusChip status={vehicle.status} size="lg" />
										<div data-ev-id="ev_983aae84c0" className="min-w-0">
											<h2 data-ev-id="ev_0700d8d4cc" className="truncate text-xl font-bold">{vehicle.callsign}</h2>
											<p data-ev-id="ev_d9d9ce37bf" className="text-sm" style={{ color: STATUS_META[vehicle.status]?.color }}>
												{STATUS_META[vehicle.status]?.label}
											</p>
											<div data-ev-id="ev_0298d7caf2" className="mt-1 flex items-center gap-2">
												<CategoryBadge category={vehicle.category} />
												<span data-ev-id="ev_6521734834" className="text-xs text-muted-foreground">{vehicle.vehicle_type}</span>
											</div>
										</div>
									</div>
									<div data-ev-id="ev_4791ee0433" className="relative mt-5">
										<StatusPad vehicle={vehicle} />
									</div>
								</Card>

								<Card>
									<CardHeader title="Funkspruch an Leitstelle" icon={<Radio className="size-4" />} />
									<form data-ev-id="ev_a645a7dac7"
              className="flex gap-2 p-4"
              onSubmit={(e) => {
                e.preventDefault();
                void sendRadio();
              }}>
                
										<Input value={radio} onChange={(e) => setRadio(e.target.value)} placeholder="z. B. Lage unter Kontrolle, 1 Patient" />
										<Button type="submit" variant="accent" disabled={!radio.trim()} aria-label="Senden">
											<Send className="size-4" />
										</Button>
									</form>
								</Card>
							</div>

							<div data-ev-id="ev_d55e20fa8e" className="flex flex-col gap-5">
								{incident ?
            <Card className="border-primary/30 p-4">
										<div data-ev-id="ev_2ee118221f" className="flex flex-wrap items-start justify-between gap-3">
											<div data-ev-id="ev_b88b37d5f2" className="min-w-0">
												<p data-ev-id="ev_cbf501d973" className="text-xs font-semibold text-primary">Aktueller Einsatz</p>
												<p data-ev-id="ev_d1bcb0d82c" className="text-lg font-bold text-balance">{incidentLabel(incident)}</p>
												<p data-ev-id="ev_556b95c407" className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
													<MapPin className="size-3.5" />
													{incident.location_label || 'Ort auf Karte markiert'}
												</p>
												{incident.description && <p data-ev-id="ev_8582085831" className="mt-2 text-sm text-pretty">{incident.description}</p>}
											</div>
											{prog && !prog.arrived &&
                <div data-ev-id="ev_0f6ee5ea3a" className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2 text-right">
													<p data-ev-id="ev_f1a9153c92" className="text-[11px] text-muted-foreground">Ankunft in</p>
													<p data-ev-id="ev_4d91906d21" className="font-mono text-2xl font-bold">{formatDuration(prog.remaining)}</p>
												</div>
                }
										</div>
									</Card> :

            prog &&
            !prog.arrived &&
            <Card className="flex items-center justify-between gap-3 p-4">
											<span data-ev-id="ev_4565e32dd9" className="flex items-center gap-2 text-sm">
												<Navigation className="size-4 text-accent" />
												{vehicle.target_label}
											</span>
											<span data-ev-id="ev_786ccdf600" className="font-mono text-lg font-bold">{formatDuration(prog.remaining)}</span>
										</Card>

            }
								<MapView selectedVehicleId={vehicle.id} onlyIncidentId={incident?.id ?? '__none__'} />
							</div>
						</div>
        }
				</>
      }

			<Card>
				<CardHeader title="Pager-Verlauf" icon={<BellRing className="size-4" />} />
				{pager.length === 0 ?
        <EmptyState icon={<BellRing className="size-5" />} title="Keine Meldungen" text="Alarmierungen und Durchsagen der Leitstelle erscheinen hier." /> :

        <div data-ev-id="ev_b32d7c0dbc" className="flex flex-col divide-y divide-white/[0.05]">
						{pager.map((m) =>
          <div data-ev-id="ev_67bf251781" key={m.id} className="flex items-start gap-3 px-4 py-3">
								<span data-ev-id="ev_025912ce23" className={`mt-1.5 size-2 shrink-0 rounded-full ${m.read_at ? 'bg-white/20' : 'bg-primary shadow-[0_0_8px_#ff3b4e]'}`} />
								<div data-ev-id="ev_8d73c40c2d" className="min-w-0 flex-1">
									<p data-ev-id="ev_6f673aac01" className="text-sm font-semibold">{m.title}</p>
									{m.body && <p data-ev-id="ev_4735ee4b01" className="text-xs text-muted-foreground text-pretty">{m.body}</p>}
									<p data-ev-id="ev_6f05510dc2" className="mt-1 font-mono text-[10px] text-muted-foreground">{formatDateTime(m.created_at)}</p>
								</div>
								{!m.read_at &&
            <Button size="sm" variant="secondary" onClick={() => acknowledgePager(m)}>
										<Check className="size-3.5" />
										Quittieren
									</Button>
            }
							</div>
          )}
					</div>
        }
			</Card>

			<VehicleForm open={formOpen} onClose={() => setFormOpen(false)} />
		</div>);

}