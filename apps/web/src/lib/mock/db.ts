import type {
  CabRequest, DemoAccount, Driver, Employee, EmployeeServiceAssignment,
  Incident, Route, ScheduledTrip, StatusHistoryEntry, Stop,
  Trip, Vehicle, VehicleLocation,
} from '@/lib/types'

export const ORG_ID = '11111111-1111-1111-1111-111111111111'

const today = new Date()
const iso = (d: Date) => d.toISOString()

const dayStr = (offset = 0) => {
  const d = new Date(today)
  d.setDate(d.getDate() + offset)
  return d.toISOString().slice(0, 10)
}

const at = (dayOffset: number, hhmm: string, extraSec = 0) => {
  const d = new Date(`${dayStr(dayOffset)}T${hhmm}:00`)
  d.setSeconds(d.getSeconds() + extraSec)
  return iso(d)
}

export interface DB {
  employees: Employee[]
  drivers: Driver[]
  vehicles: Vehicle[]
  stops: Stop[]
  routes: Route[]
  scheduled_trips: ScheduledTrip[]
  trips: Trip[]
  cab_requests: CabRequest[]
  locations: Record<string, VehicleLocation>
  history: StatusHistoryEntry[]
  incidents: Incident[]
  assignments: EmployeeServiceAssignment[]
}

