import type { Json } from '@/integrations/supabase/types';
import { MAP_ASPECT, ROUTE_SECONDS_PER_100 } from '@/lib/constants';

export interface Pt {
	x: number;
	y: number;
}

interface NodeLike {
	id: string;
	x: number;
	y: number;
}

interface EdgeLike {
	node_a: string;
	node_b: string;
}

interface RoutedVehicle {
	route: Json | null;
	route_started_at: string | null;
	route_duration_s: number | null;
	pos_x: number | null;
	pos_y: number | null;
}

/** Distanz in Karteneinheiten (x wird auf das Seitenverhältnis korrigiert) */
export function dist(a: Pt, b: Pt) {
	return Math.hypot((a.x - b.x) * MAP_ASPECT, a.y - b.y);
}

export function routeLength(pts: Pt[]) {
	let total = 0;
	for (let i = 1; i < pts.length; i++) total += dist(pts[i - 1], pts[i]);
	return total;
}

export function durationFor(pts: Pt[]) {
	return Math.max(8, Math.round((routeLength(pts) / 100) * ROUTE_SECONDS_PER_100));
}

/** Kürzeste Route über das Straßennetz (Dijkstra). Ohne Netz: Luftlinie. */
export function buildRoute(start: Pt, end: Pt, nodes: NodeLike[], edges: EdgeLike[]): Pt[] {
	if (!nodes.length || !edges.length) return [start, end];

	const byId = new Map(nodes.map((n) => [n.id, n]));
	const adj = new Map<string, { id: string; w: number }[]>();
	for (const e of edges) {
		const a = byId.get(e.node_a);
		const b = byId.get(e.node_b);
		if (!a || !b) continue;
		const w = dist(a, b);
		if (!adj.has(a.id)) adj.set(a.id, []);
		if (!adj.has(b.id)) adj.set(b.id, []);
		adj.get(a.id)!.push({ id: b.id, w });
		adj.get(b.id)!.push({ id: a.id, w });
	}

	const connected = nodes.filter((n) => adj.has(n.id));
	if (!connected.length) return [start, end];

	const nearest = (p: Pt) =>
		connected.reduce((best, n) => (dist(p, n) < dist(p, best) ? n : best), connected[0]);

	const s = nearest(start);
	const t = nearest(end);

	// Lohnt sich das Netz nicht (Ziel sehr nah), direkt fahren
	if (dist(start, end) < dist(start, s) + dist(t, end)) return [start, end];
	if (s.id === t.id) return [start, { x: s.x, y: s.y }, end];

	const d = new Map<string, number>();
	const prev = new Map<string, string>();
	const visited = new Set<string>();
	for (const n of connected) d.set(n.id, Infinity);
	d.set(s.id, 0);

	while (visited.size < connected.length) {
		let u: string | null = null;
		let best = Infinity;
		for (const [id, val] of d) {
			if (!visited.has(id) && val < best) {
				best = val;
				u = id;
			}
		}
		if (!u) break;
		if (u === t.id) break;
		visited.add(u);
		for (const nb of adj.get(u) ?? []) {
			const alt = best + nb.w;
			if (alt < (d.get(nb.id) ?? Infinity)) {
				d.set(nb.id, alt);
				prev.set(nb.id, u);
			}
		}
	}

	if (!Number.isFinite(d.get(t.id) ?? Infinity)) return [start, end];

	const path: Pt[] = [];
	let cur: string | undefined = t.id;
	while (cur) {
		const n = byId.get(cur)!;
		path.unshift({ x: n.x, y: n.y });
		cur = prev.get(cur);
	}
	return [start, ...path, end];
}

export function parseRoute(route: Json | null): Pt[] | null {
	if (!Array.isArray(route) || route.length < 2) return null;
	const pts: Pt[] = [];
	for (const p of route) {
		if (p && typeof p === 'object' && !Array.isArray(p) && typeof p.x === 'number' && typeof p.y === 'number') {
			pts.push({ x: p.x, y: p.y });
		}
	}
	return pts.length >= 2 ? pts : null;
}

export function pointAlong(pts: Pt[], fraction: number): Pt {
	const f = Math.min(1, Math.max(0, fraction));
	const total = routeLength(pts);
	if (total === 0) return pts[pts.length - 1];
	let target = total * f;
	for (let i = 1; i < pts.length; i++) {
		const seg = dist(pts[i - 1], pts[i]);
		if (target <= seg) {
			const t = seg === 0 ? 0 : target / seg;
			return {
				x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t,
				y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t,
			};
		}
		target -= seg;
	}
	return pts[pts.length - 1];
}

export function routeProgress(v: RoutedVehicle, now: number) {
	const pts = parseRoute(v.route);
	if (!pts || !v.route_started_at || !v.route_duration_s) return null;
	const elapsed = (now - new Date(v.route_started_at).getTime()) / 1000;
	const fraction = Math.min(1, Math.max(0, elapsed / v.route_duration_s));
	return { pts, fraction, remaining: Math.max(0, v.route_duration_s - elapsed), arrived: fraction >= 1 };
}

export function currentPosition(v: RoutedVehicle, now: number): Pt | null {
	const prog = routeProgress(v, now);
	if (prog) return pointAlong(prog.pts, prog.fraction);
	if (v.pos_x != null && v.pos_y != null) return { x: v.pos_x, y: v.pos_y };
	return null;
}
