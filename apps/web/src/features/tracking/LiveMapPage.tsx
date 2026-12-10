import { db } from '@/lib/mock/db'
import { useSession } from '@/lib/session'
import { Badge, Card, fmtTime } from '@/components/ui'
import { FleetMap } from '@/components/FleetMap'

export default function LiveMapPage() {
  useSession()
  const activeVehicles = db.vehicles.filter((v) => db.locations[v.id])
  const activeTrips = db.trips.filter((t) => t.trip_status === 'in_progress')

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-900">Live Fleet Monitoring</h1>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Map" className="lg:col-span-2">
          <FleetMap routes={db.routes.map((r) => ({ id: r.id, name: r.name, color: r.route_color }))} height="480px" />
        </Card>
        <Card title="Vehicle Panels">
          <div className="space-y-3">
            {activeVehicles.length === 0 && (
              <div className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
                No vehicles currently reporting location. Start a trip from the Driver console to see live movement.
              </div>
            )}
            {activeVehicles.map((v) => {
              const loc = db.locations[v.id]!
              const trip = db.trips.find((t) => t.id === loc.trip_id)
              const drv = db.drivers.find((d) => d.id === trip?.driver_id)
              const ageSec = Math.round((Date.now() - new Date(loc.recorded_at).getTime()) / 1000)
              return (
                <div key={v.id} className="rounded-xl border border-slate-200 p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-slate-800">{v.registration_number}</div>
                      <div className="text-xs text-slate-500">{v.make} {v.model} · {v.category}</div>
                    </div>
                    <Badge status={trip ? 'in_progress' : 'available'}>{trip ? 'on trip' : 'idle'}</Badge>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                    <div><span className="block text-slate-400">Speed</span><b>{loc.speed_kph} km/h</b></div>
                    <div><span className="block text-slate-400">Last update</span><b>{fmtTime(loc.recorded_at)}</b></div>
                    <div><span className="block text-slate-400">Feed age</span><b className={ageSec > 60 ? 'text-red-600' : 'text-emerald-600'}>{ageSec < 5 ? '<5' : ageSec}s</b></div>
                  </div>
                  {drv && <div className="mt-2 text-xs text-slate-500">Driver: {drv.first_name} {drv.last_name} · {drv.phone}</div>}
                </div>
              )
            })}
          </div>
        </Card>
      </div>
      <Card title="Active Trips">
        {activeTrips.length === 0
          ? <div className="text-sm text-slate-400">No active trips.</div>
          : (
            <div className="grid gap-3 md:grid-cols-3">
              {activeTrips.map((t) => {
                const v = db.vehicles.find((x) => x.id === t.vehicle_id)
                const r = db.routes.find((x) => x.id === t.route_id)
                return (
                  <div key={t.id} className="rounded-xl border border-slate-200 p-3">
                    <div className="font-semibold">{v?.registration_number}</div>
                    <div className="text-xs text-slate-500">{r?.name ?? `Cab · ${t.trip_type}`}</div>
                    <div className="mt-1 text-xs">Started {fmtTime(t.actual_start_at)}</div>
                    <Badge status={t.trip_status} />
                  </div>
                )
              })}
            </div>
          )}
      </Card>
    </div>
  )
}
