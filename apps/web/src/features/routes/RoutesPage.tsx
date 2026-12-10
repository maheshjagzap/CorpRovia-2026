import { useState } from 'react'
import { db, routeStops, commit } from '@/lib/mock/db'
import { useSession } from '@/lib/session'
import { Badge, Button, Card, Field, inputCls } from '@/components/ui'
import { FleetMap } from '@/components/FleetMap'

const stopNames = () => db.stops.map((s) => ({ value: s.id, label: `${s.name} (${s.locality})` }))

export default function RoutesPage() {
  useSession()
  const [selected, setSelected] = useState<string | null>(db.routes[0]?.id ?? null)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ name: '', route_code: '', direction: 'inbound', color: '#7c3aed' })
  const [pickedStops, setPickedStops] = useState<string[]>([])

  const route = db.routes.find((r) => r.id === selected)
  const stops = route ? routeStops(route.id) : []

  const create = () => {
    if (!form.name.trim() || pickedStops.length < 2) return
    const id = `route-${Date.now()}`
    db.routes.push({
      id, organization_id: db.routes[0].organization_id,
      route_code: form.route_code || `R-${db.routes.length + 1}`.padStart(2, '0'),
      name: form.name, direction: form.direction as 'inbound' | 'outbound',
      route_color: form.color, is_active: true, stop_ids: [...pickedStops],
    })
    commit()
    setSelected(id)
    setCreating(false)
    setPickedStops([])
    setForm({ name: '', route_code: '', direction: 'inbound', color: '#7c3aed' })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">Routes & Stops</h1>
        <Button onClick={() => setCreating(!creating)}>{creating ? 'Cancel' : '+ New Route'}</Button>
      </div>

      {creating && (
        <Card title="Create Route">
          <div className="grid gap-3 md:grid-cols-4">
            <Field label="Route Name"><input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Kharadi – Hinjewadi" /></Field>
            <Field label="Route Code"><input className={inputCls} value={form.route_code} onChange={(e) => setForm({ ...form, route_code: e.target.value })} placeholder="R-04" /></Field>
            <Field label="Direction">
              <select className={inputCls} value={form.direction} onChange={(e) => setForm({ ...form, direction: e.target.value })}>
                <option value="inbound">Inbound (to office)</option>
                <option value="outbound">Outbound (from office)</option>
              </select>
            </Field>
            <Field label="Color"><input type="color" className={`${inputCls} h-10`} value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} /></Field>
          </div>
          <div className="mt-3">
            <div className="mb-1 text-xs font-medium text-slate-600">Stops (click to add, in order)</div>
            <div className="flex flex-wrap gap-2">
              {stopNames().map((s) => (
                <button key={s.value} onClick={() => setPickedStops((p) => [...p, s.value])}
                  className="rounded-full border border-slate-300 px-3 py-1 text-xs hover:bg-slate-50">{s.label}</button>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {pickedStops.map((id, i) => {
                const s = db.stops.find((x) => x.id === id)!
                return (
                  <span key={`${id}-${i}`} className="flex items-center gap-1 rounded-full bg-[#0f5c4c] px-3 py-1 text-xs font-medium text-white">
                    {i + 1}. {s.name}
                    <button onClick={() => setPickedStops((p) => p.filter((_, idx) => idx !== i))} className="text-emerald-200 hover:text-white">×</button>
                  </span>
                )
              })}
            </div>
          </div>
          <Button className="mt-3" variant="success" onClick={create}>Create Route</Button>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Routes">
          <div className="space-y-2">
            {db.routes.map((r) => (
              <button key={r.id} onClick={() => setSelected(r.id)}
                className={`flex w-full items-center justify-between rounded-lg border p-3 text-left text-sm ${selected === r.id ? 'border-[#0f5c4c] bg-emerald-50' : 'border-slate-200 hover:bg-slate-50'}`}>
                <span>
                  <span className="mr-2 inline-block h-3 w-3 rounded-full" style={{ background: r.route_color }} />
                  <b>{r.name}</b>
                  <span className="block pl-5 text-xs text-slate-500">{r.route_code} · {routeStops(r.id).length} stops · {r.direction}</span>
                </span>
                {r.is_active ? <Badge status="available">active</Badge> : <Badge status="unavailable" />}
              </button>
            ))}
          </div>
        </Card>
        <div className="space-y-4 lg:col-span-2">
          <Card title={route ? `${route.name} — ordered stops` : ''}>
            <ol className="space-y-2">
              {stops.map((s, i) => (
                <li key={s.id} className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/60 px-3 py-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0f5c4c] text-xs font-bold text-white">{i + 1}</span>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{s.name}</div>
                    <div className="text-xs text-slate-500">{s.address}</div>
                  </div>
                  <div className="text-xs text-slate-400">{s.latitude.toFixed(4)}, {s.longitude.toFixed(4)}</div>
                </li>
              ))}
            </ol>
          </Card>
          {route && <FleetMap routes={[{ id: route.id, name: route.name, color: route.route_color }]} showVehicles={false} height="320px" />}
        </div>
      </div>
    </div>
  )
}
