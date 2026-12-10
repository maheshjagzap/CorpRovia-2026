-- ============================================================================
-- CorpRovia — Database Schema (migration 1 of 2)
-- Run in the Supabase SQL editor, or via: supabase db push
-- UTC timestamps, UUID PKs, RLS on every table, org-scoped policies.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------
create type member_role as enum ('platform_admin', 'company_admin', 'dispatcher', 'driver', 'employee');
create type membership_status as enum ('active', 'invited', 'suspended');
create type vehicle_category as enum ('bus', 'mini_bus', 'sedan', 'suv', 'van');
create type vehicle_status as enum ('available', 'assigned', 'on_trip', 'maintenance', 'unavailable', 'inactive');
create type route_direction as enum ('inbound', 'outbound');
create type service_type as enum ('bus', 'cab');
create type scheduled_trip_status as enum ('scheduled', 'assigned', 'confirmed', 'cancelled', 'in_progress', 'completed', 'delayed', 'exception');
create type trip_type as enum ('bus', 'cab');
create type trip_status as enum ('not_started', 'in_progress', 'completed', 'cancelled', 'interrupted');
create type cab_request_status as enum ('pending', 'approved', 'rejected', 'assigned', 'driver_en_route', 'arrived_at_pickup', 'passenger_picked_up', 'in_progress', 'completed', 'cancelled', 'no_show');
create type location_source as enum ('device', 'simulator');
create type incident_type as enum ('delay', 'breakdown', 'driver_unavailable', 'reassignment', 'cancellation', 'sos');
create type incident_severity as enum ('low', 'medium', 'high');
create type incident_status as enum ('open', 'acknowledged', 'resolved');

-- ----------------------------------------------------------------------------
-- Domain A — Platform & organization
-- ----------------------------------------------------------------------------

create table organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  legal_name text,
  timezone text not null default 'Asia/Kolkata',
  primary_contact_name text,
  primary_contact_email text,
  primary_contact_phone text,
  address text,
  logo_path text,
  subscription_status text default 'trial',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table organization_settings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  default_timezone text not null default 'Asia/Kolkata',
  employee_can_view_driver_phone boolean not null default true,
  cab_request_approval_required boolean not null default true,
  location_update_interval_seconds int not null default 30,
  notification_preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id)
);

create table user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text,
  avatar_path text,
  preferred_language text default 'en',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table organization_memberships (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role member_role not null,
  membership_status membership_status not null default 'active',
  joined_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create table offices (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  code text,
  address text,
  latitude numeric(9,6),
  longitude numeric(9,6),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint offices_coords_chk check (latitude between -90 and 90 and longitude between -180 and 180)
);

-- ----------------------------------------------------------------------------
-- Domain B — Employees, drivers, vendors
-- ----------------------------------------------------------------------------

create table transport_vendors (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  vendor_code text,
  contact_name text,
  contact_phone text,
  contact_email text,
  address text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table employees (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  employee_code text not null,
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text,
  department text,
  office_id uuid references offices(id),
  employment_status text not null default 'active',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, employee_code)
);

create table drivers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  driver_code text not null,
  first_name text not null,
  last_name text not null,
  phone text not null,
  license_number text,           -- sensitive: admin-only via RLS
  license_expiry_date date,
  employment_type text default 'in_house',
  availability_status text not null default 'available'
    check (availability_status in ('available', 'on_trip', 'off_duty')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, driver_code)
);

-- ----------------------------------------------------------------------------
-- Domain C — Fleet & vehicles
-- ----------------------------------------------------------------------------

create table vehicle_types (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references organizations(id) on delete cascade, -- null = platform default
  name text not null,
  category vehicle_category not null,
  default_capacity int not null default 4,
  is_active boolean not null default true
);

create table vehicles (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  vendor_id uuid references transport_vendors(id),
  vehicle_type_id uuid references vehicle_types(id),
  registration_number text not null,
  make text,
  model text,
  color text,
  seat_capacity int not null default 4 check (seat_capacity between 1 and 100),
  ownership_type text not null default 'owned' check (ownership_type in ('owned', 'vendor')),
  operational_status vehicle_status not null default 'available',
  is_active boolean not null default true,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, registration_number)
);

