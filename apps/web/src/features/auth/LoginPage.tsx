import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession } from '@/lib/session'
import { demoAccounts } from '@/lib/mock/db'
import { Button } from '@/components/ui'

const roleColors: Record<string, string> = {
  admin: 'border-[#0f5c4c]',
  dispatcher: 'border-blue-500',
  driver: 'border-amber-500',
  employee: 'border-violet-500',
}
const roleLabels: Record<string, string> = {
  admin: '🏢 Admin',
  dispatcher: '📡 Dispatcher',
  driver: '🚍 Driver',
  employee: '👤 Employee',
}

export default function LoginPage() {
  const { login, account } = useSession()
  const navigate = useNavigate()

  const roleHome = (role: string) => (role === 'dispatcher' ? '/admin' : `/${role}`)

  // Already signed in -> go straight to the role's home
  useEffect(() => {
    if (account) navigate(roleHome(account.role), { replace: true })
  }, [account])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#0f5c4c] to-[#1a7a65] px-4">
      <div className="mb-8 text-center">
        <div className="mb-2 text-5xl font-black tracking-tight text-white">CorpRovia</div>
        <div className="text-sm text-emerald-100">Corporate Transportation Management</div>
      </div>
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
              className={`flex items-start gap-3 rounded-xl border-2 p-3 text-left transition-transform hover:scale-[1.02] active:scale-[0.99] ${roleColors[a.role]}`}
            >
              <div className="flex-1">
                <div className="font-semibold text-slate-800">{roleLabels[a.role]}</div>
                <div className="text-xs text-slate-500">{a.name}</div>
              </div>
              <div className="text-xs font-medium text-slate-400">{a.role}</div>
            </button>
          ))}
        </div>
        <p className="mt-4 text-center text-[10px] text-slate-400">
          This is a demonstration. All data is fictional.
        </p>
      </div>
    </div>
  )
}
