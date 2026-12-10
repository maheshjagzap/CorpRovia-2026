# CorpRovia --- Product, Demo & Technical Architecture Blueprint

**Document purpose:** Single source of truth for planning and building
the CorpRovia demonstration platform.\
**Product category:** Corporate employee transportation, bus operations,
cab dispatch and fleet visibility.\
**Initial delivery target:** A polished, working, low-cost demo that can
be presented to a prospective corporate client.\
**Architecture principle:** Build a realistic foundation, but implement
only the workflows needed to prove the product in the demo.

------------------------------------------------------------------------

## 1. Product Overview

### 1.1 What is CorpRovia?

CorpRovia is a corporate transportation management platform that helps
companies manage employee commute operations across company buses and
cabs.

It gives transport administrators visibility and control over vehicles,
drivers, routes, schedules, bus trips, cab assignments and employee
commute information. Employees can discover available bus routes and
request or track cabs. Drivers can view assignments and update trip
progress.

**Positioning statement:**\
*CorpRovia helps organizations plan, operate and monitor employee
transportation through one connected platform for buses, cabs, drivers
and employees.*

### 1.2 Core business problems

-   Transport teams coordinate buses, cabs, drivers and employees
    through spreadsheets, phone calls and messaging.
-   Employees do not have a reliable view of bus routes, stops, expected
    arrivals or alternate buses.
-   Admin teams have limited visibility into whether a bus has started,
    where it is or whether it is delayed.
-   Ad-hoc cab requests and driver assignments can be difficult to
    coordinate.
-   Trip start/end times and operational history are difficult to
    consolidate into reports.
-   Delays, breakdowns and driver/vehicle changes require clear
    communication.

### 1.3 Product modules

1.  **Admin Web Dashboard** --- central transport operations and
    configuration.
2.  **Driver Experience** --- today's assignments, bus trip controls,
    cab assignments and trip status updates.
3.  **Employee Experience** --- route discovery, live bus visibility,
    assigned commute and cab requests.

For the demo, these experiences will be delivered as one responsive web
application with role-based views. The driver and employee views will be
designed for mobile-sized screens. Separate native mobile applications
are not part of the first demo.

------------------------------------------------------------------------

## 2. Users, Roles and Permissions

### 2.1 Roles

  -----------------------------------------------------------------------
  Role                                Main responsibilities
  ----------------------------------- -----------------------------------
  Platform owner / super admin        Creates and manages customer
                                      organizations and platform-level
                                      settings.

  Company transport admin             Manages the company's transport
                                      operation, people, vehicles,
                                      routes, schedules, trips and cab
                                      requests.

  Transport supervisor / dispatcher   Monitors operations and assigns
                                      vehicles/drivers to cab requests or
                                      trips.

  Driver                              Views assigned work,
                                      starts/updates/completes trips and
                                      shares location during active
                                      trips.

  Employee                            Finds routes, views assigned
                                      commute, requests cabs and tracks
                                      relevant trips.
  -----------------------------------------------------------------------

### 2.2 Demo role switcher

The demo should include a visible role switcher or demo login options
for:

-   Admin
-   Driver
-   Employee

Use seeded demo accounts or a controlled demo role selector. The role
selector is a demonstration convenience, not a production authentication
design.

### 2.3 Permission principles

-   A company user must only access records belonging to their
    organization.
-   Drivers should only see their own assignments and the operational
    information needed to complete them.
-   Employees should only see their own profile, commute assignments and
    cab requests, plus company-approved route and bus information.
-   Admins and dispatchers should have permissions based on their
    assigned role.
-   Platform-level access must be separate from company-level access.

------------------------------------------------------------------------

## 3. Functional Scope

## 3.1 Admin Web Dashboard

### A. Dashboard / operations overview

Show: - Total active vehicles. - Buses currently on trip. - Cabs
currently on trip. - Available and unavailable vehicles. - Active
drivers. - Pending cab requests. - Delayed or exception trips. - Recent
operational events. - Live fleet map with vehicle markers and status.

### B. Organization and people management

Admin should be able to: - View and manage employees. - Add or edit
employee name, employee code, phone, email, department and
office/location. - Link an employee to an authenticated user account. -
Manage drivers and their contact details. - Mark employees and drivers
active/inactive. - Associate drivers with eligible vehicle types and
organization.

### C. Fleet and vehicle management

Manage: - Buses. - Cabs. - Vehicle registration number. - Vehicle
category/type. - Seating capacity. - Vendor/ownership details. -
Active/inactive status. - Current assigned driver, where relevant. -
Operational notes.

The demo may use simplified vehicle fields. Production can add
insurance, permits, fitness certificates, pollution certificates,
maintenance and document expiry tracking.

### D. Route and stop management

Admin should be able to: - Create a route with a name, route code and
direction. - Add ordered stops to a route. - Store each stop's name,
address/area and latitude/longitude. - Set planned arrival/departure
times for stops where applicable. - Assign a bus/vehicle and driver to a
scheduled service. - View the route on a map.

A route is a reusable path definition. A scheduled service or roster
instance represents when that route is operated and which vehicle/driver
is assigned.

### E. Schedule and roster management

Admin should be able to: - Create recurring or date-specific
schedules. - Define operating days and planned departure time. - Assign
a route, vehicle and driver. - View daily and weekly rosters. - Change
an assignment and preserve an operational history. - Identify schedule
conflicts in a later iteration.

### F. Live fleet monitoring

Admin should be able to: - See active buses and cabs on a map. - See
last reported location and last update time. - See vehicle status:
scheduled, active, delayed, completed, unavailable or exception. - Open
a vehicle/trip detail panel. - See route progress and upcoming stops
where available. - See trip start and end timestamps. - Identify a stale
GPS feed.

For the demo, GPS can be simulated along a predefined route. Clearly
label simulated location in the demo so it is not mistaken for real
vehicle tracking.

### G. Cab request and dispatch management

Admin/dispatcher should be able to: - View pending employee cab
requests. - Review pickup, drop, requested time and reason. - Approve or
reject a request. - Assign an available driver and cab. - Send the
assignment to the driver's view in real time. - Monitor cab trip
status. - Reassign a driver or vehicle when needed. - View completed and
cancelled requests.

