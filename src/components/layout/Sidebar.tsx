import { format } from 'date-fns'
import { LayoutDashboard, Settings, Calendar, Mail, CheckSquare } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { clsx } from 'clsx'

const NAV = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Calendar, label: 'Calendar', path: '/calendar' },
  { icon: Mail, label: 'Inbox', path: '/inbox' },
  { icon: CheckSquare, label: 'Tasks', path: '/tasks' },
]

export function Sidebar() {
  const location = useLocation()
  const { accounts } = useAuthStore()
  const now = new Date()

  return (
    <aside className="w-64 bg-neutral-900 text-white flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-neutral-800">
        <h1 className="text-lg font-bold tracking-tight">Launch Page</h1>
        <p className="text-xs text-neutral-400 mt-0.5">{format(now, 'EEEE, MMMM d')}</p>
      </div>

      {/* Account badges */}
      <div className="px-5 py-3 border-b border-neutral-800 space-y-2">
        {(['work', 'personal'] as const).map((slot) => {
          const account = accounts[slot]
          const config = { work: { label: 'Work', dot: 'bg-blue-500' }, personal: { label: 'Personal', dot: 'bg-emerald-500' } }[slot]
          return (
            <div key={slot} className="flex items-center gap-2">
              {account?.avatarUrl ? (
                <img src={account.avatarUrl} alt="" className="w-6 h-6 rounded-full" />
              ) : (
                <div className="w-6 h-6 rounded-full bg-neutral-700 flex items-center justify-center text-xs text-neutral-400">
                  {config.label[0]}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{account ? account.displayName : `${config.label} (not connected)`}</p>
              </div>
              <span className={clsx('w-2 h-2 rounded-full', account ? config.dot : 'bg-neutral-600')} />
            </div>
          )
        })}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-3 space-y-1">
        {NAV.map(({ icon: Icon, label, path }) => {
          const active = location.pathname === path
          return (
            <Link
              key={path}
              to={path}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                active
                  ? 'bg-white/10 text-white font-medium'
                  : 'text-neutral-400 hover:text-white hover:bg-white/5',
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Settings */}
      <div className="px-3 py-3 border-t border-neutral-800">
        <Link
          to="/settings"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <Settings className="w-4 h-4" />
          Settings
        </Link>
      </div>
    </aside>
  )
}
