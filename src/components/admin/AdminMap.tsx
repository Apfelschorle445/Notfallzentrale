import { useState, type FormEvent } from 'react';
import { Building2, Hospital, MapPin, Network, Pencil, Trash2, Waypoints, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useData, type MapEdge, type MapLocation, type MapNode } from '@/contexts/DataContext';
import { useToast } from '@/contexts/ToastContext';
import { CATEGORY_IDS, CATEGORY_META, LOCATION_META, type Category, type LocationType } from '@/lib/constants';
import type { Pt } from '@/lib/routing';
import { MapView } from '@/components/MapView';
import { Badge, Button, Card, CardHeader, Field, Input, Select } from '@/components/ui';

type Mode = 'orte' | 'netz';

export function AdminMap({ locationsOnly = false }: { locationsOnly?: boolean }) {
  const { locations, nodes, edges } = useData();
  const { toast } = useToast();
  const [mode, setMode] = useState<Mode>('orte');

  // Orte
  const [editing, setEditing] = useState<MapLocation | null>(null);
  const [point, setPoint] = useState<Pt | null>(null);
  const [name, setName] = useState('');
  const [type, setType] = useState<LocationType>('wache');
  const [category, setCategory] = useState<Category | ''>('feuerwehr');

  // Netz
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  const err = (title: string, body?: string) => toast({ title, body, tone: 'error' });

  const resetLocation = () => {
    setEditing(null);
    setPoint(null);
    setName('');
    setType('wache');
    setCategory('feuerwehr');
  };

  const editLocation = (l: MapLocation) => {
    setEditing(l);
    setPoint({ x: l.x, y: l.y });
    setName(l.name);
    setType(l.type as LocationType);
    setCategory(l.category as Category | null ?? '');
  };

  const saveLocation = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !point || !name.trim()) return;
    const payload = {
      name: name.trim(),
      type,
      category: type === 'wache' ? category || null : null,
      x: point.x,
      y: point.y
    };
    const { error } = editing ?
    await supabase.from('map_locations').update(payload).eq('id', editing.id) :
    await supabase.from('map_locations').insert(payload);
    if (error) return err('Ort konnte nicht gespeichert werden', error.message);
    toast({ title: editing ? 'Ort aktualisiert' : 'Ort angelegt', body: payload.name, tone: 'success' });
    resetLocation();
  };

  const deleteLocation = async (l: MapLocation) => {
    if (!supabase || !window.confirm(`„${l.name}“ löschen? Fahrzeuge dieser Wache verlieren ihre Wachenzuordnung.`)) return;
    const { error } = await supabase.from('map_locations').delete().eq('id', l.id);
    if (error) return err('Löschen fehlgeschlagen', error.message);
    if (editing?.id === l.id) resetLocation();
  };

  const edgeExists = (a: string, b: string) =>
  edges.some((e) => e.node_a === a && e.node_b === b || e.node_a === b && e.node_b === a);

  const connect = async (a: string, b: string) => {
    if (!supabase || a === b || edgeExists(a, b)) return;
    const { error } = await supabase.from('map_edges').insert({ node_a: a, node_b: b });
    if (error) err('Verbindung fehlgeschlagen', error.message);
  };

  const addNode = async (p: Pt) => {
    if (!supabase) return;
    const { data, error } = await supabase.from('map_nodes').insert({ x: p.x, y: p.y }).select().single();
    if (error || !data) return err('Knoten konnte nicht gesetzt werden', error?.message);
    if (selectedNode) await connect(selectedNode, data.id);
    setSelectedNode(data.id);
  };

  const clickNode = async (n: MapNode) => {
    if (!selectedNode) return setSelectedNode(n.id);
    if (selectedNode === n.id) return setSelectedNode(null);
    await connect(selectedNode, n.id);
    setSelectedNode(n.id);
  };

  const deleteNode = async () => {
    if (!supabase || !selectedNode) return;
    const { error } = await supabase.from('map_nodes').delete().eq('id', selectedNode);
    if (error) return err('Knoten konnte nicht gelöscht werden', error.message);
    setSelectedNode(null);
  };

  const clickEdge = async (e: MapEdge) => {
    if (!supabase || !window.confirm('Diese Straßenverbindung löschen?')) return;
    const { error } = await supabase.from('map_edges').delete().eq('id', e.id);
    if (error) err('Verbindung konnte nicht gelöscht werden', error.message);
  };

  const onMapClick = (p: Pt) => {
    if (mode === 'orte') setPoint(p);else
    addNode(p);
  };

  const iconFor = (t: string) => t === 'krankenhaus' ? Hospital : t === 'wache' ? Building2 : MapPin;

  return (
    <div data-ev-id="ev_7e5352ef1e" className="grid gap-5 xl:grid-cols-[1fr_360px]">
			<div data-ev-id="ev_f09a07bff9" className="flex flex-col gap-3">
				{!locationsOnly &&
				<div data-ev-id="ev_dd320b566a" className="flex flex-wrap items-center gap-2">
					{(
          [
          { id: 'orte', label: 'Wachen & Orte', icon: MapPin },
          { id: 'netz', label: 'Straßennetz', icon: Network }] as
          const).
          map(({ id, label, icon: Icon }) =>
          <Button
            key={id}
            size="sm"
            variant={mode === id ? 'primary' : 'secondary'}
            onClick={() => {
              setMode(id);
              setSelectedNode(null);
              resetLocation();
            }}>
            
							<Icon className="size-3.5" />
							{label}
						</Button>
          )}
					<span data-ev-id="ev_9ee2cdddf8" className="ml-auto font-mono text-[11px] text-muted-foreground">
						{nodes.length} Knoten · {edges.length} Verbindungen · {locations.length} Orte
					</span>
				</div>
				}
				<MapView
          onMapClick={onMapClick}
          pendingPoint={mode === 'orte' ? point : null}
          showNetwork={mode === 'netz'}
          onNodeClick={clickNode}
          selectedNodeId={selectedNode}
          onEdgeClick={mode === 'netz' ? clickEdge : undefined}
          onLocationClick={mode === 'orte' ? editLocation : undefined}
          hideVehicles />
        
			</div>

			{mode === 'orte' ?
      <div data-ev-id="ev_5f832339ab" className="flex flex-col gap-5">
					<Card>
						<CardHeader
            title={editing ? 'Ort bearbeiten' : 'Neuer Ort'}
            icon={editing ? <Pencil className="size-4" /> : <MapPin className="size-4" />}
            action={
            (editing || point) &&
            <button data-ev-id="ev_54cf707840" onClick={resetLocation} className="text-muted-foreground hover:text-foreground" aria-label="Abbrechen">
										<X className="size-4" />
									</button>

            } />
          
						<form data-ev-id="ev_fead316e92" onSubmit={saveLocation} className="flex flex-col gap-4 p-4">
							<p data-ev-id="ev_46181b34ba" className="text-xs text-muted-foreground text-pretty">
								{point ?
              `Position: ${point.x.toFixed(1)} % / ${point.y.toFixed(1)} % – klicke erneut in die Karte, um sie zu ändern.` :
              'Klicke in die Karte, um die Position festzulegen, oder wähle einen bestehenden Ort zum Bearbeiten.'}
							</p>
							<Field label="Name">
								<Input value={name} onChange={(e) => setName(e.target.value)} placeholder="z. B. Feuerwache 2" required />
							</Field>
							<Field label="Art">
								<Select value={type} onChange={(e) => setType(e.target.value as LocationType)}>
									{(Object.keys(LOCATION_META) as LocationType[]).map((t) =>
                <option data-ev-id="ev_856915e591" key={t} value={t}>
											{LOCATION_META[t].label}
										</option>
                )}
								</Select>
							</Field>
							{type === 'wache' &&
            <Field label="Dienst">
									<Select value={category} onChange={(e) => setCategory(e.target.value as Category | '')}>
										{CATEGORY_IDS.map((c) =>
                <option data-ev-id="ev_f505259670" key={c} value={c}>
												{CATEGORY_META[c].label}
											</option>
                )}
									</Select>
								</Field>
            }
							<Button variant="primary" type="submit" disabled={!point || !name.trim()}>
								{editing ? 'Änderungen speichern' : 'Ort anlegen'}
							</Button>
						</form>
					</Card>

					<Card>
						<CardHeader title={`Orte (${locations.length})`} icon={<Building2 className="size-4" />} />
						<ul data-ev-id="ev_2ed46f4f23" className="flex max-h-[420px] flex-col divide-y divide-white/[0.04] overflow-y-auto">
							{locations.map((l) => {
              const Icon = iconFor(l.type);
              const cat = l.category ? CATEGORY_META[l.category as Category] : null;
              return (
                <li data-ev-id="ev_c8c0b447fe" key={l.id} className={`flex items-center gap-3 px-4 py-2.5 ${editing?.id === l.id ? 'bg-white/[0.04]' : ''}`}>
										<Icon className="size-4 shrink-0" style={{ color: cat?.color ?? '#e7edf7' }} />
										<div data-ev-id="ev_2e8e9f6eeb" className="min-w-0 flex-1">
											<p data-ev-id="ev_ded6e6914f" className="truncate text-sm font-medium">{l.name}</p>
											<p data-ev-id="ev_51e7e31e07" className="text-[11px] text-muted-foreground">{LOCATION_META[l.type as LocationType]?.label}</p>
										</div>
										{cat && <Badge color={cat.color}>{cat.short}</Badge>}
										<Button size="sm" variant="ghost" onClick={() => editLocation(l)} aria-label="Bearbeiten">
											<Pencil className="size-3.5" />
										</Button>
										<Button size="sm" variant="danger" onClick={() => deleteLocation(l)} aria-label="Löschen">
											<Trash2 className="size-3.5" />
										</Button>
									</li>);

            })}
						</ul>
					</Card>
				</div> :

      <Card className="h-fit">
					<CardHeader title="Straßennetz bearbeiten" icon={<Waypoints className="size-4" />} />
					<div data-ev-id="ev_f267b64553" className="flex flex-col gap-4 p-4 text-sm">
						<ul data-ev-id="ev_077a5b9e14" className="flex flex-col gap-2.5 text-xs text-muted-foreground">
							<li data-ev-id="ev_6b6138061f">
								<span data-ev-id="ev_2b42da2033" className="font-semibold text-foreground">Klick in die Karte:</span> setzt einen neuen Knoten. Ist ein Knoten ausgewählt, wird er automatisch verbunden – so zeichnest du Straßen am Stück.
							</li>
							<li data-ev-id="ev_3c5e582150">
								<span data-ev-id="ev_880f421bd0" className="font-semibold text-foreground">Klick auf Knoten:</span> auswählen bzw. mit dem ausgewählten Knoten verbinden.
							</li>
							<li data-ev-id="ev_5076f64def">
								<span data-ev-id="ev_b8011c6832" className="font-semibold text-foreground">Klick auf Linie:</span> Verbindung löschen.
							</li>
						</ul>
						<div data-ev-id="ev_2059099226" className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 text-xs">
							{selectedNode ?
            <span data-ev-id="ev_1d2a86b579">
									Knoten ausgewählt ·{' '}
									{edges.filter((e) => e.node_a === selectedNode || e.node_b === selectedNode).length} Verbindung(en)
								</span> :

            <span data-ev-id="ev_cee26fcb27" className="text-muted-foreground">Kein Knoten ausgewählt</span>
            }
						</div>
						<div data-ev-id="ev_cd3a9b6106" className="flex gap-2">
							<Button size="sm" variant="secondary" onClick={() => setSelectedNode(null)} disabled={!selectedNode} className="flex-1">
								Auswahl aufheben
							</Button>
							<Button size="sm" variant="danger" onClick={deleteNode} disabled={!selectedNode} className="flex-1">
								<Trash2 className="size-3.5" />
								Knoten löschen
							</Button>
						</div>
						<p data-ev-id="ev_8788b50800" className="text-[11px] text-muted-foreground text-pretty">
							Fahrzeuge folgen bei Status 1, 3, 7 und optional 6 dem kürzesten Weg über dieses Netz. Gibt es kein Netz, fahren sie Luftlinie.
						</p>
					</div>
				</Card>
      }
		</div>);

}