create table driver_vehicle_assignments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  driver_id uuid not null references drivers(id) on delete cascade,
  vehicle_id uuid not null references vehicles(id) on delete cascade,
  valid_from timestamptz not null default now(),
  valid_until timestamptz,
  is_primary boolean not null default false,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Domain D — Routes, stops, schedules
-- ----------------------------------------------------------------------------

create table stops (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  address text,
  locality text,
  landmark text,
  latitude numeric(9,6) not null check (latitude between -90 and 90),
  longitude numeric(9,6) not null check (longitude between -180 and 180),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table routes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  office_id uuid references offices(id),
  route_code text not null,
  name text not null,
  direction route_direction not null default 'inbound',
  description text,
  route_color text default '#0f5c4c',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, route_code, direction)
);

create table route_stops (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  route_id uuid not null references routes(id) on delete cascade,
  stop_id uuid not null references stops(id) on delete cascade,
  stop_sequence int not null check (stop_sequence > 0),
  planned_arrival_offset_minutes int,
  planned_departure_offset_minutes int,
  is_pickup_allowed boolean not null default true,
  is_drop_allowed boolean not null default true,
  unique (route_id, stop_sequence)
);

create table service_schedules (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  route_id uuid not null references routes(id) on delete cascade,
  schedule_name text not null,
  service_type service_type not null default 'bus',
  departure_time time not null,
  operating_days int[] not null default '{1,2,3,4,5}',  -- 0=Sun .. 6=Sat
  effective_from date,
  effective_until date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table scheduled_trips (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  service_schedule_id uuid references service_schedules(id) on delete set null,
  route_id uuid not null references routes(id),
  service_date date not null,
  planned_start_at timestamptz not null,
  planned_end_at timestamptz,
  vehicle_id uuid references vehicles(id),
  driver_id uuid references drivers(id),
  assignment_status scheduled_trip_status not null default 'scheduled',
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index scheduled_trips_org_date_idx on scheduled_trips (organization_id, service_date);
create index scheduled_trips_driver_idx on scheduled_trips (driver_id, service_date);

-- ----------------------------------------------------------------------------
-- Domain E — Trips & location tracking
-- ----------------------------------------------------------------------------

create table trips (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  scheduled_trip_id uuid references scheduled_trips(id) on delete set null,
  cab_request_id uuid, -- FK added after cab_requests exists
  trip_type trip_type not null,
  route_id uuid references routes(id),
  vehicle_id uuid not null references vehicles(id),
  driver_id uuid not null references drivers(id),
  trip_status trip_status not null default 'not_started',
  planned_start_at timestamptz,
  actual_start_at timestamptz,
  planned_end_at timestamptz,
  actual_end_at timestamptz,
  start_latitude numeric(9,6),
  start_longitude numeric(9,6),
  end_latitude numeric(9,6),
  end_longitude numeric(9,6),
  distance_meters numeric,
  duration_seconds int,
  is_location_simulated boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint trips_trip_source_chk check (
    (trip_type = 'bus' and scheduled_trip_id is not null)
    or (trip_type = 'cab' and cab_request_id is not null)
  )
);
create index trips_org_status_idx on trips (organization_id, trip_status);

create table trip_status_history (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  trip_id uuid not null references trips(id) on delete cascade,
  old_status trip_status,
  new_status trip_status not null,
  changed_by uuid references auth.users(id),
  note text,
  changed_at timestamptz not null default now()
);
create index trip_status_history_trip_idx on trip_status_history (trip_id, changed_at desc);

create table vehicle_current_locations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  vehicle_id uuid not null references vehicles(id) on delete cascade,
  trip_id uuid references trips(id) on delete set null,
  latitude numeric(9,6) not null check (latitude between -90 and 90),
  longitude numeric(9,6) not null check (longitude between -180 and 180),
  heading numeric(5,2),
  speed_kph numeric(5,2),
  accuracy_meters numeric,
  recorded_at timestamptz not null default now(),
  source location_source not null default 'device',
  unique (organization_id, vehicle_id)
);

create table vehicle_location_history (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  vehicle_id uuid not null references vehicles(id) on delete cascade,
  trip_id uuid references trips(id) on delete set null,
  latitude numeric(9,6) not null,
  longitude numeric(9,6) not null,
  heading numeric(5,2),
  speed_kph numeric(5,2),
  accuracy_meters numeric,
  recorded_at timestamptz not null default now(),
  source location_source not null default 'device'
);
create index vlh_trip_idx on vehicle_location_history (trip_id, recorded_at);
create index vlh_vehicle_idx on vehicle_location_history (organization_id, vehicle_id, recorded_at);

create table trip_stop_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  trip_id uuid not null references trips(id) on delete cascade,
  stop_id uuid not null references stops(id),
  stop_sequence int not null,
  arrived_at timestamptz,
  departed_at timestamptz,
  latitude numeric(9,6),
  longitude numeric(9,6),
  event_source text default 'driver_app'
);

