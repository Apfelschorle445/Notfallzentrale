import { useState } from 'react';
import { Navigation, Pencil, Trash2, UserRound, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useData, type Vehicle } from '@/contexts/DataContext';
import { useActions } from '@/hooks/use-actions';
import { useNow } from '@/hooks/use-now';
import { CATEGORY_META, STATUS_META, formatDuration, formatTime, incidentLabel, type Category } from '@/lib/constants';
import { routeProgress } from '@/lib/routing';
import { StatusPad } from '@/components/StatusPad';
import { VehicleForm } from '@/components/VehicleForm';
import { Button, CategoryBadge, StatusChip } from '@/components/ui';

export function VehicleDetail({ vehicle, onClose }: {vehicle: Vehicle;onClose?: () => void;}) {
  const { user, isDispatcher } = useAuth();
  const { profiles, incidents, locations } = useData();
  const { deleteVehicle } = useActions();
  const now = useNow(1000);
  const [editing, setEditing] = useState(false);

  const canEdit = isDispatcher || vehicle.owner_id === user?.id;
  const owner = profiles.find((p) => p.id === vehicle.owner_id);
  const incident = incidents.find((i) => i.id === vehicle.current_incident_id);
  const station = locations.find((l) => l.id === vehicle.station_id);
  const prog = routeProgress(vehicle, now);
  const meta = STATUS_META[vehicle.status];

  const remove = async () => {
    if (window.confirm(`Fahrzeug ${vehicle.callsign} wirklich löschen?`)) {
      if (await deleteVehicle(vehicle)) onClose?.();
    }
  };

  return (
    <div data-ev-id="ev_ebe0100bad" className="fade-up flex flex-col gap-4">
			<div data-ev-id="ev_970459eebd" className="flex items-start gap-3">
				<StatusChip status={vehicle.status} size="lg" />
				<div data-ev-id="ev_4c31ab1501" className="min-w-0 flex-1">
					<h3 data-ev-id="ev_037115b505" className="truncate text-lg font-bold leading-tight">{vehicle.callsign}</h3>
					<p data-ev-id="ev_e07c863827" className="text-xs" style={{ color: meta?.color }}>
						{meta?.label} · seit {formatTime(vehicle.status_changed_at)}
					</p>
					<div data-ev-id="ev_8db224ab8d" className="mt-1.5 flex flex-wrap gap-1.5">
						<CategoryBadge category={vehicle.category} />
						<span data-ev-id="ev_471410681c" className="text-[11px] text-muted-foreground">{vehicle.vehicle_type}</span>
					</div>
				</div>
				{onClose &&
        <button data-ev-id="ev_809961e2ea" onClick={onClose} className="rounded-md p-1 text-muted-foreground hover:bg-white/5 hover:text-foreground" aria-label="Schließen">
						<X className="size-4" />
					</button>
        }
			</div>

			{prog && !prog.arrived &&
      <div data-ev-id="ev_c273541954" className="flex flex-col gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
					<div data-ev-id="ev_8ff202b179" className="flex items-center justify-between text-xs">
						<span data-ev-id="ev_b00d5d185d" className="flex min-w-0 items-center gap-1.5">
							<Navigation className="size-3.5 shrink-0" style={{ color: meta?.color }} />
							<span data-ev-id="ev_c4bab9ac4f" className="truncate">{vehicle.target_label}</span>
						</span>
						<span data-ev-id="ev_d738925921" className="font-mono font-bold">ETA {formatDuration(prog.remaining)}</span>
					</div>
					<div data-ev-id="ev_5fc027b659" className="h-1.5 overflow-hidden rounded-full bg-white/5">
						<div data-ev-id="ev_fd514571c4" className="h-full rounded-full transition-all duration-1000 ease-linear" style={{ width: `${prog.fraction * 100}%`, backgroundColor: meta?.color, boxShadow: `0 0 10px ${meta?.color}` }} />
					</div>
				</div>
      }
			{prog?.arrived && <p data-ev-id="ev_863cfc7842" className="text-xs text-emerald-400">Ziel erreicht: {vehicle.target_label}</p>}

			<div data-ev-id="ev_5d44c5d2fe" className="grid grid-cols-2 gap-2 text-xs">
				<div data-ev-id="ev_47dbd0610c" className="rounded-md bg-white/[0.03] p-2">
					<p data-ev-id="ev_201444f180" className="text-muted-foreground">Besatzung</p>
					<p data-ev-id="ev_3820c8b99a" className="mt-0.5 flex items-center gap-1 truncate font-medium">
						<UserRound className="size-3" />
						{owner?.roblox_name ?? '–'} <span data-ev-id="ev_d6cf625f0e" className="text-muted-foreground">({vehicle.crew_count})</span>
					</p>
				</div>
				<div data-ev-id="ev_4dcb489c46" className="rounded-md bg-white/[0.03] p-2">
					<p data-ev-id="ev_1faaf55b1b" className="text-muted-foreground">Wache</p>
					<p data-ev-id="ev_8e2f56a360" className="mt-0.5 truncate font-medium">{station?.name ?? '–'}</p>
				</div>
				<div data-ev-id="ev_dea27a15ae" className="col-span-2 rounded-md bg-white/[0.03] p-2">
					<p data-ev-id="ev_82f5a2a2e4" className="text-muted-foreground">Einsatz</p>
					<p data-ev-id="ev_b697acd1df" className="mt-0.5 truncate font-medium" style={{ color: incident ? CATEGORY_META[incident.category as Category]?.color : undefined }}>
						{incident ? incidentLabel(incident) : 'Kein Einsatz'}
					</p>
				</div>
			</div>
			{vehicle.notes && <p data-ev-id="ev_c527ce8981" className="text-xs text-muted-foreground text-pretty">{vehicle.notes}</p>}

			{canEdit &&
      <>
					<StatusPad vehicle={vehicle} compact />
					<div data-ev-id="ev_ab32a3b1e2" className="flex gap-2">
						<Button size="sm" variant="secondary" onClick={() => setEditing(true)}>
							<Pencil className="size-3.5" />
							Bearbeiten
						</Button>
						<Button size="sm" variant="danger" onClick={remove}>
							<Trash2 className="size-3.5" />
							Löschen
						</Button>
					</div>
				</>
      }
			<VehicleForm open={editing} onClose={() => setEditing(false)} vehicle={vehicle} />
		</div>);

}