import { useEffect, useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useData, type Vehicle } from '@/contexts/DataContext';
import { useActions } from '@/hooks/use-actions';
import { CATEGORY_IDS, CATEGORY_META, VEHICLE_TYPES, type Category } from '@/lib/constants';
import { Button, Field, Input, Modal, Select, Textarea } from '@/components/ui';

export function VehicleForm({ open, onClose, vehicle }: {open: boolean;onClose: () => void;vehicle?: Vehicle | null;}) {
  const { user, profile, isDispatcher } = useAuth();
  const { locations, profiles } = useData();
  const { createVehicle, updateVehicle } = useActions();
  const [callsign, setCallsign] = useState('');
  const [category, setCategory] = useState<Category>('feuerwehr');
  const [vehicleType, setVehicleType] = useState('');
  const [stationId, setStationId] = useState('');
  const [ownerId, setOwnerId] = useState('');
  const [crew, setCrew] = useState(1);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    const cat = vehicle?.category as Category ?? profile?.category as Category ?? 'feuerwehr';
    setCallsign(vehicle?.callsign ?? '');
    setCategory(cat);
    setVehicleType(vehicle?.vehicle_type ?? VEHICLE_TYPES[cat][0]);
    setStationId(vehicle?.station_id ?? '');
    setOwnerId(vehicle ? vehicle.owner_id ?? '' : isDispatcher ? '' : user?.id ?? '');
    setCrew(vehicle?.crew_count ?? 1);
    setNotes(vehicle?.notes ?? '');
  }, [open, vehicle, profile, isDispatcher, user]);

  const stations = locations.filter((l) => l.type === 'wache');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!callsign.trim()) return;
    setSaving(true);
    const payload = {
      callsign: callsign.trim(),
      category,
      vehicle_type: vehicleType.trim(),
      station_id: stationId || null,
      owner_id: isDispatcher ? ownerId || null : user?.id ?? null,
      crew_count: crew,
      notes
    };
    const ok = vehicle ? await updateVehicle(vehicle.id, payload) : await createVehicle(payload);
    setSaving(false);
    if (ok) onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={vehicle ? `Fahrzeug bearbeiten – ${vehicle.callsign}` : 'Neues Fahrzeug'}>
			<form data-ev-id="ev_b8ce294be1" onSubmit={submit} className="flex flex-col gap-4">
				<div data-ev-id="ev_9e6efe2f21" className="grid grid-cols-3 gap-2">
					{CATEGORY_IDS.map((c) => {
            const meta = CATEGORY_META[c];
            const active = c === category;
            return (
              <button data-ev-id="ev_c05e6f0e21"
              type="button"
              key={c}
              onClick={() => {
                setCategory(c);
                if (!VEHICLE_TYPES[c].includes(vehicleType)) setVehicleType(VEHICLE_TYPES[c][0]);
              }}
              className="rounded-md border px-2 py-2 text-xs font-semibold transition"
              style={{
                borderColor: active ? meta.color : '#ffffff14',
                backgroundColor: active ? `${meta.color}22` : 'transparent',
                color: active ? meta.color : '#8593ad'
              }}>
                
								{meta.label}
							</button>);

          })}
				</div>
				<div data-ev-id="ev_1ca7b47620" className="grid gap-4 sm:grid-cols-2">
					<Field label="Funkrufname">
						<Input value={callsign} onChange={(e) => setCallsign(e.target.value)} placeholder="z. B. Florian 1/46-1" required />
					</Field>
					<Field label="Fahrzeugtyp">
						<Input list="vehicle-types" value={vehicleType} onChange={(e) => setVehicleType(e.target.value)} />
						<datalist data-ev-id="ev_4b858e3c1f" id="vehicle-types">
							{VEHICLE_TYPES[category].map((t) =>
              <option data-ev-id="ev_64248b50be" key={t} value={t} />
              )}
						</datalist>
					</Field>
					<Field label="Heimatwache" hint="Ziel für Status 1 und Standort bei Status 2">
						<Select value={stationId} onChange={(e) => setStationId(e.target.value)}>
							<option data-ev-id="ev_940330c057" value="">Keine Wache</option>
							{stations.map((s) =>
              <option data-ev-id="ev_f3cda61e35" key={s.id} value={s.id}>
									{s.name}
								</option>
              )}
						</Select>
					</Field>
					<Field label="Besatzungsstärke">
						<Input type="number" min={1} max={12} value={crew} onChange={(e) => setCrew(Number(e.target.value) || 1)} />
					</Field>
				</div>
				{isDispatcher &&
        <Field label="Fahrzeugführer (erhält Pager-Alarme)">
						<Select value={ownerId} onChange={(e) => setOwnerId(e.target.value)}>
							<option data-ev-id="ev_cf80fcd7b8" value="">Keine Besatzung</option>
							{profiles.map((p) =>
            <option data-ev-id="ev_6e9879f936" key={p.id} value={p.id}>
									{p.roblox_name} {p.discord_name ? `(${p.discord_name})` : ''}
								</option>
            )}
						</Select>
					</Field>
        }
				<Field label="Notizen">
					<Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ausrüstung, Besonderheiten …" />
				</Field>
				<div data-ev-id="ev_ff0dcbd28d" className="flex justify-end gap-2">
					<Button type="button" variant="ghost" onClick={onClose}>
						Abbrechen
					</Button>
					<Button type="submit" variant="primary" disabled={saving}>
						<Save className="size-4" />
						{vehicle ? 'Speichern' : 'Fahrzeug anlegen'}
					</Button>
				</div>
			</form>
		</Modal>);

}