function seed(): DB {
  // ---- stops ----
  const stopData: [string, string, string, number, number][] = [
    ['Kothrud Depot',             'Kothrud, Pune',             'Kothrud',      18.5074, 73.8077],
    ['Warje Bridge',              'Warje, Pune',               'Warje',        18.4831, 73.8103],
    ['Karve Nagar',               'Karve Nagar, Pune',         'Karve Nagar',  18.4899, 73.8231],
    ['E-Square',                  'Shivajinagar, Pune',        'Shivajinagar', 18.5236, 73.8479],
    ['Hinjewadi Phase 1',         'Hinjewadi, Pune',           'Hinjewadi',    18.5913, 73.7389],
    ['Wakad Bridge',              'Wakad, Pune',               'Wakad',        18.5993, 73.7632],
    ['Baner Road',                'Baner, Pune',               'Baner',        18.5642, 73.7769],
    ['Aundh',                     'Aundh, Pune',               'Aundh',        18.5642, 73.8077],
    ['Pimpri Chowk',              'Pimpri, Pune',              'Pimpri',       18.6298, 73.7997],
    ['Hinjewadi Phase 2 Office',  'Hinjewadi Phase 2, Pune',   'Hinjewadi',    18.5933, 73.7282],
    ['Swargate',                  'Swargate, Pune',            'Swargate',     18.5010, 73.8578],
    ['Katraj',                    'Katraj, Pune',              'Katraj',       18.4575, 73.8602],
  ]
  const stops: Stop[] = stopData.map(([name, address, locality, lat, lng], i) => ({
    id: `stop-${i + 1}`, organization_id: ORG_ID,
    name, address, locality, latitude: lat, longitude: lng, is_active: true,
  }))
  const S = (n: string) => stops.find((s) => s.name.includes(n))!

  // ---- routes ----
  const routes: Route[] = [
    {
      id: 'route-1', organization_id: ORG_ID, route_code: 'R-01',
      name: 'Kothrud to Hinjewadi Express',
      direction: 'inbound', route_color: '#0f5c4c', is_active: true,
      stop_ids: [S('Kothrud').id, S('Warje').id, S('Karve').id, S('Wakad').id, S('Phase 2').id],
    },
    {
      id: 'route-2', organization_id: ORG_ID, route_code: 'R-02',
      name: 'Swargate to Hinjewadi via Baner',
      direction: 'inbound', route_color: '#2563eb', is_active: true,
      stop_ids: [S('Swargate').id, S('Katraj').id, S('E-Square').id, S('Baner').id, S('Phase 1').id, S('Phase 2').id],
    },
    {
      id: 'route-3', organization_id: ORG_ID, route_code: 'R-03',
      name: 'Pimpri to Hinjewadi Shuttle',
      direction: 'inbound', route_color: '#d97706', is_active: true,
      stop_ids: [S('Pimpri').id, S('Aundh').id, S('Baner').id, S('Wakad').id, S('Phase 2').id],
    },
  ]

  // ---- drivers ----
  const driverData: [string, string, string, string][] = [
    ['DRV-001', 'Ramesh', 'Patil',  '+91 90000 10001'],
    ['DRV-002', 'Suresh', 'Jadhav', '+91 90000 10002'],
    ['DRV-003', 'Ganesh', 'More',   '+91 90000 10003'],
    ['DRV-004', 'Imran',  'Sheikh', '+91 90000 10004'],
    ['DRV-005', 'Vijay',  'Kamble', '+91 90000 10005'],
  ]
  const drivers: Driver[] = driverData.map(([code, first, last, phone], i) => ({
    id: `driver-${i + 1}`, organization_id: ORG_ID, user_id: null,
    driver_code: code, first_name: first, last_name: last, phone,
    availability_status: 'available', is_active: true,
  }))

  // ---- vehicles ----
  const vehicleData: [string, string, string, string, number, 'bus' | 'cab'][] = [
    ['MH 12 AB 1001', 'Tata',   'Starbus Ultra', 'White',  45, 'bus'],
    ['MH 12 AB 1002', 'Tata',   'Starbus Ultra', 'White',  45, 'bus'],
    ['MH 12 AB 1003', 'Eicher', 'Skyline Pro',   'Blue',   35, 'bus'],
    ['MH 12 CD 2001', 'Maruti', 'Dzire',         'Silver',  4, 'cab'],
    ['MH 12 CD 2002', 'Toyota', 'Etios',         'Grey',    4, 'cab'],
  ]
  const vehicles: Vehicle[] = vehicleData.map(([reg, make, model, color, seats, cat], i) => ({
    id: `vehicle-${i + 1}`, organization_id: ORG_ID,
    vehicle_type_id: cat, registration_number: reg,
    make, model, color, seat_capacity: seats, category: cat,
    ownership_type: i < 3 ? 'owned' : 'vendor',
    operational_status: 'available', is_active: true,
  }))

  // ---- employees ----
  const empData: [string, string, string, string][] = [
    ['Amit',      'Sharma',     'Engineering', 'EMP1001'],
    ['Priya',     'Deshpande',  'Engineering', 'EMP1002'],
    ['Rahul',     'Kulkarni',   'Finance',     'EMP1003'],
    ['Sneha',     'Joshi',      'HR',          'EMP1004'],
    ['Vikram',    'Rane',       'Operations',  'EMP1005'],
    ['Anjali',    'Kulkarni',   'QA',          'EMP1006'],
    ['Karan',     'Bhosale',    'Engineering', 'EMP1007'],
    ['Neha',      'Naik',       'Finance',     'EMP1008'],
    ['Rohit',     'Kulkarni',   'QA',          'EMP1009'],
    ['Pooja',     'Patil',      'HR',          'EMP1010'],
    ['Sandeep',   'Gokhale',    'Operations',  'EMP1011'],
    ['Meera',     'Bapat',      'Engineering', 'EMP1012'],
    ['Arjun',     'Thite',      'QA',          'EMP1013'],
    ['Divya',     'Godse',      'Finance',     'EMP1014'],
    ['Siddharth', 'Lele',       'Engineering', 'EMP1015'],
    ['Kavya',     'Sharma',     'HR',          'EMP1016'],
    ['Nikhil',    'Patil',      'Operations',  'EMP1017'],
    ['Swati',     'More',       'QA',          'EMP1018'],
    ['Manish',    'Jadhav',     'Engineering', 'EMP1019'],
    ['Ritika',    'Desai',      'Finance',     'EMP1020'],
  ]
  const employees: Employee[] = empData.map(([first, last, dept, code], i) => ({
    id: `emp-${i + 1}`, organization_id: ORG_ID, user_id: null,
    employee_code: code, first_name: first, last_name: last,
    email: `${first.toLowerCase()}.${last.toLowerCase()}@novacorp.example.com`,
    phone: `+91 98200 ${20001 + i}`,
    department: dept, office_id: 'office-1', is_active: true,
  }))

  // ---- scheduled trips ----
  const scheduled_trips: ScheduledTrip[] = [
    { id: 'st-1', organization_id: ORG_ID, service_schedule_id: 'sch-1', route_id: 'route-1', service_date: dayStr(0), planned_start_at: at(0, '08:00'), planned_end_at: at(0, '09:05'), vehicle_id: 'vehicle-1', driver_id: 'driver-1', assignment_status: 'assigned' },
    { id: 'st-2', organization_id: ORG_ID, service_schedule_id: 'sch-2', route_id: 'route-2', service_date: dayStr(0), planned_start_at: at(0, '07:30'), planned_end_at: at(0, '08:45'), vehicle_id: 'vehicle-2', driver_id: 'driver-2', assignment_status: 'assigned' },
    { id: 'st-3', organization_id: ORG_ID, service_schedule_id: 'sch-3', route_id: 'route-3', service_date: dayStr(0), planned_start_at: at(0, '07:15'), planned_end_at: at(0, '08:20'), vehicle_id: 'vehicle-3', driver_id: 'driver-3', assignment_status: 'assigned' },
    { id: 'st-4', organization_id: ORG_ID, service_schedule_id: 'sch-1', route_id: 'route-1', service_date: dayStr(0), planned_start_at: at(0, '17:45'), planned_end_at: at(0, '18:50'), vehicle_id: 'vehicle-1', driver_id: 'driver-1', assignment_status: 'scheduled' },
    { id: 'st-5', organization_id: ORG_ID, service_schedule_id: 'sch-2', route_id: 'route-2', service_date: dayStr(0), planned_start_at: at(0, '18:00'), planned_end_at: at(0, '19:15'), vehicle_id: 'vehicle-2', driver_id: 'driver-2', assignment_status: 'scheduled' },
    { id: 'st-6', organization_id: ORG_ID, service_schedule_id: 'sch-1', route_id: 'route-1', service_date: dayStr(1), planned_start_at: at(1, '08:00'), planned_end_at: at(1, '09:05'), vehicle_id: 'vehicle-1', driver_id: 'driver-1', assignment_status: 'scheduled' },
  ]

  // ---- historical trips (30 days) ----
  const histRoutes = [
    { route_id: 'route-1', vehicle_id: 'vehicle-1', driver_id: 'driver-1', startH: 8,  startM: 0,  durMin: 65 },
    { route_id: 'route-2', vehicle_id: 'vehicle-2', driver_id: 'driver-2', startH: 7,  startM: 30, durMin: 75 },
    { route_id: 'route-3', vehicle_id: 'vehicle-3', driver_id: 'driver-3', startH: 7,  startM: 15, durMin: 65 },
    { route_id: 'route-1', vehicle_id: 'vehicle-1', driver_id: 'driver-1', startH: 17, startM: 45, durMin: 65 },
    { route_id: 'route-2', vehicle_id: 'vehicle-2', driver_id: 'driver-2', startH: 18, startM: 0,  durMin: 75 },
  ]

  const trips: Trip[] = []
  for (let d = -30; d <= -1; d++) {
    const dow = new Date(dayStr(d)).getDay()
    if (dow === 0 || dow === 6) continue
    histRoutes.forEach((hr, idx) => {
      const hhmm = `${String(hr.startH).padStart(2, '0')}:${String(hr.startM).padStart(2, '0')}`
      const lateSec = Math.max(0, Math.floor(Math.random() * 480))
      const rStops = routes.find((r) => r.id === hr.route_id)!
      const firstStopId = rStops.stop_ids[0]
      const lastStopId  = rStops.stop_ids[rStops.stop_ids.length - 1]
      const firstStop   = stops.find((s) => s.id === firstStopId)!
      const lastStop    = stops.find((s) => s.id === lastStopId)!
      trips.push({
        id: `trip-h${Math.abs(d)}-${idx}`,
        organization_id: ORG_ID,
        scheduled_trip_id: null, cab_request_id: null,
        trip_type: 'bus', route_id: hr.route_id,
        vehicle_id: hr.vehicle_id, driver_id: hr.driver_id,
        trip_status: 'completed',
        planned_start_at: at(d, hhmm),
        actual_start_at:  at(d, hhmm, lateSec),
        planned_end_at:   at(d, hhmm, hr.durMin * 60),
        actual_end_at:    at(d, hhmm, lateSec + hr.durMin * 60 + Math.floor(Math.random() * 300)),
        start_latitude:  firstStop.latitude,
        start_longitude: firstStop.longitude,
        end_latitude:    lastStop.latitude,
        end_longitude:   lastStop.longitude,
        is_location_simulated: true,
        created_at: at(d, hhmm),
        updated_at: at(d, hhmm, hr.durMin * 60),
      })
    })
  }

  // ---- history from trips ----
  const history: StatusHistoryEntry[] = []
  trips.forEach((t) => {
    if (t.actual_start_at) history.push({ id: `hs-${t.id}`, entity: 'trip', entity_id: t.id, old_status: 'not_started', new_status: 'in_progress', changed_by: t.driver_id, note: 'Trip started',   changed_at: t.actual_start_at })
    if (t.actual_end_at)   history.push({ id: `he-${t.id}`, entity: 'trip', entity_id: t.id, old_status: 'in_progress', new_status: 'completed',   changed_by: t.driver_id, note: 'Trip completed', changed_at: t.actual_end_at })
  })

  // ---- cab requests ----
  const cab_requests: CabRequest[] = [
    { id: 'cab-1', organization_id: ORG_ID, employee_id: 'emp-3',  pickup_address: 'Hinjewadi Phase 2, Gate 3', pickup_latitude: 18.5933, pickup_longitude: 73.7282, drop_address: 'Kothrud, Pune',   drop_latitude: 18.5074, drop_longitude: 73.8077, requested_pickup_at: at(0, '20:30'), request_reason: 'Late shift drop',                  request_status: 'pending',  assigned_vehicle_id: null, assigned_driver_id: null, reviewed_by: null, rejection_reason: null, created_at: at(0, '14:02'), updated_at: at(0, '14:02') },
    { id: 'cab-2', organization_id: ORG_ID, employee_id: 'emp-5',  pickup_address: 'Baner Road, Pune',          pickup_latitude: 18.5642, pickup_longitude: 73.7769, drop_address: 'Swargate, Pune',  drop_latitude: 18.5010, drop_longitude: 73.8578, requested_pickup_at: at(0, '16:00'), request_reason: 'Client visit equipment return',   request_status: 'pending',  assigned_vehicle_id: null, assigned_driver_id: null, reviewed_by: null, rejection_reason: null, created_at: at(0, '10:15'), updated_at: at(0, '10:15') },
    { id: 'cab-3', organization_id: ORG_ID, employee_id: 'emp-8',  pickup_address: 'E-Square, Shivajinagar',    pickup_latitude: 18.5236, pickup_longitude: 73.8479, drop_address: 'Wakad, Pune',     drop_latitude: 18.5993, drop_longitude: 73.7632, requested_pickup_at: at(0, '12:30'), request_reason: 'Medical appointment',             request_status: 'approved', assigned_vehicle_id: null, assigned_driver_id: null, reviewed_by: null, rejection_reason: null, created_at: at(0, '09:40'), updated_at: at(0, '10:30') },
  ]

  // ---- incidents ----
  const incidents: Incident[] = [
    { id: 'inc-1', organization_id: ORG_ID, trip_id: null, vehicle_id: 'vehicle-3', incident_type: 'breakdown', severity: 'medium', description: 'Air pressure warning reported on evening run. Vehicle under inspection.', incident_status: 'open', reported_at: at(-1, '19:20') },
  ]

  // ---- commute assignments ----
  const assignments: EmployeeServiceAssignment[] = [
    { id: 'asg-1', employee_id: 'emp-1', service_schedule_id: 'sch-1', pickup_stop_id: S('Kothrud').id, drop_stop_id: S('Phase 2').id },
    { id: 'asg-2', employee_id: 'emp-2', service_schedule_id: 'sch-1', pickup_stop_id: S('Warje').id,   drop_stop_id: S('Phase 2').id },
    { id: 'asg-3', employee_id: 'emp-3', service_schedule_id: 'sch-2', pickup_stop_id: S('Swargate').id,drop_stop_id: S('Phase 2').id },
    { id: 'asg-4', employee_id: 'emp-4', service_schedule_id: 'sch-1', pickup_stop_id: S('Karve').id,   drop_stop_id: S('Phase 2').id },
  ]

  return { employees, drivers, vehicles, stops, routes, scheduled_trips, trips, cab_requests, locations: {}, history, incidents, assignments }
}

