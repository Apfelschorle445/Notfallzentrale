export type Category = 'feuerwehr' | 'rettungsdienst' | 'polizei';
export type Role = 'einsatzkraft' | 'leitstelle' | 'admin';
export type LocationType = 'wache' | 'krankenhaus' | 'poi';

export const CATEGORY_IDS: Category[] = ['feuerwehr', 'rettungsdienst', 'polizei'];

export const CATEGORY_META: Record<Category, { label: string; short: string; color: string }> = {
	feuerwehr: { label: 'Feuerwehr', short: 'FW', color: '#ef4444' },
	rettungsdienst: { label: 'Rettungsdienst', short: 'RD', color: '#f59e0b' },
	polizei: { label: 'Polizei', short: 'POL', color: '#3b82f6' },
};

export const ROLE_META: Record<Role, { label: string; color: string }> = {
	einsatzkraft: { label: 'Einsatzkraft', color: '#22c55e' },
	leitstelle: { label: 'Leitstelle', color: '#22d3ee' },
	admin: { label: 'Administrator', color: '#ff3b4e' },
};

export type StatusAction =
	| 'route-station'
	| 'at-station'
	| 'route-incident'
	| 'at-incident'
	| 'route-target'
	| 'optional-target'
	| 'at-target'
	| 'none';

export const STATUS_META: Record<number, { label: string; color: string; action: StatusAction }> = {
	0: { label: 'Notruf', color: '#dc2626', action: 'none' },
	1: { label: 'Einsatzbereit über Funk', color: '#22c55e', action: 'route-station' },
	2: { label: 'Einsatzbereit auf Wache', color: '#15803d', action: 'at-station' },
	3: { label: 'Einsatz übernommen', color: '#eab308', action: 'route-incident' },
	4: { label: 'Am Einsatzort', color: '#ef4444', action: 'at-incident' },
	5: { label: 'Sprechwunsch', color: '#f97316', action: 'none' },
	6: { label: 'Nicht einsatzbereit', color: '#64748b', action: 'optional-target' },
	7: { label: 'Patient aufgenommen', color: '#3b82f6', action: 'route-target' },
	8: { label: 'Am Transportziel', color: '#06b6d4', action: 'at-target' },
	9: { label: 'Fremdanmeldung', color: '#a855f7', action: 'none' },
};

export const FREE_STATUSES = [1, 2];

export const LOCATION_META: Record<LocationType, { label: string }> = {
	wache: { label: 'Wache' },
	krankenhaus: { label: 'Krankenhaus' },
	poi: { label: 'Ort' },
};

export const PRIORITY_META: Record<number, { label: string; color: string }> = {
	1: { label: 'Hoch', color: '#ef4444' },
	2: { label: 'Mittel', color: '#f59e0b' },
	3: { label: 'Niedrig', color: '#22c55e' },
};

export const INCIDENT_STATUS_META: Record<string, { label: string; color: string }> = {
	offen: { label: 'Offen', color: '#f97316' },
	laufend: { label: 'Laufend', color: '#ef4444' },
	abgeschlossen: { label: 'Abgeschlossen', color: '#64748b' },
};

export const KEYWORDS: Record<Category, string[]> = {
	feuerwehr: [
		'B1 – Kleinbrand',
		'B2 – Mittelbrand',
		'B3 – Großbrand',
		'B – Wohnungsbrand',
		'B – Fahrzeugbrand',
		'BMA – Brandmeldeanlage',
		'TH – VU eingeklemmte Person',
		'TH – Person in Notlage',
		'TH – Ölspur',
		'ABC – Gefahrstoffaustritt',
	],
	rettungsdienst: [
		'RD1 – Krankentransport',
		'RD2 – Notfall',
		'RD3 – Notarzteinsatz',
		'RD – Bewusstlose Person',
		'RD – Verkehrsunfall',
		'RD – Reanimation',
		'MANV – Massenanfall Verletzter',
	],
	polizei: [
		'POL – Verkehrsunfall',
		'POL – Einbruch',
		'POL – Raubüberfall',
		'POL – Schlägerei',
		'POL – Ruhestörung',
		'POL – Verfolgungsfahrt',
		'POL – Verkehrskontrolle',
		'POL – Vermisste Person',
	],
};

export const VEHICLE_TYPES: Record<Category, string[]> = {
	feuerwehr: ['HLF 20', 'LF 10', 'TLF 3000', 'DLK 23/12', 'RW', 'ELW 1', 'GW-L', 'MTW'],
	rettungsdienst: ['RTW', 'NEF', 'KTW', 'NAW', 'ITW', 'RTH'],
	polizei: ['FuStW', 'Zivilstreife', 'GruKw', 'Krad', 'Polizeihubschrauber'],
};

/** Seitenverhältnis der Karte (Breite / Höhe) */
export const MAP_ASPECT = 2048 / 1165;
/** Fahrtdauer in Sekunden für eine Strecke von 100 Karteneinheiten */
export const ROUTE_SECONDS_PER_100 = 140;

export const EMAIL_DOMAIN = 'leitstelle-rp.de';

export function normalizeRobloxName(name: string) {
	return name.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
}

export function robloxToEmail(name: string) {
	return `${normalizeRobloxName(name)}@${EMAIL_DOMAIN}`;
}

export function formatTime(iso: string | null | undefined, withSeconds = false) {
	if (!iso) return '–';
	return new Date(iso).toLocaleTimeString('de-DE', {
		hour: '2-digit',
		minute: '2-digit',
		...(withSeconds ? { second: '2-digit' } : {}),
	});
}

export function formatDateTime(iso: string | null | undefined) {
	if (!iso) return '–';
	return new Date(iso).toLocaleString('de-DE', {
		day: '2-digit',
		month: '2-digit',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
	});
}

export function formatDuration(seconds: number) {
	const s = Math.max(0, Math.round(seconds));
	const h = Math.floor(s / 3600);
	const m = Math.floor((s % 3600) / 60);
	const sec = s % 60;
	if (h > 0) return `${h} h ${m} min`;
	if (m > 0) return `${m}:${String(sec).padStart(2, '0')} min`;
	return `${sec} s`;
}

export function incidentLabel(i: { incident_no: number; keyword: string }) {
	return `E-${String(i.incident_no).padStart(4, '0')} · ${i.keyword}`;
}
