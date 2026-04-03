import { useState, useEffect, useCallback } from 'react'
import { ticketsAPI } from '../api/client'
import { useNavigate } from 'react-router-dom'
import { Search, RefreshCw } from 'lucide-react'

const SEV_COLOR = {
  Critical: 'text-red-400',
  High:     'text-orange-400',
  Medium:   'text-yellow-400',
  Low:      'text-green-400',
}
const STATUS_BADGE = {
  'New':          'bg-blue-900/60 text-blue-300 border border-blue-800',
  'Assigned':     'bg-purple-900/60 text-purple-300 border border-purple-800',
  'In Progress':  'bg-yellow-900/60 text-yellow-300 border border-yellow-800',
  'Pending Info': 'bg-gray-700 text-gray-300 border border-gray-600',
  'Resolved':     'bg-green-900/60 text-green-300 border border-green-800',
  'Closed':       'bg-gray-800 text-gray-500 border border-gray-700',
}
const STATUSES    = ['', 'New', 'Assigned', 'In Progress', 'Pending Info', 'Resolved', 'Closed']
const SEVERITIES  = ['', 'Critical', 'High', 'Medium', 'Low']
const DEPARTMENTS = ['', 'Engineering', 'DevOps', 'Finance', 'HR', 'IT', 'Product', 'Marketing', 'Legal']

export default function TicketList() {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(false)
  const [filters, setFilters] = useState({ status: '', department: '', severity: '', search: '' })
  const nav = useNavigate()

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v))
      const { data } = await ticketsAPI.list(params)
      setTickets(data)
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => { load() }, [load])

  const setFilter = (k) => (e) => setFilters(f => ({ ...f, [k]: e.target.value }))

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-indigo-400">All Tickets</h2>
        <button onClick={load} className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm text-gray-300 transition">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''}/> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6 flex-wrap">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"/>
          <input placeholder="Search tickets..." value={filters.search} onChange={setFilter('search')}
            className="pl-8 pr-3 py-1.5 bg-gray-800 border border-gray-700 rounded-lg text-sm w-52 focus:outline-none focus:border-indigo-500 transition"/>
        </div>
        {[
          { key: 'status',     opts: STATUSES,    label: 'Status'     },
          { key: 'severity',   opts: SEVERITIES,  label: 'Severity'   },
          { key: 'department', opts: DEPARTMENTS, label: 'Department' },
        ].map(s => (
          <select key={s.key} value={filters[s.key]} onChange={setFilter(s.key)}
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-gray-300 focus:outline-none focus:border-indigo-500 transition">
            {s.opts.map(o => <option key={o} value={o}>{o || `All ${s.label}`}</option>)}
          </select>
        ))}
      </div>

      {/* Table header */}
      <div className="grid grid-cols-12 gap-2 px-4 py-2 text-xs font-semibold text-gray-600 uppercase tracking-wide border-b border-gray-800 mb-1">
        <span className="col-span-1">#</span>
        <span className="col-span-4">Title</span>
        <span className="col-span-2">Category / Dept</span>
        <span className="col-span-1">Severity</span>
        <span className="col-span-2">Status</span>
        <span className="col-span-2">Date</span>
      </div>

      {/* Rows */}
      <div className="space-y-1">
        {tickets.map(t => (
          <div key={t.id} onClick={() => nav(`/tickets/${t.id}`)}
            className="grid grid-cols-12 gap-2 px-4 py-3 bg-gray-900 rounded-xl border border-gray-800 hover:border-indigo-700 cursor-pointer transition items-center">
            <span className="col-span-1 text-gray-600 text-sm">#{t.id}</span>
            <div className="col-span-4">
              <p className="text-sm font-medium text-gray-100 truncate">{t.title}</p>
              <p className="text-xs text-gray-600">{t.submitted_by}</p>
              {t.escalated && <span className="text-xs text-red-400">⚠ Escalated</span>}
            </div>
            <div className="col-span-2">
              <p className="text-xs text-indigo-400 font-medium">{t.category}</p>
              <p className="text-xs text-gray-600">{t.department}</p>
            </div>
            <span className={`col-span-1 text-xs font-semibold ${SEV_COLOR[t.severity]}`}>{t.severity}</span>
            <div className="col-span-2">
              <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_BADGE[t.status] || 'bg-gray-700 text-gray-300'}`}>
                {t.status}
              </span>
            </div>
            <span className="col-span-2 text-xs text-gray-600">
              {new Date(t.created_at).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'2-digit' })}
            </span>
          </div>
        ))}
        {!loading && tickets.length === 0 && (
          <div className="text-center py-16 text-gray-600">
            <p className="text-4xl mb-3">📭</p>
            <p>No tickets found matching your filters.</p>
          </div>
        )}
      </div>
      <p className="text-xs text-gray-700 mt-4">{tickets.length} ticket{tickets.length !== 1 ? 's' : ''}</p>
    </div>
  )
}
