import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { Building2, Crosshair, Hospital, MapPin, Minus, Plus, RotateCcw, Siren } from 'lucide-react';
import mapImage from '@/assets/uploads/city-map.png';
import { useData, type Incident, type MapEdge, type MapLocation, type MapNode, type Vehicle } from '@/contexts/DataContext';
import { useNow } from '@/hooks/use-now';
import { CATEGORY_META, STATUS_META, type Category } from '@/lib/constants';
import { currentPosition, routeProgress, type Pt } from '@/lib/routing';

export interface MapViewProps {
  className?: string;
  onMapClick?: (p: Pt) => void;
  selectedVehicleId?: string | null;
  onVehicleClick?: (v: Vehicle) => void;
  selectedIncidentId?: string | null;
  onIncidentClick?: (i: Incident) => void;
  onLocationClick?: (l: MapLocation) => void;
  showNetwork?: boolean;
  onNodeClick?: (n: MapNode) => void;
  selectedNodeId?: string | null;
  onEdgeClick?: (e: MapEdge) => void;
  pendingPoint?: Pt | null;
  categoryFilter?: Category[];
  onlyIncidentId?: string | null;
  hideVehicles?: boolean;
}

const MAX_SCALE = 5;

export function MapView({
  className = '',
  onMapClick,
  selectedVehicleId,
  onVehicleClick,
  selectedIncidentId,
  onIncidentClick,
  onLocationClick,
  showNetwork = false,
  onNodeClick,
  selectedNodeId,
  onEdgeClick,
  pendingPoint,
  categoryFilter,
  onlyIncidentId,
  hideVehicles = false
}: MapViewProps) {
  const { vehicles, incidents, locations, nodes, edges } = useData();
  const now = useNow(1000);
  const containerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ scale: 1, tx: 0, ty: 0 });
  const drag = useRef<{x: number;y: number;tx: number;ty: number;moved: boolean;} | null>(null);
  const suppressClick = useRef(false);

  const clampView = useCallback((scale: number, tx: number, ty: number) => {
    const el = containerRef.current;
    if (!el) return { scale, tx, ty };
    const w = el.clientWidth;
    const h = el.clientHeight;
    return {
      scale,
      tx: Math.min(0, Math.max(w - w * scale, tx)),
      ty: Math.min(0, Math.max(h - h * scale, ty))
    };
  }, []);

  const zoomAt = useCallback(
    (factor: number, px: number, py: number) => {
      setView((v) => {
        const scale = Math.min(MAX_SCALE, Math.max(1, v.scale * factor));
        const k = scale / v.scale;
        return clampView(scale, px - (px - v.tx) * k, py - (py - v.ty) * k);
      });
    },
    [clampView]
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - rect.left, e.clientY - rect.top);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAt]);

  const onPointerDown = (e: ReactPointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY, tx: view.tx, ty: view.ty, moved: false };
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) > 5) d.moved = true;
    if (d.moved && view.scale > 1) setView((v) => clampView(v.scale, d.tx + dx, d.ty + dy));
  };
  const onPointerUp = () => {
    suppressClick.current = !!drag.current?.moved;
    drag.current = null;
  };

  const handleClick = (e: ReactMouseEvent) => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    if (!onMapClick || !innerRef.current) return;
    const rect = innerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width * 100;
    const y = (e.clientY - rect.top) / rect.height * 100;
    onMapClick({ x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 });
  };

  const inv = 1 / view.scale;
  const markerTransform = (extraPx = 0) => `translate(calc(-50% + ${extraPx}px), -50%) scale(${inv})`;

  const visibleVehicles = useMemo(
    () => hideVehicles ? [] : vehicles.filter((v) => !categoryFilter || categoryFilter.includes(v.category as Category)),
    [vehicles, categoryFilter, hideVehicles]
  );
  const visibleIncidents = useMemo(
    () =>
    incidents.filter((i) => {
      if (onlyIncidentId) return i.id === onlyIncidentId;
      if (i.status === 'abgeschlossen') return false;
      return !categoryFilter || categoryFilter.includes(i.category as Category);
    }),
    [incidents, categoryFilter, onlyIncidentId]
  );

  const vehiclePositions = useMemo(() => {
    const groups = new Map<string, number>();
    return visibleVehicles.
    map((v) => {
      const p = currentPosition(v, now);
      if (!p) return null;
      const key = `${Math.round(p.x * 2)}-${Math.round(p.y * 2)}`;
      const idx = groups.get(key) ?? 0;
      groups.set(key, idx + 1);
      return { v, p, offset: idx, prog: routeProgress(v, now) };
    }).
    filter((x): x is NonNullable<typeof x> => x !== null);
  }, [visibleVehicles, now]);

  const nodeById = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  return (
    <div data-ev-id="ev_6cf4cc7955"
    ref={containerRef}
    className={`relative aspect-[2048/1165] w-full touch-none select-none overflow-hidden rounded-xl border border-white/[0.08] bg-[#0b1220] ${onMapClick ? 'cursor-crosshair' : view.scale > 1 ? 'cursor-grab' : ''} ${className}`}
    onPointerDown={onPointerDown}
    onPointerMove={onPointerMove}
    onPointerUp={onPointerUp}
    onPointerLeave={onPointerUp}>
      
			<div data-ev-id="ev_38b99928de"
      ref={innerRef}
      className="absolute inset-0 origin-top-left"
      style={{ transform: `translate(${view.tx}px, ${view.ty}px) scale(${view.scale})` }}
      onClick={handleClick}>
        
				<img data-ev-id="ev_bf2fb11114" src={mapImage} alt="Lagekarte" draggable={false} className="absolute inset-0 size-full object-fill" />
				<div data-ev-id="ev_186829ddc0" className="pointer-events-none absolute inset-0 bg-[linear-gradient(#ffffff08_1px,transparent_1px),linear-gradient(90deg,#ffffff08_1px,transparent_1px)] bg-[size:5%_7.5%]" />

				{/* Linien: Straßennetz & Routen */}
				<svg data-ev-id="ev_6d06558850" className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
					{showNetwork &&
          edges.map((e) => {
            const a = nodeById.get(e.node_a);
            const b = nodeById.get(e.node_b);
            if (!a || !b) return null;
            return (
              <g data-ev-id="ev_354eb50857" key={e.id}>
									<line data-ev-id="ev_7277c264b6" x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#22d3ee" strokeOpacity={0.7} strokeWidth={2} vectorEffect="non-scaling-stroke" />
									{onEdgeClick &&
                <line data-ev-id="ev_6cccd13a8f"
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="transparent"
                strokeWidth={12}
                vectorEffect="non-scaling-stroke"
                className="pointer-events-auto cursor-pointer"
                onClick={(ev) => {
                  ev.stopPropagation();
                  onEdgeClick(e);
                }} />

                }
								</g>);

          })}

					{vehiclePositions.map(({ v, prog }) => {
            if (!prog || prog.arrived) return null;
            const color = STATUS_META[v.status]?.color ?? '#fff';
            const pts = prog.pts.map((p) => `${p.x},${p.y}`).join(' ');
            const selected = v.id === selectedVehicleId;
            return (
              <g data-ev-id="ev_775f33b6c4" key={`r-${v.id}`} opacity={selectedVehicleId && !selected ? 0.35 : 1}>
								<polyline data-ev-id="ev_4134f59766" points={pts} fill="none" stroke={color} strokeOpacity={0.25} strokeWidth={selected ? 8 : 6} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
								<polyline data-ev-id="ev_7faa5c2db4" points={pts} fill="none" stroke={color} strokeWidth={selected ? 3 : 2.2} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" className="route-flow" />
							</g>);

          })}
				</svg>

				{/* Straßennetz-Knoten */}
				{showNetwork &&
        nodes.map((n) =>
        <button data-ev-id="ev_d4df7eabfe"
        key={n.id}
        onClick={(e) => {
          e.stopPropagation();
          onNodeClick?.(n);
        }}
        className={`absolute z-30 size-3 rounded-full border-2 transition ${n.id === selectedNodeId ? 'border-white bg-primary shadow-[0_0_12px_#ff3b4e]' : 'border-[#0b1220] bg-accent hover:bg-white'}`}
        style={{ left: `${n.x}%`, top: `${n.y}%`, transform: markerTransform() }}
        aria-label="Straßenknoten" />

        )}

				{/* Orte */}
				{locations.map((l) => {
          const color = l.type === 'krankenhaus' ? '#f8fafc' : l.category ? CATEGORY_META[l.category as Category].color : '#a5b4fc';
          const Icon = l.type === 'krankenhaus' ? Hospital : l.type === 'wache' ? Building2 : MapPin;
          return (
            <button data-ev-id="ev_f16d41a0b0"
            key={l.id}
            onClick={(e) => {
              if (!onLocationClick) return;
              e.stopPropagation();
              onLocationClick(l);
            }}
            className="group absolute z-10 flex flex-col items-center"
            style={{ left: `${l.x}%`, top: `${l.y}%`, transform: markerTransform() }}
            title={l.name}>
              
							<span data-ev-id="ev_913be3dc30"
              className="flex size-7 items-center justify-center rounded-md border bg-[#0a1120]/90 backdrop-blur"
              style={{ borderColor: `${color}88`, color, boxShadow: `0 0 14px -4px ${color}` }}>
                
								<Icon className="size-4" />
							</span>
							<span data-ev-id="ev_cd5bbff360" className="pointer-events-none mt-1 whitespace-nowrap rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white/90 opacity-0 transition group-hover:opacity-100">
								{l.name}
							</span>
						</button>);

        })}

				{/* Einsätze */}
				{visibleIncidents.map((i) => {
          const color = CATEGORY_META[i.category as Category]?.color ?? '#ef4444';
          const selected = i.id === selectedIncidentId;
          return (
            <button data-ev-id="ev_49fda62e11"
            key={i.id}
            onClick={(e) => {
              if (!onIncidentClick) return;
              e.stopPropagation();
              onIncidentClick(i);
            }}
            className="absolute z-20 flex flex-col items-center"
            style={{ left: `${i.x}%`, top: `${i.y}%`, transform: markerTransform() }}
            title={i.keyword}>
              
							<span data-ev-id="ev_8891174d09" className="relative flex size-8 items-center justify-center">
								{i.status !== 'abgeschlossen' && <span data-ev-id="ev_65ec3a7029" className="incident-pulse absolute inset-0 rounded-full" style={{ backgroundColor: color }} />}
								<span data-ev-id="ev_0e9bb41bff"
                className={`relative flex size-8 items-center justify-center rounded-full border-2 text-white ${selected ? 'border-white' : 'border-white/70'}`}
                style={{ backgroundColor: color, boxShadow: `0 0 22px ${color}` }}>
                  
									<Siren className="size-4" />
								</span>
							</span>
							<span data-ev-id="ev_a44d2049a4" className="mt-1 whitespace-nowrap rounded bg-black/75 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
								E-{String(i.incident_no).padStart(4, '0')}
							</span>
						</button>);

        })}

				{/* Routenziele */}
				{vehiclePositions.map(({ v, prog }) => {
          if (!prog || prog.arrived || v.id !== selectedVehicleId) return null;
          const end = prog.pts[prog.pts.length - 1];
          return (
            <span data-ev-id="ev_0adc14193e"
            key={`t-${v.id}`}
            className="pointer-events-none absolute z-20 size-3 rounded-full border-2 border-white"
            style={{ left: `${end.x}%`, top: `${end.y}%`, transform: markerTransform(), backgroundColor: STATUS_META[v.status]?.color }} />);


        })}

				{/* Fahrzeuge */}
				{vehiclePositions.map(({ v, p, offset }) => {
          const status = STATUS_META[v.status] ?? STATUS_META[6];
          const cat = CATEGORY_META[v.category as Category] ?? CATEGORY_META.feuerwehr;
          const selected = v.id === selectedVehicleId;
          return (
            <button data-ev-id="ev_b7ff77ede8"
            key={v.id}
            onClick={(e) => {
              if (!onVehicleClick) return;
              e.stopPropagation();
              onVehicleClick(v);
            }}
            className={`absolute flex items-center gap-1 rounded-md border bg-[#070c17]/90 py-0.5 pl-0.5 pr-1.5 backdrop-blur ${selected ? 'z-40 ring-2 ring-white' : 'z-30'} ${v.status === 0 || v.status === 5 ? 'animate-pulse' : ''}`}
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              transform: markerTransform(offset * 18),
              borderColor: cat.color,
              boxShadow: `0 0 16px -4px ${status.color}`,
              transition: 'left 1s linear, top 1s linear'
            }}
            title={`${v.callsign} – Status ${v.status}: ${status.label}`}>
              
							<span data-ev-id="ev_6b3ed635e3" className="flex size-4 items-center justify-center rounded-sm font-mono text-[10px] font-bold text-white" style={{ backgroundColor: status.color }}>
								{v.status}
							</span>
							<span data-ev-id="ev_a3cf6273b6" className="whitespace-nowrap text-[10px] font-semibold text-white">{v.callsign}</span>
						</button>);

        })}

				{pendingPoint &&
        <span data-ev-id="ev_52dd2eb646" className="pointer-events-none absolute z-50 text-primary drop-shadow-[0_0_8px_#ff3b4e]" style={{ left: `${pendingPoint.x}%`, top: `${pendingPoint.y}%`, transform: markerTransform() }}>
						<Crosshair className="size-7" />
					</span>
        }
			</div>

			{/* Effekte */}
			<div data-ev-id="ev_883dd3bc03" className="pointer-events-none absolute inset-0 overflow-hidden">
				<div data-ev-id="ev_da6b17097b" className="radar-sweep absolute left-1/2 top-1/2 aspect-square w-[180%] -translate-x-1/2 -translate-y-1/2 bg-[conic-gradient(from_0deg,transparent_0deg,transparent_320deg,#22d3ee14_350deg,#22d3ee26_360deg)]" />
			</div>
			<div data-ev-id="ev_4b372c523c" className="pointer-events-none absolute inset-0 shadow-[inset_0_0_80px_20px_#060a13]" />

			<div data-ev-id="ev_2ba76a6ceb" className="absolute bottom-3 right-3 z-50 flex flex-col overflow-hidden rounded-lg border border-white/10 bg-[#0a1120]/85 backdrop-blur-xl" onPointerDown={(e) => e.stopPropagation()}>
				{[
        { icon: Plus, label: 'Vergrößern', fn: () => zoomAt(1.4, (containerRef.current?.clientWidth ?? 0) / 2, (containerRef.current?.clientHeight ?? 0) / 2) },
        { icon: Minus, label: 'Verkleinern', fn: () => zoomAt(1 / 1.4, (containerRef.current?.clientWidth ?? 0) / 2, (containerRef.current?.clientHeight ?? 0) / 2) },
        { icon: RotateCcw, label: 'Zurücksetzen', fn: () => setView({ scale: 1, tx: 0, ty: 0 }) }].
        map(({ icon: Icon, label, fn }) =>
        <button data-ev-id="ev_aa66bec512" key={label} onClick={fn} aria-label={label} title={label} className="flex size-9 items-center justify-center text-muted-foreground transition hover:bg-white/10 hover:text-foreground">
						<Icon className="size-4" />
					</button>
        )}
			</div>
		</div>);

}