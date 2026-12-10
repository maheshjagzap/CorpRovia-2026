import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { db } from '@/lib/mock/db'
import { useSession } from '@/lib/session'
import { Badge, Button, Card, Table, fmtDate, fmtTime } from '@/components/ui'

function downloadCsv() {
  const rows = [
    ['Trip ID', 'Type', 'Vehicle', 'Driver', 'Route/Request', 'Planned Start', 'Actual Start', 'Actual End', 'Duration (min)', 'Status'],
    ...db.trips.map((t) => {
      const v = db.vehicles.find((x) => x.id === t.vehicle_id)
      const d = db.drivers.find((x) => x.id === t.driver_id)
      const r = db.routes.find((x) => x.id === t.route_id)
      const cab = db.cab_requests.find((x) => x.id === t.cab_request_id)
      const dur = t.actual_start_at && t.actual_end_at
        ? Math.round((new Date(t.actual_end_at).getTime() - new Date(t.actual_start_at).getTime()) / 60000)
        : ''
      return [t.id, t.trip_type, v?.registration_number ?? '', `${d?.first_name} ${d?.last_name}`, r?.name ?? cab?.pickup_address ?? '', t.planned_start_at ?? '', t.actual_start_at ?? '', t.actual_end_at ?? '', String(dur), t.trip_status]
    }),
  ]
  const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'corprovia-trip-history.csv'
  a.click()
  URL.revokeObjectURL(url)
}

export default function ReportsPage() {
  useSession()
  const data = db.vehicles.filter((v) => v.category === 'bus').map((v) => ({
    name: v.registration_number,
    trips: db.trips.filter((t) => t.vehicle_id === v.id).length,
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">Trip History & Reports</h1>
        <Button variant="secondary" onClick={downloadCsv}>⬇ Export CSV</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card title="Total Trips"><div className="text-3xl font-bold">{db.trips.length}</div></Card>
        <Card title="Completed"><div className="text-3xl font-bold text-emerald-600">{db.trips.filter((t) => t.trip_status === 'completed').length}</div></Card>
        <Card title="Avg Duration (min)"><div className="text-3xl font-bold">
          {(() => {
            const durs = db.trips.filter((t) => t.actual_start_at && t.actual_end_at)
              .map((t) => new Date(t.actual_end_at!).getTime() - new Date(t.actual_start_at!).getTime())
            return durs.length ? Math.round(durs.reduce((a, b) => a + b, 0) / durs.length / 60000) : 0
          })()}
        </div></Card>
      </div>

      <Card title="Route & Vehicle Usage">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="name" fontSize={12} />
            <YAxis allowDecimals={false} fontSize={12} />
            <Tooltip />
            <Bar dataKey="trips" fill="#0f5c4c" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card title="Trip History">
        <Table
          headers={['Trip', 'Type', 'Vehicle', 'Driver', 'Planned', 'Started', 'Ended', 'Duration', 'Status']}
          rows={db.trips.map((t) => {
            const v = db.vehicles.find((x) => x.id === t.vehicle_id)
            const d = db.drivers.find((x) => x.id === t.driver_id)
            const dur = t.actual_start_at && t.actual_end_at
              ? Math.round((new Date(t.actual_end_at).getTime() - new Date(t.actual_start_at).getTime()) / 60000)
              : null
            return [
              <span key="i" className="text-xs">{t.id.slice(0, 14)}</span>,
              t.trip_type,
              v?.registration_number ?? '—',
              `${d?.first_name} ${d?.last_name}`,
              fmtTime(t.planned_start_at),
              fmtTime(t.actual_start_at),
              fmtTime(t.actual_end_at),
              dur != null ? `${dur} min` : '—',
              <Badge key="s" status={t.trip_status} />,
            ]
          })}
        />
      </Card>

      <Card title="Cab Request Outcomes">
        <Table
          headers={['Employee', 'From', 'To', 'Status', 'Created']}
          rows={db.cab_requests.map((r) => {
            const e = db.employees.find((x) => x.id === r.employee_id)
            return [`${e?.first_name} ${e?.last_name}`, r.pickup_address, r.drop_address, <Badge key="s" status={r.request_status} />, fmtDate(r.created_at)]
          })}
        />
      </Card>
    </div>
  )
}
