import { useEffect, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@/contexts/AuthContext';
import { Spinner } from '@/components/ui';

export function ProtectedRoute({ children, require }: {children: ReactNode;require?: 'dispatcher' | 'admin';}) {
  const { user, loading, isAdmin, isDispatcher } = useAuth();
  const navigate = useNavigate();

  const allowed = !require || (require === 'admin' ? isAdmin : isDispatcher);

  useEffect(() => {
    if (loading) return;
    if (!user) navigate('/login', { replace: true });else
    if (!allowed) navigate('/', { replace: true });
  }, [loading, user, allowed, navigate]);

  if (loading) {
    return (
      <div data-ev-id="ev_2654a93654" className="flex min-h-screen flex-col items-center justify-center gap-3">
				<Spinner className="size-8" />
				<p data-ev-id="ev_3e6be52ed7" className="text-xs text-muted-foreground">Verbinde mit Leitstelle …</p>
			</div>);

  }
  if (!user || !allowed) return null;
  return <>{children}</>;
}