The first demo can use a simple manual assignment workflow. Automated
optimization, pooling and vendor bidding are future capabilities.

### H. Reports

Demo reports: - Trip history. - Trip start and end timestamps. - Trip
duration. - Route and vehicle usage. - Cab request status and
completion. - Basic CSV export.

Future reports: - On-time performance. - Planned vs actual arrival. -
Route-level utilization. - Vendor billing and cost allocation. -
Driver/vehicle utilization. - Exception and cancellation trends.

### I. Exception handling

The product should have a conceptual path for: - Bus delay. - Vehicle
breakdown. - Driver unavailable. - Vehicle/driver reassignment. - Trip
cancellation. - SOS/emergency event.

For the demo, implement at least a basic delay or exception indicator
and an admin-visible event. Advanced emergency response workflows should
be treated as production work requiring client-approved procedures.

------------------------------------------------------------------------

## 3.2 Driver Experience (mobile responsive)

### Driver home

Show: - Driver identity and contact details. - Today's assigned bus
routes and cab trips. - Next assignment. - Vehicle details. - Assignment
status. - Weekly roster view.

### Bus workflow

1.  Driver opens today's bus assignment.
2.  Driver sees assigned vehicle, route and ordered stops.
3.  Driver starts the trip at the first point.
4.  Trip status changes to `in_progress`.
5.  Driver location is sent while the trip is active.
6.  Admin sees the bus move on the map.
7.  Driver reaches the office/final destination.
8.  Driver ends the trip.
9.  Actual start/end timestamps are stored.

### Cab workflow

1.  Dispatcher assigns a cab request to a driver and vehicle.
2.  The assignment appears in the driver's view.
3.  Driver opens the assignment and sees pickup, drop and employee
    contact information needed for the trip.
4.  Driver updates status through the agreed trip lifecycle.
5.  Driver marks the trip completed after drop-off.
6.  Actual timestamps and status history are stored.

Suggested cab statuses: `assigned` → `driver_en_route` →
`arrived_at_pickup` → `passenger_picked_up` → `in_progress` →
`completed`

Allow `cancelled` and `no_show` as exception outcomes if the client
workflow requires them.

**Important scope decision:** Passenger boarding check-in and QR
scanning are excluded from the current scope. Do not add per-passenger
QR/boarding flows unless the product owner explicitly changes this
requirement.

### Driver experience requirements

-   Large, touch-friendly controls.
-   Clear current assignment.
-   Prevent accidental duplicate trip start/end actions.
-   Display network/GPS status.
-   For demo, use browser geolocation when permission is granted or
    simulated location.
-   Production requires background location support, battery-aware
    updates, offline queueing and reliable synchronization. A normal
    browser tab is not a dependable production background-tracking
    solution.

------------------------------------------------------------------------

## 3.3 Employee Experience (mobile responsive)

### Employee home

Show: - Employee's assigned daily commute, if configured. - Relevant
upcoming bus service. - Pending and recent cab requests. - Service
alerts and notifications.

### Bus route discovery

Employees must be able to: - Browse all company-approved bus routes, not
only their assigned bus. - Search by stop name, locality or area. - Find
routes that pass through the selected stop. - View ordered stops and
planned timings. - View bus identity and live/last-known location where
available. - See estimated arrival when the system has enough location
and route data. - View the driver's contact number if the company policy
permits it.

This supports an employee who misses their assigned bus or needs to
board from another location. The employee can discover another company
bus that passes through the desired stop.

Do not imply that an employee is guaranteed a seat on an alternate bus
unless capacity and company policy are explicitly enforced.

### Assigned commute

Show: - Assigned route/service. - Pickup stop. - Planned pickup time. -
Bus/vehicle details. - Current service status. - Relevant delay or
cancellation alerts.

### Ad-hoc cab request

Employee can: - Enter pickup and drop locations. - Select requested
date/time. - Enter a reason or purpose. - Submit the request. - See
request status. - Track the assigned cab after dispatch. - View trip
completion.

### Employee notifications

Demo notifications: - Bus trip started. - Bus approaching a selected
stop (can be simulated). - Bus delayed. - Cab request
approved/rejected. - Cab assigned. - Driver/vehicle changed. - Cab trip
completed.

Production notifications may use push notifications, SMS, email or
WhatsApp subject to consent, provider costs and client policy.

------------------------------------------------------------------------

## 4. Demo Scope: What We Will Actually Build

The demo should be convincing, interactive and stable, not a complete
production transport ERP.

### 4.1 Demo dataset

Seed: - 1 demo organization. - 1 or 2 office locations. - 3 buses. - 2
cabs. - 3--5 drivers. - 15--25 employees. - 3 bus routes with multiple
ordered stops. - A small weekly roster. - Several cab requests in
different statuses. - A few completed trips for reports.

Use fictional names, phone numbers and registration numbers. Do not use
real employee personal data.

### 4.2 Must-have demo features

  Area                      Must demonstrate
  ------------------------- -----------------------------------------------------
  Role-based views          Admin, Driver and Employee experiences
  Admin dashboard           Operational counts, active trips and map
  Fleet                     Bus/cab list, vehicle and driver assignment
  Routes                    Route list, ordered stops and map display
  Rosters                   Daily/weekly bus schedule
  Bus trip                  Driver starts and ends trip
  Live map                  Bus marker moves using simulated GPS or browser GPS
  Employee route search     Search stop/area and find matching routes
  Alternate bus discovery   Employee can inspect other company routes
  Cab request               Employee submits a cab request
  Cab dispatch              Admin assigns a cab and driver
  Driver cab workflow       Driver receives assignment and updates status
  Realtime                  Changes appear in relevant role views
  Reports                   Trip history, timestamps, duration and CSV export
  Exceptions                At least one visible delay/exception flow

### 4.3 Not required for the first demo

-   Native iOS and Android apps.
-   Automated route optimization.
-   AI-based dispatch.
-   Payment collection.
-   Payroll integration.
-   Vendor invoicing automation.
-   QR code passenger boarding.
-   Passenger check-in.
-   Complex seat reservation.
-   Full maintenance management.
-   Government permit integrations.
-   Advanced geofencing.
-   Production-grade emergency call center.

