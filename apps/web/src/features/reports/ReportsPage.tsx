import { useState, useMemo, useRef } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, LineChart, Line, Legend,
} from 'recharts'
import { db } from '@/lib/mock/db'
import { useSession } from '@/lib/session'
import { Badge, Button, Card, Table, fmtDate, fmtTime, cn } from '@/components/ui'
import type { Trip } from '@/lib/types'

// ─────────────────────────────────────────────────────────────
// Date helpers
// ─────────────────────────────────────────────────────────────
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

function tripInRange(t: Trip, from: string, to: string): boolean {
  const ref = (t.actual_start_at ?? t.planned_start_at ?? '').slice(0, 10)
  return ref >= from && ref <= to
}

function duration(t: Trip): number | null {
  if (!t.actual_start_at || !t.actual_end_at) return null
  return Math.round((new Date(t.actual_end_at).getTime() - new Date(t.actual_start_at).getTime()) / 60000)
}

// ─────────────────────────────────────────────────────────────
// PDF print helper  (uses browser print dialog, no extra lib)
// ─────────────────────────────────────────────────────────────
function printPdf(title: string, contentId: string) {
  const el = document.getElementById(contentId)
  if (!el) return
  const win = window.open('', '_blank', 'width=900,height=700')
  if (!win) return
  win.document.write(`<!DOCTYPE html><html><head>
    <title>${title}</title>
    <style>
      body { font-family: system-ui, sans-serif; padding: 24px; color: #0f172a; }
      h1 { font-size: 20px; font-weight: 900; margin-bottom: 4px; }
      h2 { font-size: 14px; font-weight: 700; margin: 16px 0 6px; color: #334155; }
      p  { font-size: 11px; color: #64748b; margin-bottom: 16px; }
      table { width: 100%; border-collapse: collapse; font-size: 12px; }
      th { background: #f1f5f9; padding: 6px 10px; text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: .05em; color: #64748b; }
      td { padding: 6px 10px; border-bottom: 1px solid #f1f5f9; }
      tr:nth-child(even) td { background: #f8fafc; }
      .badge { display:inline-block; padding:2px 8px; border-radius:9999px; font-size:10px; font-weight:600; background:#dcfce7; color:#166534; }
      .kpi { display:inline-block; border:1px solid #e2e8f0; border-radius:12px; padding:12px 20px; margin:0 8px 8px 0; }
      .kpi-label { font-size:10px; color:#64748b; text-transform:uppercase; letter-spacing:.05em; }
      .kpi-value { font-size:26px; font-weight:900; }
      @media print { body { padding: 0; } button { display:none; } }
    </style>
  </head><body>`)
  win.document.write(el.innerHTML)
  win.document.write('</body></html>')
  win.document.close()
  win.focus()
  setTimeout(() => win.print(), 500)
}

