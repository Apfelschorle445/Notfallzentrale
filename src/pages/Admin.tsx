import { useState } from 'react';
import { Award, Map, Users } from 'lucide-react';
import { AdminUsers } from '@/components/admin/AdminUsers';
import { AdminRanks } from '@/components/admin/AdminRanks';
import { AdminMap } from '@/components/admin/AdminMap';

const TABS = [
{ id: 'personal', label: 'Personal', icon: Users },
{ id: 'raenge', label: 'Ränge', icon: Award },
{ id: 'karte', label: 'Karte & Straßennetz', icon: Map }] as
const;

type Tab = (typeof TABS)[number]['id'];

export default function Admin() {
  const [tab, setTab] = useState<Tab>('personal');

  return (
    <div data-ev-id="ev_9dc7e001ca" className="flex flex-col gap-5">
			<div data-ev-id="ev_f5bbace8f4">
				<h1 data-ev-id="ev_93008c378e" className="text-2xl font-bold">Administration</h1>
				<p data-ev-id="ev_4ab79f63db" className="text-sm text-muted-foreground text-pretty">
					Personal verwalten, Rangsystem pflegen und Wachen, Orte sowie das Straßennetz für die Routenberechnung bearbeiten.
				</p>
			</div>

			<div data-ev-id="ev_0879e78217" className="flex gap-1 overflow-x-auto rounded-lg border border-white/[0.06] bg-surface/60 p-1 sm:w-fit">
				{TABS.map(({ id, label, icon: Icon }) =>
        <button data-ev-id="ev_0d5f636b93"
        key={id}
        onClick={() => setTab(id)}
        className={`flex h-9 items-center gap-2 whitespace-nowrap rounded-md px-3 text-sm transition ${tab === id ? 'bg-white/[0.08] font-semibold text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
          
						<Icon className={`size-4 ${tab === id ? 'text-primary' : ''}`} />
						{label}
					</button>
        )}
			</div>

			{tab === 'personal' && <AdminUsers />}
			{tab === 'raenge' && <AdminRanks />}
			{tab === 'karte' && <AdminMap />}
		</div>);

}