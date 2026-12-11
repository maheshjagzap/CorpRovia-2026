// Plain TS helpers — no JSX, no components.
// Kept separate so React Fast Refresh doesn't reject session.tsx.
import { db } from '@/lib/mock/db'
import type { DemoAccount } from '@/lib/types'

export function currentEmployee(account: DemoAccount) {
  return db.employees.find((e) => e.id === account.employee_id) ?? null
}

export function currentDriver(account: DemoAccount) {
  return db.drivers.find((d) => d.id === account.driver_id) ?? null
}
