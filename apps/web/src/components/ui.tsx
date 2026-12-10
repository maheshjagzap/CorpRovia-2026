import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function Card({ title, action, children, className }: {
  title?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string
}) {
  return (
    <div className={cn('rounded-xl border border-slate-200 bg-white shadow-sm', className)}>
      {(title || action) && (
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
          {action}
        </div>
      )}
      <div className="p-4">{children}</div>
    </div>
  )
}

export function Stat({ label, value, tone = 'default' }: { label: string; value: React.ReactNode; tone?: 'default' | 'green' | 'amber' | 'red' | 'blue' }) {
  const tones: Record<string, string> = {
    default: 'bg-white border-slate-200',
    green: 'bg-emerald-50 border-emerald-200',
    amber: 'bg-amber-50 border-amber-200',
    red: 'bg-red-50 border-red-200',
    blue: 'bg-blue-50 border-blue-200',
  }
  return (
    <div className={cn('rounded-xl border p-4 shadow-sm', tones[tone])}>
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-slate-900">{value}</div>
    </div>
  )
}

const badgeTones: Record<string, string> = {
  scheduled: 'bg-slate-100 text-slate-700',
  assigned: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-amber-100 text-amber-700',
  driver_en_route: 'bg-amber-100 text-amber-700',
  arrived_at_pickup: 'bg-amber-100 text-amber-700',
  passenger_picked_up: 'bg-amber-100 text-amber-700',
  completed: 'bg-emerald-100 text-emerald-700',
  approved: 'bg-emerald-100 text-emerald-700',
  available: 'bg-emerald-100 text-emerald-700',
  not_started: 'bg-slate-100 text-slate-700',
  delayed: 'bg-red-100 text-red-700',
  exception: 'bg-red-100 text-red-700',
  cancelled: 'bg-red-100 text-red-700',
  rejected: 'bg-red-100 text-red-700',
  no_show: 'bg-red-100 text-red-700',
  pending: 'bg-amber-100 text-amber-700',
  maintenance: 'bg-slate-200 text-slate-700',
  unavailable: 'bg-slate-200 text-slate-700',
  on_trip: 'bg-amber-100 text-amber-700',
  interrupted: 'bg-red-100 text-red-700',
}

export function Badge({ status, children }: { status?: string; children?: React.ReactNode }) {
  const key = (status ?? children ?? '').toString()
  return (
    <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', badgeTones[key] ?? 'bg-slate-100 text-slate-700')}>
      {children ?? key.replace(/_/g, ' ')}
    </span>
  )
}

export function Button({ variant = 'primary', className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'success' }) {
  const variants: Record<string, string> = {
    primary: 'bg-[#0f5c4c] text-white hover:bg-[#0c4b3e] disabled:opacity-40',
    success: 'bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40',
    secondary: 'bg-white text-slate-800 border border-slate-300 hover:bg-slate-50 disabled:opacity-40',
    danger: 'bg-red-600 text-white hover:bg-red-700 disabled:opacity-40',
    ghost: 'text-slate-600 hover:bg-slate-100',
  }
  return <button className={cn('inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors', variants[variant], className)} {...props} />
}

export function Table({ headers, rows, empty = 'No records' }: {
  headers: React.ReactNode[]
  rows: React.ReactNode[][]
  empty?: string
}) {
  if (!rows.length) return <div className="py-10 text-center text-sm text-slate-400">{empty}</div>
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
            {headers.map((h, i) => <th key={i} className="px-3 py-2 font-semibold">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-slate-50 hover:bg-slate-50/60">
              {r.map((c, j) => <td key={j} className="px-3 py-2.5 align-middle">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-slate-600">{label}</span>
      {children}
    </label>
  )
}

export const inputCls = 'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0f5c4c] focus:outline-none focus:ring-1 focus:ring-[#0f5c4c]'

export function fmtTime(iso?: string | null) {
  if (!iso) return '—'
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export function fmtDate(iso?: string | null) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString([], { day: '2-digit', month: 'short' })
}
