import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import SubmitTicket  from './pages/SubmitTicket'
import TicketList    from './pages/TicketList'
import TicketDetail  from './pages/TicketDetail'
import Employees     from './pages/Employees'
import Dashboard     from './pages/Dashboard'
import { PlusCircle, List, Users, BarChart2, Zap } from 'lucide-react'

const nav = [
  { to: '/',          end: true, icon: <PlusCircle size={16}/>,  label: 'New Ticket'  },
  { to: '/tickets',   end: false, icon: <List size={16}/>,        label: 'All Tickets' },
  { to: '/employees', end: false, icon: <Users size={16}/>,       label: 'Employees'   },
  { to: '/dashboard', end: false, icon: <BarChart2 size={16}/>,   label: 'Analytics'   },
]

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-950 text-gray-100 flex">
        {/* Sidebar */}
        <aside className="w-56 bg-gray-900 border-r border-gray-800 flex flex-col p-4 gap-1 fixed h-full z-10">
          <div className="flex items-center gap-2 text-lg font-bold text-indigo-400 mb-6 px-2 pt-2">
            <Zap size={20} className="text-indigo-400"/> AI Tickets
          </div>
          {nav.map(n => (
            <NavLink
              key={n.to} to={n.to} end={n.end}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all duration-150
                 ${isActive
                   ? 'bg-indigo-600 text-white font-medium shadow-lg shadow-indigo-900/50'
                   : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`
              }
            >
              {n.icon} {n.label}
            </NavLink>
          ))}
        </aside>

        {/* Main */}
        <main className="ml-56 flex-1 p-8 min-h-screen">
          <Routes>
            <Route path="/"          element={<SubmitTicket />} />
            <Route path="/tickets"   element={<TicketList />} />
            <Route path="/tickets/:id" element={<TicketDetail />} />
            <Route path="/employees" element={<Employees />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
