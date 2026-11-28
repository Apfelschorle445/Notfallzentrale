import { useState } from 'react';
import { Navigation } from 'lucide-react';
import { useData, type Vehicle } from '@/contexts/DataContext';
import { useActions } from '@/hooks/use-actions';
import { STATUS_META } from '@/lib/constants';
import { Button, Field, Modal, Select } from '@/components/ui';

const ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

export function StatusPad({ vehicle, compact = false }: {vehicle: Vehicle;compact?: boolean;}) {
  const { locations } = useData();
  const { setVehicleStatus } = useActions();
  const [busy, setBusy] = useState<number | null>(null);
  const [targetFor, setTargetFor] = useState<6 | 7 | null>(null);
  const [targetId, setTargetId] = useState('');

  const press = async (s: number) => {
    if (s === 6 || s === 7) {
      setTargetFor(s);
      const firstHospital = locations.find((l) => l.type === 'krankenhaus');
      setTargetId(s === 7 ? firstHospital?.id ?? '' : '');
      return;
    }
    setBusy(s);
    await setVehicleStatus(vehicle, s);
    setBusy(null);
  };

  const confirmTarget = async () => {
    if (targetFor === null) return;
    const s = targetFor;
    setTargetFor(null);
    setBusy(s);
    await setVehicleStatus(vehicle, s, { targetId: targetId || null });
    setBusy(null);
  };

  const hospitals = locations.filter((l) => l.type === 'krankenhaus');
  const others = locations.filter((l) => l.type !== 'krankenhaus');

  return (
    <>
			<div data-ev-id="ev_d58b5c091d" className={`grid grid-cols-5 ${compact ? 'gap-1.5' : 'gap-2'}`}>
				{ORDER.map((s) => {
          const meta = STATUS_META[s];
          const active = vehicle.status === s;
          return (
            <button data-ev-id="ev_5d60755111"
            key={s}
            onClick={() => press(s)}
            disabled={busy !== null}
            title={meta.label}
            className={`group relative flex flex-col items-center justify-center rounded-lg border font-mono font-bold transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 ${compact ? 'h-11 text-base' : 'h-16 text-2xl'}`}
            style={{
              borderColor: active ? meta.color : '#ffffff14',
              backgroundColor: active ? `${meta.color}33` : '#ffffff06',
              color: active ? '#fff' : meta.color,
              boxShadow: active ? `0 0 24px -6px ${meta.color}, inset 0 0 12px -4px ${meta.color}` : undefined
            }}>
              
							{busy === s ? <span data-ev-id="ev_32afc74b3f" className="size-4 animate-spin rounded-full border-2 border-white/20 border-t-white" /> : s}
							{!compact &&
              <span data-ev-id="ev_2593bb3d21" className="mt-0.5 hidden max-w-full truncate px-1 font-sans text-[9px] font-medium text-muted-foreground sm:block">
									{meta.label}
								</span>
              }
						</button>);

        })}
			</div>

			<Modal
        open={targetFor !== null}
        onClose={() => setTargetFor(null)}
        title={targetFor === 7 ? 'Status 7 – Transportziel wählen' : 'Status 6 – Optionales Ziel'}>
        
				<div data-ev-id="ev_2b9b80b857" className="flex flex-col gap-4">
					<p data-ev-id="ev_8678c393bb" className="text-sm text-muted-foreground text-pretty">
						{targetFor === 7 ?
            'Wähle das Krankenhaus oder Ziel. Die Route wird automatisch berechnet. Ohne Auswahl wird das nächste Krankenhaus genommen.' :
            'Wenn das Fahrzeug irgendwohin fährt (z. B. Werkstatt oder Wache), wähle ein Ziel. Ohne Ziel bleibt es an seiner Position.'}
					</p>
					<Field label="Zielort">
						<Select value={targetId} onChange={(e) => setTargetId(e.target.value)}>
							<option data-ev-id="ev_0978a8314c" value="">{targetFor === 7 ? 'Nächstes Krankenhaus automatisch' : 'Ohne Ziel'}</option>
							{hospitals.length > 0 &&
              <optgroup data-ev-id="ev_56a4a8d526" label="Krankenhäuser">
									{hospitals.map((l) =>
                <option data-ev-id="ev_85d49412af" key={l.id} value={l.id}>
											{l.name}
										</option>
                )}
								</optgroup>
              }
							{others.length > 0 &&
              <optgroup data-ev-id="ev_bfc84ef09f" label="Wachen & Orte">
									{others.map((l) =>
                <option data-ev-id="ev_a2724d8023" key={l.id} value={l.id}>
											{l.name}
										</option>
                )}
								</optgroup>
              }
						</Select>
					</Field>
					<div data-ev-id="ev_0f0679cc0c" className="flex justify-end gap-2">
						<Button variant="ghost" onClick={() => setTargetFor(null)}>
							Abbrechen
						</Button>
						<Button variant="primary" onClick={confirmTarget}>
							<Navigation className="size-4" />
							Status {targetFor} setzen
						</Button>
					</div>
				</div>
			</Modal>
		</>);

}