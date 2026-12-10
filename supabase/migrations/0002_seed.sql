-- ============================================================================
-- CorpRovia — Demo seed data (migration 2 of 2)
-- Fictional data only: NovaCorp Technologies (Pune, India).
-- ============================================================================

-- Demo organization -----------------------------------------------------------
insert into organizations (id, name, slug, legal_name, timezone, primary_contact_name, primary_contact_email, primary_contact_phone, address)
values ('11111111-1111-1111-1111-111111111111',
        'NovaCorp Technologies', 'novacorp', 'NovaCorp Technologies Pvt Ltd', 'Asia/Kolkata',
        'Anita Deshmukh', 'transport@novacorp.example.com', '+91 90000 90000',
        'NovaCorp Tower, Hinjewadi Phase 2, Pune 411057');

insert into organization_settings (organization_id, employee_can_view_driver_phone, cab_request_approval_required, location_update_interval_seconds)
values ('11111111-1111-1111-1111-111111111111', true, true, 30);

insert into offices (organization_id, name, code, address, latitude, longitude)
values ('11111111-1111-1111-1111-111111111111', 'Hinjewadi HQ', 'HQ1',
        'NovaCorp Tower, Hinjewadi Phase 2, Pune', 18.593300, 73.728200);

-- Vehicle types ----------------------------------------------------------------
insert into vehicle_types (id, organization_id, name, category, default_capacity) values
  ('vt-bus-45', '11111111-1111-1111-1111-111111111111', 'Standard Bus', 'bus', 45),
  ('vt-bus-35', '11111111-1111-1111-1111-111111111111', 'Mini Bus', 'mini_bus', 35),
  ('vt-cab-sedan', '11111111-1111-1111-1111-111111111111', 'Sedan Cab', 'sedan', 4);

-- Vendor for cabs ---------------------------------------------------------------
insert into transport_vendors (organization_id, name, vendor_code, contact_name, contact_phone, contact_email)
values ('11111111-1111-1111-1111-111111111111', 'CityMove Cabs', 'VND-001', 'Farhan Qureshi', '+91 90000 30000', 'ops@citymove.example.com');

-- Drivers ------------------------------------------------------------------------
insert into drivers (id, organization_id, driver_code, first_name, last_name, phone, license_number, license_expiry_date, availability_status) values
  ('driver-1', '11111111-1111-1111-1111-111111111111', 'DRV-001', 'Ramesh', 'Patil',   '+91 90000 10001', 'MH0120190001234', '2027-06-30', 'available'),
  ('driver-2', '11111111-1111-1111-1111-111111111111', 'DRV-002', 'Suresh', 'Jadhav',  '+91 90000 10002', 'MH0120190005678', '2026-12-31', 'available'),
  ('driver-3', '11111111-1111-1111-1111-111111111111', 'DRV-003', 'Ganesh', 'More',    '+91 90000 10003', 'MH0120190009012', '2028-03-31', 'available'),
  ('driver-4', '11111111-1111-1111-1111-111111111111', 'DRV-004', 'Imran',  'Sheikh',  '+91 90000 10004', 'MH0120190003456', '2027-09-30', 'available'),
  ('driver-5', '11111111-1111-1111-1111-111111111111', 'DRV-005', 'Vijay',  'Kamble', '+91 90000 10005', 'MH0120190007890', '2026-11-30', 'available');