These can be considered after a pilot customer validates the workflows.

------------------------------------------------------------------------

## 5. Recommended Demo Technology Stack

The stack is selected to keep the first demo low-cost and quick to build
while preserving a path to a more controlled backend later.

### 5.1 Frontend

  Technology            Purpose
  --------------------- ---------------------------------------------
  React                 Component-based web application
  TypeScript            Type safety
  Vite                  Development server and build tooling
  Tailwind CSS          Styling and responsive layouts
  shadcn/ui             Accessible, reusable UI components
  React Router          Page and role-view navigation
  TanStack Query        Server state, caching and mutations
  React Hook Form       Forms
  Zod                   Form and data validation
  Supabase JS client    Auth, database, realtime and storage access
  React Leaflet         Interactive maps
  OpenStreetMap tiles   Map background for demo
  date-fns              Date/time formatting and utilities
  Recharts              Dashboard charts

Use a consistent design system: modern enterprise SaaS, clean
typography, restrained colors, clear data hierarchy, responsive layouts
and accessible contrast.

### 5.2 Backend and platform services

  -----------------------------------------------------------------------
  Technology                          Purpose
  ----------------------------------- -----------------------------------
  Supabase Auth                       Authentication and sessions

  Supabase PostgreSQL                 Relational application database

  Supabase Realtime                   Live trip status, cab assignment
                                      and location updates

  Supabase Storage                    Driver/vehicle documents or demo
                                      assets if needed

  Supabase Edge Functions             Trusted server-side actions and
                                      integrations when needed

  PostgreSQL functions / triggers     Transactional database logic and
                                      audit/event automation

  Row Level Security (RLS)            Organization and role-based data
                                      access

  Supabase CLI                        Local development, migrations and
                                      type generation
  -----------------------------------------------------------------------

### 5.3 Maps and location

**Demo:** - React Leaflet. - OpenStreetMap-compatible tile provider. -
Predefined route coordinates for simulated vehicle movement. - Browser
geolocation as an optional demonstration mode.

**Production considerations:** - Review tile provider usage policy and
capacity; public OpenStreetMap community tiles are not a guaranteed
commercial map service. - Consider a commercial map provider for
reliable production tiles, routing, geocoding and traffic-aware ETAs. -
GPS tracking must work when the driver's phone is locked or the app is
backgrounded. This generally requires a native mobile application and
platform-specific permissions.

### 5.4 Hosting and delivery

Possible demo setup: - Frontend: Vercel or Cloudflare Pages. - Backend:
Supabase hosted project. - Source control: GitHub. - CI: GitHub Actions
for lint, type-check and build. - Domain: a domain selected after
name/trademark/domain checks. - Error monitoring: optional Sentry or
equivalent after the core demo works.

Free tiers and limits change. Verify current limits, project pausing
rules, storage, database, bandwidth and build quotas before committing
to a client demo.

### 5.5 Why not build .NET API first?

For this initial proof-of-concept, Supabase removes the need to build
and host a separate API for basic CRUD, authentication and realtime
updates. This helps a solo developer demonstrate the workflows faster.

This is a demo delivery decision, not a permanent restriction. If the
pilot requires complex business rules, integrations, stricter service
boundaries or a .NET-centered enterprise deployment, introduce an
ASP.NET Core API and retain PostgreSQL or migrate based on the client's
infrastructure requirements.

Do not put privileged service keys in the browser. Sensitive actions
must run in a trusted server-side environment.

------------------------------------------------------------------------

## 6. Architecture Overview

### 6.1 Demo architecture

``` text
Admin Web (React)       Driver Mobile View       Employee Mobile View
        \                      |                         /
         \                     |                        /
                    React + TypeScript
                   Shared UI / Route Layer
                            |
                     Supabase JS Client
                            |
       ---------------------------------------------------
       |                 Supabase Project                |
       |                                                 |
       |  Auth   PostgreSQL   Realtime   Storage         |
       |                 RLS                             |
       |                                                 |
       |  Edge Functions / DB Functions (trusted logic)  |
       ---------------------------------------------------
                            |
                 Map tile / map services
```

### 6.2 Main data flow examples

**Bus tracking** 1. Driver starts an assigned trip. 2. Database trip
status becomes `in_progress`. 3. Driver view sends location updates at a
controlled interval. 4. Latest location is stored for quick map display.
5. Location history is stored for trip playback/reporting where
required. 6. Supabase Realtime broadcasts relevant changes. 7. Admin and
employee map views refresh their subscribed data.

**Cab dispatch** 1. Employee creates a cab request. 2. Admin/dispatcher
reviews it. 3. Admin assigns driver and vehicle. 4. Assignment and
request status are updated transactionally. 5. Driver view receives the
assignment through Realtime. 6. Driver updates trip progress. 7.
Employee and admin views receive permitted status changes.

### 6.3 Important design boundaries

-   React UI must not be the authority for permissions.
-   RLS must enforce organization boundaries in the database.
-   A user must not be able to assign themselves a different role by
    editing frontend state.
-   Admin-only assignment operations should be validated server-side or
    through secure database functions.
-   Use database transactions for multi-record operations.
-   Store timestamps in UTC (`timestamptz`) and render them in the
    organization's configured timezone.
-   Store latitude/longitude as numeric coordinates with validation.
-   Keep current location separate from historical location pings to
    avoid repeatedly scanning large history tables.

------------------------------------------------------------------------

## 7. Supabase Database Design

The database should model the real transport domain. Four tables are not
sufficient for the product workflows. The schema below is a proposed
foundation, grouped by domain.

**Important:** This is a logical schema proposal, not a claim that every
table must be fully implemented for the demo. Build the core tables
first and add supporting tables as the relevant workflow is implemented.

### 7.1 Database conventions

-   Primary keys: UUID.
-   Timestamps: `created_at`, `updated_at` using `timestamptz`.
-   Foreign keys: explicit and indexed where used for joins/filtering.
-   Organization-owned records: include `organization_id` directly where
    it improves RLS clarity and query performance.
