import { useState } from 'react'
import { Link } from 'react-router-dom'
import { db, routeStops, todayScheduledTrips, todayStr } from '@/lib/mock/db'
import { submitCabRequest, updateCabStatus } from '@/lib/mock/actions'
import { useSession, currentEmployee } from '@/lib/session'
import { Badge, Button, Card, Field, Table, inputCls, fmtTime } from '@/components/ui'
import { FleetMap } from '@/components/FleetMap'

// ---------------------------------------------------------------- home

export function EmployeeHome() {
  const { account, version } = useSession()
  const emp = currentEmployee(account!)
  const myCabs = db.cab_requests.filter((r) => r.employee_id === emp?.id)
  const myAssignment = db.assignments.find((a) => a.employee_id === emp?.id)
  const mySts = myAssignment
    ? todayScheduledTrips().filter((st) => db.scheduled_trips.find((s) => s.id === st.id)?.service_schedule_id === myAssignment.service_schedule_id)
    : []
  const upcoming = mySts.length ? mySts : todayScheduledTrips()

  return (
    <div className="mx-auto max-w-md space-y-4" key={version}>
      <div className="rounded-2xl bg-violet-600 p-4 text-white">
        <div className="text-xs opacity-80">{emp?.department} · {emp?.employee_code}</div>
        <div className="text-lg font-bold">Hi {emp?.first_name}</div>
      </div>

      <Card title="My Assigned Commute">
        {myAssignment ? (
          <div className="text-sm">
            <div className="font-medium">{db.routes.find((r) => r.id === db.scheduled_trips.find((s) => s.service_schedule_id === myAssignment.service_schedule_id)?.route_id)?.name}</div>
            <div className="text-xs text-slate-500">
              Pickup: {db.stops.find((s) => s.id === myAssignment.pickup_stop_id)?.name} · Drop: {db.stops.find((s) => s.id === myAssignment.drop_stop_id)?.name}
            </div>
            {upcoming.map((st) => {
              const status = db.trips.find((t) => t.scheduled_trip_id === st.id && t.trip_status === 'in_progress')
              ? 'in_progress' : st.assignment_status
              return (
                <div key={st.id} className="mt-2 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <span className="text-xs">Departs {fmtTime(st.planned_start_at)} · {db.vehicles.find((v) => v.id === st.vehicle_id)?.registration_number}</span>
                  <Badge status={status} />
                </div>
              )
            })}
          </div>
        ) : <div className="text-sm text-slate-400">No commute assignment configured. Contact transport admin.</div>}
      </Card>

      <Card title="My Cab Requests">
        {myCabs.length === 0 && <div className="text-sm text-slate-400">No cab requests yet.</div>}
        {myCabs.slice(0, 3).map((r) => (
          <div key={r.id} className="mb-2 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs">
            <span>{r.pickup_address} → {r.drop_address}</span>
            <Badge status={r.request_status} />
          </div>
        ))}
        <Link to="/employee/cab"><Button className="mt-2 w-full">Request a Cab</Button></Link>
      </Card>

      <Card title="Service Alerts">
        <div className="text-xs text-slate-500">
          {db.incidents.length ? db.incidents.map((i) => (
            <div key={i.id} className="rounded-lg bg-amber-50 p-2 text-amber-800">⚠ {i.description}</div>
          )) : 'No active service alerts.'}
        </div>
      </Card>
    </div>
  )
}

// ---------------------------------------------------------------- route search

