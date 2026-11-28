import { useMemo, useState } from 'react';
import { Activity, Flame, HeartPulse, Plus, Shield, Siren, Truck } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useData, type Incident, type Vehicle } from '@/contexts/DataContext';
import { CATEGORY_IDS, CATEGORY_META, FREE_STATUSES, STATUS_META, formatTime, type Category } from '@/lib/constants';
import type { Pt } from '@/lib/routing';
import { IncidentDetail } from '@/components/IncidentDetail';
import { IncidentForm } from '@/components/IncidentForm';
import { MapView } from '@/components/MapView';
import { VehicleDetail } from '@/components/VehicleDetail';
import { Button, Card, CardHeader, EmptyState, Spinner, StatusChip } from '@/components/ui';

const CAT_ICONS = { feuerwehr: Flame, rettungsdienst: HeartPulse, polizei: Shield };

export default function Dashboard() {
  const { isDispatcher } = useAuth();
  const { ready, vehicles, incidents } = useData();
  const [filter, setFilter] = useState<Category[]>([...CATEGORY_IDS]);
  const [selVehicle, setSelVehicle] = useState<string | null>(null);
  const [selIncident, setSelIncident] = useState<string | null>(null);
  const [newPoint, setNewPoint] = useState<Pt | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const active = incidents.filter((i) => i.status !== 'abgeschlossen');
  const vehicle = vehicles.find((v) => v.id === selVehicle);
  const incident = incidents.find((i) => i.id === selIncident);

  const stats = useMemo(
    () => [
    { label: 'Aktive Einsätze', value: active.length, icon: Siren, color: '#ff3b4e' },
    { label: 'Fahrzeuge frei', value: vehicles.filter((v) => FREE_STATUSES.includes(v.status)).length, icon: Truck, color: '#22c55e' },
    { label: 'Im Einsatz', value: vehicles.filter((v) => [3, 4, 7, 8].includes(v.status)).length, icon: Activity, color: '#eab308' },
    { label: 'Sprechwünsche', value: vehicles.filter((v) => v.status === 5 || v.status === 0).length, icon: Siren, color: '#f97316' }],

    [active.length, vehicles]
  );

  const selectVehicle = (v: Vehicle) => {
    setSelVehicle(v.id);
    setSelIncident(null);
  };
  const selectIncident = (i: Incident) => {
    setSelIncident(i.id);
    setSelVehicle(null);
  };

  if (!ready) {
    return (
      <div data-ev-id="ev_f98f1c6849" className="flex h-[60vh] items-center justify-center">
				<Spinner className="size-8" />
			</div>);

  }

  const sortedVehicles = [...vehicles].
  filter((v) => filter.includes(v.category as Category)).
  sort((a, b) => {
    const rank = (s: number) => s === 0 ? -2 : s === 5 ? -1 : s;
    return rank(a.status) - rank(b.status) || a.callsign.localeCompare(b.callsign);
  });

  return (
    <div data-ev-id="ev_402827478c" className="flex flex-col gap-5">
			<div data-ev-id="ev_79599592b8" className="flex flex-wrap items-end justify-between gap-4">
				<div data-ev-id="ev_f5a3e4ac48">
					<h1 data-ev-id="ev_da15ae809e" className="text-2xl font-bold">Lagekarte</h1>
					<p data-ev-id="ev_f51fd87351" className="text-sm text-muted-foreground">{isDispatcher ? 'Klicke auf die Karte, um einen Einsatz am Ort anzulegen.' : 'Live-Übersicht aller Fahrzeuge und Einsätze.'}</p>
				</div>
				<div data-ev-id="ev_360d9f5db2" className="flex flex-wrap items-center gap-2">
					{CATEGORY_IDS.map((c) => {
            const Icon = CAT_ICONS[c];
            const on = filter.includes(c);
            const meta = CATEGORY_META[c];
            return (
              <button data-ev-id="ev_28a93d543a"
              key={c}
              onClick={() => setFilter((f) => on ? f.filter((x) => x !== c) : [...f, c])}
              className="flex h-9 items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition"
              style={{ borderColor: on ? `${meta.color}66` : '#ffffff12', color: on ? meta.color : '#5b6680', backgroundColor: on ? `${meta.color}14` : 'transparent' }}>
                
								<Icon className="size-3.5" />
								{meta.label}
							</button>);

          })}
					{isDispatcher &&
          <Button
            variant="primary"
            onClick={() => {
              setNewPoint(null);
              setFormOpen(true);
            }}>
            
							<Plus className="size-4" />
							Neuer Einsatz
						</Button>
          }
				</div>
			</div>

			<div data-ev-id="ev_8518f1e63c" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
				{stats.map(({ label, value, icon: Icon, color }) =>
        <Card key={label} className="group relative overflow-hidden p-4 transition hover:border-white/10">
						<div data-ev-id="ev_9b9be0ea5d" className="pointer-events-none absolute -right-6 -top-6 size-24 rounded-full opacity-20 blur-2xl transition group-hover:opacity-40" style={{ backgroundColor: color }} />
						<div data-ev-id="ev_c4a5777f0e" className="relative flex items-center justify-between">
							<span data-ev-id="ev_f53ab8fd11" className="text-xs text-muted-foreground">{label}</span>
							<Icon className="size-4" style={{ color }} />
						</div>
						<p data-ev-id="ev_47f5805134" className="relative mt-2 font-mono text-3xl font-bold tabular-nums">{value}</p>
					</Card>
        )}
			</div>

			<div data-ev-id="ev_5d6831e68e" className="grid gap-5 xl:grid-cols-[1fr_360px]">
				<div data-ev-id="ev_cb8aece443" className="flex flex-col gap-5">
					<MapView
            categoryFilter={filter}
            selectedVehicleId={selVehicle}
            selectedIncidentId={selIncident}
            onVehicleClick={selectVehicle}
            onIncidentClick={selectIncident}
            onMapClick={
            isDispatcher ?
            (p) => {
              setNewPoint(p);
              setFormOpen(true);
            } :
            undefined
            } />
          

					<Card>
						<CardHeader title={`Aktive Einsätze (${active.length})`} icon={<Siren className="size-4" />} />
						{active.length === 0 ?
            <EmptyState icon={<Siren className="size-5" />} title="Keine aktiven Einsätze" text="Ruhige Lage. Neue Einsätze erscheinen hier live." /> :

            <div data-ev-id="ev_5f578e50cb" className="grid gap-2 p-3 sm:grid-cols-2">
								{active.map((i) => {
                const c = CATEGORY_META[i.category as Category];
                return (
                  <button data-ev-id="ev_ddf1ec312e"
                  key={i.id}
                  onClick={() => selectIncident(i)}
                  className={`flex items-center gap-3 rounded-lg border p-3 text-left transition hover:-translate-y-0.5 ${i.id === selIncident ? 'border-white/30 bg-white/[0.06]' : 'border-white/[0.06] bg-white/[0.02] hover:border-white/15'}`}>
                    
											<span data-ev-id="ev_5b4f809478" className="h-10 w-1 rounded-full" style={{ backgroundColor: c.color, boxShadow: `0 0 10px ${c.color}` }} />
											<div data-ev-id="ev_a06883b645" className="min-w-0 flex-1">
												<p data-ev-id="ev_9b2fe7092c" className="truncate text-sm font-semibold">{i.keyword}</p>
												<p data-ev-id="ev_c18bfe9370" className="truncate text-[11px] text-muted-foreground">
													E-{String(i.incident_no).padStart(4, '0')} · {formatTime(i.created_at)} · {i.location_label || 'ohne Adresse'}
												</p>
											</div>
										</button>);

              })}
							</div>
            }
					</Card>
				</div>

				<div data-ev-id="ev_d399f43de5" className="flex flex-col gap-5">
					{(vehicle || incident) &&
          <Card className="p-4">
							{vehicle && <VehicleDetail key={vehicle.id} vehicle={vehicle} onClose={() => setSelVehicle(null)} />}
							{incident && <IncidentDetail key={incident.id} incident={incident} onClose={() => setSelIncident(null)} />}
						</Card>
          }

					<Card>
						<CardHeader title={`Fahrzeuge (${sortedVehicles.length})`} icon={<Truck className="size-4" />} />
						{sortedVehicles.length === 0 ?
            <EmptyState icon={<Truck className="size-5" />} title="Keine Fahrzeuge" text="Lege unter „Fahrzeuge“ das erste Fahrzeug an." /> :

            <div data-ev-id="ev_bc48ffc6b2" className="flex max-h-[560px] flex-col gap-1 overflow-y-auto p-2">
								{sortedVehicles.map((v) =>
              <button data-ev-id="ev_6556d1ba9c"
              key={v.id}
              onClick={() => selectVehicle(v)}
              className={`flex items-center gap-3 rounded-lg px-2.5 py-2 text-left transition ${v.id === selVehicle ? 'bg-white/[0.07]' : 'hover:bg-white/[0.04]'} ${v.status === 0 || v.status === 5 ? 'animate-pulse' : ''}`}>
                
										<StatusChip status={v.status} size="sm" />
										<div data-ev-id="ev_92b8af6057" className="min-w-0 flex-1">
											<p data-ev-id="ev_6a7cc8b15c" className="truncate text-sm font-medium">{v.callsign}</p>
											<p data-ev-id="ev_f340746d90" className="truncate text-[11px] text-muted-foreground">{STATUS_META[v.status]?.label}</p>
										</div>
										<span data-ev-id="ev_be3fdd89f5" className="size-2 rounded-full" style={{ backgroundColor: CATEGORY_META[v.category as Category]?.color }} />
									</button>
              )}
							</div>
            }
					</Card>
				</div>
			</div>

			<IncidentForm open={formOpen} onClose={() => setFormOpen(false)} initialPoint={newPoint} onCreated={(i) => selectIncident(i)} />
		</div>);

}