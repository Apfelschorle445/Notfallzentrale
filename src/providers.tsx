import { type ReactNode } from 'react';
import { AuthProvider } from '@/contexts/AuthContext';
import { DataProvider } from '@/contexts/DataContext';
import { ToastProvider } from '@/contexts/ToastContext';

export function AppProviders({ children }: { children: ReactNode }) {
	return (
		<ToastProvider>
			<AuthProvider>
				<DataProvider>{children}</DataProvider>
			</AuthProvider>
		</ToastProvider>
	);
}
