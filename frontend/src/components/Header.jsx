import { Link, useNavigate } from 'react-router-dom'
import { ScanLine, BarChart2, Clock, LogOut, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Header() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="bg-slate-900 border-b border-slate-700 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-indigo-400 font-bold text-lg">
          <ShieldCheck size={22} />
          QR Guard
        </Link>

        {user && (
          <nav className="flex items-center gap-1">
            <Link
              to="/"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 text-sm transition-colors"
            >
              <ScanLine size={16} /> Scan
            </Link>
            <Link
              to="/history"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 text-sm transition-colors"
            >
              <Clock size={16} /> History
            </Link>
            <Link
              to="/dashboard"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 text-sm transition-colors"
            >
              <BarChart2 size={16} /> Dashboard
            </Link>
            <div className="w-px h-6 bg-slate-700 mx-2" />
            <span className="text-slate-400 text-sm">{user.username}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 text-sm transition-colors ml-1"
            >
              <LogOut size={16} />
            </button>
          </nav>
        )}
      </div>
    </header>
  )
}