-   Soft delete: use `archived_at` or `is_active` where operational
    history must be preserved. Avoid hard deletion of completed trips
    and audit records.
-   Statuses: use PostgreSQL enums or constrained text values. For a
    demo, constrained text can make iteration easier; standardize values
    centrally.
-   Use UTC in storage.
-   Add `created_by` and `updated_by` where accountability matters.
-   Use check constraints for valid coordinates, capacities and time
    ranges.
-   Use indexes for organization, status, date, foreign keys and common
    list filters.

### 7.2 Domain A --- Platform and organization

#### 1. `organizations`

One customer company/tenant.

Suggested fields: - `id` - `name` - `slug` - `legal_name` - `timezone` -
`primary_contact_name` - `primary_contact_email` -
`primary_contact_phone` - `address` - `logo_path` -
`subscription_status` - `is_active` - `created_at` - `updated_at`

#### 2. `organization_settings`

Organization-specific preferences.

Fields: - `id` - `organization_id` - `default_timezone` -
`default_trip_location_sharing_policy` -
`employee_can_view_driver_phone` - `cab_request_approval_required` -
`location_update_interval_seconds` - `notification_preferences` (JSONB
for flexible settings) - `created_at` - `updated_at`

#### 3. `user_profiles`

Application profile linked to `auth.users`.

Fields: - `id` (same UUID as Supabase Auth user) - `full_name` -
`email` - `phone` - `avatar_path` - `preferred_language` - `is_active` -
`created_at` - `updated_at`

#### 4. `organization_memberships`

Links a user to an organization and role. Supports a user belonging to
more than one organization if the product later needs it.

Fields: - `id` - `organization_id` - `user_id` - `role`
(`company_admin`, `dispatcher`, `driver`, `employee`, etc.) -
`membership_status` - `joined_at` - `created_at`

Unique constraint: `(organization_id, user_id)` unless multiple role
assignments per user are intentionally supported.

#### 5. `offices`

Company office sites and transport hubs.

Fields: - `id` - `organization_id` - `name` - `code` - `address` -
`latitude` - `longitude` - `is_active` - `created_at` - `updated_at`

### 7.3 Domain B --- Employees, drivers and vendors

#### 6. `employees`

Employee transport profile.

Fields: - `id` - `organization_id` - `user_id` (nullable until account
is activated) - `employee_code` - `first_name` - `last_name` - `email` -
`phone` - `department` - `office_id` - `default_pickup_stop_id`
(nullable) - `employment_status` - `created_at` - `updated_at`

Unique constraints should be considered for
`(organization_id, employee_code)`.

#### 7. `drivers`

Driver operational profile.

Fields: - `id` - `organization_id` - `user_id` - `driver_code` -
`first_name` - `last_name` - `phone` - `license_number` (sensitive;
tightly restrict access) - `license_expiry_date` - `employment_type` -
`availability_status` - `is_active` - `created_at` - `updated_at`

For the demo, use fictional driver data. Restrict access to
identity/license fields.

#### 8. `transport_vendors`

Third-party cab/bus operator or vendor.

Fields: - `id` - `organization_id` - `name` - `vendor_code` -
`contact_name` - `contact_phone` - `contact_email` - `address` -
`is_active` - `created_at` - `updated_at`

#### 9. `vendor_contacts`

Optional additional vendor contacts.

Fields: - `id` - `organization_id` - `vendor_id` - `name` -
`role_title` - `phone` - `email` - `created_at`

### 7.4 Domain C --- Fleet and vehicle operations

#### 10. `vehicle_types`

Reference types such as bus, mini-bus, sedan, SUV or van.

Fields: - `id` - `organization_id` (nullable for platform defaults) -
`name` - `category` - `default_capacity` - `is_active`

#### 11. `vehicles`

Vehicle master.

Fields: - `id` - `organization_id` - `vendor_id` (nullable for owned
vehicles) - `vehicle_type_id` - `registration_number` - `make` -
`model` - `color` - `seat_capacity` - `ownership_type` -
`operational_status` - `is_active` - `created_at` - `updated_at`

Unique constraint: `(organization_id, registration_number)`.

#### 12. `vehicle_documents`

Vehicle document metadata; actual files stored in Supabase Storage.

Fields: - `id` - `organization_id` - `vehicle_id` - `document_type` -
`file_path` - `document_number` - `issue_date` - `expiry_date` -
`verification_status` - `created_at`

#### 13. `driver_vehicle_assignments`

Tracks which driver is assigned to which vehicle and for what period.

Fields: - `id` - `organization_id` - `driver_id` - `vehicle_id` -
`valid_from` - `valid_until` - `is_primary` - `created_at` -
`created_by`

Do not assume a driver's permanent vehicle assignment; assignments can
change.

#### 14. `vehicle_status_history`

Records operational status changes.

Fields: - `id` - `organization_id` - `vehicle_id` - `previous_status` -
`new_status` - `reason` - `changed_by` - `changed_at`

### 7.5 Domain D --- Routes, stops and schedules

#### 15. `routes`

Reusable route definition.

Fields: - `id` - `organization_id` - `office_id` - `route_code` -
`name` - `direction` (e.g. pickup, drop, inbound, outbound) -
`description` - `route_color` - `is_active` - `created_at` -
`updated_at`

#### 16. `stops`

Reusable physical stop/location.

Fields: - `id` - `organization_id` - `name` - `address` - `locality` -
`latitude` - `longitude` - `landmark` - `is_active` - `created_at` -
`updated_at`

#### 17. `route_stops`

Ordered stops belonging to a route.

Fields: - `id` - `organization_id` - `route_id` - `stop_id` -
`stop_sequence` - `planned_arrival_offset_minutes` -
`planned_departure_offset_minutes` - `is_pickup_allowed` -
`is_drop_allowed`

Unique constraints: `(route_id, stop_sequence)`.

#### 18. `service_schedules`

Recurring schedule template.

Fields: - `id` - `organization_id` - `route_id` - `schedule_name` -
`service_type` - `departure_time` - `operating_days` (e.g. integer array
or normalized schedule-day table) - `effective_from` -
`effective_until` - `is_active` - `created_at` - `updated_at`

