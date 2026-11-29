import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { BarChart3, FileText, Printer, Save, Search } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { useActions } from '@/hooks/use-actions';
import { CATEGORY_IDS, CATEGORY_META, INCIDENT_STATUS_META, PRIORITY_META, formatDateTime, formatDuration, formatTime, incidentLabel, type Category } from '@/lib/constants';
import { MapView } from '@/components/MapView';
import { Badge, Button, Card, CardHeader, CategoryBadge, EmptyState, Input, Textarea } from '@/components/ui';

export default function Reports() {
  const { isDispatcher } = useAuth();
  const { incidents, assignments, vehicles, logs, profiles } = useData();
  const { saveReport } = useActions();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const selId = params.get('einsatz');
  const incident = incidents.find((i) => i.id === selId);

  useEffect(() => {
    setDraft(incident?.report ?? '');
  }, [incident?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const list = incidents.filter((i) => `${i.keyword} ${i.location_label} ${i.incident_no}`.toLowerCase().includes(q.toLowerCase()));

  const stats = useMemo(() => {
    const closed = incidents.filter((i) => i.closed_at);
    const avg = closed.length ?
    closed.reduce((s, i) => s + (new Date(i.closed_at!).getTime() - new Date(i.created_at ?? 0).getTime()) / 1000, 0) / closed.length :
    0;
    return {
      total: incidents.length,
      withReport: incidents.filter((i) => i.report.trim()).length,
      avg,
      byCat: CATEGORY_IDS.map((c) => ({ c, n: incidents.filter((i) => i.category === c).length }))
    };
  }, [incidents]);

  const maxCat = Math.max(1, ...stats.byCat.map((x) => x.n));

  const save = async () => {
    if (!incident) return;
    setSaving(true);
    await saveReport(incident, draft);
    setSaving(false);
  };

  const assigned = incident ? assignments.filter((a) => a.incident_id === incident.id) : [];
  const timeline = incident ? logs.filter((l) => l.incident_id === incident.id).slice().reverse() : [];
  const author = profiles.find((p) => p.id === incident?.report_author);

  return (
    <div data-ev-id="ev_d886e88717" className="flex flex-col gap-5">
			<div data-ev-id="ev_2154fa3811" className="no-print">
				<h1 data-ev-id="ev_c27ddc8e5b" className="text-2xl font-bold">Einsatzberichte</h1>
				<p data-ev-id="ev_e35f9f0713" className="text-sm text-muted-foreground">{isDispatcher ? 'Berichte verfassen, ansehen und drucken.' : 'Berichte ansehen und drucken.'}</p>
			</div>

			<div data-ev-id="ev_9002845f59" className="no-print grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
				<Card className="p-4">
					<p data-ev-id="ev_ffd45ff4ad" className="text-xs text-muted-foreground">Einsätze gesamt</p>
					<p data-ev-id="ev_b76366cb47" className="mt-1 font-mono text-3xl font-bold">{stats.total}</p>
				</Card>
				<Card className="p-4">
					<p data-ev-id="ev_f2bd8975a4" className="text-xs text-muted-foreground">Mit Bericht</p>
					<p data-ev-id="ev_29a392ee96" className="mt-1 font-mono text-3xl font-bold">{stats.withReport}</p>
				</Card>
				<Card className="p-4">
					<p data-ev-id="ev_c0518ce9fa" className="text-xs text-muted-foreground">Ø Einsatzdauer</p>
					<p data-ev-id="ev_fa25bcdc58" className="mt-1 font-mono text-3xl font-bold">{stats.avg ? formatDuration(stats.avg) : '–'}</p>
				</Card>
				<Card className="flex flex-col gap-1.5 p-4">
					<p data-ev-id="ev_7eb8f13357" className="flex items-center gap-1.5 text-xs text-muted-foreground">
						<BarChart3 className="size-3.5" />
						Nach Dienst
					</p>
					{stats.byCat.map(({ c, n }) =>
          <div data-ev-id="ev_4074424cbd" key={c} className="flex items-center gap-2 text-[11px]">
							<span data-ev-id="ev_b4fbe5505a" className="w-8 text-muted-foreground">{CATEGORY_META[c].short}</span>
							<div data-ev-id="ev_0bd5260f28" className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/5">
								<div data-ev-id="ev_d56ead0319" className="h-full rounded-full" style={{ width: `${n / maxCat * 100}%`, backgroundColor: CATEGORY_META[c].color }} />
							</div>
							<span data-ev-id="ev_fc589a16cf" className="w-6 text-right font-mono">{n}</span>
						</div>
          )}
				</Card>
			</div>

			<div data-ev-id="ev_0d4a3d73e5" className="grid gap-5 xl:grid-cols-[340px_1fr]">
				<Card className="no-print">
					<div data-ev-id="ev_02dcf5dd62" className="border-b border-white/[0.06] p-3">
						<div data-ev-id="ev_fb60a46987" className="relative">
							<Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
							<Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Einsatz suchen …" className="pl-9" />
						</div>
					</div>
					<div data-ev-id="ev_621d00dba5" className="flex max-h-[640px] flex-col gap-1 overflow-y-auto p-2">
						{list.length === 0 && <EmptyState icon={<FileText className="size-5" />} title="Keine Einsätze" />}
						{list.map((i) =>
            <button data-ev-id="ev_ac318bd5b3"
            key={i.id}
            onClick={() => setParams({ einsatz: i.id })}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-left transition ${i.id === selId ? 'bg-white/[0.07]' : 'hover:bg-white/[0.04]'}`}>
              
								<FileText className="size-4 shrink-0" style={{ color: i.report.trim() ? '#22c55e' : '#5b6680' }} />
								<div data-ev-id="ev_6364cd9663" className="min-w-0 flex-1">
									<p data-ev-id="ev_34bf0d4a6e" className="truncate text-sm font-medium">{incidentLabel(i)}</p>
									<p data-ev-id="ev_c891acbde6" className="text-[11px] text-muted-foreground">
										{formatDateTime(i.created_at)} · {i.report.trim() ? 'Bericht vorhanden' : 'kein Bericht'}
									</p>
								</div>
							</button>
            )}
					</div>
				</Card>

				{incident ?
        <Card className="print-area">
						<CardHeader
            title={`Einsatzbericht ${incidentLabel(incident)}`}
            icon={<FileText className="size-4" />}
            action={
            <Button size="sm" variant="secondary" onClick={() => window.print()} className="no-print">
									<Printer className="size-3.5" />
									Drucken
								</Button>
            } />
          
						<div data-ev-id="ev_f7de9d04ea" className="flex flex-col gap-6 p-5">
							<div data-ev-id="ev_f7f04f41e0" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
								{[
              { k: 'Dienst', v: <CategoryBadge category={incident.category} /> },
              { k: 'Priorität', v: <Badge color={PRIORITY_META[incident.priority]?.color ?? '#fff'}>{PRIORITY_META[incident.priority]?.label}</Badge> },
              { k: 'Status', v: <Badge color={INCIDENT_STATUS_META[incident.status]?.color ?? '#fff'}>{INCIDENT_STATUS_META[incident.status]?.label}</Badge> },
              {
                k: 'Dauer',
                v:
                <span data-ev-id="ev_c1cbd55787" className="font-mono text-sm">
												{incident.closed_at ? formatDuration((new Date(incident.closed_at).getTime() - new Date(incident.created_at ?? 0).getTime()) / 1000) : 'läuft'}
											</span>

              },
              { k: 'Eröffnet', v: <span data-ev-id="ev_c8f0a33d98" className="font-mono text-sm">{formatDateTime(incident.created_at)}</span> },
              { k: 'Abgeschlossen', v: <span data-ev-id="ev_5aacfdf9d2" className="font-mono text-sm">{formatDateTime(incident.closed_at)}</span> },
              { k: 'Einsatzort', v: <span data-ev-id="ev_407a48387c" className="text-sm">{incident.location_label || '–'}</span> },
              { k: 'Anrufer', v: <span data-ev-id="ev_47805c8273" className="text-sm">{incident.caller || '–'}</span> }].
              map(({ k, v }) =>
              <div data-ev-id="ev_eb83f05751" key={k} className="flex flex-col gap-1">
										<span data-ev-id="ev_305eee9e39" className="text-[11px] text-muted-foreground">{k}</span>
										{v}
									</div>
              )}
							</div>

							{incident.description &&
            <div data-ev-id="ev_24061fc70c" className="flex flex-col gap-1">
									<span data-ev-id="ev_0e97fa9d1f" className="text-[11px] text-muted-foreground">Lagemeldung</span>
									<p data-ev-id="ev_20c11d8361" className="text-sm text-pretty">{incident.description}</p>
								</div>
            }

							<div data-ev-id="ev_17cb87e066" className="grid gap-5 lg:grid-cols-2">
								<div data-ev-id="ev_c7960c55f0" className="flex flex-col gap-2">
									<span data-ev-id="ev_0dd1a6a876" className="text-[11px] text-muted-foreground">Eingesetzte Kräfte ({assigned.length})</span>
									{assigned.length === 0 && <p data-ev-id="ev_0edf0d82bd" className="text-sm text-muted-foreground">Keine</p>}
									{assigned.map((a) => {
                  const v = vehicles.find((x) => x.id === a.vehicle_id);
                  const crew = profiles.find((p) => p.id === v?.owner_id);
                  return (
                    <div data-ev-id="ev_e10cb65a42" key={a.id} className="flex items-center justify-between rounded-md bg-white/[0.03] px-3 py-2 text-sm">
												<span data-ev-id="ev_008c25c2f2">
													<span data-ev-id="ev_84afdfed5c" style={{ color: CATEGORY_META[v?.category as Category ?? 'feuerwehr']?.color }}>{v?.callsign ?? 'Gelöschtes Fahrzeug'}</span>
													{crew && <span data-ev-id="ev_8c7b9c60cc" className="text-muted-foreground"> · {crew.roblox_name}</span>}
												</span>
												<span data-ev-id="ev_97515b981a" className="font-mono text-[11px] text-muted-foreground">
													{formatTime(a.assigned_at)}
													{a.acknowledged_at && ` ✓ ${formatTime(a.acknowledged_at)}`}
												</span>
											</div>);

                })}
								</div>
								<div data-ev-id="ev_613b18f09c" className="no-print">
									<MapView onlyIncidentId={incident.id} hideVehicles />
								</div>
							</div>

							{timeline.length > 0 &&
            <div data-ev-id="ev_b99a2a64d6" className="flex flex-col gap-2">
									<span data-ev-id="ev_b0fdc3d2e5" className="text-[11px] text-muted-foreground">Zeitstrahl</span>
									<div data-ev-id="ev_b7e8bda82b" className="flex flex-col gap-1.5 border-l-2 border-white/10 pl-4">
										{timeline.map((l) =>
                <div data-ev-id="ev_ff378c492c" key={l.id} className="relative text-sm">
												<span data-ev-id="ev_159d0315e2" className="absolute -left-[21px] top-1.5 size-2 rounded-full bg-accent" />
												<span data-ev-id="ev_89c74ccc1f" className="font-mono text-xs text-muted-foreground">{formatTime(l.created_at, true)}</span> {l.message}
											</div>
                )}
									</div>
								</div>
            }

							<div data-ev-id="ev_9f5ee64bb2" className="flex flex-col gap-2">
								<div data-ev-id="ev_79074c2586" className="flex items-center justify-between">
									<span data-ev-id="ev_40778b2b1f" className="text-[11px] text-muted-foreground">Bericht</span>
									{incident.report_updated_at &&
                <span data-ev-id="ev_c09d75d5cf" className="text-[11px] text-muted-foreground">
											{author?.roblox_name ?? 'Unbekannt'} · {formatDateTime(incident.report_updated_at)}
										</span>
                }
								</div>
								{isDispatcher ?
              <>
										<Textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  className="no-print min-h-48"
                  placeholder="Lage bei Eintreffen, durchgeführte Maßnahmen, Verletzte, Sachschaden, Besonderheiten …" />
                
										<p data-ev-id="ev_023b812ef6" className="hidden whitespace-pre-wrap text-sm print:block">{draft}</p>
										<div data-ev-id="ev_ffe2992bce" className="no-print flex justify-end">
											<Button variant="primary" onClick={save} disabled={saving || draft === incident.report}>
												<Save className="size-4" />
												Bericht speichern
											</Button>
										</div>
									</> :

              <p data-ev-id="ev_4224e0777e" className="whitespace-pre-wrap rounded-lg border border-white/[0.06] bg-white/[0.02] p-4 text-sm text-pretty">
										{incident.report.trim() || 'Für diesen Einsatz wurde noch kein Bericht verfasst.'}
									</p>
              }
							</div>
						</div>
					</Card> :

        <Card className="no-print">
						<EmptyState icon={<FileText className="size-5" />} title="Einsatz auswählen" text="Wähle links einen Einsatz, um den Bericht anzuzeigen." />
					</Card>
        }
			</div>
		</div>);

}