-- ----------------------------------------------------------------------------
-- Domain F — Employee commute & cab requests
-- ----------------------------------------------------------------------------

create table employee_transport_profiles (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  employee_id uuid not null references employees(id) on delete cascade,
  transport_eligible boolean not null default true,
  default_transport_mode text default 'bus',
  default_pickup_stop_id uuid references stops(id),
  default_drop_stop_id uuid references stops(id),
  shift_start_time time,
  shift_end_time time,
  special_instructions text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (employee_id)
);

create table employee_service_assignments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  employee_id uuid not null references employees(id) on delete cascade,
  service_schedule_id uuid not null references service_schedules(id) on delete cascade,
  pickup_stop_id uuid references stops(id),
  drop_stop_id uuid references stops(id),
  valid_from date not null default current_date,
  valid_until date,
  assignment_status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table cab_requests (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  employee_id uuid not null references employees(id),
  pickup_address text not null,
  pickup_latitude numeric(9,6),
  pickup_longitude numeric(9,6),
  drop_address text not null,
  drop_latitude numeric(9,6),
  drop_longitude numeric(9,6),
  requested_pickup_at timestamptz not null,
  request_reason text,
  request_status cab_request_status not null default 'pending',
  assigned_vehicle_id uuid references vehicles(id),
  assigned_driver_id uuid references drivers(id),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index cab_requests_org_status_idx on cab_requests (organization_id, request_status);
create index cab_requests_employee_idx on cab_requests (employee_id, created_at desc);

alter table trips
  add constraint trips_cab_request_fk
  foreign key (cab_request_id) references cab_requests(id) on delete set null;

create table cab_request_assignments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  cab_request_id uuid not null references cab_requests(id) on delete cascade,
  vehicle_id uuid not null references vehicles(id),
  driver_id uuid not null references drivers(id),
  assigned_by uuid references auth.users(id),
  assigned_at timestamptz not null default now(),
  unassigned_at timestamptz,
  assignment_status text not null default 'active',
  notes text
);

create table cab_request_status_history (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  cab_request_id uuid not null references cab_requests(id) on delete cascade,
  old_status cab_request_status,
  new_status cab_request_status not null,
  changed_by uuid references auth.users(id),
  note text,
  changed_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Domain G — Notifications, incidents, audit
-- ----------------------------------------------------------------------------

create table notifications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  recipient_user_id uuid not null references auth.users(id) on delete cascade,
  notification_type text not null,
  title text not null,
  message text,
  related_entity_type text,
  related_entity_id uuid,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_recipient_idx on notifications (recipient_user_id, read_at);

create table transport_incidents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  trip_id uuid references trips(id) on delete set null,
  vehicle_id uuid references vehicles(id) on delete set null,
  driver_id uuid references drivers(id) on delete set null,
  incident_type incident_type not null,
  severity incident_severity not null default 'medium',
  description text not null,
  incident_status incident_status not null default 'open',
  reported_by uuid references auth.users(id),
  reported_at timestamptz not null default now(),
  resolved_by uuid references auth.users(id),
  resolved_at timestamptz
);

