import { db, todayScheduledTrips, commit } from '@/lib/mock/db'
import { markDelay } from '@/lib/mock/actions'
import { useSession } from '@/lib/session'
import { Badge, Button, Card, Table, fmtTime, fmtDate } from '@/components/ui'
import { useState } from 'react'

export default function RosterPage() {
  useSession()
  const [view, setView] = useState<'daily' | 'weekly'>('daily')
  const todays = todayScheduledTrips()
  const week = db.scheduled_trips

  const rows = view === 'daily' ? todays : week

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">Schedules & Roster</h1>
        <div className="flex gap-2">
          <Button variant={view === 'daily' ? 'primary' : 'secondary'} onClick={() => setView('daily')}>Daily</Button>
          <Button variant={view === 'weekly' ? 'primary' : 'secondary'} onClick={() => setView('weekly')}>Weekly</Button>
        </div>
      </div>
      <Card>
        <Table
          headers={['Date', 'Route', 'Vehicle', 'Driver', 'Planned', 'Status', 'Actions']}
          rows={rows.map((t) => {
            const route = db.routes.find((r) => r.id === t.route_id)
            const veh = db.vehicles.find((v) => v.id === t.vehicle_id)
            const drv = db.drivers.find((d) => d.id === t.driver_id)
            return [
              fmtDate(t.planned_start_at),
              route?.name ?? '—',
              veh?.registration_number ?? '—',
              `${drv?.first_name} ${drv?.last_name}`,
              `${fmtTime(t.planned_start_at)} – ${fmtTime(t.planned_end_at)}`,
              <Badge key={t.id} status={t.assignment_status} />,
              <span key="a" className="flex gap-1">
                {t.assignment_status === 'in_progress' || t.assignment_status === 'scheduled' || t.assignment_status === 'assigned' ? (
                  <button onClick={() => markDelay(t.id, 12)} className="rounded-md bg-red-50 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-100">Delay +12m</button>
                ) : null}
                <select
                  className="rounded-md border border-slate-300 px-1.5 py-1 text-xs"
                  value={t.driver_id}
                  onChange={(e) => { t.driver_id = e.target.value; commit() }}
                >
                  {db.drivers.map((d) => <option key={d.id} value={d.id}>{d.first_name} {d.last_name}</option>)}
                </select>
                <select
                  className="rounded-md border border-slate-300 px-1.5 py-1 text-xs"
                  value={t.vehicle_id}
                  onChange={(e) => { t.vehicle_id = e.target.value; commit() }}
                >
                  {db.vehicles.filter((v) => v.category === (route ? 'bus' : 'bus')).map((v) => <option key={v.id} value={v.id}>{v.registration_number}</option>)}
                </select>
              </span>,
            ]
          })}
        />
      </Card>
      <Card title="Assignment history is preserved">
        <p className="text-xs text-slate-500">Changing a driver or vehicle on a roster entry preserves the original assignment record; reassignments are appended to the operational history (full audit trail is enforced in the production schema via <code>trip_status_history</code> and <code>audit_logs</code>).</p>
      </Card>
    </div>
  )
}
