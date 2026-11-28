import { useState } from 'react';
import { Pencil, Plus, Search, Trash2, Truck } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useData, type Vehicle } from '@/contexts/DataContext';
import { useActions } from '@/hooks/use-actions';
import { CATEGORY_IDS, CATEGORY_META, STATUS_META, type Category } from '@/lib/constants';
import { StatusPad } from '@/components/StatusPad';
import { VehicleForm } from '@/components/VehicleForm';
import { Button, Card, CategoryBadge, EmptyState, Input, Modal, StatusChip } from '@/components/ui';

export default function Vehicles() {
  const { user, isDispatcher } = useAuth();
  const { vehicles, profiles, locations } = useData();
  const { deleteVehicle } = useActions();
  const [cat, setCat] = useState<Category | 'alle'>('alle');
  const [q, setQ] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [statusFor, setStatusFor] = useState<string | null>(null);

  const list = vehicles.filter(
    (v) => (cat === 'alle' || v.category === cat) && `${v.callsign} ${v.vehicle_type}`.toLowerCase().includes(q.toLowerCase())
  );
  const statusVehicle = vehicles.find((v) => v.id === statusFor);

  const remove = async (v: Vehicle) => {
    if (window.confirm(`Fahrzeug ${v.callsign} wirklich löschen?`)) await deleteVehicle(v);
  };

  return (
    <div data-ev-id="ev_fae313eb97" className="flex flex-col gap-5">
			<div data-ev-id="ev_b97f50f1e7" className="flex flex-wrap items-end justify-between gap-4">
				<div data-ev-id="ev_39659ffa1f">
					<h1 data-ev-id="ev_1efded9134" className="text-2xl font-bold">Fahrzeuge</h1>
					<p data-ev-id="ev_17d7325e47" className="text-sm text-muted-foreground">
						{isDispatcher ? 'Alle Fahrzeuge verwalten, Status setzen und Besatzungen zuteilen.' : 'Du kannst eigene Fahrzeuge anlegen, bearbeiten und löschen.'}
					</p>
				</div>
				<Button
          variant="primary"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}>
          
					<Plus className="size-4" />
					Fahrzeug anlegen
				</Button>
			</div>

			<div data-ev-id="ev_ec0ca9de4e" className="flex flex-wrap items-center gap-2">
				<div data-ev-id="ev_4c2cc6fa0d" className="relative w-full sm:w-64">
					<Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
					<Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Suchen …" className="pl-9" />
				</div>
				{(['alle', ...CATEGORY_IDS] as const).map((c) => {
          const color = c === 'alle' ? '#e7edf7' : CATEGORY_META[c].color;
          const on = cat === c;
          return (
            <button data-ev-id="ev_11d4a028a5"
            key={c}
            onClick={() => setCat(c)}
            className="h-10 rounded-md border px-3 text-xs font-medium transition"
            style={{ borderColor: on ? `${color}66` : '#ffffff12', color: on ? color : '#8593ad', backgroundColor: on ? `${color}14` : 'transparent' }}>
              
							{c === 'alle' ? 'Alle' : CATEGORY_META[c].label}
						</button>);

        })}
			</div>

			{list.length === 0 ?
      <Card>
					<EmptyState icon={<Truck className="size-5" />} title="Keine Fahrzeuge gefunden" />
				</Card> :

      <div data-ev-id="ev_e1c5694454" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
					{list.map((v) => {
          const canEdit = isDispatcher || v.owner_id === user?.id;
          const owner = profiles.find((p) => p.id === v.owner_id);
          const station = locations.find((l) => l.id === v.station_id);
          const color = CATEGORY_META[v.category as Category]?.color;
          return (
            <Card key={v.id} className="group relative overflow-hidden p-4 transition hover:-translate-y-0.5 hover:border-white/12">
								<div data-ev-id="ev_93b4b6e544" className="absolute inset-x-0 top-0 h-0.5" style={{ backgroundColor: color, boxShadow: `0 0 16px ${color}` }} />
								<div data-ev-id="ev_5588b330a7" className="flex items-start gap-3">
									<button data-ev-id="ev_953e43a3b0" onClick={() => canEdit && setStatusFor(v.id)} disabled={!canEdit} title={canEdit ? 'Status ändern' : undefined}>
										<StatusChip status={v.status} size="md" />
									</button>
									<div data-ev-id="ev_b7e4a6cbc9" className="min-w-0 flex-1">
										<p data-ev-id="ev_c41514085f" className="truncate font-semibold">{v.callsign}</p>
										<p data-ev-id="ev_7119ba5e24" className="truncate text-xs text-muted-foreground">{STATUS_META[v.status]?.label}</p>
									</div>
									<CategoryBadge category={v.category} />
								</div>
								<div data-ev-id="ev_10d7ef7f77" className="mt-3 grid grid-cols-3 gap-2 text-[11px]">
									<div data-ev-id="ev_38dee9bf7f">
										<p data-ev-id="ev_d5639d79b5" className="text-muted-foreground">Typ</p>
										<p data-ev-id="ev_2a58d43c7f" className="truncate font-medium">{v.vehicle_type || '–'}</p>
									</div>
									<div data-ev-id="ev_c4c30ff7f3">
										<p data-ev-id="ev_ce32f9ca8a" className="text-muted-foreground">Besatzung</p>
										<p data-ev-id="ev_13943d73d5" className="truncate font-medium">{owner?.roblox_name ?? '–'}</p>
									</div>
									<div data-ev-id="ev_859aa5f216">
										<p data-ev-id="ev_f59aa5fd52" className="text-muted-foreground">Wache</p>
										<p data-ev-id="ev_000fbc5773" className="truncate font-medium">{station?.name ?? '–'}</p>
									</div>
								</div>
								{canEdit &&
              <div data-ev-id="ev_3e35cf13c6" className="mt-4 flex gap-2">
										<Button size="sm" variant="secondary" className="flex-1" onClick={() => setStatusFor(v.id)}>
											Status
										</Button>
										<Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setEditing(v);
                    setFormOpen(true);
                  }}
                  aria-label="Bearbeiten">
                  
											<Pencil className="size-3.5" />
										</Button>
										<Button size="sm" variant="danger" onClick={() => remove(v)} aria-label="Löschen">
											<Trash2 className="size-3.5" />
										</Button>
									</div>
              }
							</Card>);

        })}
				</div>
      }

			<VehicleForm open={formOpen} onClose={() => setFormOpen(false)} vehicle={editing} />
			<Modal open={!!statusVehicle} onClose={() => setStatusFor(null)} title={`Status – ${statusVehicle?.callsign ?? ''}`}>
				{statusVehicle && <StatusPad vehicle={statusVehicle} />}
			</Modal>
		</div>);

}