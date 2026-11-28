import { AdminMap } from '@/components/admin/AdminMap';

export default function Stations() {
  return (
    <div data-ev-id="ev_bba772a4c4" className="flex flex-col gap-5">
			<div data-ev-id="ev_1ef938fbfb">
				<h1 data-ev-id="ev_2ac566e5d5" className="text-2xl font-bold">Wachen & Standorte</h1>
				<p data-ev-id="ev_48ea4f4a41" className="text-sm text-muted-foreground text-pretty">
					Klicke in die Karte, um eine neue Wache oder ein Krankenhaus zu setzen. Klicke auf eine bestehende Wache, um Namen und Standort zu ändern.
				</p>
			</div>
			<AdminMap locationsOnly />
		</div>);

}