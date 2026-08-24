import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/students', label: 'Students', icon: '👥' },
  { to: '/sessions', label: 'Sessions', icon: '📅' },
  { to: '/attendance', label: 'Attendance', icon: '✅' },
  { to: '/reports', label: 'Reports', icon: '📈' },
]

export default function Sidebar() {
  return (
    <aside className="w-64 bg-blue-900 text-white flex flex-col min-h-screen">
      <div className="p-6 border-b border-blue-800">
        <h1 className="text-xl font-bold leading-tight">Smart Attendance</h1>
        <p className="text-blue-300 text-xs mt-1">Admin Panel</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {links.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-700 text-white'
                  : 'text-blue-200 hover:bg-blue-800 hover:text-white'
              }`
            }
          >
            <span>{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-blue-800 text-xs text-blue-400">
        Smart Attendance System v1.0
      </div>
    </aside>
  )
}
