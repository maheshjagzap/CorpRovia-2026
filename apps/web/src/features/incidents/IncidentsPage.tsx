import { db, commit } from '@/lib/mock/db'
import { useSession } from '@/lib/session'
import { Badge, Card, Table, fmtDate, fmtTime } from '@/components/ui'

export default function IncidentsPage() {
  useSession()
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-900">Incidents & Exceptions</h1>
      <Card>
        <Table
          headers={['Type', 'Severity', 'Description', 'Vehicle', 'Reported', 'Status', 'Actions']}
          rows={db.incidents.map((i) => {
            const v = db.vehicles.find((x) => x.id === i.vehicle_id)
            return [
              <Badge key="t" status="delayed">{i.incident_type.replace('_', ' ')}</Badge>,
              <span key="s" className={i.severity === 'high' ? 'font-semibold text-red-600' : ''}>{i.severity}</span>,
              <span key="d" className="max-w-md text-xs">{i.description}</span>,
              v?.registration_number ?? '—',
              `${fmtDate(i.reported_at)} ${fmtTime(i.reported_at)}`,
              <Badge key="st" status={i.incident_status === 'resolved' ? 'completed' : 'in_progress'}>{i.incident_status}</Badge>,
              i.incident_status !== 'resolved' ? (
                <button key="a" onClick={() => { i.incident_status = 'resolved'; commit() }}
                  className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100">Mark resolved</button>
              ) : null,
            ]
          })}
          empty="No incidents recorded"
        />
      </Card>
      <Card title="Emergency / SOS">
        <p className="text-xs text-slate-500">SOS and emergency escalation workflows are production scope and require client-approved procedures. The current demo records operational exceptions only.</p>
      </Card>
    </div>
  )
}