export function RouteSearchPage() {
  useSession()
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<string | null>(null)

  const matchingRoutes = q.trim().length < 2
    ? []
    : db.routes.filter((r) => r.is_active && routeStops(r.id).some((s) =>
        `${s.name} ${s.locality} ${s.address}`.toLowerCase().includes(q.toLowerCase())))

  const route = db.routes.find((r) => r.id === selected)
  const routeStopsList = route ? routeStops(route.id) : []
  const routeSts = route ? todayScheduledTrips().filter((st) => st.route_id === route.id) : []

  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-lg font-bold text-slate-900">Find a Bus</h1>
      <div className="relative">
        <input className={inputCls} placeholder="Search by stop name or area (e.g. Warje, Baner)…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {q.trim().length >= 2 && (
        <div>
          <div className="mb-1 text-xs text-slate-500">{matchingRoutes.length} route(s) serve stops matching “{q}”</div>
          <div className="space-y-2">
            {matchingRoutes.map((r) => (
              <button key={r.id} onClick={() => setSelected(r.id)}
                className={`flex w-full items-center justify-between rounded-xl border p-3 text-left ${selected === r.id ? 'border-violet-500 bg-violet-50' : 'border-slate-200 bg-white'}`}>
                <span>
                  <span className="mr-2 inline-block h-3 w-3 rounded-full" style={{ background: r.route_color }} />
                  <b className="text-sm">{r.name}</b>
                  <span className="block pl-5 text-xs text-slate-500">{routeStops(r.id).length} stops</span>
                </span>
                <span className="text-xs text-violet-600">View →</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {route && (
        <>
          <Card title={`${route.name} — Stop Sequence`}>
            <ol className="space-y-1.5">
              {routeStopsList.map((s, i) => {
                const st = routeSts[0]
                const offset = i * 12
                return (
                  <li key={s.id} className="flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-2 text-sm">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-700 text-xs font-bold text-white">{i + 1}</span>
                    <div className="flex-1"><b>{s.name}</b><div className="text-xs text-slate-500">{s.locality}</div></div>
                    {st && <span className="text-xs text-slate-500">~{fmtTime(new Date(new Date(st.planned_start_at).getTime() + offset * 60000).toISOString())}</span>}
                  </li>
                )
              })}
            </ol>
            {routeSts[0] && (
              <div className="mt-2 flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-xs">
                <span>Today's bus: {db.vehicles.find((v) => v.id === routeSts[0].vehicle_id)?.registration_number} · Driver {db.drivers.find((d) => d.id === routeSts[0].driver_id)?.first_name}</span>
                <span>📞 +91 90000 10001</span>
              </div>
            )}
            <div className="mt-2 text-[10px] text-slate-400">Alternate bus boarding is subject to capacity and company policy.</div>
          </Card>
          <Card title="Route Map & Live Bus">
            <FleetMap routes={[{ id: route.id, name: route.name, color: route.route_color }]} height="240px" />
          </Card>
        </>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- commute

export function MyCommutePage() {
  useSession()
  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-lg font-bold text-slate-900">My Commute</h1>
      <FleetMap routes={db.routes.map((r) => ({ id: r.id, name: r.name, color: r.route_color }))} height="300px" />
      <Card title="Service Notes">
        <p className="text-xs text-slate-500">
          Live vehicle positions refresh automatically. Positions marked “Simulated” are demo data.
        </p>
      </Card>
    </div>
  )
}

// ---------------------------------------------------------------- cab request

export function CabRequestPage() {
  const { account, version } = useSession()
  const emp = currentEmployee(account!)
  const [form, setForm] = useState({ pickup: '', drop: '', date: todayStr(), time: '', reason: '' })
  const [submitted, setSubmitted] = useState<string | null>(null)

  const myRequests = db.cab_requests.filter((r) => r.employee_id === emp?.id)

  const submit = () => {
    if (!form.pickup.trim() || !form.drop.trim() || !form.time) return
    const req = submitCabRequest({
      employee_id: emp!.id,
      pickup_address: form.pickup, drop_address: form.drop,
      requested_pickup_at: `${form.date}T${form.time}:00`,
      request_reason: form.reason || 'Not specified',
    })
    setSubmitted(req.id)
    setForm({ pickup: '', drop: '', date: todayStr(), time: '', reason: '' })
  }

  return (
    <div className="mx-auto max-w-md space-y-4" key={version}>
      <h1 className="text-lg font-bold text-slate-900">Request a Cab</h1>

      {submitted && (
        <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
          Request submitted. Track its status below. The transport team will review and dispatch.
        </div>
      )}

      <Card title="New Request">
        <div className="space-y-3">
          <Field label="Pickup location">
            <input className={inputCls} value={form.pickup} onChange={(e) => setForm({ ...form, pickup: e.target.value })} placeholder="e.g. Office Gate 3" />
          </Field>
          <Field label="Drop location">
            <input className={inputCls} value={form.drop} onChange={(e) => setForm({ ...form, drop: e.target.value })} placeholder="e.g. Home address / area" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date">
              <input type="date" className={inputCls} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </Field>
            <Field label="Time">
              <input type="time" className={inputCls} value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
            </Field>
          </div>
          <Field label="Reason">
            <textarea className={inputCls} rows={2} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Late shift, client visit…" />
          </Field>
          <Button className="w-full py-3 text-base" onClick={submit} disabled={!form.pickup.trim() || !form.drop.trim() || !form.time}>Submit Request</Button>
        </div>
      </Card>

      <Card title="My Requests">
        {myRequests.length === 0 && <div className="text-sm text-slate-400">No requests yet.</div>}
        {myRequests.slice().reverse().map((r) => {
          const drv = db.drivers.find((d) => d.id === r.assigned_driver_id)
          const veh = db.vehicles.find((v) => v.id === r.assigned_vehicle_id)
          const driverVisible = ['assigned', 'driver_en_route', 'arrived_at_pickup', 'passenger_picked_up', 'in_progress'].includes(r.request_status)
          return (
            <div key={r.id} className="mb-3 rounded-xl border border-slate-200 p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{r.pickup_address} → {r.drop_address}</span>
                <Badge status={r.request_status} />
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Requested {new Date(r.requested_pickup_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })} · {r.request_reason}
              </div>
              {driverVisible && (
                <div className="mt-2 rounded-lg bg-emerald-50 p-2 text-xs text-emerald-800">
                  🚕 {veh?.registration_number} · Driver {drv?.first_name} {drv?.last_name} · 📞 {drv?.phone}
                </div>
              )}
              {['completed', 'cancelled'].includes(r.request_status) && (
                <div className="mt-1 text-xs text-slate-400">This request is closed.</div>
              )}
            </div>
          )
        })}
      </Card>
    </div>
  )
}

// ---------------------------------------------------------------- notifications

export function NotificationsPage() {
  useSession()
  const events = [
    ...db.history.map((h) => ({
      id: h.id, when: h.changed_at,
      text: h.entity === 'trip' ? `Trip status changed to ${h.new_status.replace(/_/g, ' ')}` : `Cab request status: ${h.new_status.replace(/_/g, ' ')}`,
    })),
    ...db.trips.filter((t) => t.trip_status === 'in_progress').map((t) => ({
      id: `live-${t.id}`, when: t.actual_start_at ?? '', text: 'Your bus trip has started · live tracking available',
    })),
  ].sort((a, b) => new Date(b.when).getTime() - new Date(a.when).getTime())

  return (
    <div className="mx-auto max-w-md space-y-3">
      <h1 className="text-lg font-bold text-slate-900">Notifications</h1>
      {events.length === 0 && <Card><span className="text-sm text-slate-400">Nothing yet.</span></Card>}
      {events.slice(0, 15).map((e) => (
        <div key={e.id} className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 text-sm">
          <span>{e.text}</span>
          <span className="whitespace-nowrap text-xs text-slate-400">{fmtTime(e.when)}</span>
        </div>
      ))}
    </div>
  )
}

// small helper used by RouteSearchPage
export { Table }
