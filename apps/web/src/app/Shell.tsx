import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useSession } from '@/lib/session'
import { demoAccounts } from '@/lib/mock/db'
import { Button } from '@/components/ui'
import { adminNav, driverNav, employeeNav } from '@/app/navConfig'

export function AdminLayout() {
  return <Shell nav={adminNav} title="Transport Operations" />
}

export function DriverLayout() {
  return <Shell nav={driverNav} title="Driver Console" mobile />
}

export function EmployeeLayout() {
  return <Shell nav={employeeNav} title="My Transport" mobile />
}

type NavItem = { to: string; label: string; end?: boolean }

function Shell({ nav, title, mobile = false }: { nav: NavItem[]; title: string; mobile?: boolean }) {
  const { account, logout } = useSession()
  const navigate = useNavigate()

  function loginSwitch(id: string) {
    localStorage.setItem('corprovia-account', id)
    const target = demoAccounts.find((a) => a.id === id)!
    navigate(`/${target.role === 'dispatcher' ? 'admin' : target.role}`)
    location.reload()
  }

  return (
    <div className="flex h-screen bg-slate-50">
      {/* sidebar — desktop */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-white md:flex">
        <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-4">
          <span className="text-xl">🚌</span>
          <div>
            <div className="text-sm font-black text-[#0f5c4c]">CorpRovia</div>
            <div className="text-[10px] text-slate-500">{title}</div>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto space-y-0.5 p-2">
          {nav.map((n) => (
            <NavLink
              key={n.to} to={n.to} end={n.end}
              className={({ isActive }) =>
                `flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'bg-[#0f5c4c] text-white' : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-100 p-3 space-y-2">
          <div className="text-xs text-slate-500">
            <span className="font-semibold text-slate-700">{account?.name}</span>
            <br />
            <span className="capitalize text-slate-400">{account?.role}</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {demoAccounts.filter((a) => a.id !== account?.id).map((a) => (
              <button
                key={a.id}
                onClick={() => loginSwitch(a.id)}
                className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600 hover:bg-slate-200 transition-colors"
              >
                → {a.role}
              </button>
            ))}
          </div>
          <Button variant="ghost" className="w-full text-xs" onClick={logout}>Sign out</Button>
        </div>
      </aside>

      {/* main content */}
      <div className="flex w-full min-w-0 flex-col">
        {/* top bar */}
        <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 shrink-0">
          <span className="text-xl">🚌</span>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-black text-[#0f5c4c]">CorpRovia</div>
            <div className="text-[10px] text-slate-500">{title}</div>
          </div>
          {/* mobile nav links */}
          {mobile && (
            <div className="flex gap-1 overflow-x-auto md:hidden">
              {nav.map((n) => (
                <NavLink
                  key={n.to} to={n.to} end={n.end}
                  className={({ isActive }) =>
                    `whitespace-nowrap rounded-md px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                      isActive ? 'bg-[#0f5c4c] text-white' : 'bg-slate-100 text-slate-600'
                    }`
                  }
                >
                  {n.label}
                </NavLink>
              ))}
            </div>
          )}
          <Button variant="ghost" className="shrink-0 text-xs" onClick={logout}>Exit</Button>
        </header>

        <main className={`flex-1 overflow-y-auto ${mobile ? 'p-3 md:p-6' : 'p-4 md:p-8'}`}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
