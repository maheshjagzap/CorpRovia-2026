import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet'
import L from 'leaflet'
import { db, routeStops } from '@/lib/mock/db'
import { useSession } from '@/lib/session'
import { Badge } from '@/components/ui'

function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap()
  useEffect(() => {
    if (points.length > 1) map.fitBounds(points, { padding: [40, 40] })
    else if (points.length === 1) map.setView(points[0], 13)
  }, [points, map])
  return null
}

const makeIcon = (color: string, label: string) =>
  L.divIcon({
    className: '',
    html: `<div style="background:${color};color:#fff;border-radius:9999px;padding:3px 8px;font-size:11px;font-weight:600;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.35)">${label}</div>`,
    iconSize: [60, 22], iconAnchor: [30, 11],
  })

export interface MapRoute {
  id: string
  name: string
  color: string
}

export function FleetMap({ routes = [], showVehicles = true, height = '420px', staleOnly = false }: {
  routes?: MapRoute[]
  showVehicles?: boolean
  height?: string
  staleOnly?: boolean
}) {
  const { version } = useSession()
  const allPoints: [number, number][] = []

  const routeLines = routes.map((mr) => {
    const stops = routeStops(mr.id)
    const pts = stops.map((s) => [s.latitude, s.longitude] as [number, number])
    allPoints.push(...pts)
    return { mr, stops, pts }
  })

  const vehicles = showVehicles
    ? db.vehicles.filter((v) => {
        const loc = db.locations[v.id]
        if (!loc) return false
        if (staleOnly) {
          const age = Date.now() - new Date(loc.recorded_at).getTime()
          if (age < 60000) return false
        }
        return true
      })
    : []

  const activeTrips = db.trips.filter((t) => t.trip_status === 'in_progress')

  return (
    <div style={{ height }} className="overflow-hidden rounded-xl border border-slate-200">
      <MapContainer center={[18.55, 73.8]} zoom={11} style={{ height: '100%' }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />
        {routeLines.map(({ mr, pts }) => (
          <Polyline key={mr.id} positions={pts} pathOptions={{ color: mr.color, weight: 3 }} />
        ))}
        {routeLines.map(({ mr, stops }) =>
          stops.map((s) => (
            <Marker key={`${mr.id}-${s.id}`} position={[s.latitude, s.longitude]} icon={makeIcon('#475569', s.name.length > 16 ? s.name.slice(0, 15) + '…' : s.name)}>
              <Popup>
                <b>{s.name}</b><br />{s.locality}
              </Popup>
            </Marker>
          )),
        )}
        {vehicles.map((v) => {
          const loc = db.locations[v.id]
          const active = activeTrips.find((t) => t.vehicle_id === v.id)
          return (
            <Marker
              key={`${v.id}-${loc.recorded_at}`}
              position={[loc.latitude, loc.longitude]}
              icon={makeIcon(v.category === 'bus' ? '#0f5c4c' : '#d97706', v.registration_number)}
            >
              <Popup>
                <b>{v.registration_number}</b> ({v.category})<br />
                {active ? 'On trip' : 'Reported location'}<br />
                Updated {new Date(loc.recorded_at).toLocaleTimeString()}<br />
                <span style={{ color: '#b45309', fontWeight: 600 }}>Simulated GPS</span>
              </Popup>
            </Marker>
          )
        })}
        <FitBounds points={allPoints} />
      </MapContainer>
      <div className="flex items-center gap-3 bg-amber-50 px-3 py-1.5 text-xs text-amber-800">
        <Badge status="delayed">Simulated</Badge>
        Vehicle locations in this demo are simulated along route geometry, not real GPS.
      </div>
    </div>
  )
}