For complex recurring schedules, use a child `schedule_days` table
rather than storing complicated rules in JSON.

#### 19. `schedule_days` (optional normalized alternative)

Fields: - `id` - `organization_id` - `schedule_id` - `day_of_week` -
`is_enabled`

Use this if admins need to edit each weekday independently.

#### 20. `trip_assignments` or `scheduled_trips`

A dated operational instance generated from a schedule. This is the
actual roster entry.

Fields: - `id` - `organization_id` - `service_schedule_id` (nullable for
ad-hoc service) - `route_id` - `service_date` - `planned_start_at` -
`planned_end_at` - `vehicle_id` - `driver_id` - `assignment_status` -
`created_at` - `updated_at` - `created_by`

This table is central to daily and weekly rosters. A reusable schedule
is not the same thing as an actual dated trip assignment.

### 7.6 Domain E --- Trips and location tracking

#### 21. `trips`

Actual execution record for a bus or cab journey.

Fields: - `id` - `organization_id` - `scheduled_trip_id` (nullable) -
`cab_request_id` (nullable) - `trip_type` (`bus`, `cab`) - `route_id`
(nullable) - `vehicle_id` - `driver_id` - `trip_status` -
`planned_start_at` - `actual_start_at` - `planned_end_at` -
`actual_end_at` - `start_latitude` - `start_longitude` -
`end_latitude` - `end_longitude` - `distance_meters` (nullable) -
`duration_seconds` (nullable) - `is_location_simulated` - `created_at` -
`updated_at`

A trip should reference either a scheduled bus service or a cab request
as appropriate. Enforce valid combinations with constraints or trusted
server-side logic.

#### 22. `trip_status_history`

Append-only status timeline.

Fields: - `id` - `organization_id` - `trip_id` - `old_status` -
`new_status` - `changed_by` - `note` - `changed_at`

#### 23. `vehicle_current_locations`

One latest location row per vehicle.

Fields: - `id` - `organization_id` - `vehicle_id` - `trip_id` -
`latitude` - `longitude` - `heading` - `speed_kph` - `accuracy_meters` -
`recorded_at` - `source` (`device`, `simulator`, etc.)

Unique constraint: `(organization_id, vehicle_id)`.

This is optimized for the live map. Update it as new pings arrive.

#### 24. `vehicle_location_history`

Historical GPS pings.

Fields: - `id` - `organization_id` - `vehicle_id` - `trip_id` -
`latitude` - `longitude` - `heading` - `speed_kph` - `accuracy_meters` -
`recorded_at` - `source`

Index `(trip_id, recorded_at)` and
`(organization_id, vehicle_id, recorded_at)`. Consider retention and
partitioning if production volume becomes large.

#### 25. `trip_stop_events`

Actual arrival/departure at route stops.

Fields: - `id` - `organization_id` - `trip_id` - `stop_id` -
`stop_sequence` - `arrived_at` - `departed_at` - `latitude` -
`longitude` - `event_source`

This supports planned vs actual stop timing. It is not passenger
boarding check-in.

### 7.7 Domain F --- Employee commute and cab requests

#### 26. `employee_transport_profiles`

Employee commute preferences and eligibility.

Fields: - `id` - `organization_id` - `employee_id` -
`transport_eligible` - `default_transport_mode` -
`default_pickup_stop_id` - `default_drop_stop_id` - `shift_start_time` -
`shift_end_time` - `special_instructions` (restrict visibility) -
`created_at` - `updated_at`

#### 27. `employee_service_assignments`

Links an employee to a scheduled bus service or commute arrangement.

Fields: - `id` - `organization_id` - `employee_id` - `scheduled_trip_id`
or schedule reference - `pickup_stop_id` - `drop_stop_id` -
`valid_from` - `valid_until` - `assignment_status` - `created_at` -
`updated_at`

For the demo, this can be simplified to a current assignment. Production
may require date-specific assignments and recurring commute rules.

#### 28. `cab_requests`

Employee-initiated cab request.

Fields: - `id` - `organization_id` - `employee_id` - `pickup_address` -
`pickup_latitude` - `pickup_longitude` - `drop_address` -
`drop_latitude` - `drop_longitude` - `requested_pickup_at` -
`request_reason` - `request_status` - `reviewed_by` - `reviewed_at` -
`rejection_reason` - `created_at` - `updated_at`

#### 29. `cab_request_assignments`

Assignment history for cab requests.

Fields: - `id` - `organization_id` - `cab_request_id` - `vehicle_id` -
`driver_id` - `assigned_by` - `assigned_at` - `unassigned_at` -
`assignment_status` - `notes`

This separate table preserves reassignment history. The current
assignment can be identified by active status/unassigned timestamp.

#### 30. `cab_request_status_history`

Append-only request status timeline.

Fields: - `id` - `organization_id` - `cab_request_id` - `old_status` -
`new_status` - `changed_by` - `note` - `changed_at`

#### 31. `trip_passengers` (optional future table)

Use only if the customer later requires shared rides, passenger
manifests or seat-capacity tracking. This is not passenger check-in and
does not imply QR scanning.

Potential fields: - `id` - `organization_id` - `trip_id` -
`employee_id` - `pickup_stop_id` - `drop_stop_id` - `seat_reference` -
`passenger_status`

**Do not implement this table in the first demo unless passenger
manifests are explicitly needed.**

### 7.8 Domain G --- Notifications, incidents and audit

#### 32. `notifications`

In-app notification records.

Fields: - `id` - `organization_id` - `recipient_user_id` -
`notification_type` - `title` - `message` - `related_entity_type` -
`related_entity_id` - `read_at` - `created_at`

#### 33. `notification_preferences`

Per-user notification preferences.

Fields: - `id` - `organization_id` - `user_id` - `channel` -
`event_type` - `is_enabled`

#### 34. `transport_incidents`

Operational incident/exception record.

Fields: - `id` - `organization_id` - `trip_id` (nullable) - `vehicle_id`
(nullable) - `driver_id` (nullable) - `incident_type` - `severity` -
`description` - `incident_status` - `reported_by` - `reported_at` -
`resolved_by` - `resolved_at`

#### 35. `audit_logs`

Important administrative and security-relevant actions.

