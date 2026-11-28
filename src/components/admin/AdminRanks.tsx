import { useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Award, Pencil, Plus, Trash2, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useData, type Rank } from '@/contexts/DataContext';
import { useToast } from '@/contexts/ToastContext';
import { CATEGORY_IDS, CATEGORY_META, type Category } from '@/lib/constants';
import { Badge, Button, Card, CardHeader, EmptyState, Field, Input, Select } from '@/components/ui';

export function AdminRanks() {
  const { ranks, profiles } = useData();
  const { toast } = useToast();
  const [editing, setEditing] = useState<Rank | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category | ''>('');
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState<Category | 'alle'>('alle');

  const reset = () => {
    setEditing(null);
    setName('');
    setCategory('');
  };

  const startEdit = (r: Rank) => {
    setEditing(r);
    setName(r.name);
    setCategory(r.category as Category | null ?? '');
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !name.trim()) return;
    setBusy(true);
    const payload = { name: name.trim(), category: category || null };
    const { error } = editing ?
    await supabase.from('ranks').update(payload).eq('id', editing.id) :
    await supabase.from('ranks').insert({ ...payload, sort_order: Math.max(0, ...ranks.map((r) => r.sort_order)) + 10 });
    setBusy(false);
    if (error) return toast({ title: 'Rang konnte nicht gespeichert werden', body: error.message, tone: 'error' });
    toast({ title: editing ? 'Rang aktualisiert' : 'Rang angelegt', body: payload.name, tone: 'success' });
    reset();
  };

  const remove = async (r: Rank) => {
    if (!supabase) return;
    const used = profiles.filter((p) => p.rank_id === r.id).length;
    if (!window.confirm(`Rang „${r.name}“ löschen?${used ? ` ${used} Konto(en) verlieren dadurch ihren Rang.` : ''}`)) return;
    const { error } = await supabase.from('ranks').delete().eq('id', r.id);
    if (error) toast({ title: 'Löschen fehlgeschlagen', body: error.message, tone: 'error' });
    if (editing?.id === r.id) reset();
  };

  const move = async (r: Rank, dir: -1 | 1) => {
    if (!supabase) return;
    const sorted = [...ranks].sort((a, b) => a.sort_order - b.sort_order);
    const idx = sorted.findIndex((x) => x.id === r.id);
    const other = sorted[idx + dir];
    if (!other) return;
    await Promise.all([
    supabase.from('ranks').update({ sort_order: other.sort_order }).eq('id', r.id),
    supabase.from('ranks').update({ sort_order: r.sort_order }).eq('id', other.id)]
    );
  };

  const sorted = [...ranks].sort((a, b) => a.sort_order - b.sort_order);
  const list = sorted.filter((r) => filter === 'alle' || r.category === filter || !r.category);

  return (
    <div data-ev-id="ev_9d72b1efb1" className="grid gap-5 lg:grid-cols-[360px_1fr]">
			<Card className="h-fit">
				<CardHeader
          title={editing ? 'Rang bearbeiten' : 'Neuer Rang'}
          icon={editing ? <Pencil className="size-4" /> : <Plus className="size-4" />}
          action={
          editing &&
          <button data-ev-id="ev_a2406922dc" onClick={reset} className="text-muted-foreground hover:text-foreground" aria-label="Abbrechen">
								<X className="size-4" />
							</button>

          } />
        
				<form data-ev-id="ev_1301601fb7" onSubmit={submit} className="flex flex-col gap-4 p-4">
					<Field label="Bezeichnung">
						<Input value={name} onChange={(e) => setName(e.target.value)} placeholder="z. B. Oberbrandmeister" required />
					</Field>
					<Field label="Dienst" hint="Ohne Auswahl gilt der Rang für alle Dienste.">
						<Select value={category} onChange={(e) => setCategory(e.target.value as Category | '')}>
							<option data-ev-id="ev_683f23427b" value="">Alle Dienste</option>
							{CATEGORY_IDS.map((c) =>
              <option data-ev-id="ev_7bd5453f53" key={c} value={c}>
									{CATEGORY_META[c].label}
								</option>
              )}
						</Select>
					</Field>
					<Button variant="primary" type="submit" disabled={busy || !name.trim()}>
						{editing ? 'Änderungen speichern' : 'Rang anlegen'}
					</Button>
				</form>
			</Card>

			<Card>
				<div data-ev-id="ev_79b3c78075" className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3">
					<div data-ev-id="ev_7931644f78" className="flex items-center gap-2">
						<Award className="size-4 text-primary" />
						<h2 data-ev-id="ev_b3a59723d9" className="text-sm font-semibold">Rangsystem ({ranks.length})</h2>
					</div>
					<Select value={filter} onChange={(e) => setFilter(e.target.value as Category | 'alle')} className="h-8 w-44 text-xs">
						<option data-ev-id="ev_27fb939a38" value="alle">Alle Dienste</option>
						{CATEGORY_IDS.map((c) =>
            <option data-ev-id="ev_640cbd35cd" key={c} value={c}>
								{CATEGORY_META[c].label}
							</option>
            )}
					</Select>
				</div>
				{list.length === 0 ?
        <EmptyState icon={<Award className="size-5" />} title="Noch keine Ränge" text="Lege links den ersten Rang an." /> :

        <ul data-ev-id="ev_9e737c9212" className="flex flex-col divide-y divide-white/[0.04]">
						{list.map((r) => {
            const used = profiles.filter((p) => p.rank_id === r.id).length;
            const cat = r.category ? CATEGORY_META[r.category as Category] : null;
            return (
              <li data-ev-id="ev_1fcf0d4bcf" key={r.id} className={`flex items-center gap-3 px-4 py-2.5 transition hover:bg-white/[0.02] ${editing?.id === r.id ? 'bg-white/[0.04]' : ''}`}>
									<div data-ev-id="ev_d272ed5baf" className="flex flex-col">
										<button data-ev-id="ev_3769629e43" onClick={() => move(r, -1)} className="text-muted-foreground hover:text-foreground" aria-label="Nach oben">
											<ArrowUp className="size-3.5" />
										</button>
										<button data-ev-id="ev_063fec48f1" onClick={() => move(r, 1)} className="text-muted-foreground hover:text-foreground" aria-label="Nach unten">
											<ArrowDown className="size-3.5" />
										</button>
									</div>
									<div data-ev-id="ev_c4206059e2" className="min-w-0 flex-1">
										<p data-ev-id="ev_cf98dc2e13" className="truncate text-sm font-semibold">{r.name}</p>
										<p data-ev-id="ev_ac1dc07729" className="text-[11px] text-muted-foreground">{used} Konto(en)</p>
									</div>
									{cat ? <Badge color={cat.color}>{cat.label}</Badge> : <Badge color="#a5b4fc">Alle Dienste</Badge>}
									<Button size="sm" variant="ghost" onClick={() => startEdit(r)} aria-label="Bearbeiten">
										<Pencil className="size-3.5" />
									</Button>
									<Button size="sm" variant="danger" onClick={() => remove(r)} aria-label="Löschen">
										<Trash2 className="size-3.5" />
									</Button>
								</li>);

          })}
					</ul>
        }
			</Card>
		</div>);

}