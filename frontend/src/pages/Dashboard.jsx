import { useEffect, useState } from 'react'
import { analyticsAPI } from '../api/client'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'
import { RefreshCw } from 'lucide-react'

const COLORS = ['#6366f1','#22d3ee','#f59e0b','#10b981','#ef4444','#8b5cf6','#ec4899','#84cc16']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm">
      <p className="text-gray-300">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name || p.dataKey}: {p.value}</p>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const [summary,  setSummary]  = useState(null)
  const [deptLoad, setDeptLoad] = useState([])
  const [avgRes,   setAvgRes]   = useState([])
  const [topCats,  setTopCats]  = useState([])
  const [loading,  setLoading]  = useState(false)

  async function load() {
    setLoading(true)
    try {
      const [s, d, a, t] = await Promise.all([
        analyticsAPI.summary(),
        analyticsAPI.deptLoad(),
        analyticsAPI.avgResolution(),
        analyticsAPI.topCategories(),
      ])
      setSummary(s.data); setDeptLoad(d.data); setAvgRes(a.data); setTopCats(t.data)
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  if (!summary) return <div className="text-gray-500 py-20 text-center">Loading analytics...</div>

  const statCards = [
    { label: 'Total Tickets',       value: summary.total,           color: 'text-white',      bg: 'border-gray-700' },
    { label: 'Open',                value: summary.open,            color: 'text-yellow-400', bg: 'border-yellow-900' },
    { label: 'Resolved',            value: summary.resolved,        color: 'text-green-400',  bg: 'border-green-900' },
    { label: 'Auto-Resolved',       value: summary.auto_resolved,   color: 'text-indigo-400', bg: 'border-indigo-900' },
    { label: 'Escalated',           value: summary.escalated,       color: 'text-red-400',    bg: 'border-red-900' },
    { label: 'AI Success Rate',     value: `${summary.auto_success_rate}%`, color: 'text-cyan-400', bg: 'border-cyan-900' },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-indigo-400">Analytics Dashboard</h2>
        <button onClick={load} className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm text-gray-300 transition">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''}/> Refresh
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {statCards.map(c => (
          <div key={c.label} className={`bg-gray-900 border ${c.bg} rounded-2xl p-5`}>
            <p className="text-gray-500 text-sm mb-1">{c.label}</p>
            <p className={`text-4xl font-bold ${c.color}`}>{c.value}</p>
          </div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-2 gap-5 mb-5">
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <p className="text-sm font-semibold text-gray-400 mb-4">Open Tickets by Department</p>
          {deptLoad.length ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={deptLoad} margin={{ left: -20 }}>
                <XAxis dataKey="department" tick={{ fill:'#6b7280', fontSize:11 }} tickLine={false}/>
                <YAxis tick={{ fill:'#6b7280', fontSize:11 }} axisLine={false} tickLine={false}/>
                <Tooltip content={<CustomTooltip/>}/>
                <Bar dataKey="count" fill="#6366f1" radius={[4,4,0,0]} name="Open tickets"/>
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-600 text-sm text-center py-16">No open tickets</p>}
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <p className="text-sm font-semibold text-gray-400 mb-4">Top Categories This Week</p>
          {topCats.length ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={topCats} dataKey="count" nameKey="category"
                  cx="50%" cy="50%" outerRadius={75} paddingAngle={3}>
                  {topCats.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
                </Pie>
                <Tooltip content={<CustomTooltip/>}/>
                <Legend iconType="circle" iconSize={8}
                  formatter={(v) => <span style={{color:'#9ca3af', fontSize:12}}>{v}</span>}/>
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-600 text-sm text-center py-16">No ticket data this week</p>}
        </div>
      </div>

      {/* Chart row 2 */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
        <p className="text-sm font-semibold text-gray-400 mb-4">Average Resolution Time by Department (hours)</p>
        {avgRes.length ? (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={avgRes} margin={{ left: -20 }}>
              <XAxis dataKey="department" tick={{ fill:'#6b7280', fontSize:11 }} tickLine={false}/>
              <YAxis tick={{ fill:'#6b7280', fontSize:11 }} axisLine={false} tickLine={false}/>
              <Tooltip content={<CustomTooltip/>}/>
              <Bar dataKey="avg_hours" fill="#22d3ee" radius={[4,4,0,0]} name="Avg hours"/>
            </BarChart>
          </ResponsiveContainer>
        ) : <p className="text-gray-600 text-sm text-center py-16">No resolved tickets yet</p>}
      </div>
    </div>
  )
}