Fields: - `id` - `organization_id` - `actor_user_id` - `action` -
`entity_type` - `entity_id` - `old_values` (JSONB, carefully exclude
secrets) - `new_values` (JSONB, carefully exclude secrets) -
`ip_address` (only if justified and handled under privacy policy) -
`created_at`

Audit logs should be append-only for normal application roles.

### 7.9 Optional future domains

Add only when justified by customer requirements: -
`vehicle_maintenance_records` - `fuel_records` - `vendor_contracts` -
`vendor_invoices` - `billing_rates` - `transport_cost_centers` -
`employee_shifts` - `holidays` - `route_geofences` -
`emergency_contacts` - `sos_events` - `integration_connections` -
`webhook_deliveries` - `file_uploads`

Do not create empty tables simply to make the schema look large. Every
table should have a clear owner, workflow and access policy.

------------------------------------------------------------------------

## 8. Suggested Entity Relationships

High-level relationships:

``` text
organizations
  ├── organization_settings
  ├── organization_memberships ── user_profiles / auth.users
  ├── offices
  ├── employees ── employee_transport_profiles
  │      └── employee_service_assignments
  ├── drivers
  ├── transport_vendors ── vehicles
  ├── vehicles ── vehicle_documents
  │      ├── driver_vehicle_assignments
  │      ├── vehicle_status_history
  │      ├── vehicle_current_locations
  │      └── vehicle_location_history
  ├── routes ── route_stops ── stops
  │      └── service_schedules ── scheduled_trips
  ├── scheduled_trips ── trips
  ├── cab_requests ── cab_request_assignments
  │      └── trips
  ├── trips ── trip_status_history
  │      ├── trip_stop_events
  │      ├── vehicle_location_history
  │      └── transport_incidents
  ├── notifications
  └── audit_logs
```

Use explicit foreign keys and validate cross-organization relationships.
A record's `organization_id` must agree with the organization of its
referenced parent records.

------------------------------------------------------------------------

## 9. Supabase Security and Row Level Security

Security must be designed before exposing the database to the frontend.

### 9.1 Core rules

1.  Enable RLS on every table exposed through the Supabase API.
2.  Every organization-owned row must be scoped to the current user's
    organization membership.
3.  Never trust a client-supplied `organization_id` without validating
    membership.
4.  Drivers can read only their own driver profile, assignments and
    relevant trip information.
5.  Employees can read their own profile, assignments and cab requests.
6.  Employees can read company-published routes/stops and relevant
    service information.
7.  Employees must not read other employees' personal or cab request
    data.
8.  Driver license numbers and sensitive documents must be restricted to
    authorized admins.
9.  Only trusted server-side code may use the Supabase service-role key.
10. Realtime subscriptions must not be treated as a replacement for
    database authorization.

### 9.2 RLS helper approach

Create carefully reviewed SQL helper functions such as: -
`is_org_member(org_id)` - `has_org_role(org_id, allowed_roles[])` -
`current_employee_id(org_id)` - `current_driver_id(org_id)`

Use `SECURITY DEFINER` only when required, set a safe `search_path`, and
avoid recursive RLS policies. Test policies with users from two
different organizations.

### 9.3 Storage policies

Use private buckets for: - Driver documents. - Vehicle documents. -
Organization assets if not public.

Use signed URLs for temporary access. Do not make personal or compliance
documents publicly readable.

### 9.4 Security test cases

-   User from Organization A cannot query Organization B.
-   Employee cannot read another employee's cab request.
-   Driver cannot read another driver's assignments.
-   Driver cannot assign themselves a vehicle.
-   Employee cannot approve their own cab request unless policy
    explicitly allows it.
-   Dispatcher cannot access platform-owner controls.
-   Unauthenticated user cannot read private operational records.
-   Realtime subscriptions do not leak another organization's vehicle
    locations.

------------------------------------------------------------------------

## 10. Realtime and GPS Design

### 10.1 What should use Realtime?

-   Cab request status changes.
-   New driver/vehicle assignment.
-   Trip status changes.
-   Latest vehicle location.
-   Incident/exception updates.
-   Notifications.

Avoid subscribing every user to every table. Subscribe only to the
organization and records they are allowed to see.

### 10.2 Location update strategy

Demo: - Use a predefined coordinate sequence along each bus route. -
Advance the marker at a controlled interval. - Mark the trip/location as
simulated. - Provide a reset/replay control for repeatable
presentations.

Production: - Native driver app sends location updates only during
active duty/trip according to policy. - Store the latest point
separately from history. - Use an appropriate update interval based on
safety, battery, data and operational needs. - Validate timestamps and
coordinates. - Detect stale location. - Queue updates offline and sync
later. - Define retention and access policy for location history.

Do not calculate a trustworthy ETA from a single coordinate. A proper
ETA needs route geometry, progress matching, stop sequence and ideally
traffic-aware routing.

------------------------------------------------------------------------

## 11. Frontend Application Structure

Suggested repository:

``` text
corprovia/
├── apps/
│   └── web/
│       ├── src/
│       │   ├── app/
│       │   │   ├── router/
│       │   │   ├── providers/
│       │   │   └── layouts/
│       │   ├── components/
│       │   │   ├── ui/
│       │   │   ├── maps/
│       │   │   ├── tables/
│       │   │   └── feedback/
│       │   ├── features/
│       │   │   ├── auth/
│       │   │   ├── dashboard/
│       │   │   ├── organizations/
│       │   │   ├── employees/
│       │   │   ├── drivers/
│       │   │   ├── fleet/
│       │   │   ├── routes/
│       │   │   ├── schedules/
│       │   │   ├── trips/
│       │   │   ├── cab-requests/
│       │   │   ├── tracking/
│       │   │   ├── reports/
│       │   │   └── notifications/
│       │   ├── lib/
│       │   │   ├── supabase/
│       │   │   ├── validation/
│       │   │   ├── permissions/
│       │   │   └── utils/
│       │   ├── hooks/
│       │   ├── types/
│       │   └── main.tsx
│       └── package.json
├── supabase/
│   ├── migrations/
│   ├── seed.sql
│   ├── functions/
│   └── config.toml
├── docs/
│   ├── product-blueprint.md
│   ├── database-schema.md
│   └── demo-script.md
├── .env.example
├── README.md
└── package.json
```

