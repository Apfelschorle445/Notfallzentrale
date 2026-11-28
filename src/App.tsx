/**
 * ⚠️ ROUTING RULES:
 * - Router is in main.tsx. Do NOT add another <BrowserRouter> here or anywhere.
 * - Use <Routes> + <Route> components ONLY. Do NOT use useRoutes().
 * - STATIC IMPORTS ONLY — no React.lazy() or dynamic import().
 * - Import from 'react-router' — NOT 'react-router-dom' (does not exist).
 */
import { Navigate, Route, Routes } from 'react-router';
import { AppLayout } from '@/components/AppLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Dashboard from '@/pages/Dashboard';
import MyDuty from '@/pages/MyDuty';
import Incidents from '@/pages/Incidents';
import Vehicles from '@/pages/Vehicles';
import Reports from '@/pages/Reports';
import RadioLog from '@/pages/RadioLog';
import Admin from '@/pages/Admin';
import Stations from '@/pages/Stations';

export default function App() {
	return (
		<Routes>
			<Route path="/login" element={<Login />} />
			<Route path="/registrieren" element={<Register />} />
			<Route
				element={
					<ProtectedRoute>
						<AppLayout />
					</ProtectedRoute>
				}
			>
				<Route path="/" element={<Dashboard />} />
				<Route path="/dienst" element={<MyDuty />} />
				<Route path="/einsaetze" element={<Incidents />} />
				<Route path="/fahrzeuge" element={<Vehicles />} />
				<Route path="/berichte" element={<Reports />} />
				<Route path="/protokoll" element={<RadioLog />} />
				<Route
					path="/wachen"
					element={
						<ProtectedRoute require="dispatcher">
							<Stations />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/admin"
					element={
						<ProtectedRoute require="admin">
							<Admin />
						</ProtectedRoute>
					}
				/>
			</Route>
			<Route path="*" element={<Navigate to="/" replace />} />
		</Routes>
	);
}
