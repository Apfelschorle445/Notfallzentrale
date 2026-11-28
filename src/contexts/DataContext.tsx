import { createContext, useCallback, useContext, useEffect, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/helpers';
import { useAuth } from '@/contexts/AuthContext';

export type Vehicle = Tables<'vehicles'>;
export type Incident = Tables<'incidents'>;
export type Assignment = Tables<'incident_vehicles'>;
export type MapLocation = Tables<'map_locations'>;
export type MapNode = Tables<'map_nodes'>;
export type MapEdge = Tables<'map_edges'>;
export type Profile = Tables<'profiles'>;
export type Rank = Tables<'ranks'>;
export type LogEntry = Tables<'incident_log'>;
export type PagerMessage = Tables<'pager_messages'>;

export interface StatusEvent {
	vehicle: Vehicle;
	prevStatus: number | null;
	at: number;
}

interface DataContextType {
	ready: boolean;
	vehicles: Vehicle[];
	incidents: Incident[];
	assignments: Assignment[];
	locations: MapLocation[];
	nodes: MapNode[];
	edges: MapEdge[];
	profiles: Profile[];
	ranks: Rank[];
	logs: LogEntry[];
	pager: PagerMessage[];
	latestPager: PagerMessage | null;
	latestStatusEvent: StatusEvent | null;
	latestIncident: Incident | null;
	refreshProfiles: () => Promise<void>;
	setPager: Dispatch<SetStateAction<PagerMessage[]>>;
}

const DataContext = createContext<DataContextType | null>(null);

type WithId = { id: string };
type ChangePayload = { eventType: 'INSERT' | 'UPDATE' | 'DELETE'; new: unknown; old: unknown };

function applyChange<T extends WithId>(setter: Dispatch<SetStateAction<T[]>>, payload: ChangePayload, prepend = false) {
	if (payload.eventType === 'DELETE') {
		const oldId = (payload.old as Partial<WithId>)?.id;
		if (oldId) setter((prev) => prev.filter((i) => i.id !== oldId));
		return;
	}
	const row = payload.new as T;
	if (!row?.id) return;
	setter((prev) => {
		if (prev.some((i) => i.id === row.id)) return prev.map((i) => (i.id === row.id ? row : i));
		return prepend ? [row, ...prev] : [...prev, row];
	});
}

export function DataProvider({ children }: { children: ReactNode }) {
	const { user } = useAuth();
	const [ready, setReady] = useState(false);
	const [vehicles, setVehicles] = useState<Vehicle[]>([]);
	const [incidents, setIncidents] = useState<Incident[]>([]);
	const [assignments, setAssignments] = useState<Assignment[]>([]);
	const [locations, setLocations] = useState<MapLocation[]>([]);
	const [nodes, setNodes] = useState<MapNode[]>([]);
	const [edges, setEdges] = useState<MapEdge[]>([]);
	const [profiles, setProfiles] = useState<Profile[]>([]);
	const [ranks, setRanks] = useState<Rank[]>([]);
	const [logs, setLogs] = useState<LogEntry[]>([]);
	const [pager, setPager] = useState<PagerMessage[]>([]);
	const [latestPager, setLatestPager] = useState<PagerMessage | null>(null);
	const [latestStatusEvent, setLatestStatusEvent] = useState<StatusEvent | null>(null);
	const [latestIncident, setLatestIncident] = useState<Incident | null>(null);
	const vehiclesRef = useRef<Vehicle[]>([]);

	useEffect(() => {
		vehiclesRef.current = vehicles;
	}, [vehicles]);

	const refreshProfiles = useCallback(async () => {
		if (!supabase) return;
		const { data } = await supabase.from('profiles').select('*').order('roblox_name');
		setProfiles(data ?? []);
	}, []);

	useEffect(() => {
		if (!supabase || !user) {
			setReady(false);
			return;
		}
		const sb = supabase;
		const uid = user.id;
		let cancelled = false;

		const load = async () => {
			const [v, i, a, l, n, e, p, r, lg, pg] = await Promise.all([
				sb.from('vehicles').select('*').order('callsign'),
				sb.from('incidents').select('*').order('created_at', { ascending: false }).limit(500),
				sb.from('incident_vehicles').select('*'),
				sb.from('map_locations').select('*').order('name'),
				sb.from('map_nodes').select('*'),
				sb.from('map_edges').select('*'),
				sb.from('profiles').select('*').order('roblox_name'),
				sb.from('ranks').select('*').order('sort_order'),
				sb.from('incident_log').select('*').order('created_at', { ascending: false }).limit(400),
				sb.from('pager_messages').select('*').eq('recipient_id', uid).order('created_at', { ascending: false }).limit(100),
			]);
			if (cancelled) return;
			setVehicles(v.data ?? []);
			setIncidents(i.data ?? []);
			setAssignments(a.data ?? []);
			setLocations(l.data ?? []);
			setNodes(n.data ?? []);
			setEdges(e.data ?? []);
			setProfiles(p.data ?? []);
			setRanks(r.data ?? []);
			setLogs(lg.data ?? []);
			setPager(pg.data ?? []);
			setReady(true);
		};
		void load();

		const channel = sb
			.channel(`leitstelle-live-${uid}`)
			.on('postgres_changes', { event: '*', schema: 'public', table: 'vehicles' }, (payload) => {
				const p = payload as unknown as ChangePayload;
				if (p.eventType === 'UPDATE') {
					const row = p.new as Vehicle;
					const prev = vehiclesRef.current.find((x) => x.id === row.id);
					if (!prev || prev.status !== row.status) {
						setLatestStatusEvent({ vehicle: row, prevStatus: prev?.status ?? null, at: Date.now() });
					}
				}
				applyChange(setVehicles, p);
			})
			.on('postgres_changes', { event: '*', schema: 'public', table: 'incidents' }, (payload) => {
				const p = payload as unknown as ChangePayload;
				if (p.eventType === 'INSERT') setLatestIncident(p.new as Incident);
				applyChange(setIncidents, p, true);
			})
			.on('postgres_changes', { event: '*', schema: 'public', table: 'incident_vehicles' }, (payload) =>
				applyChange(setAssignments, payload as unknown as ChangePayload),
			)
			.on('postgres_changes', { event: '*', schema: 'public', table: 'map_locations' }, (payload) =>
				applyChange(setLocations, payload as unknown as ChangePayload),
			)
			.on('postgres_changes', { event: '*', schema: 'public', table: 'map_nodes' }, (payload) =>
				applyChange(setNodes, payload as unknown as ChangePayload),
			)
			.on('postgres_changes', { event: '*', schema: 'public', table: 'map_edges' }, (payload) =>
				applyChange(setEdges, payload as unknown as ChangePayload),
			)
			.on('postgres_changes', { event: '*', schema: 'public', table: 'ranks' }, (payload) =>
				applyChange(setRanks, payload as unknown as ChangePayload),
			)
			.on('postgres_changes', { event: '*', schema: 'public', table: 'incident_log' }, (payload) => {
				const p = payload as unknown as ChangePayload;
				applyChange(setLogs, p, true);
				if (p.eventType === 'INSERT') setLogs((prev) => prev.slice(0, 400));
			})
			.on('postgres_changes', { event: '*', schema: 'public', table: 'pager_messages' }, (payload) => {
				const p = payload as unknown as ChangePayload;
				const row = (p.new ?? {}) as Partial<PagerMessage>;
				if (p.eventType !== 'DELETE' && row.recipient_id !== uid) return;
				if (p.eventType === 'INSERT') setLatestPager(p.new as PagerMessage);
				applyChange(setPager, p, true);
			})
			.subscribe();

		return () => {
			cancelled = true;
			void sb.removeChannel(channel);
		};
	}, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

	return (
		<DataContext.Provider
			value={{
				ready,
				vehicles,
				incidents,
				assignments,
				locations,
				nodes,
				edges,
				profiles,
				ranks,
				logs,
				pager,
				latestPager,
				latestStatusEvent,
				latestIncident,
				refreshProfiles,
				setPager,
			}}
		>
			{children}
		</DataContext.Provider>
	);
}

// eslint-disable-next-line react-refresh/only-export-components
export function useData() {
	const ctx = useContext(DataContext);
	if (!ctx) throw new Error('useData must be used within DataProvider');
	return ctx;
}
