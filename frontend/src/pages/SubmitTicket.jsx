import { useState } from 'react'
import { ticketsAPI } from '../api/client'
import { useNavigate } from 'react-router-dom'
import { Loader2, CheckCircle2, AlertTriangle } from 'lucide-react'

const SEV_COLOR = {
  Critical: 'bg-red-600 text-white',
  High:     'bg-orange-500 text-white',
  Medium:   'bg-yellow-500 text-gray-900',
  Low:      'bg-green-600 text-white',
}
const SENT_EMOJI = { Frustrated: '😤', Neutral: '😐', Polite: '😊' }
const CAT_COLOR  = 'bg-indigo-700 text-white'

export default function SubmitTicket() {
  const [form, setForm] = useState({ title: '', description: '', submitted_by: '', submitted_by_email: '' })
  const [loading, setLoading] = useState(false)
  const [result, setResult]   = useState(null)
  const [error, setError]     = useState(null)
  const [feedback, setFeedback] = useState(null)
  const nav = useNavigate()

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true); setError(null)
    try {
      const { data } = await ticketsAPI.create(form)
      setResult(data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong. Check your API key and backend.')
    } finally {
      setLoading(false)
    }
  }

  async function sendFeedback(helpful) {
    await ticketsAPI.feedback(result.id, helpful)
    setFeedback(helpful)
  }

  function reset() {
    setResult(null); setFeedback(null)
    setForm({ title: '', description: '', submitted_by: '', submitted_by_email: '' })
  }

  if (result) return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-indigo-400">Ticket #{result.id} Submitted</h2>

      <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 space-y-5">
        {/* Badges */}
        <div className="flex gap-2 flex-wrap">
          <span className={`px-3 py-1 rounded-full text-xs font-bold ${SEV_COLOR[result.severity]}`}>{result.severity}</span>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${CAT_COLOR}`}>{result.category}</span>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-700 text-gray-200">{result.status}</span>
          {result.sentiment && <span className="text-sm">{SENT_EMOJI[result.sentiment]} {result.sentiment}</span>}
          {result.escalated && <span className="px-3 py-1 rounded-full text-xs bg-red-900 text-red-300">⚠ Escalated</span>}
        </div>

        {/* AI analysis row */}
        <div className="bg-gray-800 rounded-xl p-4 space-y-1">
          <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-2">AI Analysis</p>
          <p className="text-sm text-gray-200">{result.ai_summary}</p>
          <div className="flex gap-4 mt-2 text-xs text-gray-500">
            <span>Confidence: <span className="text-indigo-400 font-semibold">{result.confidence_score}%</span></span>
            <span>ETA: <span className="text-cyan-400 font-semibold">{result.estimated_resolution_hours}h</span></span>
            <span>Dept: <span className="text-gray-300">{result.department}</span></span>
          </div>
        </div>

        {/* Auto-resolved */}
        {result.resolution_path === 'auto' && result.auto_response && (
          <div className="bg-green-950 border border-green-800 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 size={16} className="text-green-400"/>
              <span className="text-green-400 font-semibold text-sm">Auto-resolved by AI</span>
            </div>
            <p className="text-gray-200 text-sm leading-relaxed">{result.auto_response}</p>
            {feedback === null ? (
              <div className="mt-4 flex items-center gap-3">
                <span className="text-sm text-gray-400">Was this helpful?</span>
                <button onClick={() => sendFeedback(true)}
                  className="px-3 py-1 bg-green-700 hover:bg-green-600 rounded-lg text-sm transition">👍 Yes</button>
                <button onClick={() => sendFeedback(false)}
                  className="px-3 py-1 bg-red-900 hover:bg-red-800 rounded-lg text-sm transition">👎 No</button>
              </div>
            ) : (
              <p className="mt-3 text-sm text-gray-400">Thanks for your feedback! {feedback ? '👍' : '👎'}</p>
            )}
          </div>
        )}

        {/* Assigned */}
        {result.resolution_path === 'assign' && (
          <div className="bg-blue-950 border border-blue-900 rounded-xl p-4 text-sm space-y-1">
            <p className="text-blue-400 font-semibold mb-1">Assigned to human agent</p>
            <p className="text-gray-300">Assignee: <span className="text-white font-medium">{result.assignee?.name || 'Pending assignment'}</span></p>
            <p className="text-gray-400">Department: {result.department}</p>
            <p className="text-gray-400">Estimated resolution: {result.estimated_resolution_hours}h</p>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button onClick={reset}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-medium transition">
            Submit Another
          </button>
          <button onClick={() => nav(`/tickets/${result.id}`)}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition">
            View Ticket
          </button>
          <button onClick={() => nav('/tickets')}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition">
            All Tickets
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-2 text-indigo-400">Submit a Support Ticket</h2>
      <p className="text-gray-500 text-sm mb-6">AI will analyze your issue and either resolve it instantly or route it to the right team.</p>

      <form onSubmit={handleSubmit} className="bg-gray-900 rounded-2xl p-6 border border-gray-800 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Your Name</label>
            <input required value={form.submitted_by} onChange={set('submitted_by')}
              placeholder="Ravi Kumar"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 transition"/>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Email</label>
            <input required type="email" value={form.submitted_by_email} onChange={set('submitted_by_email')}
              placeholder="ravi@company.com"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 transition"/>
          </div>
        </div>
        <div>
          <label className="block text-sm text-gray-400 mb-1">Issue Title</label>
          <input required value={form.title} onChange={set('title')}
            placeholder="Brief description of the problem"
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 transition"/>
        </div>
        <div>
          <label className="block text-sm text-gray-400 mb-1">Description</label>
          <textarea required rows={5} value={form.description} onChange={set('description')}
            placeholder="Describe your issue in detail — the more context you provide, the better the AI can help."
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 transition resize-none"/>
        </div>
        {error && (
          <div className="flex items-start gap-2 bg-red-950 border border-red-800 rounded-lg p-3 text-red-300 text-sm">
            <AlertTriangle size={16} className="mt-0.5 shrink-0"/>
            <span>{error}</span>
          </div>
        )}
        <button type="submit" disabled={loading}
          className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-lg font-semibold text-sm transition flex items-center justify-center gap-2">
          {loading ? (<><Loader2 size={16} className="animate-spin"/> Analyzing with AI...</>) : '🚀 Submit Ticket'}
        </button>
      </form>
    </div>
  )
}
