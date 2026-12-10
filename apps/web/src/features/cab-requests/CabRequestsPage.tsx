import { useState } from 'react'
import { db } from '@/lib/mock/db'
import { assignCab, reviewCabRequest } from '@/lib/mock/actions'
import { useSession } from '@/lib/session'
import { Badge, Button, Card, Table, fmtDate, fmtTime } from '@/components/ui'

const ACTIVE = ['pending', 'approved', 'assigned', 'driver_en_route', 'arrived_at_pickup', 'passenger_picked_up', 'in_progress']
const ARCHIVE = ['completed', 'cancelled', 'rejected', 'no_show']

export default function CabRequestsPage() {
  useSession()
  const [tab, setTab] = useState<'active' | 'archive'>('active')
  const [assigning, setAssigning] = useState<string | null>(null)
  const [vehicleId, setVehicleId] = useState('')
  const [driverId, setDriverId] = useState('')

  const list = db.cab_requests.filter((r) => tab === 'active' ? ACTIVE.includes(r.request_status) : ARCHIVE.includes(r.request_status))
  const emp = (id: string) => db.employees.find((e) => e.id === id)

  const openAssign = (id: string) => {
    const cab = db.vehicles.find((v) => v.category === 'cab')!
    const drv = db.drivers.find((d) => d.availability_status === 'available')!
    setVehicleId(cab.id)
    setDriverId(drv.id)
    setAssigning(id)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">Cab Requests & Dispatch</h1>
        <div className="flex gap-2">
          <Button variant={tab === 'active' ? 'primary' : 'secondary'} onClick={() => setTab('active')}>Queue ({db.cab_requests.filter((r) => ACTIVE.includes(r.request_status)).length})</Button>
          <Button variant={tab === 'archive' ? 'primary' : 'secondary'} onClick={() => setTab('archive')}>Completed</Button>
        </div>
      </div>

      {assigning && (
        <Card title="Assign Cab & Driver">
          {(() => {
            const req = db.cab_requests.find((r) => r.id === assigning)!
            const e = emp(req.employee_id)
            return (
              <div className="space-y-3 text-sm">
                <div className="rounded-lg bg-slate-50 p-3">
                  <b>{e?.first_name} {e?.last_name}</b> · {e?.department} · {e?.phone}<br />
                  {req.pickup_address} → {req.drop_address} · requested {fmtDate(req.requested_pickup_at)} {fmtTime(req.requested_pickup_at)}<br />
                  Reason: {req.request_reason}
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  <select className="w-full rounded-lg border border-slate-300 px-3 py-2" value={vehicleId} onChange={(e) => setVehicleId(e.target.value)}>
                    {db.vehicles.filter((v) => v.category === 'cab').map((v) => (
                      <option key={v.id} value={v.id}>{v.registration_number} ({v.operational_status})</option>
                    ))}
                  </select>
                  <select className="w-full rounded-lg border border-slate-300 px-3 py-2" value={driverId} onChange={(e) => setDriverId(e.target.value)}>
                    {db.drivers.map((d) => (
                      <option key={d.id} value={d.id}>{d.first_name} {d.last_name} ({d.availability_status})</option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-2">
                  <Button variant="success" onClick={() => { assignCab(assigning, vehicleId, driverId, 'dispatcher'); setAssigning(null) }}>Confirm Assignment</Button>
                  <Button variant="secondary" onClick={() => setAssigning(null)}>Cancel</Button>
                </div>
              </div>
            )
          })()}
        </Card>
      )}

      <Card>
        <Table
          headers={['Employee', 'Route', 'Requested', 'Reason', 'Status', 'Actions']}
          rows={list.map((r) => {
            const e = emp(r.employee_id)
            const drv = db.drivers.find((d) => d.id === r.assigned_driver_id)
            return [
              <span key="e"><b>{e?.first_name} {e?.last_name}</b><br /><span className="text-xs text-slate-500">{e?.phone}</span></span>,
              <span key="r" className="text-xs">{r.pickup_address} →<br />{r.drop_address}<br />{drv && <span className="text-emerald-700">Driver: {drv.first_name} {drv.phone}</span>}</span>,
              <span key="t" className="text-xs">{fmtDate(r.requested_pickup_at)}<br />{fmtTime(r.requested_pickup_at)}</span>,
              <span key="x" className="max-w-40 truncate text-xs">{r.request_reason}</span>,
              <Badge key="s" status={r.request_status} />,
              <span key="a" className="flex flex-wrap gap-1">
                {r.request_status === 'pending' && (
                  <>
                    <button onClick={() => reviewCabRequest(r.id, true, 'dispatcher')} className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100">Approve</button>
                    <button onClick={() => reviewCabRequest(r.id, false, 'dispatcher', 'Not within policy hours')} className="rounded-md bg-red-50 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-100">Reject</button>
                  </>
                )}
                {r.request_status === 'approved' && (
                  <button onClick={() => openAssign(r.id)} className="rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100">Assign</button>
                )}
              </span>,
            ]
          })}
          empty={tab === 'active' ? 'No pending requests' : 'No completed requests yet'}
        />
      </Card>
    </div>
  )
}