Feature folders should own their page components, data access,
validation schemas and feature-specific types. Avoid putting all
database calls into UI components.

------------------------------------------------------------------------

## 12. Main Screens and Navigation

### 12.1 Admin screens

1.  Login / demo access.
2.  Dashboard.
3.  Live fleet map.
4.  Vehicles list and vehicle detail.
5.  Drivers list and driver detail.
6.  Employees list and employee detail.
7.  Routes list.
8.  Route create/edit with stop ordering and map.
9.  Schedules and weekly roster.
10. Daily trip operations.
11. Cab request queue.
12. Cab request detail and dispatch assignment.
13. Trip history.
14. Reports and CSV export.
15. Incidents/exceptions.
16. Organization settings.

### 12.2 Driver screens

1.  Driver login/demo access.
2.  Driver home / today's assignments.
3.  Assignment detail.
4.  Bus route and stops.
5.  Bus trip active screen with map.
6.  Cab assignment detail.
7.  Cab trip status controls.
8.  Trip completion summary.
9.  Weekly roster.

### 12.3 Employee screens

1.  Employee login/demo access.
2.  Employee home.
3.  Search bus routes by stop/area.
4.  Route details and stop timings.
5.  Live bus map.
6.  Assigned commute.
7.  Create cab request.
8.  Cab request status/tracking.
9.  Notifications.
10. Profile.

------------------------------------------------------------------------

## 13. Core Status Models

Use a single documented set of statuses across UI, database and reports.

### 13.1 Vehicle status

Suggested values: - `available` - `assigned` - `on_trip` -
`maintenance` - `unavailable` - `inactive`

### 13.2 Scheduled trip / roster status

Suggested values: - `scheduled` - `assigned` - `confirmed` -
`cancelled` - `in_progress` - `completed` - `delayed` - `exception`

### 13.3 Actual trip status

Suggested values: - `not_started` - `in_progress` - `completed` -
`cancelled` - `interrupted`

### 13.4 Cab request status

Suggested values: - `pending` - `approved` - `rejected` - `assigned` -
`driver_en_route` - `arrived_at_pickup` - `passenger_picked_up` -
`in_progress` - `completed` - `cancelled` - `no_show`

Keep request lifecycle and trip lifecycle conceptually separate even if
the demo presents them together.

------------------------------------------------------------------------

## 14. Implementation Plan

Build in vertical slices so every phase produces a working feature.

### Phase 0 --- Confirm demo requirements

-   Confirm product name and basic visual identity.
-   Confirm target company scenario and demo story.
-   Confirm which screens must be shown.
-   Freeze the demo scope.
-   Create repository and task checklist.

### Phase 1 --- Project foundation

-   Create React + TypeScript + Vite project.
-   Configure Tailwind and component library.
-   Set up routing and responsive layouts.
-   Create Supabase project.
-   Configure environment variables.
-   Add Supabase client.
-   Add linting, formatting and type checking.
-   Create demo role-switching shell.

**Exit condition:** Application runs locally and deployed preview works.

### Phase 2 --- Database foundation

Implement first: 1. `organizations` 2. `organization_settings` 3.
`user_profiles` 4. `organization_memberships` 5. `offices` 6.
`employees` 7. `drivers` 8. `transport_vendors` 9. `vehicle_types` 10.
`vehicles`

Then add: - RLS policies. - Foreign keys and indexes. - Seed data. -
Generated TypeScript database types.

**Exit condition:** Admin can view and manage seeded employees, drivers
and vehicles within the demo organization.

### Phase 3 --- Routes and rosters

Implement: - `stops` - `routes` - `route_stops` - `service_schedules` -
`scheduled_trips` - Driver/vehicle assignments.

Build route editor, stop ordering, route map and weekly roster.

**Exit condition:** Admin can create a route and assign a vehicle/driver
to a dated service.

### Phase 4 --- Bus trip and tracking

Implement: - `trips` - `trip_status_history` -
`vehicle_current_locations` - `vehicle_location_history` -
`trip_stop_events` if needed for demo.

Build driver start/end controls, simulated GPS, admin live map and
employee route tracking.

**Exit condition:** Starting a bus trip on the driver view changes the
admin map and trip status; ending it records completion and timestamps.

### Phase 5 --- Employee route discovery

Implement: - `employee_transport_profiles` -
`employee_service_assignments`

Build stop search, matching routes, route details, live/last-known bus
location and assigned commute.

**Exit condition:** Employee can search a stop and discover every active
company route that serves it.

### Phase 6 --- Cab request and dispatch

Implement: - `cab_requests` - `cab_request_assignments` -
`cab_request_status_history` - Cab trip creation/linking.

Build employee request form, admin dispatch queue, assignment flow,
driver cab workflow and employee tracking.

**Exit condition:** Employee submits request → admin assigns driver and
cab → driver receives assignment → driver completes trip → admin and
employee see updated status.

### Phase 7 --- Reports, notifications and exceptions

Implement: - `notifications` - `notification_preferences` if required -
`transport_incidents` - `audit_logs` for important demo actions.

Build trip history, duration, CSV export, basic notifications and
delay/exception indicator.

**Exit condition:** Admin can demonstrate a completed operation and show
its history.

### Phase 8 --- Hardening and presentation

-   Test all three roles.
-   Test organization-level access.
-   Test RLS policies.
-   Test mobile layouts.
-   Test realtime reconnect behavior.
-   Add loading, empty, error and offline states.
-   Add realistic seed data.
-   Ensure demo reset/replay works.
-   Prepare demo accounts and presentation script.

**Exit condition:** A repeatable 5--7 minute demo can be completed
without manually editing database rows.

------------------------------------------------------------------------

## 15. Demo Walkthrough (5--7 Minutes)

1.  **Admin overview:** Show active buses/cabs, pending cab requests and
    live fleet map.
2.  **Bus starts:** Switch to Driver, open today's assigned route and
    start the trip.
3.  **Live tracking:** Return to Admin and show the bus moving on the
    map using simulated GPS.
