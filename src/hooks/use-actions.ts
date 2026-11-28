import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { TablesInsert, TablesUpdate } from '@/integrations/supabase/helpers';
import type { Json } from '@/integrations/supabase/types';
import { useAuth } from '@/contexts/AuthContext';
import { useData, type Incident, type PagerMessage, type Vehicle } from '@/contexts/DataContext';
import { useToast } from '@/contexts/ToastContext';
import { STATUS_META, incidentLabel, type Category } from '@/lib/constants';
import { buildRoute, currentPosition, dist, durationFor, type Pt } from '@/lib/routing';

export function useActions() {
	const { user } = useAuth();
	const { incidents, locations, nodes, edges, vehicles, profiles, setPager } = useData();
	const { toast } = useToast();

	const fail = useCallback(
		(title: string, message?: string) => {
			toast({ title, body: message, tone: 'error' });
			return false;
		},
		[toast],
	);

	const addLog = useCallback(
		async (message: string, opts: { incidentId?: string | null; vehicleId?: string | null; kind?: string } = {}) => {
			if (!supabase || !user) return;
			await supabase.from('incident_log').insert({
				message,
				user_id: user.id,
				incident_id: opts.incidentId ?? null,
				vehicle_id: opts.vehicleId ?? null,
				kind: opts.kind ?? 'info',
			});
		},
		[user],
	);

	const setVehicleStatus = useCallback(
		async (v: Vehicle, status: number, opts: { targetId?: string | null } = {}) => {
			if (!supabase) return false;
			const now = Date.now();
			const iso = new Date(now).toISOString();
			const station = locations.find((l) => l.id === v.station_id);
			const incident = incidents.find((i) => i.id === v.current_incident_id);
			const cur: Pt = currentPosition(v, now) ?? (station ? { x: station.x, y: station.y } : { x: 50, y: 50 });
			const meta = STATUS_META[status];

			let patch: TablesUpdate<'vehicles'> = { status, status_changed_at: iso };
			let info = '';

			const goTo = (target: Pt, label: string) => {
				const pts = buildRoute(cur, target, nodes, edges);
				const duration = durationFor(pts);
				patch = {
					...patch,
					pos_x: cur.x,
					pos_y: cur.y,
					target_x: target.x,
					target_y: target.y,
					target_label: label,
					route: pts as unknown as Json,
					route_started_at: iso,
					route_duration_s: duration,
				};
				info = ` → ${label}`;
			};
			const placeAt = (p: Pt, label: string | null = null) => {
				patch = {
					...patch,
					pos_x: p.x,
					pos_y: p.y,
					target_x: null,
					target_y: null,
					target_label: label,
					route: null,
					route_started_at: null,
					route_duration_s: null,
				};
			};

			switch (meta.action) {
				case 'route-station':
					if (station) goTo(station, `Rückfahrt ${station.name}`);
					else placeAt(cur);
					patch.current_incident_id = null;
					break;
				case 'at-station':
					placeAt(station ? { x: station.x, y: station.y } : cur, station?.name ?? null);
					patch.current_incident_id = null;
					break;
				case 'route-incident':
					if (incident) goTo(incident, incidentLabel(incident));
					else {
						placeAt(cur);
						toast({ title: 'Kein Einsatz zugewiesen', body: 'Status 3 gesetzt, aber es gibt keinen Einsatzort für die Route.', tone: 'info' });
					}
					break;
				case 'at-incident':
					placeAt(incident ? { x: incident.x, y: incident.y } : cur, incident ? incidentLabel(incident) : null);
					break;
				case 'route-target': {
					const hospitals = locations.filter((l) => l.type === 'krankenhaus');
					const chosen =
						locations.find((l) => l.id === opts.targetId) ??
						hospitals.reduce<(typeof hospitals)[number] | undefined>(
							(best, h) => (!best || dist(cur, h) < dist(cur, best) ? h : best),
							undefined,
						);
					if (chosen) goTo(chosen, chosen.name);
					else placeAt(cur);
					break;
				}
				case 'optional-target': {
					const chosen = locations.find((l) => l.id === opts.targetId);
					if (chosen) goTo(chosen, chosen.name);
					else placeAt(cur);
					break;
				}
				case 'at-target':
					placeAt(
						v.target_x != null && v.target_y != null ? { x: v.target_x, y: v.target_y } : cur,
						v.target_label,
					);
					break;
				default:
					break;
			}

			const { error } = await supabase.from('vehicles').update(patch).eq('id', v.id);
			if (error) return fail('Status konnte nicht gesetzt werden', error.message);
			await addLog(`${v.callsign}: Status ${status} – ${meta.label}${info}`, {
				vehicleId: v.id,
				incidentId: patch.current_incident_id === null ? (v.current_incident_id ?? null) : v.current_incident_id,
				kind: 'status',
			});
			return true;
		},
		[locations, incidents, nodes, edges, addLog, fail, toast],
	);

	const createVehicle = useCallback(
		async (input: Omit<TablesInsert<'vehicles'>, 'created_by'>) => {
			if (!supabase || !user) return false;
			const station = locations.find((l) => l.id === input.station_id);
			const { data, error } = await supabase
				.from('vehicles')
				.insert({
					...input,
					created_by: user.id,
					pos_x: station?.x ?? 50,
					pos_y: station?.y ?? 50,
					status: input.status ?? 2,
				})
				.select()
				.single();
			if (error) return fail('Fahrzeug konnte nicht angelegt werden', error.message);
			await addLog(`Fahrzeug ${data.callsign} (${data.vehicle_type}) angelegt`, { vehicleId: data.id, kind: 'system' });
			toast({ title: 'Fahrzeug angelegt', body: data.callsign, tone: 'success' });
			return true;
		},
		[user, locations, addLog, fail, toast],
	);

	const updateVehicle = useCallback(
		async (id: string, patch: TablesUpdate<'vehicles'>) => {
			if (!supabase) return false;
			const { error } = await supabase.from('vehicles').update(patch).eq('id', id);
			if (error) return fail('Fahrzeug konnte nicht gespeichert werden', error.message);
			toast({ title: 'Fahrzeug gespeichert', tone: 'success' });
			return true;
		},
		[fail, toast],
	);

	const deleteVehicle = useCallback(
		async (v: Vehicle) => {
			if (!supabase) return false;
			const { error } = await supabase.from('vehicles').delete().eq('id', v.id);
			if (error) return fail('Fahrzeug konnte nicht gelöscht werden', error.message);
			await addLog(`Fahrzeug ${v.callsign} gelöscht`, { kind: 'system' });
			toast({ title: 'Fahrzeug gelöscht', body: v.callsign, tone: 'success' });
			return true;
		},
		[addLog, fail, toast],
	);

	const createIncident = useCallback(
		async (input: {
			keyword: string;
			category: Category;
			priority: number;
			description: string;
			location_label: string;
			caller: string;
			x: number;
			y: number;
		}): Promise<Incident | null> => {
			if (!supabase || !user) return null;
			const { data, error } = await supabase
				.from('incidents')
				.insert({ ...input, created_by: user.id })
				.select()
				.single();
			if (error) {
				fail('Einsatz konnte nicht angelegt werden', error.message);
				return null;
			}
			await addLog(`Einsatz eröffnet: ${incidentLabel(data)} – ${data.location_label || 'ohne Adresse'}`, {
				incidentId: data.id,
				kind: 'system',
			});
			toast({ title: 'Einsatz angelegt', body: incidentLabel(data), tone: 'success' });
			return data;
		},
		[user, addLog, fail, toast],
	);

	const assignVehicles = useCallback(
		async (incident: Incident, vehicleIds: string[]) => {
			if (!supabase || !vehicleIds.length) return false;
			const { error } = await supabase
				.from('incident_vehicles')
				.upsert(
					vehicleIds.map((vehicle_id) => ({ incident_id: incident.id, vehicle_id })),
					{ onConflict: 'incident_id,vehicle_id', ignoreDuplicates: true },
				);
			if (error) return fail('Zuweisung fehlgeschlagen', error.message);

			await supabase.from('vehicles').update({ current_incident_id: incident.id }).in('id', vehicleIds);
			if (incident.status === 'offen') {
				await supabase.from('incidents').update({ status: 'laufend' }).eq('id', incident.id);
			}

			const assigned = vehicles.filter((v) => vehicleIds.includes(v.id));
			const pagerRows = assigned
				.filter((v) => v.owner_id)
				.map((v) => ({
					recipient_id: v.owner_id as string,
					incident_id: incident.id,
					vehicle_id: v.id,
					title: `ALARM ${v.callsign}: ${incident.keyword}`,
					body: [
						incident.location_label && `Ort: ${incident.location_label}`,
						incident.description,
						`Einsatz E-${String(incident.incident_no).padStart(4, '0')}`,
					]
						.filter(Boolean)
						.join(' · '),
				}));
			if (pagerRows.length) await supabase.from('pager_messages').insert(pagerRows);

			await addLog(`Alarmiert: ${assigned.map((v) => v.callsign).join(', ')}`, {
				incidentId: incident.id,
				kind: 'alarm',
			});
			const withoutCrew = assigned.length - pagerRows.length;
			toast({
				title: `${assigned.length} Fahrzeug(e) alarmiert`,
				body: withoutCrew > 0 ? `${withoutCrew} Fahrzeug(e) ohne Besatzung – kein Pager versendet.` : 'Pager-Meldungen wurden versendet.',
				tone: 'success',
			});
			return true;
		},
		[vehicles, addLog, fail, toast],
	);

	const unassignVehicle = useCallback(
		async (incident: Incident, v: Vehicle) => {
			if (!supabase) return false;
			const { error } = await supabase
				.from('incident_vehicles')
				.delete()
				.eq('incident_id', incident.id)
				.eq('vehicle_id', v.id);
			if (error) return fail('Fahrzeug konnte nicht entfernt werden', error.message);
			if (v.current_incident_id === incident.id) {
				await supabase.from('vehicles').update({ current_incident_id: null }).eq('id', v.id);
			}
			await addLog(`${v.callsign} aus Einsatz entlassen`, { incidentId: incident.id, vehicleId: v.id });
			return true;
		},
		[addLog, fail],
	);

	const setIncidentStatus = useCallback(
		async (incident: Incident, status: 'offen' | 'laufend' | 'abgeschlossen') => {
			if (!supabase) return false;
			const { error } = await supabase
				.from('incidents')
				.update({ status, closed_at: status === 'abgeschlossen' ? new Date().toISOString() : null })
				.eq('id', incident.id);
			if (error) return fail('Einsatz konnte nicht aktualisiert werden', error.message);
			if (status === 'abgeschlossen') {
				await supabase.from('vehicles').update({ current_incident_id: null }).eq('current_incident_id', incident.id);
				await addLog(`Einsatz abgeschlossen: ${incidentLabel(incident)}`, { incidentId: incident.id, kind: 'system' });
			} else {
				await addLog(`Einsatzstatus: ${status}`, { incidentId: incident.id, kind: 'system' });
			}
			return true;
		},
		[addLog, fail],
	);

	const deleteIncident = useCallback(
		async (incident: Incident) => {
			if (!supabase) return false;
			const { error } = await supabase.from('incidents').delete().eq('id', incident.id);
			if (error) return fail('Einsatz konnte nicht gelöscht werden', error.message);
			toast({ title: 'Einsatz gelöscht', tone: 'success' });
			return true;
		},
		[fail, toast],
	);

	const saveReport = useCallback(
		async (incident: Incident, report: string) => {
			if (!supabase || !user) return false;
			const { error } = await supabase
				.from('incidents')
				.update({ report, report_author: user.id, report_updated_at: new Date().toISOString() })
				.eq('id', incident.id);
			if (error) return fail('Bericht konnte nicht gespeichert werden', error.message);
			toast({ title: 'Einsatzbericht gespeichert', tone: 'success' });
			return true;
		},
		[user, fail, toast],
	);

	const acknowledgePager = useCallback(
		async (msg: PagerMessage) => {
			if (!supabase) return;
			const at = new Date().toISOString();
			setPager((prev) => prev.map((m) => (m.id === msg.id ? { ...m, read_at: at } : m)));
			await supabase.from('pager_messages').update({ read_at: at }).eq('id', msg.id);
			if (msg.incident_id && msg.vehicle_id) {
				await supabase
					.from('incident_vehicles')
					.update({ acknowledged_at: at })
					.eq('incident_id', msg.incident_id)
					.eq('vehicle_id', msg.vehicle_id);
				const v = vehicles.find((x) => x.id === msg.vehicle_id);
				if (v) await addLog(`${v.callsign}: Alarm quittiert`, { incidentId: msg.incident_id, vehicleId: v.id });
			}
		},
		[vehicles, addLog, setPager],
	);

	const broadcast = useCallback(
		async (title: string, body: string, category: Category | 'alle') => {
			if (!supabase) return false;
			const targets = profiles.filter((p) => category === 'alle' || p.category === category);
			if (!targets.length) return fail('Keine Empfänger gefunden');
			const { error } = await supabase
				.from('pager_messages')
				.insert(targets.map((p) => ({ recipient_id: p.id, title, body })));
			if (error) return fail('Durchsage fehlgeschlagen', error.message);
			await addLog(`Durchsage an ${category === 'alle' ? 'alle' : category}: ${title}`, { kind: 'alarm' });
			toast({ title: 'Durchsage gesendet', body: `${targets.length} Empfänger`, tone: 'success' });
			return true;
		},
		[profiles, addLog, fail, toast],
	);

	return {
		addLog,
		setVehicleStatus,
		createVehicle,
		updateVehicle,
		deleteVehicle,
		createIncident,
		assignVehicles,
		unassignVehicle,
		setIncidentStatus,
		deleteIncident,
		saveReport,
		acknowledgePager,
		broadcast,
	};
}
