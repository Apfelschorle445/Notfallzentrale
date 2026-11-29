import type { Json } from './types';

export interface Profile {
  id: string;
  roblox_name: string;
  discord_name: string | null;
  rank_id: string | null;
  category: string;
  created_at: string | null;
}
export interface Rank {
  id: string;
  name: string;
  category: string | null;
  sort_order: number;
  created_at: string | null;
}
export interface Vehicle {
  id: string;
  callsign: string;
  vehicle_type: string;
  category: string;
  station_id: string | null;
  owner_id: string | null;
  status: number;
  status_changed_at: string | null;
  current_incident_id: string | null;
  pos_x: number | null;
  pos_y: number | null;
  target_x: number | null;
  target_y: number | null;
  target_label: string | null;
  route: Json | null;
  route_started_at: string | null;
  route_duration_s: number | null;
  notes: string | null;
  created_by: string | null;
  created_at: string | null;
  crew_count: number | null;
}
export interface Incident {
  id: string;
  incident_no: number;
  keyword: string;
  category: string;
  priority: number;
  status: string;
  description: string | null;
  location_label: string | null;
  caller: string | null;
  x: number;
  y: number;
  created_by: string | null;
  created_at: string | null;
  closed_at: string | null;
  closed_by: string | null;
  report: string;
  report_author: string | null;
  report_updated_at: string | null;
}
export interface Assignment {
  id: string;
  incident_id: string;
  vehicle_id: string;
  assigned_at: string | null;
  acknowledged_at: string | null;
}
export interface MapLocation {
  id: string;
  name: string;
  type: string;
  category: string | null;
  x: number;
  y: number;
  created_at: string | null;
}
export interface MapNode {
  id: string;
  x: number;
  y: number;
  created_at: string | null;
}
export interface MapEdge {
  id: string;
  node_a: string;
  node_b: string;
  created_at: string | null;
}
export interface LogEntry {
  id: string;
  message: string;
  incident_id: string | null;
  vehicle_id: string | null;
  user_id: string | null;
  kind: string | null;
  created_at: string | null;
}
export interface PagerMessage {
  id: string;
  recipient_id: string;
  title: string;
  body: string | null;
  incident_id: string | null;
  vehicle_id: string | null;
  read_at: string | null;
  created_at: string | null;
}

export type DatabaseTable =
  | 'profiles' | 'ranks' | 'vehicles' | 'incidents' | 'incident_vehicles'
  | 'map_locations' | 'map_nodes' | 'map_edges' | 'incident_log' | 'pager_messages';

export type Tables<T extends DatabaseTable> =
  T extends 'profiles' ? Profile :
  T extends 'ranks' ? Rank :
  T extends 'vehicles' ? Vehicle :
  T extends 'incidents' ? Incident :
  T extends 'incident_vehicles' ? Assignment :
  T extends 'map_locations' ? MapLocation :
  T extends 'map_nodes' ? MapNode :
  T extends 'map_edges' ? MapEdge :
  T extends 'incident_log' ? LogEntry :
  T extends 'pager_messages' ? PagerMessage :
  never;

export type TablesInsert<T extends DatabaseTable> =
  T extends 'vehicles' ? Partial<Vehicle> & Pick<Vehicle, 'callsign' | 'vehicle_type' | 'category'> :
  T extends 'incidents' ? Partial<Incident> & Pick<Incident, 'keyword' | 'category' | 'priority' | 'x' | 'y'> :
  T extends 'incident_vehicles' ? Partial<Assignment> & Pick<Assignment, 'incident_id' | 'vehicle_id'> :
  T extends 'pager_messages' ? Partial<PagerMessage> & Pick<PagerMessage, 'recipient_id' | 'title'> :
  Partial<Tables<T>>;

export type TablesUpdate<T extends DatabaseTable> =
  T extends 'vehicles' ? Partial<Vehicle> :
  T extends 'incidents' ? Partial<Incident> :
  T extends 'profiles' ? Partial<Profile> :
  T extends 'ranks' ? Partial<Rank> :
  Partial<Tables<T>>;
