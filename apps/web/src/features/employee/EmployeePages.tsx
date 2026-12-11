import { useState } from 'react'
import { Link } from 'react-router-dom'
import { db, routeStops, todayScheduledTrips, todayStr } from '@/lib/mock/db'
import { submitCabRequest } from '@/lib/mock/actions'
import { useSession } from '@/lib/session'
import { currentEmployee } from '@/lib/sessionHelpers'
import { Badge, Button, Card, Field, inputCls, fmtTime, cn } from '@/components/ui'
import { FleetMap } from '@/components/FleetMap'

// ═══════════════════════════════════════════════════════════════
// EMPLOYEE HOME
// ═══════════════════════════════════════════════════════════════
export function EmployeeHome() {
  const { account, version } = useSession()
  const emp = currentEmployee(account!)
  const myCabs = db.cab_requests.filter((r) => r.employee_id === emp?.id)
  const myAssignment = db.assignments.find((a) => a.employee_id === emp?.id)
  const pickupStop = db.stops.find((s) => s.id === myAssignment?.pickup_stop_id)
  const dropStop = db.stops.find((s) => s.id === myAssignment?.drop_stop_id)
  const mySts = myAssignment
    ? todayScheduledTrips().filter((st) => st.service_schedule_id === myAssignment.service_schedule_id)
    : []
  const nextSt = mySts[0]
  const nextVeh = nextSt ? db.vehicles.find((v) => v.id === nextSt.vehicle_id) : null
  const nextDrv = nextSt ? db.drivers.find((d) => d.id === nextSt.driver_id) : null
  const activeLoc = nextVeh ? db.locations[nextVeh.id] : null
  const isLive = db.trips.some((t) => t.scheduled_trip_id === nextSt?.id && t.trip_status === 'in_progress')
  const pendingCab = myCabs.find((r) => !['completed', 'cancelled', 'rejected', 'no_show'].includes(r.request_status))
  const pendingCabDrv = pendingCab ? db.drivers.find((d) => d.id === pendingCab.assigned_driver_id) : null
  const pendingCabVeh = pendingCab ? db.vehicles.find((v) => v.id === pendingCab.assigned_vehicle_id) : null

  return (
    <div className="mx-auto max-w-lg space-y-4" key={version}>
      {/* hero */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 to-violet-800 p-5 text-white shadow-lg">
        <div className="relative z-10">
          <div className="text-xs font-semibold uppercase tracking-widest opacity-70">{emp?.department} · {emp?.employee_code}</div>
          <div className="mt-1 text-2xl font-black">Good {greeting()}, {emp?.first_name} 👋</div>
          <div className="mt-0.5 text-sm opacity-80">{new Date().toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })}</div>
        </div>
        <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
        <div className="absolute -bottom-6 -right-2 h-24 w-24 rounded-full bg-white/10" />
      </div>

      {/* assigned commute card */}
      {myAssignment && nextSt ? (
        <div className={cn('rounded-2xl border-2 p-4 shadow-sm', isLive ? 'border-emerald-400 bg-emerald-50' : 'border-slate-200 bg-white')}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-lg">🚌</span>
              <div>
                <div className="text-xs font-bold uppercase tracking-wide text-slate-500">My Commute</div>
                <div className="text-sm font-bold text-slate-800">{db.routes.find((r) => r.id === nextSt.route_id)?.name}</div>
              </div>
            </div>
            <Badge status={isLive ? 'in_progress' : nextSt.assignment_status}>
              {isLive ? '🔴 Live' : nextSt.assignment_status.replace(/_/g, ' ')}
            </Badge>
          </div>

          {/* start → end */}
          <div className="mt-3 flex items-stretch gap-2">
            <div className="flex flex-col items-center">
              <div className="h-3 w-3 rounded-full border-2 border-emerald-500 bg-white" />
              <div className="w-0.5 flex-1 bg-slate-200" />
              <div className="h-3 w-3 rounded-full border-2 border-red-500 bg-white" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm">
                <div>
                  <div className="text-xs text-slate-400">Pickup</div>
                  <div className="font-semibold text-slate-800">{pickupStop?.name ?? '—'}</div>
                  <div className="text-xs text-slate-500">{pickupStop?.locality}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400">Departs</div>
                  <div className="text-sm font-bold text-[#0f5c4c]">{fmtTime(nextSt.planned_start_at)}</div>
                </div>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm">
                <div>
                  <div className="text-xs text-slate-400">Drop</div>
                  <div className="font-semibold text-slate-800">{dropStop?.name ?? '—'}</div>
                  <div className="text-xs text-slate-500">{dropStop?.locality}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400">Arrives ~</div>
                  <div className="text-sm font-bold text-slate-700">{fmtTime(nextSt.planned_end_at)}</div>
                </div>
              </div>
            </div>
          </div>

          {/* vehicle + driver */}
          {nextVeh && nextDrv && (
            <div className="mt-3 flex items-center justify-between rounded-xl bg-white px-3 py-2.5 shadow-sm border border-slate-100">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0f5c4c] text-white text-sm font-bold">
                  {nextDrv.first_name[0]}{nextDrv.last_name[0]}
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-800">{nextDrv.first_name} {nextDrv.last_name}</div>
                  <div className="text-xs text-slate-500">{nextVeh.registration_number} · {nextVeh.make} {nextVeh.model}</div>
                </div>
              </div>
              <a
                href={`tel:${nextDrv.phone.replace(/\s/g, '')}`}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-bold text-white shadow hover:bg-emerald-600 active:scale-95 transition-all"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.42 2 2 0 0 1 3.6 1.26h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.85a16 16 0 0 0 6 6l.95-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21.73 16z"/>
                </svg>
                Call Driver
              </a>
            </div>
          )}

          {/* live location ping */}
          {activeLoc && (
            <div className="mt-2 flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-1.5 text-xs text-amber-800">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
              </span>
              Bus last seen {new Date(activeLoc.recorded_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {activeLoc.speed_kph} km/h · <span className="font-semibold">Simulated GPS</span>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-sm text-slate-400">
          No commute assignment configured. Contact transport admin.
        </div>
      )}

      {/* active cab if any */}
      {pendingCab && (
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-900"><span>🚕</span> Cab Request Active</div>
            <Badge status={pendingCab.request_status} />
          </div>
          <div className="mt-2 text-xs text-amber-800">
            {pendingCab.pickup_address} → {pendingCab.drop_address}<br />
            {new Date(pendingCab.requested_pickup_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
          </div>
          {pendingCabDrv && (
            <div className="mt-3 flex items-center justify-between rounded-xl bg-white px-3 py-2.5 shadow-sm">
              <div>
                <div className="text-sm font-semibold">{pendingCabDrv.first_name} {pendingCabDrv.last_name}</div>
                <div className="text-xs text-slate-500">{pendingCabVeh?.registration_number}</div>
              </div>
              <a href={`tel:${pendingCabDrv.phone.replace(/\s/g, '')}`}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-600 active:scale-95 transition-all">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.42 2 2 0 0 1 3.6 1.26h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.85a16 16 0 0 0 6 6l.95-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21.73 16z"/>
                </svg>
                Call Driver
              </a>
            </div>
          )}
        </div>
      )}

      {/* quick actions */}
      <div className="grid grid-cols-2 gap-3">
        <Link to="/employee/routes" className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm hover:border-violet-300 hover:shadow transition-all">
          <span className="text-2xl">🗺️</span>
          <span className="text-sm font-semibold text-slate-800">Find a Bus</span>
          <span className="text-xs text-slate-500">Search routes by stop</span>
        </Link>
        <Link to="/employee/cab" className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm hover:border-amber-300 hover:shadow transition-all">
          <span className="text-2xl">🚕</span>
          <span className="text-sm font-semibold text-slate-800">Request a Cab</span>
          <span className="text-xs text-slate-500">Ad-hoc transport</span>
        </Link>
      </div>

      {/* incidents */}
      {db.incidents.filter((i) => i.incident_status !== 'resolved').length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <div className="mb-2 text-xs font-bold uppercase tracking-wide text-amber-700">⚠ Service Alerts</div>
          {db.incidents.filter((i) => i.incident_status !== 'resolved').map((i) => (
            <div key={i.id} className="text-sm text-amber-800">{i.description}</div>
          ))}
        </div>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// ROUTE SEARCH
// ═══════════════════════════════════════════════════════════════
export function RouteSearchPage() {
  useSession()
  const [selectedRouteId, setSelectedRouteId] = useState<string>(db.routes[0]?.id ?? '')

  const route = db.routes.find((r) => r.id === selectedRouteId)
  const stops = route ? routeStops(route.id) : []
  const startStop = stops[0]
  const endStop = stops[stops.length - 1]
  const sts = route ? todayScheduledTrips().filter((st) => st.route_id === route.id) : []
  const st = sts[0]
  const veh = st ? db.vehicles.find((v) => v.id === st.vehicle_id) : null
  const drv = st ? db.drivers.find((d) => d.id === st.driver_id) : null
  const loc = veh ? db.locations[veh.id] : null
  const isLive = db.trips.some((t) => t.scheduled_trip_id === st?.id && t.trip_status === 'in_progress')

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div>
        <h1 className="text-xl font-black text-slate-900">Find a Bus</h1>
        <p className="text-sm text-slate-500">Select a route to view stops, schedule and live bus location</p>
      </div>

      {/* route dropdown */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">Select Route</label>
        <select
          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-semibold focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-200"
          value={selectedRouteId}
          onChange={(e) => setSelectedRouteId(e.target.value)}
        >
          {db.routes.filter((r) => r.is_active).map((r) => {
            const s = routeStops(r.id)
            const from = s[0]?.name ?? '—'
            const to = s[s.length - 1]?.name ?? '—'
            return (
              <option key={r.id} value={r.id}>
                {r.route_code} · {from} → {to}
              </option>
            )
          })}
        </select>

        {/* start → end visual */}
        {route && startStop && endStop && (
          <div className="mt-4 flex items-center gap-3">
            <div className="flex-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-center">
              <div className="text-[10px] font-bold uppercase tracking-wide text-emerald-600">Start</div>
              <div className="text-sm font-bold text-slate-800">{startStop.name}</div>
              <div className="text-xs text-slate-500">{startStop.locality}</div>
              {st && <div className="mt-1 text-xs font-bold text-emerald-700">{fmtTime(st.planned_start_at)}</div>}
            </div>
            <div className="flex flex-col items-center gap-1">
              <div className="h-px w-6 bg-slate-300" />
              <span className="text-[10px] text-slate-400">{stops.length} stops</span>
              <div className="h-px w-6 bg-slate-300" />
            </div>
            <div className="flex-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-center">
              <div className="text-[10px] font-bold uppercase tracking-wide text-red-600">End</div>
              <div className="text-sm font-bold text-slate-800">{endStop.name}</div>
              <div className="text-xs text-slate-500">{endStop.locality}</div>
              {st && <div className="mt-1 text-xs font-bold text-red-700">{fmtTime(st.planned_end_at)}</div>}
            </div>
          </div>
        )}
      </div>

      {/* live status bar */}
      {route && (
        <div className={cn('flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold',
          isLive ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-700')}>
          <span>{isLive ? '🔴 Bus is live on this route' : st ? '🕐 Service scheduled today' : '📅 No service today'}</span>
          {loc && isLive && <span className="text-xs font-normal opacity-90">{loc.speed_kph} km/h · updated {new Date(loc.recorded_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>}
        </div>
      )}

      {/* map */}
      {route && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
          <FleetMap
            routes={[{ id: route.id, name: route.name, color: route.route_color }]}
            height="300px"
          />
        </div>
      )}

      {/* driver card with call button */}
      {route && veh && drv && (
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0f5c4c] text-white text-sm font-bold">
              {drv.first_name[0]}{drv.last_name[0]}
            </div>
            <div>
              <div className="text-sm font-bold text-slate-800">{drv.first_name} {drv.last_name}</div>
              <div className="text-xs text-slate-500">{veh.registration_number} · {veh.make} {veh.model}</div>
              <div className="text-xs text-slate-500">Seats: {veh.seat_capacity}</div>
            </div>
          </div>
          <a
            href={`tel:${drv.phone.replace(/\s/g, '')}`}
            className="flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-white shadow hover:bg-emerald-600 active:scale-95 transition-all"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.42 2 2 0 0 1 3.6 1.26h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.85a16 16 0 0 0 6 6l.95-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21.73 16z"/>
            </svg>
            Call Driver
          </a>
        </div>
      )}

      {/* ordered stops */}
      {route && stops.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 px-4 py-3 text-sm font-bold text-slate-800">
            All Stops · {route.name}
          </div>
          <ol className="divide-y divide-slate-50">
            {stops.map((s, i) => {
              const offset = i * 12
              const eta = st ? new Date(new Date(st.planned_start_at).getTime() + offset * 60000) : null
              const isFirst = i === 0
              const isLast = i === stops.length - 1
              return (
                <li key={s.id} className="flex items-center gap-3 px-4 py-3">
                  <div className="relative flex flex-col items-center">
                    <div className={cn(
                      'flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white',
                      isFirst ? 'bg-emerald-500' : isLast ? 'bg-red-500' : 'bg-slate-400'
                    )}>{i + 1}</div>
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-slate-800">{s.name}</div>
                    <div className="text-xs text-slate-500">{s.address}</div>
                  </div>
                  {eta && (
                    <div className="text-right">
                      <div className="text-sm font-bold text-slate-700">{fmtTime(eta.toISOString())}</div>
                      <div className="text-xs text-slate-400">est. arrival</div>
                    </div>
                  )}
                </li>
              )
            })}
          </ol>
          <div className="border-t border-slate-100 bg-slate-50 px-4 py-2 text-[10px] text-slate-400">
            Times are estimates based on planned departure. Boarding alternate buses is subject to available capacity and company policy.
          </div>
        </div>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// MY COMMUTE
// ═══════════════════════════════════════════════════════════════
export function MyCommutePage() {
  const { account, version } = useSession()
  const emp = currentEmployee(account!)
  const myAssignment = db.assignments.find((a) => a.employee_id === emp?.id)
  const sts = myAssignment
    ? todayScheduledTrips().filter((st) => st.service_schedule_id === myAssignment.service_schedule_id)
    : todayScheduledTrips()

  return (
    <div className="mx-auto max-w-lg space-y-4" key={version}>
      <h1 className="text-xl font-black text-slate-900">My Commute</h1>

      {/* today's trips */}
      <div className="space-y-3">
        {sts.map((st) => {
          const route = db.routes.find((r) => r.id === st.route_id)
          const stops = route ? routeStops(route.id) : []
          const veh = db.vehicles.find((v) => v.id === st.vehicle_id)
          const drv = db.drivers.find((d) => d.id === st.driver_id)
          const isLive = db.trips.some((t) => t.scheduled_trip_id === st.id && t.trip_status === 'in_progress')
          const loc = veh ? db.locations[veh.id] : null

          return (
            <div key={st.id} className={cn('rounded-2xl border-2 p-4 shadow-sm', isLive ? 'border-emerald-400 bg-emerald-50' : 'border-slate-200 bg-white')}>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wide text-slate-500">{route?.route_code}</div>
                  <div className="text-sm font-bold text-slate-800">{route?.name}</div>
                </div>
                <Badge status={isLive ? 'in_progress' : st.assignment_status}>{isLive ? '🔴 Live' : st.assignment_status.replace(/_/g, ' ')}</Badge>
              </div>
              {/* from → to */}
              <div className="mt-3 flex items-center gap-2 text-xs">
                <div className="flex-1 rounded-xl bg-emerald-50 border border-emerald-100 px-3 py-2">
                  <div className="text-emerald-600 font-bold">FROM</div>
                  <div className="font-semibold text-slate-800">{stops[0]?.name}</div>
                  <div className="font-bold text-[#0f5c4c]">{fmtTime(st.planned_start_at)}</div>
                </div>
                <svg className="h-4 w-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                <div className="flex-1 rounded-xl bg-red-50 border border-red-100 px-3 py-2">
                  <div className="text-red-600 font-bold">TO</div>
                  <div className="font-semibold text-slate-800">{stops[stops.length - 1]?.name}</div>
                  <div className="font-bold text-slate-600">{fmtTime(st.planned_end_at)}</div>
                </div>
              </div>
              {/* driver + call */}
              {veh && drv && (
                <div className="mt-3 flex items-center justify-between rounded-xl bg-white border border-slate-100 px-3 py-2.5 shadow-sm">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0f5c4c] text-white text-xs font-bold">
                      {drv.first_name[0]}{drv.last_name[0]}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-800">{drv.first_name} {drv.last_name}</div>
                      <div className="text-[11px] text-slate-500">{veh.registration_number}</div>
                    </div>
                  </div>
                  <a href={`tel:${drv.phone.replace(/\s/g, '')}`}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-600 active:scale-95 transition-all">
                    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.42 2 2 0 0 1 3.6 1.26h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.85a16 16 0 0 0 6 6l.95-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21.73 16z"/>
                    </svg>
                    Call
                  </a>
                </div>
              )}
              {loc && isLive && (
                <div className="mt-2 flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-1.5 text-xs text-amber-800">
                  <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" /></span>
                  Live · {loc.speed_kph} km/h · last ping {new Date(loc.recorded_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · Simulated GPS
                </div>
              )}
            </div>
          )
        })}
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
        <FleetMap routes={db.routes.map((r) => ({ id: r.id, name: r.name, color: r.route_color }))} height="280px" />
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// CAB REQUEST
// ═══════════════════════════════════════════════════════════════
export function CabRequestPage() {
  const { account, version } = useSession()
  const emp = currentEmployee(account!)
  const [form, setForm] = useState({ pickup: '', drop: '', date: todayStr(), time: '', reason: '' })
  const [submitted, setSubmitted] = useState(false)

  const myRequests = db.cab_requests.filter((r) => r.employee_id === emp?.id)

  const submit = () => {
    if (!form.pickup.trim() || !form.drop.trim() || !form.time) return
    submitCabRequest({
      employee_id: emp!.id,
      pickup_address: form.pickup, drop_address: form.drop,
      requested_pickup_at: `${form.date}T${form.time}:00`,
      request_reason: form.reason || 'Not specified',
    })
    setSubmitted(true)
    setForm({ pickup: '', drop: '', date: todayStr(), time: '', reason: '' })
    setTimeout(() => setSubmitted(false), 5000)
  }

  return (
    <div className="mx-auto max-w-lg space-y-5" key={version}>
      <h1 className="text-xl font-black text-slate-900">Request a Cab</h1>

      {submitted && (
        <div className="flex items-center gap-3 rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-white shadow">
          ✅ Request submitted! The transport team will review and assign a driver.
        </div>
      )}

      {/* form */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="text-sm font-bold text-slate-800">New Request</div>

        <div className="relative">
          <div className="pointer-events-none absolute left-3 top-3 text-emerald-500">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>
          </div>
          <input className={`${inputCls} pl-9`} value={form.pickup}
            onChange={(e) => setForm({ ...form, pickup: e.target.value })}
            placeholder="Pickup location (e.g. Office Gate 3)" />
        </div>

        <div className="relative">
          <div className="pointer-events-none absolute left-3 top-3 text-red-500">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
          </div>
          <input className={`${inputCls} pl-9`} value={form.drop}
            onChange={(e) => setForm({ ...form, drop: e.target.value })}
            placeholder="Drop location (e.g. Kothrud, Pune)" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Date">
            <input type="date" className={inputCls} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </Field>
          <Field label="Time">
            <input type="time" className={inputCls} value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
          </Field>
        </div>

        <Field label="Purpose / Reason">
          <textarea className={inputCls} rows={2} value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
            placeholder="e.g. Late shift drop, client visit, medical appointment…" />
        </Field>

        <Button
          className="w-full py-3 text-base font-bold"
          onClick={submit}
          disabled={!form.pickup.trim() || !form.drop.trim() || !form.time}
        >
          Submit Request →
        </Button>
      </div>

      {/* request history */}
      <div>
        <div className="mb-3 text-sm font-bold text-slate-800">My Requests</div>
        {myRequests.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-sm text-slate-400">No requests yet.</div>
        )}
        <div className="space-y-3">
          {myRequests.slice().reverse().map((r) => {
            const drv = db.drivers.find((d) => d.id === r.assigned_driver_id)
            const veh = db.vehicles.find((v) => v.id === r.assigned_vehicle_id)
            const driverVisible = ['assigned', 'driver_en_route', 'arrived_at_pickup', 'passenger_picked_up', 'in_progress'].includes(r.request_status)

            return (
              <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                      <span className="text-emerald-600">●</span>
                      <span className="truncate">{r.pickup_address}</span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-sm text-slate-500">
                      <span className="text-red-500">●</span>
                      <span className="truncate">{r.drop_address}</span>
                    </div>
                  </div>
                  <Badge status={r.request_status} />
                </div>
                <div className="mt-2 text-xs text-slate-400">
                  {new Date(r.requested_pickup_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })} · {r.request_reason}
                </div>
                {driverVisible && drv && (
                  <div className="mt-3 flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-100 px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0f5c4c] text-white text-xs font-bold">
                        {drv.first_name[0]}{drv.last_name[0]}
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-800">{drv.first_name} {drv.last_name}</div>
                        <div className="text-[11px] text-slate-500">{veh?.registration_number} · {drv.phone}</div>
                      </div>
                    </div>
                    <a href={`tel:${drv.phone.replace(/\s/g, '')}`}
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-600 active:scale-95 transition-all">
                      <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.42 2 2 0 0 1 3.6 1.26h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.85a16 16 0 0 0 6 6l.95-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21.73 16z"/>
                      </svg>
                      Call Driver
                    </a>
                  </div>
                )}
                {r.rejection_reason && (
                  <div className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">Rejected: {r.rejection_reason}</div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════
export function NotificationsPage() {
  useSession()
  const events = [
    ...db.history.map((h) => ({
      id: h.id, when: h.changed_at, type: h.entity,
      text: h.entity === 'trip'
        ? `Bus trip status → ${h.new_status.replace(/_/g, ' ')}`
        : `Cab request → ${h.new_status.replace(/_/g, ' ')}`,
      sub: h.note,
    })),
    ...db.trips.filter((t) => t.trip_status === 'in_progress').map((t) => ({
      id: `live-${t.id}`, when: t.actual_start_at ?? '', type: 'live',
      text: 'Your bus trip has started — live tracking active',
      sub: 'Simulated GPS',
    })),
  ].sort((a, b) => new Date(b.when).getTime() - new Date(a.when).getTime())

  const icon: Record<string, string> = { trip: '🚌', cab_request: '🚕', live: '📍' }

  return (
    <div className="mx-auto max-w-lg space-y-3">
      <h1 className="text-xl font-black text-slate-900">Notifications</h1>
      {events.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-400">
          Nothing yet. Start a trip from the Driver console to see events here.
        </div>
      )}
      {events.slice(0, 15).map((e) => (
        <div key={e.id} className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="text-xl">{icon[e.type] ?? '🔔'}</span>
          <div className="flex-1">
            <div className="text-sm font-semibold text-slate-800">{e.text}</div>
            {e.sub && <div className="text-xs text-slate-400">{e.sub}</div>}
          </div>
          <span className="whitespace-nowrap text-xs text-slate-400">{fmtTime(e.when)}</span>
        </div>
      ))}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// helpers
// ═══════════════════════════════════════════════════════════════
function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}

export { }
