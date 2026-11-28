import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { BellRing, Clock } from 'lucide-react';
import { useData, type Incident } from '@/contexts/DataContext';
import { useActions } from '@/hooks/use-actions';
import { useNow } from '@/hooks/use-now';
import { CATEGORY_IDS, CATEGORY_META, KEYWORDS, PRIORITY_META, formatDuration, type Category } from '@/lib/constants';
import type { Pt } from '@/lib/routing';
import { suggestVehicles } from '@/lib/suggest';
import { MapView } from '@/components/MapView';
import { Button, Field, Input, Modal, Select, StatusChip, Textarea } from '@/components/ui';

export function IncidentForm({
  open,
  onClose,
  initialPoint,
  onCreated





}: {open: boolean;onClose: () => void;initialPoint?: Pt | null;onCreated?: (i: Incident) => void;}) {
  const { vehicles, nodes, edges } = useData();
  const { createIncident, assignVehicles } = useActions();
  const now = useNow(5000);
  const [category, setCategory] = useState<Category>('feuerwehr');
  const [keyword, setKeyword] = useState(KEYWORDS.feuerwehr[0]);
  const [priority, setPriority] = useState(2);
  const [locationLabel, setLocationLabel] = useState('');
  const [caller, setCaller] = useState('');
  const [description, setDescription] = useState('');
  const [point, setPoint] = useState<Pt | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setPoint(initialPoint ?? null);
    setSelected([]);
    setDescription('');
    setCaller('');
    setLocationLabel('');
  }, [open, initialPoint]);

  const suggestions = useMemo(
    () => point ? suggestVehicles(vehicles, point, nodes, edges, now).slice(0, 8) : [],
    [vehicles, point, nodes, edges, now]
  );

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!point) return;
    setSaving(true);
    const incident = await createIncident({
      keyword: keyword.trim() || 'Einsatz',
      category,
      priority,
      description,
      location_label: locationLabel,
      caller,
      x: point.x,
      y: point.y
    });
    if (incident && selected.length) await assignVehicles(incident, selected);
    setSaving(false);
    if (incident) {
      onCreated?.(incident);
      onClose();
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Neuer Einsatz" wide>
			<form data-ev-id="ev_fc4d73000b" onSubmit={submit} className="flex flex-col gap-5">
				<div data-ev-id="ev_ce69ae988d" className="grid grid-cols-3 gap-2">
					{CATEGORY_IDS.map((c) => {
            const meta = CATEGORY_META[c];
            const active = c === category;
            return (
              <button data-ev-id="ev_bdb84baf71"
              type="button"
              key={c}
              onClick={() => {
                setCategory(c);
                setKeyword(KEYWORDS[c][0]);
              }}
              className="rounded-md border px-2 py-2.5 text-xs font-semibold transition"
              style={{
                borderColor: active ? meta.color : '#ffffff14',
                backgroundColor: active ? `${meta.color}22` : 'transparent',
                color: active ? meta.color : '#8593ad',
                boxShadow: active ? `0 0 20px -8px ${meta.color}` : undefined
              }}>
                
								{meta.label}
							</button>);

          })}
				</div>

				<div data-ev-id="ev_b8c1784ff7" className="grid gap-4 sm:grid-cols-2">
					<Field label="Einsatzstichwort">
						<Input list="keywords" value={keyword} onChange={(e) => setKeyword(e.target.value)} required />
						<datalist data-ev-id="ev_e6ff2da486" id="keywords">
							{KEYWORDS[category].map((k) =>
              <option data-ev-id="ev_ee4da8a0f1" key={k} value={k} />
              )}
						</datalist>
					</Field>
					<Field label="Priorität">
						<Select value={priority} onChange={(e) => setPriority(Number(e.target.value))}>
							{[1, 2, 3].map((p) =>
              <option data-ev-id="ev_2b515b5aaf" key={p} value={p}>
									{PRIORITY_META[p].label}
								</option>
              )}
						</Select>
					</Field>
					<Field label="Einsatzort / Adresse">
						<Input value={locationLabel} onChange={(e) => setLocationLabel(e.target.value)} placeholder="z. B. Hauptstraße 12" />
					</Field>
					<Field label="Anrufer">
						<Input value={caller} onChange={(e) => setCaller(e.target.value)} placeholder="Name / Roblox-Name" />
					</Field>
				</div>
				<Field label="Lagemeldung">
					<Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Was ist passiert? Verletzte? Gefahren?" />
				</Field>

				<div data-ev-id="ev_011cf6fc82" className="flex flex-col gap-2">
					<div data-ev-id="ev_81e9f53281" className="flex items-center justify-between">
						<span data-ev-id="ev_2dde32bcbf" className="text-xs font-medium text-muted-foreground">Einsatzort auf der Karte anklicken</span>
						{point ?
            <span data-ev-id="ev_0a537620b0" className="font-mono text-[11px] text-accent">
								X {point.x.toFixed(1)} · Y {point.y.toFixed(1)}
							</span> :

            <span data-ev-id="ev_17d6f87f97" className="text-[11px] text-primary">Noch kein Ort gewählt</span>
            }
					</div>
					<MapView onMapClick={setPoint} pendingPoint={point} hideVehicles={false} />
				</div>

				{point && suggestions.length > 0 &&
        <div data-ev-id="ev_12227edb92" className="flex flex-col gap-2">
						<span data-ev-id="ev_df98deee2a" className="text-xs font-medium text-muted-foreground">Fahrzeuge direkt alarmieren (sortiert nach Anfahrtszeit)</span>
						<div data-ev-id="ev_9fe6f0ae3e" className="grid gap-2 sm:grid-cols-2">
							{suggestions.map(({ vehicle: v, eta, free }) => {
              const checked = selected.includes(v.id);
              return (
                <label data-ev-id="ev_f4aaffae17"
                key={v.id}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border p-2.5 transition ${checked ? 'border-primary/60 bg-primary/10' : 'border-white/[0.06] bg-white/[0.02] hover:border-white/15'}`}>
                  
										<input data-ev-id="ev_d64a1a8116"
                  type="checkbox"
                  checked={checked}
                  onChange={() => setSelected((s) => checked ? s.filter((x) => x !== v.id) : [...s, v.id])}
                  className="accent-[#ff3b4e]" />
                  
										<StatusChip status={v.status} size="sm" />
										<div data-ev-id="ev_c9a46a41b2" className="min-w-0 flex-1">
											<p data-ev-id="ev_6c4b6a980d" className="truncate text-sm font-medium">{v.callsign}</p>
											<p data-ev-id="ev_29a342eeb6" className="text-[11px]" style={{ color: CATEGORY_META[v.category as Category]?.color }}>
												{v.vehicle_type} {!free && '· gebunden'}
											</p>
										</div>
										<span data-ev-id="ev_7c9e0fd902" className="flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
											<Clock className="size-3" />
											{formatDuration(eta)}
										</span>
									</label>);

            })}
						</div>
					</div>
        }

				<div data-ev-id="ev_8c38fdfa5a" className="flex justify-end gap-2">
					<Button type="button" variant="ghost" onClick={onClose}>
						Abbrechen
					</Button>
					<Button type="submit" variant="primary" disabled={!point || saving}>
						<BellRing className="size-4" />
						{selected.length ? `Anlegen & ${selected.length} alarmieren` : 'Einsatz anlegen'}
					</Button>
				</div>
			</form>
		</Modal>);

}