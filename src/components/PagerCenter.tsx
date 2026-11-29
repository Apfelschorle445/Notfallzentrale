import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { BellRing, Check, MapPin, Navigation } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useData, type PagerMessage } from '@/contexts/DataContext';
import { useToast } from '@/contexts/ToastContext';
import { useActions } from '@/hooks/use-actions';
import { STATUS_META, formatTime, incidentLabel } from '@/lib/constants';
import { playAttention, playEmergency, playPagerAlarm, unlockAudio } from '@/lib/sound';
import { Button } from '@/components/ui';

/** Empfängt Pager-Alarme und Leitstellen-Hinweise, solange die Seite (auch im Hintergrund) geöffnet ist. */
export function PagerCenter() {
  const { user, isDispatcher } = useAuth();
  const { latestPager, latestStatusEvent, latestIncident, incidents, vehicles } = useData();
  const { acknowledgePager, setVehicleStatus } = useActions();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [queue, setQueue] = useState<PagerMessage[]>([]);
  const seen = useRef(new Set<string>());
  const originalTitle = useRef(document.title);

  // Audio nach erster Interaktion freischalten
  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Neuer Pager-Alarm
  useEffect(() => {
    if (!latestPager || seen.current.has(latestPager.id) || latestPager.read_at) return;
    if (!latestPager.created_at || Date.now() - new Date(latestPager.created_at).getTime() > 5 * 60 * 1000) return;
    seen.current.add(latestPager.id);
    setQueue((q) => [...q, latestPager]);
    playPagerAlarm();
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        const n = new Notification(latestPager.title, {
          body: latestPager.body ?? undefined,
          tag: latestPager.id,
          requireInteraction: true
        });
        n.onclick = () => {
          window.focus();
          n.close();
        };
      } catch {

        /* Benachrichtigungen nicht verfügbar */}
    }
  }, [latestPager]);

  // Alarmton wiederholen, bis quittiert (max. ~1 Minute)
  useEffect(() => {
    if (!queue.length) {
      document.title = originalTitle.current;
      return;
    }
    let count = 0;
    let flip = false;
    const sound = setInterval(() => {
      count++;
      if (count <= 12) playPagerAlarm();
    }, 5000);
    const title = setInterval(() => {
      flip = !flip;
      document.title = flip ? '▲ ALARM ▲' : queue[0].title;
    }, 900);
    return () => {
      clearInterval(sound);
      clearInterval(title);
    };
  }, [queue]);

  // Statusmeldungen für die Leitstelle
  useEffect(() => {
    if (!latestStatusEvent || !isDispatcher) return;
    const { vehicle, prevStatus } = latestStatusEvent;
    if (prevStatus === vehicle.status) return;
    if (vehicle.status === 0) {
      playEmergency();
      toast({ title: `NOTRUF von ${vehicle.callsign}`, body: 'Priorisierter Sprechwunsch – sofort melden!', tone: 'alert' });
    } else if (vehicle.status === 5) {
      playAttention();
      toast({ title: `Sprechwunsch: ${vehicle.callsign}`, tone: 'alert' });
    }
  }, [latestStatusEvent, isDispatcher, toast]);

  // Neuer Einsatz
  useEffect(() => {
    if (!latestIncident || latestIncident.created_by === user?.id) return;
    if (!latestIncident.created_at || Date.now() - new Date(latestIncident.created_at).getTime() > 60000) return;
    toast({ title: 'Neuer Einsatz', body: incidentLabel(latestIncident), tone: 'info' });
  }, [latestIncident, user?.id, toast]);

  const current = queue[0];
  if (!current) return null;
  const incident = incidents.find((i) => i.id === current.incident_id);
  const vehicle = vehicles.find((v) => v.id === current.vehicle_id);

  const ack = async (withStatus3: boolean) => {
    setQueue((q) => q.slice(1));
    await acknowledgePager(current);
    if (withStatus3 && vehicle) {
      const fresh = { ...vehicle, current_incident_id: current.incident_id ?? vehicle.current_incident_id };
      await setVehicleStatus(fresh, 3);
      navigate('/dienst');
    }
  };

  return (
    <div data-ev-id="ev_b28b514d68" className="no-print fixed inset-0 z-[90] flex items-center justify-center bg-[#1a0005]/70 p-4 backdrop-blur-md">
			<div data-ev-id="ev_6e20783d6f" className="alarm-flash fade-up w-full max-w-md overflow-hidden rounded-2xl border-2 bg-surface/95">
				<div data-ev-id="ev_0d26090cc5" className="relative overflow-hidden bg-primary px-5 py-4">
					<div data-ev-id="ev_2fd0e1cf7c" className="absolute inset-0 animate-pulse bg-[repeating-linear-gradient(135deg,#ffffff1a_0_12px,transparent_12px_24px)]" />
					<div data-ev-id="ev_554ac87d91" className="relative flex items-center gap-3">
						<BellRing className="size-7 animate-bounce" />
						<div data-ev-id="ev_a0a1e3d7d2">
							<p data-ev-id="ev_fb13ef1728" className="text-xs font-semibold text-white/80">Pager-Alarm · {formatTime(current.created_at, true)}</p>
							<p data-ev-id="ev_dbd0cb5f1b" className="text-lg font-bold leading-tight text-balance">{current.title}</p>
						</div>
					</div>
				</div>
				<div data-ev-id="ev_6d98341d75" className="flex flex-col gap-4 p-5">
					{current.body && <p data-ev-id="ev_f615f5034c" className="text-sm text-foreground/90 text-pretty">{current.body}</p>}
					{incident &&
          <div data-ev-id="ev_a149dbde07" className="flex flex-col gap-1 rounded-lg border border-white/[0.06] bg-white/[0.03] p-3 text-sm">
							<span data-ev-id="ev_759c72edc9" className="font-semibold">{incidentLabel(incident)}</span>
							{incident.location_label &&
            <span data-ev-id="ev_84495caed1" className="flex items-center gap-1.5 text-muted-foreground">
									<MapPin className="size-3.5" />
									{incident.location_label}
								</span>
            }
						</div>
          }
					{queue.length > 1 && <p data-ev-id="ev_c944828847" className="text-xs text-primary">+ {queue.length - 1} weitere Alarmierung(en)</p>}
					<div data-ev-id="ev_68e400ef13" className="flex flex-col gap-2 sm:flex-row">
						<Button variant="secondary" className="flex-1" onClick={() => ack(false)}>
							<Check className="size-4" />
							Quittieren
						</Button>
						{vehicle && incident &&
            <Button variant="primary" className="flex-1" onClick={() => ack(true)}>
								<Navigation className="size-4" />
								Quittieren & Status 3
							</Button>
            }
					</div>
					{vehicle &&
          <p data-ev-id="ev_f10b675959" className="text-center text-[11px] text-muted-foreground">
							{vehicle.callsign} · aktuell Status {vehicle.status} ({STATUS_META[vehicle.status]?.label})
						</p>
          }
				</div>
			</div>
		</div>);

}