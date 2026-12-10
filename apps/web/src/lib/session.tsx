import { createContext, useContext, useEffect, useState } from 'react'
import { db, demoAccounts, subscribe } from '@/lib/mock/db'
import type { DemoAccount } from '@/lib/types'

interface SessionCtx {
  account: DemoAccount | null
  login: (id: string) => void
  logout: () => void
  version: number
}

const Ctx = createContext<SessionCtx>(null as never)

const ACCOUNT_KEY = 'corprovia-account'

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [account, setAccount] = useState<DemoAccount | null>(() => {
    const id = localStorage.getItem(ACCOUNT_KEY)
    return demoAccounts.find((a) => a.id === id) ?? null
  })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const unsub = subscribe(() => setVersion((v) => v + 1))
    return () => { unsub() }
  }, [])

  return (
    <Ctx.Provider value={{
      account,
      login: (id) => {
        const a = demoAccounts.find((x) => x.id === id)
        if (a) {
          localStorage.setItem(ACCOUNT_KEY, id)
          setAccount(a)
        }
      },
      logout: () => {
        localStorage.removeItem(ACCOUNT_KEY)
        setAccount(null)
      },
      version,
    }}>
      {children}
    </Ctx.Provider>
  )
}

export const useSession = () => useContext(Ctx)

export function useDb() {
  const { version } = useSession()
  return { db, version }
}

export function currentEmployee(account: DemoAccount) {
  return db.employees.find((e) => e.id === account.employee_id) ?? null
}

export function currentDriver(account: DemoAccount) {
  return db.drivers.find((d) => d.id === account.driver_id) ?? null
}
