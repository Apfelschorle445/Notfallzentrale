import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { CheckCheck, CircleCheck, Clock, FileText, MapPin, Phone, Plus, Trash2, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useData, type Incident } from '@/contexts/DataContext';
import { useActions } from '@/hooks/use-actions';
import { useNow } from '@/hooks/use-now';
import { CATEGORY_META, INCIDENT_STATUS_META, PRIORITY_META, formatDuration, formatTime, incidentLabel, type Category } from '@/lib/constants';
import { suggestVehicles } from '@/lib/suggest';
import { Badge, Button, CategoryBadge, StatusChip } from '@/components/ui';

export function IncidentDetail({ incident, onClose }: {incident: Incident;onClose?: () => void;}) {
  const { isDispatcher } = useAuth();
  const { vehicles, assignments, logs, nodes, edges } = useData();
  const { assignVehicles, unassignVehicle, setIncidentStatus, deleteIncident } = useActions();
  const now = useNow(5000);
  const [picking, setPicking] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);

  const assigned = assignments.filter((a) => a.incident_id === incident.id);
  const assignedIds = useMemo(
    () => new Set(assignments.filter((a) => a.incident_id === incident.id).map((a) => a.vehicle_id)),
    [assignments, incident.id]
  );
  const incidentLogs = logs.filter((l) => l.incident_id === incident.id).slice(0, 12);
  const color = CATEGORY_META[incident.category as Category]?.color;

  const suggestions = useMemo(
    () => picking ? suggestVehicles(vehicles.filter((v) => !assignedIds.has(v.id)), incident, nodes, edges, now) : [],
    [picking, vehicles, assignedIds, incident, nodes, edges, now]
  );

  const alarm = async () => {
    if (await assignVehicles(incident, picked)) {
      setPicked([]);
      setPicking(false);
    }
  };

  const remove = async () => {
    if (window.confirm(`Einsatz ${incidentLabel(incident)} endgültig löschen?`)) {
      if (await deleteIncident(incident)) onClose?.();
    }
  };

  return (
    <div data-ev-id="ev_e3900d2979" className="fade-up flex flex-col gap-4">
			<div data-ev-id="ev_5b776e2faf" className="flex items-start justify-between gap-3">
				<div data-ev-id="ev_bd8d6247c2" className="flex min-w-0 flex-col gap-2">
					<div data-ev-id="ev_f4305bd14d" className="flex flex-wrap items-center gap-1.5">
						<span data-ev-id="ev_11888087c9" className="font-mono text-xs font-bold" style={{ color }}>
							E-{String(incident.incident_no).padStart(4, '0')}
						</span>
						<CategoryBadge category={incident.category} />
						<Badge color={PRIORITY_META[incident.priority]?.color ?? '#fff'}>Prio {PRIORITY_META[incident.priority]?.label}</Badge>
						<Badge color={INCIDENT_STATUS_META[incident.status]?.color ?? '#fff'}>{INCIDENT_STATUS_META[incident.status]?.label}</Badge>
					</div>
					<h3 data-ev-id="ev_541c4c563a" className="text-lg font-bold leading-tight text-balance">{incident.keyword}</h3>
				</div>
				{onClose &&
        <button data-ev-id="ev_648c18d937" onClick={onClose} className="rounded-md p-1 text-muted-foreground hover:bg-white/5 hover:text-foreground" aria-label="Schließen">
						<X className="size-4" />
					</button>
        }
			</div>

			<div data-ev-id="ev_eda99d528d" className="grid grid-cols-2 gap-2 text-xs">
				<div data-ev-id="ev_aebcbd2d81" className="flex items-center gap-1.5 text-muted-foreground">
					<MapPin className="size-3.5 shrink-0" />
					<span data-ev-id="ev_bd3be016d3" className="truncate text-foreground">{incident.location_label || 'Ohne Adresse'}</span>
				</div>
				<div data-ev-id="ev_54b6171adb" className="flex items-center gap-1.5 text-muted-foreground">
					<Clock className="size-3.5 shrink-0" />
					<span data-ev-id="ev_cd9e7caa8d" className="text-foreground">
						{formatTime(incident.created_at)} · {formatDuration(((incident.closed_at ? new Date(incident.closed_at).getTime() : now) - new Date(incident.created_at ?? 0).getTime()) / 1000)}
					</span>
				</div>
				{incident.caller &&
        <div data-ev-id="ev_6db39316cd" className="flex items-center gap-1.5 text-muted-foreground">
						<Phone className="size-3.5 shrink-0" />
						<span data-ev-id="ev_327d63fc6c" className="truncate text-foreground">{incident.caller}</span>
					</div>
        }
			</div>

			{incident.description && <p data-ev-id="ev_42a0d533ff" className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 text-sm text-pretty">{incident.description}</p>}

			<div data-ev-id="ev_c8c4180e32" className="flex flex-col gap-2">
				<div data-ev-id="ev_547c06883e" className="flex items-center justify-between">
					<span data-ev-id="ev_8b9d911899" className="text-xs font-semibold text-muted-foreground">Alarmierte Fahrzeuge ({assigned.length})</span>
					{isDispatcher && incident.status !== 'abgeschlossen' &&
          <Button size="sm" variant={picking ? 'ghost' : 'secondary'} onClick={() => setPicking((p) => !p)}>
							{picking ? <X className="size-3.5" /> : <Plus className="size-3.5" />}
							{picking ? 'Abbrechen' : 'Nachalarmieren'}
						</Button>
          }
				</div>
				{assigned.length === 0 && !picking && <p data-ev-id="ev_4c0dba41f6" className="text-xs text-muted-foreground">Noch keine Fahrzeuge alarmiert.</p>}
				{assigned.map((a) => {
          const v = vehicles.find((x) => x.id === a.vehicle_id);
          if (!v) return null;
          return (
            <div data-ev-id="ev_f24b045c93" key={a.id} className="flex items-center gap-2.5 rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-2">
							<StatusChip status={v.status} size="sm" />
							<div data-ev-id="ev_88fb650750" className="min-w-0 flex-1">
								<p data-ev-id="ev_2151afa000" className="truncate text-sm font-medium">{v.callsign}</p>
								<p data-ev-id="ev_8762eb0f16" className="text-[11px] text-muted-foreground">
									{v.vehicle_type} · alarmiert {formatTime(a.assigned_at)}
								</p>
							</div>
							{a.acknowledged_at ?
              <span data-ev-id="ev_7a5cf91b25" title={`Quittiert ${formatTime(a.acknowledged_at, true)}`} className="text-emerald-400">
									<CheckCheck className="size-4" />
								</span> :

              <span data-ev-id="ev_25537632d8" className="text-[10px] text-muted-foreground">{v.owner_id ? 'nicht quittiert' : 'ohne Besatzung'}</span>
              }
							{isDispatcher && incident.status !== 'abgeschlossen' &&
              <button data-ev-id="ev_525e29f2a7" onClick={() => unassignVehicle(incident, v)} className="text-muted-foreground hover:text-destructive" title="Aus Einsatz entlassen">
									<X className="size-4" />
								</button>
              }
						</div>);

        })}

				{picking &&
        <div data-ev-id="ev_55b4480f83" className="fade-up flex flex-col gap-2 rounded-lg border border-primary/30 bg-primary/5 p-2">
						<div data-ev-id="ev_87b7c9d79f" className="flex max-h-64 flex-col gap-1.5 overflow-y-auto">
							{suggestions.length === 0 && <p data-ev-id="ev_4f655b83e0" className="p-2 text-xs text-muted-foreground">Keine weiteren Fahrzeuge verfügbar.</p>}
							{suggestions.map(({ vehicle: v, eta, free }) => {
              const checked = picked.includes(v.id);
              return (
                <label data-ev-id="ev_db261a85b3" key={v.id} className={`flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 transition ${checked ? 'bg-primary/15' : 'hover:bg-white/5'}`}>
										<input data-ev-id="ev_c138f51a68" type="checkbox" checked={checked} onChange={() => setPicked((s) => checked ? s.filter((x) => x !== v.id) : [...s, v.id])} className="accent-[#ff3b4e]" />
										<StatusChip status={v.status} size="sm" />
										<span data-ev-id="ev_7fea6caeb0" className="min-w-0 flex-1 truncate text-sm">
											{v.callsign} <span data-ev-id="ev_f394daf468" className="text-[11px] text-muted-foreground">{v.vehicle_type}</span>
										</span>
										{!free && <span data-ev-id="ev_df41ab707e" className="text-[10px] text-rd">gebunden</span>}
										<span data-ev-id="ev_c6e1bc3cc8" className="font-mono text-[11px] text-muted-foreground">{formatDuration(eta)}</span>
									</label>);

            })}
						</div>
						<Button variant="primary" size="sm" disabled={!picked.length} onClick={alarm}>
							{picked.length} Fahrzeug(e) alarmieren
						</Button>
					</div>
        }
			</div>

			{incidentLogs.length > 0 &&
      <div data-ev-id="ev_f9e2bcbeb1" className="flex flex-col gap-1.5">
					<span data-ev-id="ev_0464281290" className="text-xs font-semibold text-muted-foreground">Einsatztagebuch</span>
					<div data-ev-id="ev_7fb86e985e" className="flex flex-col gap-1 border-l border-white/10 pl-3">
						{incidentLogs.map((l) =>
          <p data-ev-id="ev_d05cfd51f0" key={l.id} className="text-[11px] text-muted-foreground">
								<span data-ev-id="ev_051989b978" className="font-mono text-foreground/70">{formatTime(l.created_at)}</span> {l.message}
							</p>
          )}
					</div>
				</div>
      }

			<div data-ev-id="ev_70acfbf28e" className="flex flex-wrap gap-2 border-t border-white/[0.06] pt-4">
				<Link data-ev-id="ev_7369bc9061" to={`/berichte?einsatz=${incident.id}`}>
					<Button size="sm" variant="secondary">
						<FileText className="size-3.5" />
						Bericht
					</Button>
				</Link>
				{isDispatcher && incident.status !== 'abgeschlossen' &&
        <Button size="sm" variant="accent" onClick={() => setIncidentStatus(incident, 'abgeschlossen')}>
						<CircleCheck className="size-3.5" />
						Abschließen
					</Button>
        }
				{isDispatcher && incident.status === 'abgeschlossen' &&
        <Button size="sm" variant="secondary" onClick={() => setIncidentStatus(incident, 'laufend')}>
						Wieder eröffnen
					</Button>
        }
				{isDispatcher &&
        <Button size="sm" variant="danger" onClick={remove} className="ml-auto">
						<Trash2 className="size-3.5" />
					</Button>
        }
			</div>
		</div>);

}