-- Vehicles -----------------------------------------------------------------------
insert into vehicles (id, organization_id, vehicle_type_id, registration_number, make, model, color, seat_capacity, ownership_type, operational_status) values
  ('vehicle-1', '11111111-1111-1111-1111-111111111111', 'vt-bus-45',    'MH 12 AB 1001', 'Tata',   'Starbus Ultra', 'White',  45, 'owned',  'available'),
  ('vehicle-2', '11111111-1111-1111-1111-111111111111', 'vt-bus-45',    'MH 12 AB 1002', 'Tata',   'Starbus Ultra', 'White',  45, 'owned',  'available'),
  ('vehicle-3', '11111111-1111-1111-1111-111111111111', 'vt-bus-35',    'MH 12 AB 1003', 'Eicher', 'Skyline Pro',   'Blue',   35, 'owned',  'available'),
  ('vehicle-4', '11111111-1111-1111-1111-111111111111', 'vt-cab-sedan', 'MH 12 CD 2001', 'Maruti', 'Dzire',        'Silver', 4,  'vendor', 'available'),
  ('vehicle-5', '11111111-1111-1111-1111-111111111111', 'vt-cab-sedan', 'MH 12 CD 2002', 'Toyota', 'Etios',        'Grey',   4,  'vendor', 'available');

update vehicles set vendor_id = (select id from transport_vendors where organization_id = '11111111-1111-1111-1111-111111111111' limit 1)
where vehicle_type_id = 'vt-cab-sedan';

-- Stops ---------------------------------------------------------------------------
insert into stops (id, organization_id, name, address, locality, latitude, longitude) values
  ('stop-1',  '11111111-1111-1111-1111-111111111111', 'Kothrud Depot',     'Kothrud, Pune',      'Kothrud',     18.507400, 73.807700),
  ('stop-2',  '11111111-1111-1111-1111-111111111111', 'Warje Bridge',      'Warje, Pune',        'Warje',       18.483100, 73.810300),
  ('stop-3',  '11111111-1111-1111-1111-111111111111', 'Karve Nagar',       'Karve Nagar, Pune',  'Karve Nagar', 18.489900, 73.823100),
  ('stop-4',  '11111111-1111-1111-1111-111111111111', 'E-Square',         'Shivajinagar, Pune', 'Shivajinagar',18.523600, 73.847900),
  ('stop-5',  '11111111-1111-1111-1111-111111111111', 'Hinjewadi Phase 1','Hinjewadi, Pune',   'Hinjewadi',   18.591300, 73.738900),
  ('stop-6',  '11111111-1111-1111-1111-111111111111', 'Wakad Bridge',     'Wakad, Pune',        'Wakad',       18.599300, 73.763200),
  ('stop-7',  '11111111-1111-1111-1111-111111111111', 'Baner Road',       'Baner, Pune',        'Baner',       18.564200, 73.776900),
  ('stop-8',  '11111111-1111-1111-1111-111111111111', 'Aundh',            'Aundh, Pune',        'Aundh',       18.564200, 73.807700),
  ('stop-9',  '11111111-1111-1111-1111-111111111111', 'Pimpri Chowk',     'Pimpri, Pune',       'Pimpri',      18.629800, 73.799700),
  ('stop-10', '11111111-1111-1111-1111-111111111111', 'Hinjewadi Phase 2 (Office)', 'Hinjewadi Phase 2, Pune', 'Hinjewadi', 18.593300, 73.728200),
  ('stop-11', '11111111-1111-1111-1111-111111111111', 'Swargate',         'Swargate, Pune',     'Swargate',    18.501000, 73.857800),
  ('stop-12', '11111111-1111-1111-1111-111111111111', 'Katraj',           'Katraj, Pune',       'Katraj',      18.457500, 73.860200);

-- Routes --------------------------------------------------------------------------
insert into routes (id, organization_id, route_code, name, direction, route_color) values
  ('route-1', '11111111-1111-1111-1111-111111111111', 'R-01', 'Kothrud – Hinjewadi Express',       'inbound',  '#0f5c4c'),
  ('route-2', '11111111-1111-1111-1111-111111111111', 'R-02', 'Swargate – Hinjewadi via Baner',    'inbound',  '#2563eb'),
  ('route-3', '11111111-1111-1111-1111-111111111111', 'R-03', 'Pimpri – Hinjewadi Shuttle',        'inbound',  '#d97706');