// ---------------------------------------------------------------- store
const KEY = 'corprovia-demo-db-v3'
const listeners = new Set<() => void>()

function load(): DB {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as DB
  } catch { /* fresh */ }
  const fresh = seed()
  persist(fresh)
  return fresh
}

function persist(db: DB) {
  localStorage.setItem(KEY, JSON.stringify(db))
}

export const db: DB = load()

export function commit() {
  persist(db)
  listeners.forEach((l) => l())
}

export function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function resetDemo() {
  localStorage.removeItem(KEY)
  location.reload()
}

// ---------------------------------------------------------------- accounts
export const demoAccounts: DemoAccount[] = [
  { id: 'acc-admin',    role: 'admin',      name: 'Anita Deshmukh', email: 'admin@novacorp.example.com' },
  { id: 'acc-dispatch', role: 'dispatcher', name: 'Sagar Bhosale',  email: 'dispatch@novacorp.example.com' },
  { id: 'acc-driver',   role: 'driver',     name: 'Ramesh Patil',   email: 'ramesh.driver@novacorp.example.com', driver_id: 'driver-1' },
  { id: 'acc-employee', role: 'employee',   name: 'Amit Sharma',    email: 'amit.sharma@novacorp.example.com',   employee_id: 'emp-1' },
]

// ---------------------------------------------------------------- helpers
export function logStatus(entity: 'trip' | 'cab_request', entity_id: string, old_status: string | null, new_status: string, changed_by: string, note: string | null = null) {
  db.history.unshift({ id: `h-${Date.now()}`, entity, entity_id, old_status, new_status, changed_by, note, changed_at: new Date().toISOString() })
}

export function routeStops(routeId: string): Stop[] {
  const r = db.routes.find((x) => x.id === routeId)
  if (!r) return []
  return r.stop_ids.map((id) => db.stops.find((s) => s.id === id)!).filter(Boolean)
}

export function todayScheduledTrips(): ScheduledTrip[] {
  const d = new Date().toISOString().slice(0, 10)
  return db.scheduled_trips.filter((t) => t.service_date === d)
}

export function todayStr() {
  return new Date().toISOString().slice(0, 10)
}
