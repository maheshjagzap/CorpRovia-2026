import { useState, useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { db } from '@/lib/mock/db'
import { useSession } from '@/lib/session'
import { currentDriver } from '@/lib/sessionHelpers'
import { Badge, cn } from '@/components/ui'
import type { Trip } from '@/lib/types'

const ymd = (d: Date) => d.toISOString().slice(0, 10)
const todayYmd = ymd(new Date())

function weekRange(): [string, string] {
  const d = new Date(); const day = d.getDay()
  const mon = new Date(d); mon.setDate(d.getDate() - ((day + 6) % 7))
  const sun = new Date(mon); sun.setDate(mon.getDate() + 6)
  return [ymd(mon), ymd(sun)]
}
function monthRange(): [string, string] {
  const d = new Date()
  return [`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`, ymd(new Date(d.getFullYear(), d.getMonth() + 1, 0))]
}

type Period = 'daily' | 'weekly' | 'monthly' | 'custom'

function duration(t: Trip): number | null {
  if (!t.actual_start_at || !t.actual_end_at) return null
  return Math.round((new Date(t.actual_end_at).getTime() - new Date(t.actual_start_at).getTime()) / 60000)
}

function printPdf(driverName: string, label: string, contentId: string) {
  const el = document.getElementById(contentId)
  if (!el) return
  const win = window.open('', '_blank', 'width=800,height=600')
  if (!win) return
  win.document.write(`<!DOCTYPE html><html><head>
    <title>CorpRovia — Driver Report</title>
    <style>
      body { font-family: system-ui,sans-serif; padding: 24px; color: #0f172a; }
      h1  { font-size: 20px; font-weight: 900; margin-bottom: 2px; }
      p   { font-size: 11px; color: #64748b; margin-bottom: 16px; }
      table { width:100%; border-collapse:collapse; font-size:12px; }
      th { background:#f1f5f9; padding:6px 10px; text-align:left; font-size:10px; text-transform:uppercase; letter-spacing:.05em; color:#64748b; }
      td { padding:6px 10px; border-bottom:1px solid #f1f5f9; }
      tr:nth-child(even) td { background:#f8fafc; }
      .kpi { display:inline-block; border:1px solid #e2e8f0; border-radius:12px; padding:12px 20px; margin:0 8px 8px 0; }
      .kpi-label { font-size:10px; color:#64748b; text-transform:uppercase; letter-spacing:.05em; }
      .kpi-value { font-size:26px; font-weight:900; }
      @media print { body{padding:0} }
    </style>
  </head><body>
  <h1>CorpRovia — Driver Report</h1>
  <p>Driver: ${driverName} · Period: ${label}</p>`)
  win.document.write(el.innerHTML)
  win.document.write('</body></html>')
  win.document.close()
  win.focus()
  setTimeout(() => win.print(), 500)
}

export default function DriverReportPage() {
  const { account, version } = useSession()
  const driver = currentDriver(account!)
  const [period, setPeriod] = useState<Period>('weekly')
  const [customFrom, setCustomFrom] = useState(todayYmd)
  const [customTo, setCustomTo] = useState(todayYmd)

  const [from, to] = useMemo((): [string, string] => {
    if (period === 'daily')   return [todayYmd, todayYmd]
    if (period === 'weekly')  return weekRange()
    if (period === 'monthly') return monthRange()
    return [customFrom, customTo]
  }, [period, customFrom, customTo])

  const myTrips = useMemo(() =>
    db.trips.filter((t) => {
      if (t.driver_id !== driver?.id) return false
      const ref = (t.actual_start_at ?? t.planned_start_at ?? '').slice(0, 10)
      return ref >= from && ref <= to
    }),
  [driver, from, to, version])

  const durs = myTrips.map(duration).filter((d): d is number => d !== null)
  const avgDur = durs.length ? Math.round(durs.reduce((a, b) => a + b, 0) / durs.length) : 0
  const totalDur = durs.reduce((a, b) => a + b, 0)
  const lateCount = myTrips.filter((t) => t.planned_start_at && t.actual_start_at && new Date(t.actual_start_at) > new Date(t.planned_start_at)).length
  const onTimeCount = myTrips.length - lateCount
  const onTimePct = myTrips.length ? Math.round(onTimeCount / myTrips.length * 100) : 100

  // daily bar chart
  const trendData = useMemo(() => {
    const days: Record<string, number> = {}
    myTrips.forEach((t) => {
      const d = (t.actual_start_at ?? '').slice(0, 10)
      if (d) days[d] = (days[d] ?? 0) + 1
    })
    return Object.entries(days).sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, trips]) => ({ date: new Date(date).toLocaleDateString([], { day: 'numeric', month: 'short' }), trips }))
  }, [myTrips])

  const periodLabel = period === 'daily' ? `Today (${from})` : period === 'weekly' ? `This Week` : period === 'monthly' ? `This Month` : `${from} – ${to}`
  const driverName = driver ? `${driver.first_name} ${driver.last_name}` : 'Driver'

  if (!driver) return <div className="p-6 text-sm text-slate-400">No driver profile linked.</div>

  return (
    <div className="mx-auto max-w-lg space-y-4" key={version}>
      {/* header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f5c4c] to-[#1a7a65] p-5 text-white shadow-lg">
        <div className="text-xs font-semibold uppercase tracking-widest opacity-70">My Performance Report</div>
        <div className="mt-1 text-xl font-black">{driverName}</div>
        <div className="text-sm opacity-80">{driver.driver_code} · {periodLabel}</div>
        <button onClick={() => printPdf(driverName, periodLabel, 'driver-print-area')}
          className="absolute right-4 top-4 flex items-center gap-1.5 rounded-xl bg-white/20 px-3 py-1.5 text-xs font-bold hover:bg-white/30 active:scale-95 transition-all">
          🖨 PDF
        </button>
      </div>

      {/* period selector */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">Select Period</div>
        <div className="flex flex-wrap gap-2">
          <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
            {(['daily', 'weekly', 'monthly'] as Period[]).map((p) => (
              <button key={p} onClick={() => setPeriod(p)}
                className={cn('rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-all',
                  period === p ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700')}>
                {p}
              </button>
            ))}
            <button onClick={() => setPeriod('custom')}
              className={cn('rounded-lg px-3 py-1.5 text-xs font-semibold transition-all',
                period === 'custom' ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700')}>
              Custom
            </button>
          </div>
        </div>

        {/* date pickers — only enabled for custom */}
        <div className="mt-3 flex items-center gap-2">
          <div className="flex flex-col flex-1">
            <span className="mb-0.5 text-[10px] font-semibold text-slate-400">FROM</span>
            <input type="date" disabled={period !== 'custom'}
              className={cn('rounded-lg border px-3 py-1.5 text-sm',
                period === 'custom' ? 'border-[#0f5c4c] bg-white focus:outline-none' : 'border-slate-200 bg-slate-50 text-slate-300 cursor-not-allowed')}
              value={customFrom} max={customTo}
              onChange={(e) => setCustomFrom(e.target.value)} />
          </div>
          <span className="mt-4 text-slate-400">–</span>
          <div className="flex flex-col flex-1">
            <span className="mb-0.5 text-[10px] font-semibold text-slate-400">TO</span>
            <input type="date" disabled={period !== 'custom'}
              className={cn('rounded-lg border px-3 py-1.5 text-sm',
                period === 'custom' ? 'border-[#0f5c4c] bg-white focus:outline-none' : 'border-slate-200 bg-slate-50 text-slate-300 cursor-not-allowed')}
              value={customTo} min={customFrom}
              onChange={(e) => setCustomTo(e.target.value)} />
          </div>
        </div>
      </div>

      {/* printable area */}
      <div id="driver-print-area" className="space-y-4">
        {/* KPIs */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Total Trips',    value: myTrips.length, color: 'bg-gradient-to-br from-[#0f5c4c] to-[#1a7a65] text-white' },
            { label: 'Completed',      value: myTrips.filter((t) => t.trip_status === 'completed').length, color: 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white' },
            { label: 'On Time',        value: `${onTimePct}%`, color: onTimePct >= 90 ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white' : 'bg-gradient-to-br from-amber-500 to-amber-600 text-white' },
            { label: 'Avg Trip Time',  value: `${avgDur}m`, color: 'bg-gradient-to-br from-blue-500 to-blue-600 text-white' },
            { label: 'Total Drive',    value: `${Math.round(totalDur / 60)}h`, color: 'bg-gradient-to-br from-slate-600 to-slate-700 text-white' },
            { label: 'Late Starts',    value: lateCount, color: lateCount > 0 ? 'bg-gradient-to-br from-red-500 to-red-600 text-white' : 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white' },
          ].map((k) => (
            <div key={k.label} className={cn('rounded-2xl p-4 shadow-sm', k.color)}>
              <div className="text-[10px] font-bold uppercase tracking-widest opacity-80">{k.label}</div>
              <div className="mt-1 text-3xl font-black">{k.value}</div>
            </div>
          ))}
        </div>

        {/* trend chart */}
        {trendData.length > 1 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 text-sm font-bold text-slate-800">Daily Trips</div>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" fontSize={11} />
                <YAxis allowDecimals={false} fontSize={11} />
                <Tooltip />
                <Bar dataKey="trips" fill="#0f5c4c" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* trip list */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 px-4 py-3 text-sm font-bold text-slate-800">
            Trip History — {myTrips.length} trips
          </div>
          {myTrips.length === 0
            ? <div className="py-10 text-center text-sm text-slate-400">No trips in selected period.</div>
            : myTrips.map((t) => {
                const v = db.vehicles.find((x) => x.id === t.vehicle_id)
                const r = db.routes.find((x) => x.id === t.route_id)
                const dur = duration(t)
                const isLate = t.planned_start_at && t.actual_start_at && new Date(t.actual_start_at) > new Date(t.planned_start_at)
                return (
                  <div key={t.id} className="flex items-start gap-3 border-b border-slate-50 px-4 py-3 last:border-0">
                    <div className={cn('mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full', t.trip_status === 'completed' ? 'bg-emerald-500' : t.trip_status === 'in_progress' ? 'bg-amber-500' : 'bg-slate-300')} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-800 truncate">{r?.name ?? (t.trip_type === 'cab' ? 'Cab Trip' : '—')}</span>
                        <Badge status={t.trip_status} />
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {(t.actual_start_at ?? t.planned_start_at ?? '').slice(0, 10)} · {v?.registration_number}
                      </div>
                      <div className="mt-1 flex items-center gap-3 text-xs">
                        <span>🕐 {fmtTime(t.actual_start_at)} → {fmtTime(t.actual_end_at)}</span>
                        {dur != null && <span className="font-semibold">{dur}m</span>}
                        <span className={cn('rounded-full px-2 py-0.5 font-semibold', isLate ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700')}>
                          {isLate ? 'Late' : 'On Time'}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })
          }
        </div>
      </div>
    </div>
  )
}

// small helper re-used in FleetMap
function fmtTime(iso?: string | null) {
  if (!iso) return '—'
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}