insert into route_stops (organization_id, route_id, stop_id, stop_sequence, planned_arrival_offset_minutes) values
  ('11111111-1111-1111-1111-111111111111', 'route-1', 'stop-1',  1, 0),
  ('11111111-1111-1111-1111-111111111111', 'route-1', 'stop-2',  2, 8),
  ('11111111-1111-1111-1111-111111111111', 'route-1', 'stop-3',  3, 14),
  ('11111111-1111-1111-1111-111111111111', 'route-1', 'stop-6',  4, 24),
  ('11111111-1111-1111-1111-111111111111', 'route-1', 'stop-10', 5, 38),
  ('11111111-1111-1111-1111-111111111111', 'route-2', 'stop-11', 1, 0),
  ('11111111-1111-1111-1111-111111111111', 'route-2', 'stop-12', 2, 7),
  ('11111111-1111-1111-1111-111111111111', 'route-2', 'stop-4',  3, 18),
  ('11111111-1111-1111-1111-111111111111', 'route-2', 'stop-7',  4, 32),
  ('11111111-1111-1111-1111-111111111111', 'route-2', 'stop-5',  5, 44),
  ('11111111-1111-1111-1111-111111111111', 'route-2', 'stop-10', 6, 52),
  ('11111111-1111-1111-1111-111111111111', 'route-3', 'stop-9',  1, 0),
  ('11111111-1111-1111-1111-111111111111', 'route-3', 'stop-8',  2, 12),
  ('11111111-1111-1111-1111-111111111111', 'route-3', 'stop-7',  3, 20),
  ('11111111-1111-1111-1111-111111111111', 'route-3', 'stop-6',  4, 30),
  ('11111111-1111-1111-1111-111111111111', 'route-3', 'stop-10', 5, 40);

-- Schedules (weekdays) -------------------------------------------------------------
insert into service_schedules (id, organization_id, route_id, schedule_name, service_type, departure_time, operating_days) values
  ('sch-1', '11111111-1111-1111-1111-111111111111', 'route-1', 'Morning Pickup R-01', 'bus', '08:00', '{1,2,3,4,5}'),
  ('sch-2', '11111111-1111-1111-1111-111111111111', 'route-2', 'Morning Pickup R-02', 'bus', '07:30', '{1,2,3,4,5}'),
  ('sch-3', '11111111-1111-1111-1111-111111111111', 'route-3', 'Morning Pickup R-03', 'bus', '07:15', '{1,2,3,4,5}'),
  ('sch-4', '11111111-1111-1111-1111-111111111111', 'route-1', 'Evening Drop R-01',   'bus', '17:45', '{1,2,3,4,5}'),
  ('sch-5', '11111111-1111-1111-1111-111111111111', 'route-2', 'Evening Drop R-02',   'bus', '18:00', '{1,2,3,4,5}');

-- Scheduled trips for today and tomorrow --------------------------------------------
-- (dates are generated relative to run date)
insert into scheduled_trips (organization_id, service_schedule_id, route_id, service_date, planned_start_at, planned_end_at, vehicle_id, driver_id, assignment_status)
select '11111111-1111-1111-1111-111111111111', 'sch-1', 'route-1', current_date,
       (current_date::timestamp + interval '8 hour'),  (current_date::timestamp + interval '9 hour 5 min'),
       'vehicle-1', 'driver-1', 'assigned'
union all
select '11111111-1111-1111-1111-111111111111', 'sch-2', 'route-2', current_date,
       (current_date::timestamp + interval '7 hour 30 min'), (current_date::timestamp + interval '8 hour 45 min'),
       'vehicle-2', 'driver-2', 'assigned'
union all
select '11111111-1111-1111-1111-111111111111', 'sch-3', 'route-3', current_date,
       (current_date::timestamp + interval '7 hour 15 min'), (current_date::timestamp + interval '8 hour 20 min'),
       'vehicle-3', 'driver-3', 'assigned'
