// Nav configs — plain data, no JSX.
// Kept separate so React Fast Refresh doesn't reject Shell.tsx.

export const adminNav = [
  { to: '/admin',              label: 'Dashboard',      end: true },
  { to: '/admin/live',         label: 'Live Map' },
  { to: '/admin/vehicles',     label: 'Fleet' },
  { to: '/admin/drivers',      label: 'Drivers' },
  { to: '/admin/employees',    label: 'Employees' },
  { to: '/admin/routes',       label: 'Routes' },
  { to: '/admin/roster',       label: 'Roster' },
  { to: '/admin/cab-requests', label: 'Cab Requests' },
  { to: '/admin/trips',        label: 'Reports' },
  { to: '/admin/incidents',    label: 'Incidents' },
]

export const driverNav = [
  { to: '/driver',         label: "Today's Jobs", end: true },
  { to: '/driver/report',  label: 'My Report' },
]

export const employeeNav = [
  { to: '/employee',              label: 'Home',          end: true },
  { to: '/employee/routes',       label: 'Find a Bus' },
  { to: '/employee/commute',      label: 'My Commute' },
  { to: '/employee/cab',          label: 'Request a Cab' },
  { to: '/employee/notifications',label: 'Notifications' },
]
