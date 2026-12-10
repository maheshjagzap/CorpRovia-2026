// Domain types mirroring the Supabase schema.

export type Role = 'admin' | 'dispatcher' | 'driver' | 'employee'

export type VehicleStatus =
  | 'available' | 'assigned' | 'on_trip' | 'maintenance' | 'unavailable' | 'inactive'

export type TripStatus = 'not_started' | 'in_progress' | 'completed' | 'cancelled' | 'interrupted'

export type ScheduledTripStatus =
  | 'scheduled' | 'assigned' | 'in_progress' | 'completed' | 'cancelled' | 'delayed' | 'exception'

export type CabRequestStatus =
  | 'pending' | 'approved' | 'rejected' | 'assigned'
  | 'driver_en_route' | 'arrived_at_pickup' | 'passenger_picked_up'
  | 'in_progress' | 'completed' | 'cancelled' | 'no_show'

export interface Employee {
  id: string
  organization_id: string
  user_id: string | null
  employee_code: string
  first_name: string
  last_name: string
  email: string
  phone: string
  department: string
  office_id: string
  is_active: boolean
}

export interface Driver {
  id: string
  organization_id: string
  user_id: string | null
  driver_code: string
  first_name: string
  last_name: string
  phone: string
  availability_status: 'available' | 'on_trip' | 'off_duty'
  is_active: boolean
}

export interface Vehicle {
  id: string
  organization_id: string
  vehicle_type_id: string
  registration_number: string
  make: string
  model: string
  color: string
  seat_capacity: number
  category: 'bus' | 'cab'
  ownership_type: 'owned' | 'vendor'
  operational_status: VehicleStatus
  is_active: boolean
}

export interface Stop {
  id: string
  organization_id: string
  name: string
  address: string
  locality: string
  latitude: number
  longitude: number
  is_active: boolean
}

export interface Route {
  id: string
  organization_id: string
  route_code: string
  name: string
  direction: 'inbound' | 'outbound'
  route_color: string
  is_active: boolean
  stop_ids: string[] // ordered via route_stops
}

export interface ScheduledTrip {
  id: string
  organization_id: string
  service_schedule_id: string
  route_id: string
  service_date: string // yyyy-mm-dd
  planned_start_at: string
  planned_end_at: string
  vehicle_id: string
  driver_id: string
  assignment_status: ScheduledTripStatus
}

export interface Trip {
  id: string
  organization_id: string
  scheduled_trip_id: string | null
  cab_request_id: string | null
  trip_type: 'bus' | 'cab'
  route_id: string | null
  vehicle_id: string
  driver_id: string
  trip_status: TripStatus
  planned_start_at: string | null
  actual_start_at: string | null
  planned_end_at: string | null
  actual_end_at: string | null
  start_latitude: number | null
  start_longitude: number | null
  end_latitude: number | null
  end_longitude: number | null
  is_location_simulated: boolean
  created_at: string
  updated_at: string
}

export interface CabRequest {
  id: string
  organization_id: string
  employee_id: string
  pickup_address: string
  pickup_latitude: number | null
  pickup_longitude: number | null
  drop_address: string
  drop_latitude: number | null
  drop_longitude: number | null
  requested_pickup_at: string
  request_reason: string
  request_status: CabRequestStatus
  assigned_vehicle_id: string | null
  assigned_driver_id: string | null
  reviewed_by: string | null
  rejection_reason: string | null
  created_at: string
  updated_at: string
}

export interface VehicleLocation {
  vehicle_id: string
  trip_id: string | null
  latitude: number
  longitude: number
  heading: number
  speed_kph: number
  recorded_at: string
  source: 'device' | 'simulator'
}

export interface StatusHistoryEntry {
  id: string
  entity: 'trip' | 'cab_request'
  entity_id: string
  old_status: string | null
  new_status: string
  changed_by: string
  note: string | null
  changed_at: string
}

export interface Incident {
  id: string
  organization_id: string
  trip_id: string | null
  vehicle_id: string | null
  incident_type: 'delay' | 'breakdown' | 'driver_unavailable' | 'reassignment' | 'cancellation' | 'sos'
  severity: 'low' | 'medium' | 'high'
  description: string
  incident_status: 'open' | 'acknowledged' | 'resolved'
  reported_at: string
}

export interface EmployeeServiceAssignment {
  id: string
  employee_id: string
  service_schedule_id: string
  pickup_stop_id: string
  drop_stop_id: string
}

export interface DemoAccount {
  id: string
  role: Role
  name: string
  email: string
  employee_id?: string
  driver_id?: string
}
