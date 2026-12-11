import { Navigate, Route, Routes } from 'react-router-dom'
import { useSession } from '@/lib/session'
import { AdminLayout, DriverLayout, EmployeeLayout } from '@/app/Shell'
import LoginPage from '@/features/auth/LoginPage'
import DashboardPage from '@/features/dashboard/DashboardPage'
import LiveMapPage from '@/features/tracking/LiveMapPage'
import { VehiclesPage, DriversPage, EmployeesPage } from '@/features/fleet/FleetPages'
import RoutesPage from '@/features/routes/RoutesPage'
import RosterPage from '@/features/schedules/RosterPage'
import CabRequestsPage from '@/features/cab-requests/CabRequestsPage'
import ReportsPage from '@/features/reports/ReportsPage'
import IncidentsPage from '@/features/incidents/IncidentsPage'
import DriverHomePage from '@/features/driver/DriverHomePage'
import DriverReportPage from '@/features/driver/DriverReportPage'
import { EmployeeHome, RouteSearchPage, MyCommutePage, CabRequestPage, NotificationsPage } from '@/features/employee/EmployeePages'

function RequireRole({ roles, children }: { roles: string[]; children: React.ReactNode }) {
  const { account } = useSession()
  if (!account) return <Navigate to="/login" replace />
  if (!roles.includes(account.role)) return <Navigate to={`/${account.role === 'dispatcher' ? 'admin' : account.role}`} replace />
  return <>{children}</>
}

function HomeRedirect() {
  const { account } = useSession()
  if (account) return <Navigate to={account.role === 'dispatcher' ? '/admin' : `/${account.role}`} replace />
  return <Navigate to="/login" replace />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<HomeRedirect />} />

      <Route path="/admin" element={<RequireRole roles={['admin', 'dispatcher']}><AdminLayout /></RequireRole>}>
        <Route index element={<DashboardPage />} />
        <Route path="live" element={<LiveMapPage />} />
        <Route path="vehicles" element={<VehiclesPage />} />
        <Route path="drivers" element={<DriversPage />} />
        <Route path="employees" element={<EmployeesPage />} />
        <Route path="routes" element={<RoutesPage />} />
        <Route path="roster" element={<RosterPage />} />
        <Route path="cab-requests" element={<CabRequestsPage />} />
        <Route path="trips" element={<ReportsPage />} />
        <Route path="incidents" element={<IncidentsPage />} />
      </Route>

      <Route path="/driver" element={<RequireRole roles={['driver']}><DriverLayout /></RequireRole>}>
        <Route index element={<DriverHomePage />} />
        <Route path="report" element={<DriverReportPage />} />
      </Route>

      <Route path="/employee" element={<RequireRole roles={['employee']}><EmployeeLayout /></RequireRole>}>
        <Route index element={<EmployeeHome />} />
        <Route path="routes" element={<RouteSearchPage />} />
        <Route path="commute" element={<MyCommutePage />} />
        <Route path="cab" element={<CabRequestPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
      </Route>

      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  )
}
