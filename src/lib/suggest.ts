import type { MapEdge, MapNode, Vehicle } from '@/contexts/DataContext';
import { FREE_STATUSES } from '@/lib/constants';
import { buildRoute, currentPosition, durationFor, type Pt } from '@/lib/routing';

export interface Suggestion {
	vehicle: Vehicle;
	eta: number;
	free: boolean;
}

/** Sortiert Fahrzeuge nach geschätzter Anfahrtszeit zum Punkt (freie Fahrzeuge zuerst). */
export function suggestVehicles(vehicles: Vehicle[], point: Pt, nodes: MapNode[], edges: MapEdge[], now: number): Suggestion[] {
	return vehicles
		.map((v) => {
			const p = currentPosition(v, now) ?? { x: 50, y: 50 };
			const eta = durationFor(buildRoute(p, point, nodes, edges));
			return { vehicle: v, eta, free: FREE_STATUSES.includes(v.status) && !v.current_incident_id };
		})
		.sort((a, b) => Number(b.free) - Number(a.free) || a.eta - b.eta);
}