union all
select '11111111-1111-1111-1111-111111111111', 'sch-4', 'route-1', current_date,
       (current_date::timestamp + interval '17 hour 45 min'), (current_date::timestamp + interval '18 hour 50 min'),
       'vehicle-1', 'driver-1', 'scheduled'
union all
select '11111111-1111-1111-1111-111111111111', 'sch-5', 'route-2', current_date,
       (current_date::timestamp + interval '18 hour'), (current_date::timestamp + interval '19 hour 15 min'),
       'vehicle-2', 'driver-2', 'scheduled'
union all
select '11111111-1111-1111-1111-111111111111', 'sch-1', 'route-1', current_date + 1,
       ((current_date + 1)::timestamp + interval '8 hour'), ((current_date + 1)::timestamp + interval '9 hour 5 min'),
       'vehicle-1', 'driver-1', 'scheduled';

-- Employees ------------------------------------------------------------------------
insert into employees (organization_id, employee_code, first_name, last_name, email, phone, department, office_id) values
  ('11111111-1111-1111-1111-111111111111','EMP1001','Amit','Sharma','amit.sharma@novacorp.example.com','+91 98200 20001','Engineering',(select id from offices where code='HQ1')),
  ('11111111-1111-1111-1111-111111111111','EMP1002','Priya','Deshpande','priya.deshpande@novacorp.example.com','+91 98200 20002','Engineering',(select id from offices where code='HQ1')),
  ('11111111-1111-1111-1111-111111111111','EMP1003','Rahul','Kulkarni','rahul.kulkarni@novacorp.example.com','+91 98200 20003','Finance',(select id from offices where code='HQ1')),
  ('11111111-1111-1111-1111-111111111111','EMP1004','Sneha','Joshi','sneha.joshi@novacorp.example.com','+91 98200 20004','HR',(select id from offices where code='HQ1')),
  ('11111111-1111-1111-1111-111111111111','EMP1005','Vikram','Rane','vikram.rane@novacorp.example.com','+91 98200 20005','Operations',(select id from offices where code='HQ1')),
  ('11111111-1111-1111-1111-111111111111','EMP1006','Anjali','Kulkarni','anjali.kulkarni@novacorp.example.com','+91 98200 20006','QA',(select id from offices where code='HQ1')),
  ('11111111-1111-1111-1111-111111111111','EMP1007','Karan','Bhosale','karan.bhosale@novacorp.example.com','+91 98200 20007','Engineering',(select id from offices where code='HQ1')),
  ('11111111-1111-1111-1111-111111111111','EMP1008','Neha','Naik','neha.naik@novacorp.example.com','+91 98200 20008','Finance',(select id from offices where code='HQ1')),
  ('11111111-1111-1111-1111-111111111111','EMP1009','Rohit','Kulkarni','rohit.kulkarni@novacorp.example.com','+91 98200 20009','QA',(select id from offices where code='HQ1')),
  ('11111111-1111-1111-1111-111111111111','EMP1010','Pooja','Patil','pooja.patil@novacorp.example.com','+91 98200 20010','HR',(select id from offices where code='HQ1')),
  ('11111111-1111-1111-1111-111111111111','EMP1011','Sandeep','Gokhale','sandeep.gokhale@novacorp.example.com','+91 98200 20011','Operations',(select id from offices where code='HQ1')),
  ('11111111-1111-1111-1111-111111111111','EMP1012','Meera','Bapat','meera.bapat@novacorp.example.com','+91 98200 20012','Engineering',(select id from offices where code='HQ1')),
  ('11111111-1111-1111-1111-111111111111','EMP1013','Arjun','Thite','arjun.thite@novacorp.example.com','+91 98200 20013','QA',(select id from offices where code='HQ1')),
  ('11111111-1111-1111-1111-111111111111','EMP1014','Divya','Godse','divya.godse@novacorp.example.com','+91 98200 20014','Finance',(select id from offices where code='HQ1')),
  ('11111111-1111-1111-1111-111111111111','EMP1015','Siddharth','Lele','siddharth.lele@novacorp.example.com','+91 98200 20015','Engineering',(select id from offices where code='HQ1'));

