import { useState } from 'react'
import { db, routeStops, todayScheduledTrips } from '@/lib/mock/db'
import { startBusTrip, endBusTrip, updateCabStatus, startSimulator } from '@/lib/mock/actions'
import { useSession } from '@/lib/session'
import { currentDriver } from '@/lib/sessionHelpers'
import { Badge, Button, Card, fmtTime } from '@/components/ui'
import { FleetMap } from '@/components/FleetMap'
import type { CabRequestStatus } from '@/lib/types'

const CAB_LIFECYCLE: { status: CabRequestStatus; label: string }[] = [
  { status: 'driver_en_route', label: 'Start – En Route to Pickup' },
  { status: 'arrived_at_pickup', label: 'Arrived at Pickup' },
  { status: 'passenger_picked_up', label: 'Passenger Picked Up' },
  { status: 'in_progress', label: 'Trip In Progress' },
  { status: 'completed', label: 'Complete Trip' },
]

export default function DriverHomePage() {
  const { account, version } = useSession()
  const driver = currentDriver(account!)
  const [confirmEnd, setConfirmEnd] = useState<string | null>(null)

  if (!driver) return <div>No driver profile linked to this account.</div>

  const todaysSts = todayScheduledTrips().filter((st) => st.driver_id === driver.id)
  const myActiveTrip = db.trips.find((t) => t.driver_id === driver.id && t.trip_status === 'in_progress' && t.trip_type === 'bus')
  const activeSt = myActiveTrip ? db.scheduled_trips.find((s) => s.id === myActiveTrip.scheduled_trip_id) : null
  const activeRoute = activeSt ? db.routes.find((r) => r.id === activeSt.route_id) : null
  const activeStops = activeRoute ? routeStops(activeRoute.id) : []

  const myCabs = db.cab_requests.filter((r) => r.assigned_driver_id === driver.id && !['completed', 'cancelled', 'rejected', 'no_show'].includes(r.request_status))
  const nextSt = todaysSts.find((s) => !myActiveTrip || s.id !== myActiveTrip.scheduled_trip_id)

  return (
    <div className="mx-auto max-w-md space-y-4" key={version}>
      <div className="rounded-2xl bg-[#0f5c4c] p-4 text-white">
        <div className="text-xs opacity-80">Driver · {driver.driver_code}</div>
        <div className="text-lg font-bold">{driver.first_name} {driver.last_name}</div>
        <div className="text-xs opacity-80">{driver.phone} · {driver.availability_status.replace('_', ' ')}</div>
      </div>

      {/* Active bus trip */}
      {myActiveTrip && activeSt ? (
        <Card title="Active Trip" className="border-emerald-300 ring-2 ring-emerald-100">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold">{activeRoute?.name}</div>
                <div className="text-xs text-slate-500">Vehicle {db.vehicles.find((v) => v.id === activeSt.vehicle_id)?.registration_number}</div>
              </div>
              <Badge status="in_progress" />
            </div>
            <FleetMap routes={activeRoute ? [{ id: activeRoute.id, name: activeRoute.name, color: activeRoute.route_color }] : []} height="200px" />
            <ol className="text-xs">
              {activeStops.map((s, i) => (
                <li key={s.id} className="flex items-center gap-2 py-1">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-700 text-[10px] font-bold text-white">{i + 1}</span> {s.name}
                </li>
              ))}
            </ol>
            <div className="text-xs text-slate-500">Started {fmtTime(myActiveTrip.actual_start_at)} · Location sharing active (simulated)</div>
            {confirmEnd === myActiveTrip.id ? (
              <div className="space-y-2">
                <div className="rounded-lg bg-amber-50 p-2 text-xs text-amber-800">Confirm trip completion? This records the end timestamp.</div>
                <div className="flex gap-2">
                  <Button variant="success" className="flex-1" onClick={() => { endBusTrip(myActiveTrip.id); setConfirmEnd(null) }}>Yes, End Trip</Button>
                  <Button variant="secondary" className="flex-1" onClick={() => setConfirmEnd(null)}>Keep Running</Button>
                </div>
              </div>
            ) : (
              <Button variant="danger" className="w-full py-3 text-base" onClick={() => setConfirmEnd(myActiveTrip.id)}>END TRIP</Button>
            )}
          </div>
        </Card>
      ) : (
        <Card title="Next Assignment">
          {nextSt ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">{db.routes.find((r) => r.id === nextSt.route_id)?.name}</div>
                  <div className="text-xs text-slate-500">
                    {db.vehicles.find((v) => v.id === nextSt.vehicle_id)?.registration_number} · Departs {fmtTime(nextSt.planned_start_at)}
                  </div>
                </div>
                <Badge status={nextSt.assignment_status} />
              </div>
              <ol className="text-xs">
                {routeStops(nextSt.route_id).map((s, i) => (
                  <li key={s.id} className="flex items-center gap-2 py-1">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-700 text-[10px] font-bold text-white">{i + 1}</span> {s.name}
                  </li>
                ))}
              </ol>
              <Button className="w-full py-3 text-base" onClick={() => { startBusTrip(nextSt, driver.id); startSimulator() }}>START TRIP</Button>
            </div>
          ) : <div className="text-sm text-slate-400">No more bus assignments today.</div>}
        </Card>
      )}

      {/* Cab assignments */}
      <Card title={`Cab Assignments (${myCabs.length})`}>
        {myCabs.length === 0 && <div className="text-sm text-slate-400">No cab assignments right now.</div>}
        {myCabs.map((r) => {
          const e = db.employees.find((x) => x.id === r.employee_id)
          const v = db.vehicles.find((x) => x.id === r.assigned_vehicle_id)
          const nextIdx = CAB_LIFECYCLE.findIndex((c) => c.status === r.request_status)
          const nextStep = nextIdx >= 0 ? CAB_LIFECYCLE[nextIdx + 1] : (r.request_status === 'assigned' ? CAB_LIFECYCLE[0] : null)
          return (
            <div key={r.id} className="mb-3 rounded-xl border border-amber-200 bg-amber-50/50 p-3">
              <div className="mb-2 flex items-center justify-between">
                <div className="text-sm font-semibold">Cab · {v?.registration_number}</div>
                <Badge status={r.request_status} />
              </div>
              <div className="text-xs text-slate-600">
                <div className="font-medium text-slate-800">Passenger: {e?.first_name} {e?.last_name}</div>
                <div>📞 {e?.phone}</div>
                <div>From: {r.pickup_address}</div>
                <div>To: {r.drop_address}</div>
                <div>Requested: {fmtTime(r.requested_pickup_at)}</div>
                <div>Reason: {r.request_reason}</div>
              </div>
              {nextStep && (
                <Button className="mt-3 w-full py-3" onClick={() => updateCabStatus(r.id, nextStep.status, `driver:${driver.id}`, nextStep.label)}>
                  {nextStep.label}
                </Button>
              )}
              <Button variant="secondary" className="mt-2 w-full py-2 text-xs" onClick={() => updateCabStatus(r.id, 'cancelled', `driver:${driver.id}`, 'Cancelled by driver')}>
                Report issue / cancel
              </Button>
            </div>
          )
        })}
      </Card>

      <Card title="Weekly Roster">
        <div className="space-y-2 text-sm">
          {db.scheduled_trips.filter((s) => s.driver_id === driver.id).map((s) => (
            <div key={s.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
              <span className="text-xs">
                {new Date(s.planned_start_at).toLocaleDateString([], { weekday: 'short' })} · {db.routes.find((r) => r.id === s.route_id)?.name}
              </span>
              <span className="text-xs font-medium">{fmtTime(s.planned_start_at)}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
