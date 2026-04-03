import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ticketsAPI, employeesAPI } from '../api/client'
import { ArrowLeft, Save, AlertTriangle, CheckCircle2, Clock } from 'lucide-react'

const SEV_BADGE = {
  Critical: 'bg-red-600 text-white',
  High:     'bg-orange-500 text-white',
  Medium:   'bg-yellow-500 text-gray-900',
  Low:      'bg-green-600 text-white',
}
const STATUS_BADGE = {
  'New':          'bg-blue-900 text-blue-300',
  'Assigned':     'bg-purple-900 text-purple-300',
  'In Progress':  'bg-yellow-900 text-yellow-300',
  'Pending Info': 'bg-gray-700 text-gray-300',
  'Resolved':     'bg-green-900 text-green-300',
  'Closed':       'bg-gray-800 text-gray-400',
}
const EVENT_ICON = {
  created:       '🎫',
  status_change: '🔄',
  note:          '📝',
  assignment:    '👤',
  escalation:    '⚠️',
}

export default function TicketDetail() {
  const { id } = useParams()
  const nav    = useNavigate()
  const [ticket, setTicket]       = useState(null)
  const [employees, setEmployees] = useState([])
  const [note, setNote]           = useState('')
  const [newStatus, setNewStatus] = useState('')
  const [newAssignee, setNewAssignee] = useState('')
  const [saving, setSaving]       = useState(false)
  const [feedback, setFeedback]   = useState(null)

  useEffect(() => {
    ticketsAPI.get(id).then(r => {
      setTicket(r.data)
      setNewStatus(r.data.status)
      setFeedback(r.data.auto_response_helpful)
    })
    employeesAPI.list().then(r => setEmployees(r.data))
  }, [id])

  if (!ticket) return <div className="text-gray-500 py-20 text-center">Loading ticket...</div>

  async function save() {
    setSaving(true)
    const payload = {}
    if (newStatus !== ticket.status) payload.status = newStatus
    if (note.trim()) payload.note = note.trim()
    if (newAssignee) payload.assignee_id = parseInt(newAssignee)
    try {
      const { data } = await ticketsAPI.update(id, payload)
      setTicket(data); setNote(''); setNewAssignee('')
    } finally { setSaving(false) }
  }

  async function sendFeedback(helpful) {
    await ticketsAPI.feedback(id, helpful)
    setFeedback(helpful)
  }

  const deptEmployees = employees.filter(e => e.department === ticket.department)

  return (
    <div className="max-w-3xl">
      <button onClick={() => nav('/tickets')}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-300 mb-5 transition">
        <ArrowLeft size={14}/> Back to tickets
      </button>

      {/* Header */}
      <div className="mb-5">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-gray-600 text-sm">#{ticket.id}</span>
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${SEV_BADGE[ticket.severity]}`}>{ticket.severity}</span>
          <span className="px-2.5 py-0.5 rounded-full text-xs bg-indigo-700 text-white">{ticket.category}</span>
          <span className={`px-2.5 py-0.5 rounded-full text-xs ${STATUS_BADGE[ticket.status]}`}>{ticket.status}</span>
          {ticket.escalated && <span className="px-2.5 py-0.5 rounded-full text-xs bg-red-900 text-red-300">⚠ Escalated</span>}
        </div>
        <h2 className="text-xl font-bold text-gray-100">{ticket.title}</h2>
        <p className="text-sm text-gray-500 mt-1">By {ticket.submitted_by} ({ticket.submitted_by_email}) · {new Date(ticket.created_at).toLocaleString()}</p>
      </div>

      {/* Description */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-4">
        <p className="text-xs text-gray-600 uppercase tracking-wide font-semibold mb-2">Original Description</p>
        <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">{ticket.description}</p>
      </div>

      {/* AI Analysis */}
      <div className="bg-gray-900 border border-indigo-900 rounded-xl p-4 mb-4">
        <p className="text-xs text-indigo-500 uppercase tracking-wide font-semibold mb-3">AI Analysis</p>
        <p className="text-sm text-gray-200 mb-3">{ticket.ai_summary}</p>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div><span className="text-gray-600">Sentiment: </span><span className="text-gray-300">{ticket.sentiment}</span></div>
          <div><span className="text-gray-600">Confidence: </span><span className="text-indigo-400 font-semibold">{ticket.confidence_score}%</span></div>
          <div><span className="text-gray-600">Dept: </span><span className="text-gray-300">{ticket.department}</span></div>
          <div><span className="text-gray-600">ETA: </span><span className="text-cyan-400">{ticket.estimated_resolution_hours}h</span></div>
          <div><span className="text-gray-600">Assignee: </span><span className="text-gray-300">{ticket.assignee?.name || 'Unassigned'} {ticket.assignee ? `(${ticket.assignee.role})` : ''}</span></div>
          <div><span className="text-gray-600">Resolution: </span><span className="text-gray-300">{ticket.resolution_path}</span></div>
        </div>
      </div>

      {/* Auto-response */}
      {ticket.auto_response && (
        <div className="bg-green-950 border border-green-800 rounded-xl p-4 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 size={15} className="text-green-400"/>
            <span className="text-green-400 text-sm font-semibold">Auto-response sent to user</span>
          </div>
          <p className="text-sm text-gray-200 leading-relaxed">{ticket.auto_response}</p>
          {feedback === null ? (
            <div className="mt-3 flex items-center gap-3">
              <span className="text-xs text-gray-500">Was this helpful?</span>
              <button onClick={() => sendFeedback(true)} className="px-3 py-1 bg-green-800 hover:bg-green-700 rounded text-xs transition">👍 Yes</button>
              <button onClick={() => sendFeedback(false)} className="px-3 py-1 bg-red-900 hover:bg-red-800 rounded text-xs transition">👎 No</button>
            </div>
          ) : (
            <p className="text-xs text-gray-500 mt-2">Feedback recorded: {feedback ? '👍 Helpful' : '👎 Not helpful'}</p>
          )}
        </div>
      )}

      {/* Update panel */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-4">
        <p className="text-xs text-gray-600 uppercase tracking-wide font-semibold mb-3">Update Ticket</p>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Status</label>
            <select value={newStatus} onChange={e => setNewStatus(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500 transition">
              {['New','Assigned','In Progress','Pending Info','Resolved','Closed'].map(s =>
                <option key={s} value={s}>{s}</option>
              )}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Reassign to</label>
            <select value={newAssignee} onChange={e => setNewAssignee(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500 transition">
              <option value="">— Keep current —</option>
              {deptEmployees.map(e => (
                <option key={e.id} value={e.id}>{e.name} ({e.availability}, load: {e.current_load})</option>
              ))}
            </select>
          </div>
        </div>
        <textarea value={note} onChange={e => setNote(e.target.value)} rows={2}
          placeholder="Add an internal note or request more info..."
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm mb-3 focus:outline-none focus:border-indigo-500 transition resize-none"/>
        <button onClick={save} disabled={saving}
          className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-700 rounded-lg text-sm font-medium transition">
          <Save size={14}/> {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* Timeline */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-600 uppercase tracking-wide font-semibold mb-4">
          <Clock size={12} className="inline mr-1"/>Timeline
        </p>
        <div className="space-y-3">
          {ticket.timeline?.map((e, i) => (
            <div key={e.id} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span className="text-base">{EVENT_ICON[e.event_type] || '•'}</span>
                {i < ticket.timeline.length - 1 && (
                  <div className="w-px flex-1 bg-gray-800 mt-1 mb-0"/>
                )}
              </div>
              <div className="pb-3">
                <p className="text-sm text-gray-200">{e.description}</p>
                <p className="text-xs text-gray-600 mt-0.5">{e.created_by} · {new Date(e.created_at).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
