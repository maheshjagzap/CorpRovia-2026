import { useState } from 'react'
import { db, commit } from '@/lib/mock/db'
import { useSession } from '@/lib/session'
import { Badge, Button, Card, Field, Table, inputCls } from '@/components/ui'

export function VehiclesPage() {
  useSession()
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ registration_number: '', make: '', model: '', seat_capacity: '45', category: 'bus' })

  const add = () => {
    if (!form.registration_number.trim()) return
    db.vehicles.push({
      id: `vehicle-${Date.now()}`, organization_id: db.vehicles[0].organization_id,
      vehicle_type_id: form.category, registration_number: form.registration_number,
      make: form.make || '—', model: form.model || '—', color: '—',
      seat_capacity: Number(form.seat_capacity) || 4, category: form.category as 'bus' | 'cab',
      ownership_type: 'owned', operational_status: 'available', is_active: true,
    })
    commit()
    setShowAdd(false)
    setForm({ registration_number: '', make: '', model: '', seat_capacity: '45', category: 'bus' })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">Fleet & Vehicles</h1>
        <Button onClick={() => setShowAdd(!showAdd)}>{showAdd ? 'Cancel' : '+ Add Vehicle'}</Button>
      </div>
      {showAdd && (
        <Card title="New Vehicle">
          <div className="grid gap-3 md:grid-cols-5">
            <Field label="Registration No.">
              <input className={inputCls} value={form.registration_number} onChange={(e) => setForm({ ...form, registration_number: e.target.value })} placeholder="MH 12 XX 1234" />
            </Field>
            <Field label="Make"><input className={inputCls} value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} /></Field>
            <Field label="Model"><input className={inputCls} value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} /></Field>
            <Field label="Seats"><input className={inputCls} type="number" value={form.seat_capacity} onChange={(e) => setForm({ ...form, seat_capacity: e.target.value })} /></Field>
            <Field label="Category">
              <select className={inputCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="bus">Bus</option>
                <option value="cab">Cab</option>
              </select>
            </Field>
          </div>
          <Button className="mt-3" variant="success" onClick={add}>Save Vehicle</Button>
        </Card>
      )}
      <Card>
        <Table
          headers={['Registration', 'Category', 'Make / Model', 'Seats', 'Ownership', 'Status', 'Active']}
          rows={db.vehicles.map((v) => [
            <b key="r">{v.registration_number}</b>,
            v.category,
            `${v.make} ${v.model}`,
            v.seat_capacity,
            v.ownership_type,
            <Badge key="s" status={v.operational_status} />,
            <button key="a" onClick={() => { v.is_active = !v.is_active; commit() }}
              className={`rounded-md px-2 py-0.5 text-xs font-semibold ${v.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
              {v.is_active ? 'Active' : 'Inactive'}
            </button>,
          ])}
        />
      </Card>
    </div>
  )
}

export function DriversPage() {
  useSession()
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-900">Drivers</h1>
      <Card>
        <Table
          headers={['Code', 'Name', 'Phone', 'Availability', 'Eligible', 'Status']}
          rows={db.drivers.map((d) => [
            d.driver_code,
            <b key="n">{d.first_name} {d.last_name}</b>,
            d.phone,
            <Badge key="a" status={d.availability_status === 'available' ? 'available' : d.availability_status === 'on_trip' ? 'in_progress' : 'unavailable'}>{d.availability_status.replace('_', ' ')}</Badge>,
            'Bus · Cab',
            <button key="s" onClick={() => { d.is_active = !d.is_active; commit() }}
              className={`rounded-md px-2 py-0.5 text-xs font-semibold ${d.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
              {d.is_active ? 'Active' : 'Inactive'}
            </button>,
          ])}
        />
      </Card>
    </div>
  )
}

export function EmployeesPage() {
  useSession()
  const [q, setQ] = useState('')
  const filtered = db.employees.filter((e) =>
    `${e.first_name} ${e.last_name} ${e.employee_code} ${e.department} ${e.email}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-bold text-slate-900">Employees</h1>
        <input className={`${inputCls} max-w-xs`} placeholder="Search name, code, department…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <Card>
        <Table
          headers={['Code', 'Name', 'Email', 'Phone', 'Department', 'Status']}
          rows={filtered.map((e) => [
            e.employee_code,
            <b key="n">{e.first_name} {e.last_name}</b>,
            <span key="e" className="text-xs">{e.email}</span>,
            e.phone, e.department,
            <button key="s" onClick={() => { e.is_active = !e.is_active; commit() }}
              className={`rounded-md px-2 py-0.5 text-xs font-semibold ${e.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
              {e.is_active ? 'Active' : 'Inactive'}
            </button>,
          ])}
          empty="No employees match your search"
        />
      </Card>
    </div>
  )
}