-- Employee commute assignments
insert into employee_service_assignments (organization_id, employee_id, service_schedule_id, pickup_stop_id, drop_stop_id)
select '11111111-1111-1111-1111-111111111111', e.id, 'sch-1',
       (select id from stops where name='Kothrud Depot'), (select id from stops where name like 'Hinjewadi Phase 2%')
from employees e where e.employee_code='EMP1001'
union all
select '11111111-1111-1111-1111-111111111111', e.id, 'sch-1',
       (select id from stops where name='Warje Bridge'), (select id from stops where name like 'Hinjewadi Phase 2%')
from employees e where e.employee_code='EMP1002'
union all
select '11111111-1111-1111-1111-111111111111', e.id, 'sch-2',
       (select id from stops where name='Swargate'), (select id from stops where name like 'Hinjewadi Phase 2%')
from employees e where e.employee_code='EMP1003'
union all
select '11111111-1111-1111-1111-111111111111', e.id, 'sch-1',
       (select id from stops where name='Karve Nagar'), (select id from stops where name like 'Hinjewadi Phase 2%')
from employees e where e.employee_code='EMP1004';

-- Cab requests (varied statuses) -----------------------------------------------------
insert into cab_requests (organization_id, employee_id, pickup_address, drop_address, requested_pickup_at, request_reason, request_status)
select '11111111-1111-1111-1111-111111111111', e.id,
       'Hinjewadi Phase 2, Gate 3', 'Kothrud, Pune',
       (current_date::timestamp + interval '20 hour 30 min'), 'Late shift drop', 'pending'
from employees e where e.employee_code='EMP1003'
union all
select '11111111-1111-1111-1111-111111111111', e.id,
       'Baner Road, Pune', 'Swargate, Pune',
       (current_date::timestamp + interval '16 hour'), 'Client visit equipment return', 'pending'
from employees e where e.employee_code='EMP1005'
union all
select '11111111-1111-1111-1111-111111111111', e.id,
       'E-Square, Shivajinagar', 'Wakad, Pune',
       (current_date::timestamp + interval '12 hour 30 min'), 'Medical appointment', 'approved'
from employees e where e.employee_code='EMP1008';

-- Completed bus trip from yesterday (for reports) --------------------------------------
insert into trips (organization_id, scheduled_trip_id, trip_type, route_id, vehicle_id, driver_id, trip_status,
                   planned_start_at, actual_start_at, planned_end_at, actual_end_at,
                   start_latitude, start_longitude, end_latitude, end_longitude, is_location_simulated)
select '11111111-1111-1111-1111-111111111111', null, 'bus', 'route-1', 'vehicle-1', 'driver-1', 'completed',
       (now() - interval '1 day' - interval '15 hour'), (now() - interval '1 day' - interval '14 hour 56 min'),
       (now() - interval '1 day' - interval '14 hour'), (now() - interval '1 day' - interval '13 hour 53 min'),
       18.507400, 73.807700, 18.593300, 73.728200, true;

insert into trip_status_history (organization_id, trip_id, old_status, new_status, changed_by, note, changed_at)
select '11111111-1111-1111-1111-111111111111', t.id, 'not_started', 'in_progress', null, 'Trip started at depot', t.actual_start_at
from trips t where t.trip_type='bus'
union all
select '11111111-1111-1111-1111-111111111111', t.id, 'in_progress', 'completed', null, 'Arrived at office', t.actual_end_at
from trips t where t.trip_type='bus';

-- Open incident ------------------------------------------------------------------------
insert into transport_incidents (organization_id, vehicle_id, incident_type, severity, description, incident_status, reported_at)
values ('11111111-1111-1111-1111-111111111111', 'vehicle-3', 'breakdown', 'medium',
        'Air pressure warning reported on evening run; vehicle under inspection.', 'open', now() - interval '16 hour');
