import { useState } from 'react';
import { Radio, ScrollText, Send } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { useActions } from '@/hooks/use-actions';
import { formatDateTime } from '@/lib/constants';
import { Badge, Button, Card, EmptyState, Input } from '@/components/ui';

const KIND_META: Record<string, {label: string;color: string;}> = {
  status: { label: 'Status', color: '#eab308' },
  info: { label: 'Funk', color: '#22d3ee' },
  alarm: { label: 'Alarm', color: '#ff3b4e' },
  report: { label: 'Bericht', color: '#22c55e' },
  system: { label: 'System', color: '#8593ad' }
};

export default function RadioLog() {
  const { isDispatcher } = useAuth();
  const { logs, profiles } = useData();
  const { addLog } = useActions();
  const [kind, setKind] = useState<string>('alle');
  const [msg, setMsg] = useState('');

  const list = logs.filter((l) => kind === 'alle' || l.kind === kind);

  const send = async () => {
    if (!msg.trim()) return;
    await addLog(`Leitstelle: ${msg.trim()}`, { kind: 'info' });
    setMsg('');
  };

  return (
    <div data-ev-id="ev_dd16e84a00" className="flex flex-col gap-5">
			<div data-ev-id="ev_aa01c73114">
				<h1 data-ev-id="ev_ab317ac5c2" className="text-2xl font-bold">Funkprotokoll</h1>
				<p data-ev-id="ev_3e0f2acb93" className="text-sm text-muted-foreground">Alle Statuswechsel, Alarmierungen und Funksprüche in Echtzeit.</p>
			</div>

			{isDispatcher &&
      <Card className="p-3">
					<form data-ev-id="ev_340fc34253"
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}>
          
						<div data-ev-id="ev_1b67527ddd" className="relative flex-1">
							<Radio className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-accent" />
							<Input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Funkspruch der Leitstelle ins Protokoll …" className="pl-9" />
						</div>
						<Button type="submit" variant="accent" disabled={!msg.trim()}>
							<Send className="size-4" />
							<span data-ev-id="ev_e7d3e70395" className="hidden sm:inline">Senden</span>
						</Button>
					</form>
				</Card>
      }

			<div data-ev-id="ev_ab2dd36f21" className="flex flex-wrap gap-2">
				{['alle', ...Object.keys(KIND_META)].map((k) => {
          const on = kind === k;
          const color = k === 'alle' ? '#e7edf7' : KIND_META[k].color;
          return (
            <button data-ev-id="ev_fcfedc3a6e"
            key={k}
            onClick={() => setKind(k)}
            className="h-9 rounded-md border px-3 text-xs font-medium transition"
            style={{ borderColor: on ? `${color}66` : '#ffffff12', color: on ? color : '#8593ad', backgroundColor: on ? `${color}14` : 'transparent' }}>
              
							{k === 'alle' ? 'Alle' : KIND_META[k].label}
						</button>);

        })}
			</div>

			<Card>
				{list.length === 0 ?
        <EmptyState icon={<ScrollText className="size-5" />} title="Noch keine Einträge" /> :

        <div data-ev-id="ev_90a01e037b" className="flex flex-col divide-y divide-white/[0.04]">
						{list.map((l) => {
            const meta = KIND_META[l.kind ?? 'info'] ?? KIND_META.info;
            const who = profiles.find((p) => p.id === l.user_id);
            return (
              <div data-ev-id="ev_816d2dd5c3" key={l.id} className="fade-up flex flex-col gap-1 px-4 py-2.5 sm:flex-row sm:items-center sm:gap-4">
									<span data-ev-id="ev_24e686118a" className="w-36 shrink-0 font-mono text-[11px] text-muted-foreground">{formatDateTime(l.created_at)}</span>
									<Badge color={meta.color} className="w-fit">
										{meta.label}
									</Badge>
									<span data-ev-id="ev_709437d1fe" className="flex-1 text-sm">{l.message}</span>
									<span data-ev-id="ev_e159ae043b" className="text-[11px] text-muted-foreground">{who?.roblox_name}</span>
								</div>);

          })}
					</div>
        }
			</Card>
		</div>);

}