// ─────────────────────────────────────────────────────────────
// ADMIN REPORTS
// ─────────────────────────────────────────────────────────────
export default function ReportsPage() {
  useSession()
  const [period, setPeriod] = useState<Period>('weekly')
  const [customFrom, setCustomFrom] = useState(todayYmd)
  const [customTo, setCustomTo] = useState(todayYmd)
  const [driverFilter, setDriverFilter] = useState('all')

  // Compute from/to
  const [from, to] = useMemo((): [string, string] => {
    if (period === 'daily')   return [todayYmd, todayYmd]
    if (period === 'weekly')  return weekRange()
    if (period === 'monthly') return monthRange()
    return [customFrom, customTo]
  }, [period, customFrom, customTo])

  // Filter trips
  const trips = useMemo(() =>
    db.trips.filter((t) =>
      tripInRange(t, from, to) &&
      (driverFilter === 'all' || t.driver_id === driverFilter)
    ), [from, to, driverFilter])

  const busTr = trips.filter((t) => t.trip_type === 'bus')
  const cabTr = trips.filter((t) => t.trip_type === 'cab')
  const completed = trips.filter((t) => t.trip_status === 'completed')
  const durs = trips.map(duration).filter((d): d is number => d !== null)
  const avgDur = durs.length ? Math.round(durs.reduce((a, b) => a + b, 0) / durs.length) : 0
  const totalDur = durs.reduce((a, b) => a + b, 0)

  // Per-driver summary
  const driverSummary = db.drivers.map((drv) => {
    const dt = trips.filter((t) => t.driver_id === drv.id)
    const dd = dt.map(duration).filter((d): d is number => d !== null)
    const lateCount = dt.filter((t) => {
      if (!t.planned_start_at || !t.actual_start_at) return false
      return new Date(t.actual_start_at) > new Date(t.planned_start_at)
    }).length
    return {
      drv, count: dt.length,
      completed: dt.filter((t) => t.trip_status === 'completed').length,
      avgDur: dd.length ? Math.round(dd.reduce((a, b) => a + b, 0) / dd.length) : null,
      late: lateCount,
      onTime: dt.length - lateCount,
    }
  }).filter((s) => s.count > 0)

  // Daily trend chart
  const trendData = useMemo(() => {
    const days: Record<string, { date: string; bus: number; cab: number }> = {}
    trips.forEach((t) => {
      const d = (t.actual_start_at ?? t.planned_start_at ?? '').slice(0, 10)
      if (!d) return
      if (!days[d]) days[d] = { date: d, bus: 0, cab: 0 }
      if (t.trip_type === 'bus') days[d].bus++
      else days[d].cab++
    })
    return Object.values(days).sort((a, b) => a.date.localeCompare(b.date))
      .map((d) => ({ ...d, date: new Date(d.date).toLocaleDateString([], { day: 'numeric', month: 'short' }) }))
  }, [trips])

  // Per-vehicle bar
  const vehicleData = db.vehicles.filter((v) => v.is_active).map((v) => ({
    name: v.registration_number,
    trips: trips.filter((t) => t.vehicle_id === v.id).length,
    cat: v.category,
  }))

  function exportCsv() {
    const rows = [
      ['Trip ID', 'Date', 'Type', 'Vehicle', 'Driver', 'Route', 'Planned Start', 'Actual Start', 'Actual End', 'Duration (min)', 'On Time', 'Status'],
      ...trips.map((t) => {
        const v = db.vehicles.find((x) => x.id === t.vehicle_id)
        const d = db.drivers.find((x) => x.id === t.driver_id)
        const r = db.routes.find((x) => x.id === t.route_id)
        const cab = db.cab_requests.find((x) => x.id === t.cab_request_id)
        const dur = duration(t) ?? ''
        const late = t.planned_start_at && t.actual_start_at
          ? new Date(t.actual_start_at) > new Date(t.planned_start_at) ? 'Late' : 'On Time'
          : ''
        return [t.id, (t.actual_start_at ?? '').slice(0, 10), t.trip_type, v?.registration_number ?? '', `${d?.first_name} ${d?.last_name}`, r?.name ?? cab?.pickup_address ?? '', t.planned_start_at ?? '', t.actual_start_at ?? '', t.actual_end_at ?? '', String(dur), late, t.trip_status]
      }),
    ]
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url; a.download = `corprovia-report-${from}-to-${to}.csv`; a.click()
    URL.revokeObjectURL(url)
  }

  const periodLabel = period === 'daily' ? `Today (${from})` : period === 'weekly' ? `This Week (${from} – ${to})` : period === 'monthly' ? `This Month (${from.slice(0, 7)})` : `${from} – ${to}`

  return (
    <div className="space-y-6">
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Reports & Analytics</h1>
          <p className="text-sm text-slate-500">{periodLabel} · {driverFilter === 'all' ? 'All Drivers' : db.drivers.find((d) => d.id === driverFilter)?.first_name + ' ' + db.drivers.find((d) => d.id === driverFilter)?.last_name}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={exportCsv}>⬇ CSV</Button>
          <Button variant="secondary" onClick={() => printPdf('CorpRovia Report', 'print-area')}>🖨 PDF</Button>
        </div>
      </div>

      {/* filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">Filter Report</div>
        <div className="flex flex-wrap gap-3">
          {/* period buttons */}
          <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
            {(['daily', 'weekly', 'monthly'] as Period[]).map((p) => (
              <button key={p} onClick={() => { setPeriod(p) }}
                className={cn('rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-all',
                  period === p ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700')}>
                {p}
              </button>
            ))}
            <button onClick={() => setPeriod('custom')}
              className={cn('rounded-lg px-3 py-1.5 text-xs font-semibold transition-all',
                period === 'custom' ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700')}>
              Custom Date
            </button>
          </div>

          {/* custom date pickers — only enabled when period=custom */}
          <div className="flex items-center gap-2">
            <div className="flex flex-col">
              <span className="mb-0.5 text-[10px] font-semibold text-slate-400">FROM</span>
              <input type="date" disabled={period !== 'custom'}
                className={cn('rounded-lg border px-3 py-1.5 text-sm transition-all',
                  period === 'custom' ? 'border-[#0f5c4c] bg-white focus:outline-none focus:ring-1 focus:ring-[#0f5c4c]' : 'border-slate-200 bg-slate-50 text-slate-300 cursor-not-allowed')}
                value={customFrom} max={customTo}
                onChange={(e) => setCustomFrom(e.target.value)} />
            </div>
            <span className="mt-4 text-slate-400">–</span>
            <div className="flex flex-col">
              <span className="mb-0.5 text-[10px] font-semibold text-slate-400">TO</span>
              <input type="date" disabled={period !== 'custom'}
                className={cn('rounded-lg border px-3 py-1.5 text-sm transition-all',
                  period === 'custom' ? 'border-[#0f5c4c] bg-white focus:outline-none focus:ring-1 focus:ring-[#0f5c4c]' : 'border-slate-200 bg-slate-50 text-slate-300 cursor-not-allowed')}
                value={customTo} min={customFrom}
                onChange={(e) => setCustomTo(e.target.value)} />
            </div>
          </div>

          {/* driver filter */}
          <div className="flex flex-col">
            <span className="mb-0.5 text-[10px] font-semibold text-slate-400">DRIVER</span>
            <select className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-[#0f5c4c] focus:outline-none"
              value={driverFilter} onChange={(e) => setDriverFilter(e.target.value)}>
              <option value="all">All Drivers</option>
              {db.drivers.map((d) => <option key={d.id} value={d.id}>{d.first_name} {d.last_name} ({d.driver_code})</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* printable area */}
      <div id="print-area">
        <div style={{ display: 'none' }} id="print-header">
          <h1>CorpRovia — Transport Report</h1>
          <p>Period: {periodLabel} · Driver: {driverFilter === 'all' ? 'All' : db.drivers.find((d) => d.id === driverFilter)?.first_name}</p>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {[
            { label: 'Total Trips',    value: trips.length,     color: 'bg-gradient-to-br from-[#0f5c4c] to-[#1a7a65] text-white' },
            { label: 'Bus Trips',      value: busTr.length,     color: 'bg-gradient-to-br from-blue-500 to-blue-600 text-white' },
            { label: 'Cab Trips',      value: cabTr.length,     color: 'bg-gradient-to-br from-violet-500 to-violet-600 text-white' },
            { label: 'Completed',      value: completed.length, color: 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white' },
            { label: 'Avg Duration',   value: `${avgDur}m`,     color: 'bg-gradient-to-br from-amber-500 to-amber-600 text-white' },
            { label: 'Total Drive Time', value: `${Math.round(totalDur / 60)}h`, color: 'bg-gradient-to-br from-slate-600 to-slate-700 text-white' },
          ].map((k) => (
            <div key={k.label} className={cn('rounded-2xl p-4 shadow-sm', k.color)}>
              <div className="text-[10px] font-bold uppercase tracking-widest opacity-80">{k.label}</div>
              <div className="mt-1 text-3xl font-black">{k.value}</div>
            </div>
          ))}
        </div>

        {/* charts */}
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 text-sm font-bold text-slate-800">Trip Trend (Bus vs Cab)</div>
            {trendData.length === 0
              ? <div className="py-10 text-center text-sm text-slate-400">No data for selected period.</div>
              : <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="date" fontSize={11} />
                    <YAxis allowDecimals={false} fontSize={11} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="bus" stroke="#0f5c4c" strokeWidth={2} dot={false} name="Bus" />
                    <Line type="monotone" dataKey="cab" stroke="#d97706" strokeWidth={2} dot={false} name="Cab" />
                  </LineChart>
                </ResponsiveContainer>
            }
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 text-sm font-bold text-slate-800">Vehicle Usage</div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={vehicleData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={11} />
                <YAxis allowDecimals={false} fontSize={11} />
                <Tooltip />
                <Bar dataKey="trips" fill="#0f5c4c" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* per-driver summary */}
        <div className="mt-5 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 px-4 py-3 text-sm font-bold text-slate-800">Driver Performance Summary</div>
          {driverSummary.length === 0
            ? <div className="p-6 text-center text-sm text-slate-400">No trip data for selected filters.</div>
            : <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-500 bg-slate-50">
                    {['Driver', 'Code', 'Total Trips', 'Completed', 'On Time', 'Late Starts', 'Avg Duration'].map((h) => (
                      <th key={h} className="px-4 py-2.5 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {driverSummary.map(({ drv, count, completed, onTime, late, avgDur }) => (
                    <tr key={drv.id} className="border-b border-slate-50 hover:bg-slate-50/60">
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0f5c4c] text-xs font-bold text-white">{drv.first_name[0]}{drv.last_name[0]}</div>
                          <div>
                            <div className="font-semibold text-slate-800">{drv.first_name} {drv.last_name}</div>
                            <div className="text-xs text-slate-400">{drv.phone}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-slate-500">{drv.driver_code}</td>
                      <td className="px-4 py-2.5 font-bold">{count}</td>
                      <td className="px-4 py-2.5">
                        <span className="font-semibold text-emerald-700">{completed}</span>
                        <span className="ml-1 text-xs text-slate-400">({count ? Math.round(completed / count * 100) : 0}%)</span>
                      </td>
                      <td className="px-4 py-2.5 text-emerald-600 font-semibold">{onTime}</td>
                      <td className="px-4 py-2.5">
                        <span className={cn('font-semibold', late > 0 ? 'text-red-600' : 'text-slate-400')}>{late}</span>
                      </td>
                      <td className="px-4 py-2.5">{avgDur != null ? `${avgDur} min` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
          }
        </div>

        {/* trip detail table */}
        <div className="mt-5 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 px-4 py-3 text-sm font-bold text-slate-800">
            Trip Detail — {trips.length} trips
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-500 bg-slate-50">
                  {['Date', 'Type', 'Driver', 'Vehicle', 'Route / Destination', 'Planned', 'Started', 'Ended', 'Duration', 'Punctuality', 'Status'].map((h) => (
                    <th key={h} className="px-3 py-2.5 font-semibold whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {trips.length === 0 && (
                  <tr><td colSpan={11} className="py-10 text-center text-sm text-slate-400">No trips in selected range.</td></tr>
                )}
                {trips.map((t) => {
                  const v = db.vehicles.find((x) => x.id === t.vehicle_id)
                  const d = db.drivers.find((x) => x.id === t.driver_id)
                  const r = db.routes.find((x) => x.id === t.route_id)
                  const cab = db.cab_requests.find((x) => x.id === t.cab_request_id)
                  const dur = duration(t)
                  const isLate = t.planned_start_at && t.actual_start_at && new Date(t.actual_start_at) > new Date(t.planned_start_at)
                  return (
                    <tr key={t.id} className="border-b border-slate-50 hover:bg-slate-50/60">
                      <td className="px-3 py-2.5 whitespace-nowrap text-xs text-slate-500">{(t.actual_start_at ?? t.planned_start_at ?? '').slice(0, 10)}</td>
                      <td className="px-3 py-2.5 capitalize">{t.trip_type}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap font-medium">{d?.first_name} {d?.last_name}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap text-slate-500">{v?.registration_number}</td>
                      <td className="px-3 py-2.5 max-w-40 truncate text-slate-600">{r?.name ?? cab?.drop_address ?? '—'}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap text-xs">{fmtTime(t.planned_start_at)}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap text-xs">{fmtTime(t.actual_start_at)}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap text-xs">{fmtTime(t.actual_end_at)}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap">{dur != null ? `${dur}m` : '—'}</td>
                      <td className="px-3 py-2.5">
                        <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', isLate ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700')}>
                          {isLate ? 'Late' : 'On Time'}
                        </span>
                      </td>
                      <td className="px-3 py-2.5"><Badge status={t.trip_status} /></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