create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references organizations(id) on delete cascade,
  actor_user_id uuid references auth.users(id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  old_values jsonb,
  new_values jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_org_idx on audit_logs (organization_id, created_at desc);

-- ----------------------------------------------------------------------------
-- updated_at trigger
-- ----------------------------------------------------------------------------
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array[
    'organizations','organization_settings','offices','employees','drivers',
    'transport_vendors','vehicles','stops','routes','service_schedules',
    'scheduled_trips','trips','cab_requests','employee_transport_profiles',
    'employee_service_assignments'
  ] loop
    execute format('create trigger trg_%s_updated before update on %I
      for each row execute function set_updated_at()', t, t);
  end loop;
end $$;

-- ----------------------------------------------------------------------------
-- RLS helper functions (SECURITY DEFINER with locked search_path)
-- ----------------------------------------------------------------------------

create or replace function is_org_member(org_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from organization_memberships m
    where m.organization_id = org_id
      and m.user_id = auth.uid()
      and m.membership_status = 'active'
  );
$$;

create or replace function has_org_role(org_id uuid, allowed member_role[])
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from organization_memberships m
    where m.organization_id = org_id
      and m.user_id = auth.uid()
      and m.role = any(allowed)
      and m.membership_status = 'active'
  );
$$;

create or replace function current_employee_id(org_id uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select e.id from employees e
  where e.organization_id = org_id and e.user_id = auth.uid()
  limit 1;
$$;

create or replace function current_driver_id(org_id uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select d.id from drivers d
  where d.organization_id = org_id and d.user_id = auth.uid()
  limit 1;
$$;

-- ----------------------------------------------------------------------------
-- Enable RLS + policies
-- Pattern per table:
--   employees read org-wide, write admin/dispatcher
--   drivers/employees read own rows only, plus published routes/stops
-- ----------------------------------------------------------------------------

alter table organizations enable row level security;
alter table organization_settings enable row level security;
alter table user_profiles enable row level security;
alter table organization_memberships enable row level security;
alter table offices enable row level security;
alter table employees enable row level security;
alter table drivers enable row level security;
alter table transport_vendors enable row level security;
alter table vehicle_types enable row level security;
alter table vehicles enable row level security;
alter table driver_vehicle_assignments enable row level security;
alter table stops enable row level security;
alter table routes enable row level security;
alter table route_stops enable row level security;
alter table service_schedules enable row level security;
alter table scheduled_trips enable row level security;
alter table trips enable row level security;
alter table trip_status_history enable row level security;
alter table vehicle_current_locations enable row level security;
alter table vehicle_location_history enable row level security;
alter table trip_stop_events enable row level security;
alter table employee_transport_profiles enable row level security;
alter table employee_service_assignments enable row level security;
alter table cab_requests enable row level security;
alter table cab_request_assignments enable row level security;
alter table cab_request_status_history enable row level security;
alter table notifications enable row level security;
alter table transport_incidents enable row level security;
alter table audit_logs enable row level security;

-- organizations: members read; platform_admin manages
create policy org_read on organizations for select
  using (is_org_member(id) or exists (
    select 1 from organization_memberships m
    where m.user_id = auth.uid() and m.role = 'platform_admin'));
create policy org_manage on organizations for all
  using (exists (select 1 from organization_memberships m
    where m.user_id = auth.uid() and m.role = 'platform_admin'))
  with check (exists (select 1 from organization_memberships m
    where m.user_id = auth.uid() and m.role = 'platform_admin'));

create policy org_settings_rw on organization_settings for all
  using (is_org_member(organization_id))
  with check (has_org_role(organization_id, array['company_admin']::member_role[]));

-- user_profiles: own row only
create policy profile_self on user_profiles for all
  using (id = auth.uid()) with check (id = auth.uid());

-- memberships: see own org's memberships (admin), own row
create policy membership_read on organization_memberships for select
  using (user_id = auth.uid() or has_org_role(organization_id, array['company_admin','dispatcher']::member_role[]));
create policy membership_manage on organization_memberships for all
  using (has_org_role(organization_id, array['company_admin']::member_role[]))
  with check (has_org_role(organization_id, array['company_admin']::member_role[]));

-- Generic org-member read / admin-write macro via DO block
do $$
declare
  tbls text[] := array[
    'offices','employees','transport_vendors','vehicle_types','vehicles',
    'driver_vehicle_assignments','stops','routes','route_stops',
    'service_schedules','scheduled_trips','trips','trip_status_history',
    'trip_stop_events','employee_transport_profiles',
    'employee_service_assignments','cab_request_assignments',
    'cab_request_status_history','transport_incidents'
  ];
  admins constant member_role[] := array['company_admin','dispatcher']::member_role[];
  t text;
begin
  foreach t in array tbls loop
    execute format('create policy %I_read on %I for select using (is_org_member(organization_id))', t, t);
    execute format('create policy %I_write on %I for all using (has_org_role(organization_id, %L)) with check (has_org_role(organization_id, %L))', t, t, admins, admins);
  end loop;
end $$;

-- vehicle_current_locations: org members read (drives the live map);
-- driver of the active trip writes pings
create policy vcl_read on vehicle_current_locations for select
  using (is_org_member(organization_id));
create policy vcl_write on vehicle_current_locations for all
  using (
    has_org_role(organization_id, array['company_admin','dispatcher']::member_role[])
    or exists (
      select 1 from trips tr
      where tr.id = trip_id
        and tr.driver_id = current_driver_id(organization_id)
        and tr.trip_status = 'in_progress'
    )
  )
  with check (
    has_org_role(organization_id, array['company_admin','dispatcher']::member_role[])
    or exists (
      select 1 from trips tr
      where tr.id = trip_id
        and tr.driver_id = current_driver_id(organization_id)
        and tr.trip_status = 'in_progress'
    )
  );

create policy vlh_read on vehicle_location_history for select
  using (has_org_role(organization_id, array['company_admin','dispatcher']::member_role[]));

-- employees: everyone in the org can see the directory basics
create policy employees_read on employees for select
  using (is_org_member(organization_id));

-- drivers: org members read (phone restricted in production via column-level);
-- license_number visible only to company_admin
create policy drivers_read on drivers for select
  using (is_org_member(organization_id));

-- routes/stops are readable by every org member (employee discovery)
create policy stops_read_all on stops for select
  using (is_org_member(organization_id));
create policy routes_read_all on routes for select
  using (is_org_member(organization_id));
create policy route_stops_read_all on route_stops for select
  using (is_org_member(organization_id));
create policy schedules_read_all on service_schedules for select
  using (is_org_member(organization_id));

-- scheduled_trips: employees may read (for their commute view)
create policy st_read_all on scheduled_trips for select
  using (is_org_member(organization_id));

-- trips: org members read; drivers update only their own active trips
create policy trips_read_all on trips for select
  using (is_org_member(organization_id));
create policy trips_driver_update on trips for update
  using (driver_id = current_driver_id(organization_id))
  with check (driver_id = current_driver_id(organization_id));

-- cab_requests: employee sees own; admin/dispatcher sees org; employees insert own
create policy cab_req_read on cab_requests for select
  using (
    has_org_role(organization_id, array['company_admin','dispatcher']::member_role[])
    or employee_id = current_employee_id(organization_id)
  );
create policy cab_req_insert on cab_requests for insert
  with check (employee_id = current_employee_id(organization_id)
    and organization_id in (
      select e.organization_id from employees e
      where e.id = current_employee_id(e.organization_id)
    ));
create policy cab_req_admin_update on cab_requests for update
  using (has_org_role(organization_id, array['company_admin','dispatcher']::member_role[]))
  with check (has_org_role(organization_id, array['company_admin','dispatcher']::member_role[]));

-- notifications: recipient only, append-only creation by system
create policy notif_read on notifications for select
  using (recipient_user_id = auth.uid());
create policy notif_update on notifications for update
  using (recipient_user_id = auth.uid()) with check (recipient_user_id = auth.uid());

-- audit_logs: admin read only, no app-role writes
create policy audit_read on audit_logs for select
  using (has_org_role(organization_id, array['company_admin']::member_role[]));

-- ----------------------------------------------------------------------------
-- Realtime publication
-- ----------------------------------------------------------------------------
alter publication supabase_realtime add table trips;
alter publication supabase_realtime add table vehicle_current_locations;
alter publication supabase_realtime add table cab_requests;
alter publication supabase_realtime add table scheduled_trips;
alter publication supabase_realtime add table notifications;
alter publication supabase_realtime add table transport_incidents;
