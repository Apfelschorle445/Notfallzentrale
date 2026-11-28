import { useEffect, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { X } from 'lucide-react';
import { CATEGORY_META, STATUS_META, type Category } from '@/lib/constants';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'accent';

const variants: Record<Variant, string> = {
  primary:
  'bg-primary text-primary-foreground shadow-[0_0_24px_-6px_#ff3b4e] hover:shadow-[0_0_32px_-4px_#ff3b4e] hover:brightness-110',
  secondary: 'bg-secondary text-secondary-foreground border border-border hover:border-white/20 hover:bg-[#202d4c]',
  ghost: 'text-muted-foreground hover:text-foreground hover:bg-white/5',
  danger: 'bg-destructive/15 text-destructive border border-destructive/30 hover:bg-destructive/25',
  accent: 'bg-accent text-accent-foreground shadow-[0_0_24px_-8px_#22d3ee] hover:brightness-110'
};

export function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {variant?: Variant;size?: 'sm' | 'md' | 'lg';}) {
  const sizes = { sm: 'h-8 px-3 text-xs gap-1.5', md: 'h-10 px-4 text-sm gap-2', lg: 'h-12 px-5 text-sm gap-2' };
  return (
    <button data-ev-id="ev_30bb8e7a01"
    {...props}
    className={`inline-flex items-center justify-center rounded-md font-medium transition-all duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${sizes[size]} ${variants[variant]} ${className}`} />);


}

const fieldBase =
'w-full rounded-md border border-input bg-[#0a1120] px-3 text-sm text-foreground placeholder:text-muted-foreground/60 transition focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/20';

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input data-ev-id="ev_811d42f1c6" {...props} className={`h-10 ${fieldBase} ${props.className ?? ''}`} />;
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select data-ev-id="ev_e9feac7228" {...props} className={`h-10 ${fieldBase} ${props.className ?? ''}`} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea data-ev-id="ev_5c17afb519" {...props} className={`min-h-24 py-2 ${fieldBase} ${props.className ?? ''}`} />;
}

export function Field({ label, children, hint }: {label: string;children: ReactNode;hint?: string;}) {
  return (
    <label data-ev-id="ev_60be28a2f1" className="flex flex-col gap-1.5">
			<span data-ev-id="ev_7ce44890a0" className="text-xs font-medium text-muted-foreground">{label}</span>
			{children}
			{hint && <span data-ev-id="ev_96a6a7a110" className="text-[11px] text-muted-foreground/70">{hint}</span>}
		</label>);

}

export function Card({ children, className = '' }: {children: ReactNode;className?: string;}) {
  return (
    <div data-ev-id="ev_464f28c49d"
    className={`rounded-xl border border-white/[0.06] bg-surface/70 shadow-[0_8px_40px_-12px_#000000cc] backdrop-blur-xl ${className}`}>
      
			{children}
		</div>);

}

export function CardHeader({ title, icon, action }: {title: string;icon?: ReactNode;action?: ReactNode;}) {
  return (
    <div data-ev-id="ev_3ea7027f5d" className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3">
			<div data-ev-id="ev_5d1da0b1f1" className="flex min-w-0 items-center gap-2">
				{icon && <span data-ev-id="ev_9f57f5a9fe" className="text-primary">{icon}</span>}
				<h2 data-ev-id="ev_81246d5b34" className="truncate text-sm font-semibold">{title}</h2>
			</div>
			{action}
		</div>);

}

export function Badge({ children, color, className = '' }: {children: ReactNode;color: string;className?: string;}) {
  return (
    <span data-ev-id="ev_e3042ebcbe"
    className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${className}`}
    style={{ color, borderColor: `${color}55`, backgroundColor: `${color}18` }}>
      
			{children}
		</span>);

}

export function CategoryBadge({ category }: {category: string;}) {
  const meta = CATEGORY_META[category as Category] ?? CATEGORY_META.feuerwehr;
  return <Badge color={meta.color}>{meta.label}</Badge>;
}

export function StatusChip({ status, size = 'md' }: {status: number;size?: 'sm' | 'md' | 'lg';}) {
  const meta = STATUS_META[status] ?? STATUS_META[6];
  const sizes = { sm: 'size-6 text-xs', md: 'size-8 text-sm', lg: 'size-12 text-xl' };
  return (
    <span data-ev-id="ev_bcf9c560b2"
    title={`Status ${status}: ${meta.label}`}
    className={`inline-flex shrink-0 items-center justify-center rounded-md font-mono font-bold text-white ${sizes[size]}`}
    style={{ backgroundColor: meta.color, boxShadow: `0 0 16px -4px ${meta.color}` }}>
      
			{status}
		</span>);

}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide = false






}: {open: boolean;onClose: () => void;title: string;children: ReactNode;wide?: boolean;}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div data-ev-id="ev_7996acae03" className="no-print fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={onClose}>
			<div data-ev-id="ev_54df72e849"
      onMouseDown={(e) => e.stopPropagation()}
      className={`fade-up max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border border-white/10 bg-surface/95 shadow-2xl shadow-black backdrop-blur-2xl sm:rounded-2xl ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'}`}>
        
				<div data-ev-id="ev_f6c5415fe4" className="sticky top-0 z-10 flex items-center justify-between border-b border-white/[0.06] bg-surface/95 px-5 py-4 backdrop-blur-xl">
					<h3 data-ev-id="ev_3644fb1aab" className="text-base font-semibold">{title}</h3>
					<button data-ev-id="ev_b2da9414ea" onClick={onClose} className="rounded-md p-1 text-muted-foreground hover:bg-white/5 hover:text-foreground" aria-label="Schließen">
						<X className="size-5" />
					</button>
				</div>
				<div data-ev-id="ev_ae46f676cf" className="p-5">{children}</div>
			</div>
		</div>);

}

export function EmptyState({ icon, title, text }: {icon: ReactNode;title: string;text?: string;}) {
  return (
    <div data-ev-id="ev_15557b2e75" className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
			<div data-ev-id="ev_5b2b7a8fbb" className="flex size-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-muted-foreground">{icon}</div>
			<p data-ev-id="ev_fd286f685a" className="text-sm font-medium">{title}</p>
			{text && <p data-ev-id="ev_97537e9a70" className="max-w-xs text-xs text-muted-foreground text-pretty">{text}</p>}
		</div>);

}

export function Spinner({ className = '' }: {className?: string;}) {
  return <div data-ev-id="ev_5d5dbdbed6" className={`size-6 animate-spin rounded-full border-2 border-white/10 border-t-primary ${className}`} />;
}