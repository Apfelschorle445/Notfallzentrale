import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

type Tone = 'info' | 'success' | 'error' | 'alert';
interface Toast {
  id: number;
  title: string;
  body?: string;
  tone: Tone;
}

interface ToastContextType {
  toast: (t: {title: string;body?: string;tone?: Tone;}) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

const toneStyles: Record<Tone, string> = {
  info: 'border-accent/40 text-accent',
  success: 'border-emerald-500/40 text-emerald-400',
  error: 'border-destructive/50 text-destructive',
  alert: 'border-primary/60 text-primary'
};

export function ToastProvider({ children }: {children: ReactNode;}) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: number) => setToasts((prev) => prev.filter((t) => t.id !== id)), []);

  const toast = useCallback(
    ({ title, body, tone = 'info' }: {title: string;body?: string;tone?: Tone;}) => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev.slice(-4), { id, title, body, tone }]);
      setTimeout(() => dismiss(id), tone === 'alert' ? 9000 : 4500);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ toast }}>
			{children}
			<div data-ev-id="ev_1cf1df9df0" className="no-print pointer-events-none fixed right-4 top-4 z-[100] flex w-[min(92vw,360px)] flex-col gap-2">
				{toasts.map((t) => {
          const Icon = t.tone === 'success' ? CheckCircle2 : t.tone === 'info' ? Info : AlertTriangle;
          return (
            <div data-ev-id="ev_db9f901987"
            key={t.id}
            className={`fade-up pointer-events-auto flex items-start gap-3 rounded-lg border bg-surface/90 p-3 shadow-2xl shadow-black/50 backdrop-blur-xl ${toneStyles[t.tone]}`}>
              
							<Icon className="mt-0.5 size-4 shrink-0" />
							<div data-ev-id="ev_2bfb299a2a" className="min-w-0 flex-1">
								<p data-ev-id="ev_b06806c112" className="text-sm font-semibold text-foreground">{t.title}</p>
								{t.body && <p data-ev-id="ev_206ff5d36f" className="mt-0.5 text-xs text-muted-foreground text-pretty">{t.body}</p>}
							</div>
							<button data-ev-id="ev_23560a9564" onClick={() => dismiss(t.id)} className="text-muted-foreground hover:text-foreground" aria-label="Schließen">
								<X className="size-4" />
							</button>
						</div>);

        })}
			</div>
		</ToastContext.Provider>);

}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}