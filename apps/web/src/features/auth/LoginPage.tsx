import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession } from '@/lib/session'
import { demoAccounts } from '@/lib/mock/db'

const roleColors: Record<string, string> = {
  admin:      'border-[#0f5c4c]',
  dispatcher: 'border-blue-500',
  driver:     'border-amber-500',
  employee:   'border-violet-500',
}

const roleIcons: Record<string, string> = {
  admin:      'Admin',
  dispatcher: 'Dispatcher',
  driver:     'Driver',
  employee:   'Employee',
}

const roleDesc: Record<string, string> = {
  admin:      'Full fleet, routes, dispatch & reports',
  dispatcher: 'Monitor operations & assign cabs',
  driver:     'View assignments, start & end trips',
  employee:   'Find buses, request cabs, track rides',
}

function roleHome(role: string) {
  return role === 'dispatcher' ? '/admin' : `/${role}`
}

export default function LoginPage() {
  const { login, account } = useSession()
  const navigate = useNavigate()

  useEffect(() => {
    if (account) navigate(roleHome(account.role), { replace: true })
  }, [account])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#0f5c4c] to-[#1a7a65] px-4">
      {/* brand */}
      <div className="mb-8 text-center">
        <div className="mb-2 text-5xl font-black tracking-tight text-white">CorpRovia</div>
        <div className="text-sm text-emerald-100">Corporate Transportation Management</div>
      </div>

      {/* card */}
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <h2 className="mb-1 text-base font-semibold text-slate-800">Demo Access</h2>
        <p className="mb-4 text-xs text-slate-500">Select a role to explore the platform</p>

        <div className="flex flex-col gap-3">
          {demoAccounts.map((a) => (
            <button
              key={a.id}
              onClick={() => {
                login(a.id)
                navigate(roleHome(a.role), { replace: true })
              }}
              className={`flex items-center gap-3 rounded-xl border-2 p-3 text-left transition-all hover:scale-[1.02] active:scale-[0.98] ${roleColors[a.role]}`}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-lg font-black text-slate-700">
                {a.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-800">{roleIcons[a.role]}</span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500 capitalize">{a.role}</span>
                </div>
                <div className="text-xs text-slate-500 truncate">{a.name}</div>
                <div className="text-[11px] text-slate-400">{roleDesc[a.role]}</div>
              </div>
              <svg className="h-4 w-4 shrink-0 text-slate-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path d="M9 18l6-6-6-6"/>
              </svg>
            </button>
          ))}
        </div>

        <p className="mt-5 text-center text-[10px] text-slate-400">
          This is a demonstration. All data is fictional.
        </p>
      </div>
    </div>
  )
}