4.  **Employee route discovery:** Switch to Employee, search for a
    locality/stop and show matching routes, stop sequence and bus
    location.
5.  **Alternate bus:** Show another company bus serving the searched
    stop.
6.  **Cab request:** Submit an ad-hoc cab request as Employee.
7.  **Dispatch:** Switch to Admin, approve and assign one of the demo
    cabs and a driver.
8.  **Driver receives assignment:** Switch to Driver and show the new
    cab job.
9.  **Complete trip:** Update cab status through completion.
10. **Reports:** Return to Admin and show the completed trip with
    timestamps and duration.

The demo should tell one connected story. Avoid spending presentation
time on CRUD screens that do not prove the core value.

------------------------------------------------------------------------

## 16. Testing Strategy

### Functional tests

-   Admin can create and edit a route.
-   Route stops preserve the intended order.
-   Admin can create a dated roster entry.
-   Driver sees only their assignments.
-   Driver can start and complete an assigned trip.
-   Simulated location updates appear on the map.
-   Employee can search stops and discover matching routes.
-   Employee can create a cab request.
-   Admin can approve/reject and assign a cab request.
-   Driver receives the cab assignment.
-   Status history is preserved.
-   Reports show correct trip dates and durations.

### Security tests

-   Cross-organization data access is denied.
-   Employee cannot read another employee's private records.
-   Driver cannot read unrelated driver assignments.
-   Role changes cannot be performed by changing frontend state.
-   Service-role secrets are never shipped to the browser.
-   Private storage files require authorization.

### Reliability tests

-   Refreshing the page does not lose persisted state.
-   Realtime reconnects after temporary network loss.
-   Duplicate button clicks do not create duplicate trips or
    assignments.
-   A stale location is clearly indicated.
-   Simulated GPS can be reset for repeatable demo sessions.

------------------------------------------------------------------------

## 17. Demo vs Production Readiness

  -----------------------------------------------------------------------
  Capability              Demo implementation     Production requirement
  ----------------------- ----------------------- -----------------------
  Authentication          Seeded accounts /       Full secure onboarding,
                          controlled demo access  recovery, MFA policy if
                                                  required

  Role switching          Demo-only selector      Server-enforced role
                                                  and permission system

  GPS                     Simulated route         Native background
                          movement / foreground   tracking, offline sync
                          browser GPS             and consent

  ETA                     Basic estimate or       Route matching,
                          planned stop time       traffic-aware routing
                                                  and calibration

  Maps                    OSM-compatible demo     Commercially supported
                          tiles                   map service as needed

  Notifications           In-app realtime updates Push/SMS/email
                                                  providers, delivery
                                                  tracking and
                                                  preferences

  Cab dispatch            Manual assignment       Availability, conflict
                                                  checks and operational
                                                  rules

  Reports                 Basic trip history and  Auditable reports,
                          CSV                     billing and analytics

  Security                RLS baseline and test   Security review,
                          users                   monitoring, incident
                                                  response and
                                                  penetration testing

  Availability            Hosted demo             Backups, recovery,
                                                  monitoring, SLA and
                                                  support

  Mobile                  Responsive web views    Native driver app if
                                                  reliable background GPS
                                                  is required
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 18. Important Product and Engineering Decisions

1.  **One responsive web app first.** Do not build three separate
    applications for the demo.
2.  **Three role experiences.** Admin, Driver and Employee must have
    distinct navigation and permissions.
3.  **Database is domain-based.** Do not reduce the product to four
    generic tables.
4.  **Separate reusable schedules from dated trip assignments.** This is
    essential for rosters and operational history.
5.  **Separate planned trips from actual trips.** A roster entry is not
    proof that a vehicle completed the journey.
6.  **Separate latest vehicle location from location history.** This
    supports live maps without inefficient history queries.
7.  **Preserve assignment history.** Driver and vehicle changes must not
    erase the original assignment.
8.  **Use RLS from the beginning.** Do not postpone tenant isolation
    until after the demo.
9.  **No passenger QR/boarding check-in in current scope.**
10. **Simulated GPS must be visibly identified.** Never present
    simulated location as real tracking.
11. **No exposed service-role key.** All privileged operations remain
    server-side.
12. **Build only the necessary tables in each implementation phase.**
    The logical schema is a roadmap, not a requirement to create 35
    empty tables on day one.

------------------------------------------------------------------------

## 19. Risks and Open Decisions

These decisions should be confirmed with a pilot company before
production:

-   Is transport owned by the company, outsourced, or mixed?
-   Are buses dedicated to routes or assigned dynamically?
-   Can employees board alternate buses freely, or is approval/capacity
    validation required?
-   Are cab requests always admin-approved?
-   Are cabs individual or shared?
-   What is the company's policy for showing driver phone numbers?
-   What location data is collected, who can see it and how long is it
    retained?
-   Which timezone and shift rules apply?
-   Are multiple office sites supported?
-   What are the incident, SOS and emergency escalation procedures?
-   Does the client require Android/iOS native driver apps?
-   Which map provider and notification channels are approved?
-   What are expected concurrent users, active vehicles and GPS update
    frequency?
-   Does the client require deployment in a specific cloud or their own
    infrastructure?

Do not finalize production cost or SLA until these requirements and
expected usage are known.

------------------------------------------------------------------------

## 20. Definition of Demo Completion

The CorpRovia demo is complete when:

-   The app is deployed and accessible through a shareable URL.
-   Admin, Driver and Employee experiences work.
-   Seeded company data is available.
-   Admin can manage the demo fleet, routes and rosters.
-   Driver can start/end a bus trip.
-   Admin can see simulated bus movement.
-   Employee can search stops and discover matching routes.
-   Employee can submit an ad-hoc cab request.
-   Admin can dispatch a cab to a driver.
-   Driver can update the cab trip through completion.
-   Trip history and timestamps appear in reports.
-   Core RLS tests pass for the demo roles.
-   The demo can be reset and replayed reliably.

**Final delivery goal:** A polished, credible corporate transport
operations demo that demonstrates the complete journey from route
planning and bus tracking to employee cab request, dispatch and trip
reporting---without prematurely building every production feature.
