import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useSession } from '@/lib/session'
import { resetDemo, demoAccounts } from '@/lib/mock/db'
import { Button } from '@/components/ui'

const adminNav = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/live', label: 'Live Map' },
  { to: '/admin/vehicles', label: 'Fleet' },
  { to: '/admin/drivers', label: 'Drivers' },
  { to: '/admin/employees', label: 'Employees' },
  { to: '/admin/routes', label: 'Routes' },
  { to: '/admin/roster', label: 'Roster' },
  { to: '/admin/cab-requests', label: 'Cab Requests' },
  { to: '/admin/trips', label: 'Trips & Reports' },
  { to: '/admin/incidents', label: 'Incidents' },
]

export function AdminLayout() {
  return <Shell nav={adminNav} title="Transport Operations" />
}

export const driverNav = [
  { to: '/driver', label: "Today's Jobs", end: true },
  { to: '/driver/report', label: 'My Report' },
]

export function DriverLayout() {
  return <Shell nav={driverNav} title="Driver Console" mobile />
}

const employeeNav = [
  { to: '/employee', label: 'Home', end: true },
  { to: '/employee/routes', label: 'Find a Bus' },
  { to: '/employee/commute', label: 'My Commute' },
  { to: '/employee/cab', label: 'Request a Cab' },
]

export function EmployeeLayout() {
  return <Shell nav={employeeNav} title="My Transport" mobile />
}

function Shell({ nav, title, mobile = false }: { nav: { to: string; label: string; end?: boolean }[]; title: string; mobile?: boolean }) {
  const { account, logout } = useSession()
  const navigate = useNavigate()

  return (
    <div className="flex h-screen bg-slate-50">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-white md:flex">
        <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-4">
          <span className="text-xl">🚌</span>
          <div>
            <div className="text-sm font-black text-[#0f5c4c]">CorpRovia</div>
            <div className="text-[10px] text-slate-500">{title}</div>
          </div>
        </div>
        <nav className="flex-1 space-y-1 p-2">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-[#0f5c4c] text-white' : 'text-slate-600 hover:bg-slate-100'}`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-100 p-3">
          <div className="mb-2 text-xs text-slate-500">{account?.name}<br /><span className="capitalize">{account?.role}</span></div>
          <div className="flex flex-wrap gap-1">
            {demoAccounts.filter((a) => a.id !== account?.id).map((a) => (
              <button
                key={a.id}
                onClick={() => { loginSwitch(a.id) }}
                className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600 hover:bg-slate-200"
              >
                → {a.role}
              </button>
            ))}
          </div>
          <Button variant="ghost" className="mt-2 w-full text-xs" onClick={logout}>Sign out</Button>
        </div>
      </aside>

      {/* mobile top bar */}
      <div className="flex w-full flex-col">
        <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
          <span className="text-xl">🚌</span>
          <div className="flex-1">
            <div className="text-sm font-black text-[#0f5c4c]">CorpRovia</div>
            <div className="text-[10px] text-slate-500">{title}</div>
          </div>
          {mobile && (
            <div className="flex gap-1 md:hidden">
              {nav.map((n) => (
                <NavLink key={n.to} to={n.to} end={n.end}
                  className={({ isActive }) => `rounded-md px-2 py-1 text-[11px] font-medium ${isActive ? 'bg-[#0f5c4c] text-white' : 'text-slate-600'}`}>
                  {n.label}
                </NavLink>
              ))}
            </div>
          )}
          <Button variant="ghost" className="text-xs md:hidden" onClick={logout}>Exit</Button>
        </header>
        <main className={`flex-1 overflow-y-auto ${mobile ? 'p-3 md:p-6' : 'p-4 md:p-8'}`}>
          <Outlet />
        </main>
      </div>
    </div>
  )

  function loginSwitch(id: string) {
    localStorage.setItem('corprovia-account', id)
    const target = demoAccounts.find((a) => a.id === id)!
    navigate(`/${target.role === 'dispatcher' ? 'admin' : target.role}`)
    location.reload()
  }
}
