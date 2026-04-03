import { useEffect, useState } from 'react'
import { employeesAPI } from '../api/client'
import { UserPlus, Trash2, Edit3, Check, X } from 'lucide-react'

const AVAIL_COLOR = {
  Available: 'bg-green-900/60 text-green-400 border border-green-800',
  Busy:      'bg-yellow-900/60 text-yellow-400 border border-yellow-800',
  'On Leave':'bg-gray-800 text-gray-500 border border-gray-700',
}
const DEPARTMENTS = ['Engineering','DevOps','Finance','HR','IT','Product','Marketing','Legal']

const EMPTY = { name:'', email:'', department:'Engineering', role:'', skill_tags:'', availability:'Available' }

export default function Employees() {
  const [employees, setEmployees]   = useState([])
  const [showForm, setShowForm]     = useState(false)
  const [form, setForm]             = useState(EMPTY)
  const [editId, setEditId]         = useState(null)
  const [editAvail, setEditAvail]   = useState('')

  const load = () => employeesAPI.list().then(r => setEmployees(r.data))
  useEffect(() => { load() }, [])

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  async function handleAdd(e) {
    e.preventDefault()
    await employeesAPI.create(form)
    setShowForm(false); setForm(EMPTY); load()
  }

  async function saveAvail(id) {
    await employeesAPI.update(id, { availability: editAvail })
    setEditId(null); load()
  }

  async function deactivate(id) {
    if (!confirm('Deactivate this employee?')) return
    await employeesAPI.deactivate(id); load()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-indigo-400">Employee Directory</h2>
          <p className="text-sm text-gray-600 mt-0.5">{employees.length} active employees</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-medium transition">
          <UserPlus size={15}/> Add Employee
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <form onSubmit={handleAdd}
          className="bg-gray-900 border border-indigo-900 rounded-2xl p-5 mb-6 grid grid-cols-3 gap-3">
          <p className="col-span-3 text-sm font-semibold text-indigo-400 mb-1">New Employee</p>
          {[
            { k:'name',       placeholder:'Full Name',           required:true  },
            { k:'email',      placeholder:'Email address',       required:true  },
            { k:'role',       placeholder:'Job title / Role',    required:true  },
            { k:'skill_tags', placeholder:'Skills (comma sep.)', required:false },
          ].map(f => (
            <input key={f.k} required={f.required} placeholder={f.placeholder}
              value={form[f.k]} onChange={set(f.k)}
              className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 transition"/>
          ))}
          <select value={form.department} onChange={set('department')}
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
            {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
          </select>
          <select value={form.availability} onChange={set('availability')}
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
            {['Available','Busy','On Leave'].map(a => <option key={a}>{a}</option>)}
          </select>
          <div className="col-span-3 flex gap-2">
            <button type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-medium transition">
              Add Employee
            </button>
            <button type="button" onClick={() => { setShowForm(false); setForm(EMPTY) }}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Employee cards */}
      <div className="grid grid-cols-2 gap-4">
        {employees.map(e => (
          <div key={e.id} className="bg-gray-900 border border-gray-800 rounded-2xl p-4 hover:border-gray-700 transition">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="font-semibold text-gray-100">{e.name}</p>
                <p className="text-xs text-gray-500">{e.role}</p>
                <p className="text-xs text-indigo-400">{e.department}</p>
              </div>
              <div className="flex items-center gap-2">
                {editId === e.id ? (
                  <>
                    <select value={editAvail} onChange={ev => setEditAvail(ev.target.value)}
                      className="bg-gray-800 border border-gray-700 rounded px-2 py-0.5 text-xs">
                      {['Available','Busy','On Leave'].map(a => <option key={a}>{a}</option>)}
                    </select>
                    <button onClick={() => saveAvail(e.id)}
                      className="p-1 bg-green-700 hover:bg-green-600 rounded transition"><Check size={12}/></button>
                    <button onClick={() => setEditId(null)}
                      className="p-1 bg-gray-700 hover:bg-gray-600 rounded transition"><X size={12}/></button>
                  </>
                ) : (
                  <>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${AVAIL_COLOR[e.availability]}`}>
                      {e.availability}
                    </span>
                    <button onClick={() => { setEditId(e.id); setEditAvail(e.availability) }}
                      className="p-1.5 bg-gray-800 hover:bg-gray-700 rounded transition text-gray-500 hover:text-gray-300">
                      <Edit3 size={12}/>
                    </button>
                    <button onClick={() => deactivate(e.id)}
                      className="p-1.5 bg-gray-800 hover:bg-red-900 rounded transition text-gray-600 hover:text-red-400">
                      <Trash2 size={12}/>
                    </button>
                  </>
                )}
              </div>
            </div>
            <div className="flex gap-4 text-xs text-gray-600 mb-3">
              <span>Load: <span className={`font-semibold ${e.current_load > 3 ? 'text-red-400' : e.current_load > 1 ? 'text-yellow-400' : 'text-green-400'}`}>{e.current_load}</span></span>
              <span>Avg res: <span className="text-gray-400">{e.avg_resolution_hours}h</span></span>
            </div>
            <p className="text-xs text-gray-600">{e.email}</p>
            {e.skill_tags && (
              <div className="flex flex-wrap gap-1 mt-2">
                {e.skill_tags.split(',').filter(Boolean).map(s => (
                  <span key={s} className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full">
                    {s.trim()}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
