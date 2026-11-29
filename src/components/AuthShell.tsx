import type { ReactNode } from 'react';
import { Flame, HeartPulse, Shield, Siren } from 'lucide-react';
import mapImage from '@/assets/generated/city-map.webp';
import { LiveClock } from '@/components/LiveClock';

export function AuthShell({ children }: {children: ReactNode;}) {
  return (
    <div data-ev-id="ev_faf4f5fe11" className="relative grid min-h-screen bg-background lg:grid-cols-[1.1fr_1fr]">
			{/* Visual */}
			<div data-ev-id="ev_4445043abd" className="relative hidden overflow-hidden border-r border-white/[0.06] lg:block">
				<img data-ev-id="ev_636482b6cb" src={mapImage} alt="Lagekarte der Stadt" className="absolute inset-0 size-full scale-110 object-cover opacity-70" />
				<div data-ev-id="ev_0fccd02907" className="absolute inset-0 bg-gradient-to-tr from-background via-background/60 to-transparent" />
				<div data-ev-id="ev_29817fcbea" className="radar-sweep absolute left-1/2 top-1/2 aspect-square w-[160%] -translate-x-1/2 -translate-y-1/2 bg-[conic-gradient(from_0deg,transparent_0deg,transparent_300deg,#ff3b4e1a_345deg,#ff3b4e40_360deg)]" />
				<div data-ev-id="ev_4af4a3b18d" className="absolute left-[38%] top-[42%]">
					<span data-ev-id="ev_a90df3c4f1" className="incident-pulse absolute inset-0 rounded-full bg-primary" />
					<span data-ev-id="ev_9712cf80b0" className="relative flex size-9 items-center justify-center rounded-full border-2 border-white bg-primary shadow-[0_0_30px_#ff3b4e]">
						<Siren className="size-4 text-white" />
					</span>
				</div>
				<div data-ev-id="ev_37fa2e6ff4" className="relative flex h-full flex-col justify-between p-10">
					<div data-ev-id="ev_0fcdc05bfb" className="flex items-center gap-3">
						<div data-ev-id="ev_077a2fa77a" className="flex size-11 items-center justify-center rounded-lg bg-primary shadow-[0_0_30px_-4px_#ff3b4e]">
							<Siren className="size-5 text-white" />
						</div>
						<div data-ev-id="ev_805b752a44" className="leading-tight">
							<p data-ev-id="ev_3178f75d4d" className="font-bold">Leitstelle</p>
							<p data-ev-id="ev_e05f7d4bc7" className="text-xs text-muted-foreground">Einsatzleitsystem</p>
						</div>
					</div>
					<div data-ev-id="ev_c5d5cc30e5" className="flex max-w-md flex-col gap-5">
						<h1 data-ev-id="ev_d5119ba5c5" className="text-4xl font-bold leading-tight text-balance">Jede Sekunde zählt. Alles im Blick.</h1>
						<p data-ev-id="ev_9310e54425" className="text-sm text-muted-foreground text-pretty">
							Lagekarte mit Live-Routen, Fahrzeugstatus nach FMS, Pager-Alarmierung und Einsatzberichte – für Feuerwehr, Rettungsdienst und Polizei.
						</p>
						<div data-ev-id="ev_f125b6b304" className="flex flex-wrap gap-2">
							{[
              { icon: Flame, label: 'Feuerwehr', color: '#ef4444' },
              { icon: HeartPulse, label: 'Rettungsdienst', color: '#f59e0b' },
              { icon: Shield, label: 'Polizei', color: '#3b82f6' }].
              map(({ icon: Icon, label, color }) =>
              <span data-ev-id="ev_b0f0bcf9eb" key={label} className="flex items-center gap-2 rounded-md border bg-black/40 px-3 py-1.5 text-xs font-medium backdrop-blur" style={{ borderColor: `${color}55`, color }}>
									<Icon className="size-3.5" />
									{label}
								</span>
              )}
						</div>
					</div>
					<div data-ev-id="ev_f0249bfc34" className="w-fit">
						<LiveClock />
					</div>
				</div>
			</div>

			{/* Form */}
			<div data-ev-id="ev_c25229812c" className="relative flex items-center justify-center px-5 py-10">
				<div data-ev-id="ev_61cc1ea860" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,#ff3b4e1f,transparent_45%)]" />
				<div data-ev-id="ev_fa8349df20" className="relative w-full max-w-md">{children}</div>
			</div>
		</div>);

}