import { useState } from 'react'
import { Link } from 'react-router-dom'
import { db, todayScheduledTrips, routeStops } from '@/lib/mock/db'
import { useSession } from '@/lib/session'
import { Badge, Card, Stat, Table, fmtTime, cn } from '@/components/ui'
import { FleetMap } from '@/components/FleetMap'

// ---- tiny icon helpers (inline SVG, no extra dep) ----
const Icon = {
  Bus: () => <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M3 11h18M8 20v1M16 20v1M7 7V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2"/></svg>,
  Cab: () => <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path d="M5 17H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1l2-3h8l2 3h1a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/></svg>,
  Driver: () => <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>,
  Alert: () => <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>,
  Pending: () => <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Map: () => <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>,
}

function StatCard({ icon, label, value, sub, tone }: { icon: React.ReactNode; label: string; value: React.ReactNode; sub?: string; tone: string }) {
  const tones: Record<string, string> = {
    blue:  'from-blue-500 to-blue-600',
    green: 'from-emerald-500 to-emerald-600',
    amber: 'from-amber-500 to-amber-600',
    red:   'from-red-500 to-red-600',
    brand: 'from-[#0f5c4c] to-[#1a7a65]',
    purple:'from-violet-500 to-violet-600',
    gray:  'from-slate-500 to-slate-600',
  }
  return (
    <div className={cn('relative overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-white shadow-md', tones[tone])}>
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest opacity-80">{label}</div>
          <div className="mt-1 text-3xl font-black">{value}</div>
          {sub && <div className="mt-0.5 text-xs opacity-70">{sub}</div>}
        </div>
        <div className="rounded-xl bg-white/20 p-2">{icon}</div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  useSession()
  const [selectedRoute, setSelectedRoute] = useState<string>('all')

  const todays = todayScheduledTrips()
  const activeTrips = db.trips.filter((t) => t.trip_status === 'in_progress')
  const pendingCabs = db.cab_requests.filter((r) => ['pending', 'approved'].includes(r.request_status))
  const delayed = todays.filter((t) => ['delayed', 'exception'].includes(t.assignment_status))
  const busesOnTrip = activeTrips.filter((t) => t.trip_type === 'bus').length
  const cabsOnTrip = activeTrips.filter((t) => t.trip_type === 'cab').length
  const availableVehicles = db.vehicles.filter((v) => v.operational_status === 'available' && v.is_active)

  // route filter for map
  const mapRoutes = db.routes
    .filter((r) => selectedRoute === 'all' || r.id === selectedRoute)
    .map((r) => ({ id: r.id, name: r.name, color: r.route_color }))

  // per-route live stats
  const routeStats = db.routes.map((r) => {
    const sts = todays.filter((t) => t.route_id === r.id)
    const active = sts.find((t) => t.assignment_status === 'in_progress')
    const veh = active ? db.vehicles.find((v) => v.id === active.vehicle_id) : null
    const drv = active ? db.drivers.find((d) => d.id === active.driver_id) : null
    const loc = veh ? db.locations[veh.id] : null
    const stops = routeStops(r.id)
    return { r, sts, active, veh, drv, loc, stops }
  })

  return (
    <div className="space-y-6">
      {/* header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Operations Centre</h1>
          <p className="text-sm text-slate-500">NovaCorp Technologies · Hinjewadi · {new Date().toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
        <div className="hidden rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-500 shadow-sm md:block">
          🟢 System operational
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
        <StatCard icon={<Icon.Bus />}     label="Total Vehicles"  value={db.vehicles.filter((v) => v.is_active).length} tone="brand" />
        <StatCard icon={<Icon.Bus />}     label="Buses on Trip"   value={busesOnTrip}  sub="active now"  tone="blue" />
        <StatCard icon={<Icon.Cab />}     label="Cabs on Trip"    value={cabsOnTrip}   sub="active now"  tone="purple" />
        <StatCard icon={<Icon.Map />}     label="Available"       value={availableVehicles.length} sub="ready to dispatch" tone="green" />
        <StatCard icon={<Icon.Alert />}   label="Delayed"         value={delayed.length} sub={delayed.length ? 'needs attention' : 'all clear'} tone={delayed.length ? 'red' : 'green'} />
        <StatCard icon={<Icon.Driver />}  label="Active Drivers"  value={db.drivers.filter((d) => d.is_active).length} tone="gray" />
        <StatCard icon={<Icon.Pending />} label="Pending Cabs"    value={pendingCabs.length} sub={pendingCabs.length ? 'awaiting dispatch' : 'queue clear'} tone={pendingCabs.length ? 'amber' : 'green'} />
      </div>

      {/* map + route panels */}
      <div className="grid gap-5 lg:grid-cols-5">
        {/* map */}
        <div className="space-y-3 lg:col-span-3">
          {/* route selector */}
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <Icon.Map />
            <select
              className="flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium focus:border-[#0f5c4c] focus:outline-none"
              value={selectedRoute}
              onChange={(e) => setSelectedRoute(e.target.value)}
            >
              <option value="all">All routes — full fleet view</option>
              {db.routes.map((r) => {
                const stops = routeStops(r.id)
                const first = stops[0]?.name ?? '—'
                const last = stops[stops.length - 1]?.name ?? '—'
                return <option key={r.id} value={r.id}>{r.route_code} · {first} → {last}</option>
              })}
            </select>
          </div>
          <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
            <FleetMap routes={mapRoutes} height="400px" />
          </div>
        </div>

        {/* route live panels */}
        <div className="space-y-3 lg:col-span-2">
          <h2 className="text-sm font-bold text-slate-700">Route Live Status</h2>
          {routeStats.map(({ r, sts, active, veh, drv, loc, stops }) => {
            const isSelected = selectedRoute === 'all' || selectedRoute === r.id
            return (
              <button
                key={r.id}
                onClick={() => setSelectedRoute(selectedRoute === r.id ? 'all' : r.id)}
                className={cn(
                  'w-full rounded-2xl border p-4 text-left transition-all shadow-sm',
                  selectedRoute === r.id ? 'border-[#0f5c4c] bg-emerald-50 shadow-md' : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow',
                )}
              >
                {/* route header */}
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 inline-block h-3 w-3 shrink-0 rounded-full" style={{ background: r.route_color }} />
                  <div className="flex-1">
                    <div className="text-sm font-bold text-slate-800">{r.name}</div>
                    <div className="text-xs text-slate-500">{r.route_code} · {stops.length} stops · {r.direction}</div>
                  </div>
                  <Badge status={active ? 'in_progress' : sts.length ? 'assigned' : 'scheduled'}>
                    {active ? 'Live' : sts.length ? 'Scheduled' : 'No service'}
                  </Badge>
                </div>

                {/* route endpoints */}
                <div className="mt-3 flex items-center gap-2 text-xs">
                  <div className="flex flex-1 items-center gap-1.5 rounded-lg bg-slate-100 px-2 py-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span className="font-medium text-slate-700">{stops[0]?.name ?? '—'}</span>
                  </div>
                  <svg className="h-3 w-3 shrink-0 text-slate-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                  <div className="flex flex-1 items-center gap-1.5 rounded-lg bg-slate-100 px-2 py-1.5">
                    <span className="h-2 w-2 rounded-full bg-red-500" />
                    <span className="font-medium text-slate-700">{stops[stops.length - 1]?.name ?? '—'}</span>
                  </div>
                </div>

                {/* vehicle + driver if active */}
                {active && veh && (
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg bg-white px-2 py-1.5 shadow-sm">
                      <div className="text-slate-400">Vehicle</div>
                      <div className="font-semibold text-slate-800">{veh.registration_number}</div>
                      <div className="text-slate-500">{veh.make} {veh.model}</div>
                    </div>
                    {drv && (
                      <div className="rounded-lg bg-white px-2 py-1.5 shadow-sm">
                        <div className="text-slate-400">Driver</div>
                        <div className="font-semibold text-slate-800">{drv.first_name} {drv.last_name}</div>
                        <div className="text-slate-500">{drv.phone}</div>
                      </div>
                    )}
                    {loc && (
                      <div className="col-span-2 flex items-center justify-between rounded-lg bg-amber-50 px-2 py-1.5">
                        <span className="text-amber-800">📍 Last ping {new Date(loc.recorded_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                        <span className="font-semibold text-amber-700">{loc.speed_kph} km/h</span>
                      </div>
                    )}
                  </div>
                )}

                {/* stops mini-timeline */}
                <div className="mt-3 flex items-center gap-1 overflow-hidden">
                  {stops.map((s, i) => (
                    <div key={s.id} className="flex items-center gap-1">
                      <div className={cn('h-2 w-2 rounded-full', i === 0 ? 'bg-emerald-500' : i === stops.length - 1 ? 'bg-red-500' : 'bg-slate-300')} title={s.name} />
                      {i < stops.length - 1 && <div className="h-px w-3 bg-slate-200" />}
                    </div>
                  ))}
                  <span className="ml-1 text-[10px] text-slate-400">{stops.length} stops</span>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* bottom row */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* today's roster */}
        <Card
          title="Today's Roster"
          action={<Link to="/admin/roster" className="text-xs font-semibold text-[#0f5c4c] hover:underline">Full roster →</Link>}
        >
          <div className="space-y-2">
            {todays.map((t) => {
              const route = db.routes.find((r) => r.id === t.route_id)
              const veh = db.vehicles.find((v) => v.id === t.vehicle_id)
              const drv = db.drivers.find((d) => d.id === t.driver_id)
              const stops = route ? routeStops(route.id) : []
              return (
                <div key={t.id} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2.5">
                  <span className="inline-block h-3 w-3 shrink-0 rounded-full" style={{ background: route?.route_color ?? '#ccc' }} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-800 truncate">{route?.name ?? '—'}</div>
                    <div className="text-xs text-slate-500">
                      {stops[0]?.name ?? '—'} → {stops[stops.length - 1]?.name ?? '—'} · {veh?.registration_number} · {drv?.first_name} {drv?.last_name}
                    </div>
                  </div>
                  <div className="shrink-0 text-right text-xs">
                    <div className="font-semibold text-slate-700">{fmtTime(t.planned_start_at)}</div>
                    <Badge status={t.assignment_status} />
                  </div>
                </div>
              )
            })}
          </div>
        </Card>

        {/* exceptions + recent events */}
        <div className="space-y-4">
          <Card title="Exceptions & Delays">
            {delayed.length === 0
              ? <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-3 text-sm text-emerald-700">✅ No delays or exceptions today</div>
              : delayed.map((t) => {
                  const route = db.routes.find((r) => r.id === t.route_id)
                  const veh = db.vehicles.find((v) => v.id === t.vehicle_id)
                  return (
                    <div key={t.id} className="flex items-center justify-between rounded-xl bg-red-50 px-3 py-2.5 text-sm">
                      <div>
                        <div className="font-semibold text-red-800">{route?.name}</div>
                        <div className="text-xs text-red-600">{veh?.registration_number}</div>
                      </div>
                      <Badge status={t.assignment_status} />
                    </div>
                  )
                })}
          </Card>

          <Card title="Live Event Feed">
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {db.history.length === 0 && <div className="text-sm text-slate-400">No events yet. Start a trip from the Driver console.</div>}
              {db.history.slice(0, 10).map((h) => (
                <div key={h.id} className="flex items-start justify-between gap-2 rounded-lg px-2 py-1.5 text-xs hover:bg-slate-50">
                  <div>
                    <span className="font-medium text-slate-700">
                      {h.entity === 'trip' ? '🚌 Bus trip' : '🚕 Cab request'}
                    </span>
                    <span className="ml-1 text-slate-500">→ {h.new_status.replace(/_/g, ' ')}</span>
                    {h.note && <div className="text-slate-400">{h.note}</div>}
                  </div>
                  <span className="whitespace-nowrap text-slate-400">{fmtTime(h.changed_at)}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
