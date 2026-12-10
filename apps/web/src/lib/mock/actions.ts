// Workflow actions: bus trip lifecycle, cab dispatch, location simulation.

import { db, commit, logStatus, routeStops, todayScheduledTrips } from './db'
import type { CabRequestStatus, ScheduledTrip, Trip } from '@/lib/types'

const newId = (p: string) => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`

// ------------------------------------------------------------ bus trips

export function startBusTrip(st: ScheduledTrip, driverId: string): Trip {
  const stops = routeStops(st.route_id)
  const first = stops[0]
  const trip: Trip = {
    id: newId('trip'), organization_id: st.organization_id,
    scheduled_trip_id: st.id, cab_request_id: null, trip_type: 'bus',
    route_id: st.route_id, vehicle_id: st.vehicle_id, driver_id: st.driver_id,
    trip_status: 'in_progress',
    planned_start_at: st.planned_start_at, actual_start_at: new Date().toISOString(),
    planned_end_at: st.planned_end_at, actual_end_at: null,
    start_latitude: first?.latitude ?? null, start_longitude: first?.longitude ?? null,
    end_latitude: null, end_longitude: null,
    is_location_simulated: true, created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
  db.trips.push(trip)
  st.assignment_status = 'in_progress'
  const v = db.vehicles.find((x) => x.id === st.vehicle_id)
  if (v) v.operational_status = 'on_trip'
  const d = db.drivers.find((x) => x.id === driverId)
  if (d) d.availability_status = 'on_trip'
  db.locations[st.vehicle_id] = {
    vehicle_id: st.vehicle_id, trip_id: trip.id,
    latitude: first?.latitude ?? 18.52, longitude: first?.longitude ?? 73.85,
    heading: 0, speed_kph: 0, recorded_at: new Date().toISOString(), source: 'simulator',
  }
  logStatus('trip', trip.id, 'not_started', 'in_progress', driverId, 'Trip started')
  commit()
  return trip
}

export function endBusTrip(tripId: string) {
  const trip = db.trips.find((t) => t.id === tripId)
  if (!trip) return
  const stops = trip.route_id ? routeStops(trip.route_id) : []
  const last = stops[stops.length - 1]
  trip.trip_status = 'completed'
  trip.actual_end_at = new Date().toISOString()
  trip.end_latitude = last?.latitude ?? null
  trip.end_longitude = last?.longitude ?? null
  trip.updated_at = new Date().toISOString()
  const st = db.scheduled_trips.find((x) => x.id === trip.scheduled_trip_id)
  if (st) st.assignment_status = 'completed'
  const v = db.vehicles.find((x) => x.id === trip.vehicle_id)
  if (v) v.operational_status = 'available'
  const d = db.drivers.find((x) => x.id === trip.driver_id)
  if (d) d.availability_status = 'available'
  logStatus('trip', trip.id, 'in_progress', 'completed', trip.driver_id, 'Trip ended at final stop')
  commit()
}

// ------------------------------------------------------------ simulation

// Interpolated movement: each active simulated bus advances along its
// route stops. Clearly marked as simulated in the UI.
const SIM_INTERVAL = 4000 // ms
let timer: ReturnType<typeof setInterval> | null = null

export function startSimulator() {
  if (timer) return
  timer = setInterval(() => {
    const active = db.trips.filter((t) => t.trip_status === 'in_progress' && t.trip_type === 'bus')
    if (!active.length) return
    active.forEach((trip) => {
      const stops = routeStops(trip.route_id!)
      if (stops.length < 2) return
      const loc = db.locations[trip.vehicle_id]
      let cur = loc
        ? { lat: loc.latitude, lng: loc.longitude }
        : { lat: stops[0].latitude, lng: stops[0].longitude }
      // find the segment we are on and advance toward the next stop
      const target = stops.reduce((acc, s) => {
        const dist = (s.latitude - cur.lat) ** 2 + (s.longitude - cur.lng) ** 2
        const accDist = (acc.latitude - cur.lat) ** 2 + (acc.longitude - cur.lng) ** 2
        return dist < accDist ? s : acc
      }, stops[stops.length - 1])
      const step = 0.35
      const dLat = (target.latitude - cur.lat) * step
      const dLng = (target.longitude - cur.lng) * step
      if (Math.abs(dLat) < 0.0002 && Math.abs(dLng) < 0.0002) {
        // reached a stop, hop to the next one
        const idx = stops.findIndex((s) => s.id === target.id)
        const next = stops[Math.min(idx + 1, stops.length - 1)]
        cur = { lat: (cur.lat + next.latitude) / 2, lng: (cur.lng + next.longitude) / 2 }
      }
      const lat = cur.lat + dLat
      const lng = cur.lng + dLng
      db.locations[trip.vehicle_id] = {
        vehicle_id: trip.vehicle_id, trip_id: trip.id, latitude: lat, longitude: lng,
        heading: 0, speed_kph: 28 + Math.round(Math.random() * 12),
        recorded_at: new Date().toISOString(), source: 'simulator',
      }
    })
    commit()
  }, SIM_INTERVAL)
}

// ------------------------------------------------------------ cab flow

export function submitCabRequest(input: {
  employee_id: string
  pickup_address: string
  drop_address: string
  requested_pickup_at: string
  request_reason: string
}) {
  const req = {
    id: newId('cab'), organization_id: db.employees.find((e) => e.id === input.employee_id)!.organization_id,
    employee_id: input.employee_id,
    pickup_address: input.pickup_address, pickup_latitude: null, pickup_longitude: null,
    drop_address: input.drop_address, drop_latitude: null, drop_longitude: null,
    requested_pickup_at: input.requested_pickup_at, request_reason: input.request_reason,
    request_status: 'pending' as CabRequestStatus,
    assigned_vehicle_id: null, assigned_driver_id: null,
    reviewed_by: null, rejection_reason: null,
    created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
  }
  db.cab_requests.push(req)
  commit()
  return req
}

export function reviewCabRequest(id: string, approve: boolean, adminName: string, rejection_reason?: string) {
  const req = db.cab_requests.find((r) => r.id === id)
  if (!req || req.request_status !== 'pending') return
  req.request_status = approve ? 'approved' : 'rejected'
  req.reviewed_by = adminName
  req.rejection_reason = rejection_reason ?? null
  req.updated_at = new Date().toISOString()
  logStatus('cab_request', id, 'pending', req.request_status, adminName)
  commit()
}

export function assignCab(id: string, vehicleId: string, driverId: string, adminName: string) {
  const req = db.cab_requests.find((r) => r.id === id)
  if (!req || req.request_status !== 'approved') return
  req.request_status = 'assigned'
  req.assigned_vehicle_id = vehicleId
  req.assigned_driver_id = driverId
  req.updated_at = new Date().toISOString()
  const v = db.vehicles.find((x) => x.id === vehicleId)
  if (v) v.operational_status = 'assigned'
  const d = db.drivers.find((x) => x.id === driverId)
  if (d) d.availability_status = 'on_trip'
  logStatus('cab_request', id, 'approved', 'assigned', adminName, `Assigned ${v?.registration_number} + driver ${driverId}`)
  commit()
}

export function updateCabStatus(id: string, next: CabRequestStatus, actor: string, note?: string) {
  const req = db.cab_requests.find((r) => r.id === id)
  if (!req) return
  const old = req.request_status
  req.request_status = next
  req.updated_at = new Date().toISOString()
  logStatus('cab_request', id, old, next, actor, note ?? null)

  if (next === 'completed' || next === 'cancelled' || next === 'no_show') {
    const v = db.vehicles.find((x) => x.id === req.assigned_vehicle_id)
    if (v) v.operational_status = 'available'
    const d = db.drivers.find((x) => x.id === req.assigned_driver_id)
    if (d) d.availability_status = 'available'
    if (next === 'completed') {
      db.trips.push({
        id: newId('trip'), organization_id: req.organization_id,
        scheduled_trip_id: null, cab_request_id: req.id, trip_type: 'cab',
        route_id: null, vehicle_id: req.assigned_vehicle_id!, driver_id: req.assigned_driver_id!,
        trip_status: 'completed',
        planned_start_at: req.requested_pickup_at, actual_start_at: req.updated_at,
        planned_end_at: null, actual_end_at: req.updated_at,
        start_latitude: null, start_longitude: null, end_latitude: null, end_longitude: null,
        is_location_simulated: false, created_at: req.updated_at, updated_at: req.updated_at,
      })
    }
  }
  commit()
}

// ------------------------------------------------------------ ops helpers

export function markDelay(stId: string, minutes: number) {
  const st = db.scheduled_trips.find((s) => s.id === stId)
  if (!st) return
  st.assignment_status = 'delayed'
  db.incidents.push({
    id: newId('inc'), organization_id: st.organization_id, trip_id: null,
    vehicle_id: st.vehicle_id, incident_type: 'delay', severity: minutes > 15 ? 'high' : 'medium',
    description: `Route delayed by approx ${minutes} minutes.`,
    incident_status: 'open', reported_at: new Date().toISOString(),
  })
  commit()
}

export { todayScheduledTrips }
