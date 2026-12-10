import { Link } from 'react-router-dom'
import { db, todayScheduledTrips } from '@/lib/mock/db'
import { useSession } from '@/lib/session'
import { Badge, Card, Stat, Table, fmtTime } from '@/components/ui'
import { FleetMap } from '@/components/FleetMap'

export default function DashboardPage() {
  useSession()
  const todays = todayScheduledTrips()
  const activeTrips = db.trips.filter((t) => t.trip_status === 'in_progress')
  const pendingCabs = db.cab_requests.filter((r) => r.request_status === 'pending' || r.request_status === 'approved')
  const delayed = todays.filter((t) => t.assignment_status === 'delayed' || t.assignment_status === 'exception')
  const busesOnTrip = activeTrips.filter((t) => t.trip_type === 'bus').length
  const cabsOnTrip = activeTrips.filter((t) => t.trip_type === 'cab').length
  const availableVehicles = db.vehicles.filter((v) => v.operational_status === 'available' && v.is_active)
  const unavailableVehicles = db.vehicles.filter((v) => v.operational_status !== 'available')
  const activeDrivers = db.drivers.filter((d) => d.is_active)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Operations Dashboard</h1>
        <p className="text-sm text-slate-500">NovaCorp Technologies · Hinjewadi Campus · {new Date().toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
        <Stat label="Vehicles" value={db.vehicles.filter((v) => v.is_active).length} />
        <Stat label="Buses on Trip" value={busesOnTrip} tone="blue" />
        <Stat label="Cabs on Trip" value={cabsOnTrip} tone="blue" />
        <Stat label="Available" value={availableVehicles.length} tone="green" />
        <Stat label="Unavailable" value={unavailableVehicles.length} tone="amber" />
        <Stat label="Active Drivers" value={activeDrivers.length} />
        <Stat label="Pending Cabs" value={pendingCabs.length} tone={pendingCabs.length ? 'red' : 'green'} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Live Fleet Map" className="lg:col-span-2">
          <FleetMap routes={db.routes.map((r) => ({ id: r.id, name: r.name, color: r.route_color }))} height="360px" />
        </Card>
        <div className="space-y-4">
          <Card title="Exceptions & Delays">
            {delayed.length === 0 && <div className="text-sm text-slate-400">No delays reported today.</div>}
            {delayed.map((t) => {
              const route = db.routes.find((r) => r.id === t.route_id)
              return (
                <div key={t.id} className="flex items-center justify-between rounded-lg bg-red-50 px-3 py-2 text-sm">
                  <span>{route?.name}</span>
                  <Badge status={t.assignment_status} />
                </div>
              )
            })}
          </Card>
          <Card title="Recent Events">
            <ul className="space-y-2 text-sm">
              {db.history.slice(0, 6).map((h) => (
                <li key={h.id} className="flex items-start justify-between gap-2 border-b border-slate-50 pb-2">
                  <span className="text-slate-600">
                    {h.entity === 'trip' ? 'Bus trip' : 'Cab request'} → {h.new_status.replace(/_/g, ' ')}
                    {h.note && <span className="block text-xs text-slate-400">{h.note}</span>}
                  </span>
                  <span className="whitespace-nowrap text-xs text-slate-400">{fmtTime(h.changed_at)}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      <Card title="Today's Roster" action={<Link to="/admin/roster" className="text-xs font-medium text-[#0f5c4c] hover:underline">View full roster →</Link>}>
        <Table
          headers={['Route', 'Vehicle', 'Driver', 'Planned Start', 'Status']}
          rows={todays.map((t) => {
            const route = db.routes.find((r) => r.id === t.route_id)
            const veh = db.vehicles.find((v) => v.id === t.vehicle_id)
            const drv = db.drivers.find((d) => d.id === t.driver_id)
            return [
              route?.name ?? '—',
              veh?.registration_number ?? '—',
              `${drv?.first_name} ${drv?.last_name}`,
              fmtTime(t.planned_start_at),
              <Badge key={t.id} status={t.assignment_status} />,
            ]
          })}
        />
      </Card>
    </div>
  )
}
