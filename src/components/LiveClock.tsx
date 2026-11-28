import { useNow } from '@/hooks/use-now';

export function LiveClock({ compact = false }: {compact?: boolean;}) {
  const now = useNow(1000);
  const d = new Date(now);
  const time = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const date = d.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
  return (
    <div data-ev-id="ev_07c073251f" className="flex items-center gap-3 rounded-lg border border-white/[0.06] bg-white/[0.03] px-3 py-1.5">
			<span data-ev-id="ev_b08516ab8f" className="relative flex size-2">
				<span data-ev-id="ev_54c802e591" className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
				<span data-ev-id="ev_1f0df3fccf" className="relative inline-flex size-2 rounded-full bg-emerald-400" />
			</span>
			<div data-ev-id="ev_b2d994713a" className="flex flex-col leading-tight">
				<span data-ev-id="ev_e41ea0c5c6" className="font-mono text-base font-bold tabular-nums tracking-wide">{time}</span>
				{!compact && <span data-ev-id="ev_025f33c0d3" className="text-[10px] text-muted-foreground">{date}</span>}
			</div>
		</div>);

}