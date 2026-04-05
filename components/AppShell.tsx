'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Home, Compass, Users, Gift, Inbox, Bell, User } from 'lucide-react'
import { useEffect, useState } from 'react'
import DemoSwitcher from './DemoSwitcher'

const navItems = [
  { href: '/home', label: 'Home', icon: Home },
  { href: '/discover', label: 'Discover', icon: Compass },
  { href: '/network', label: 'My Network', icon: Users },
  { href: '/offerings', label: 'My Offerings', icon: Gift },
  { href: '/requests', label: 'Requests', icon: Inbox },
]

function Sidebar({ currentUser }: { currentUser: { id: string; name: string; email: string } | null }) {
  const pathname = usePathname()
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    const fetchUnread = () => {
      fetch('/api/notifications?unread=true')
        .then((r) => r.json())
        .then((d) => setUnread(d.unreadCount || 0))
        .catch(() => {})
    }
    fetchUnread()
    const interval = setInterval(fetchUnread, 30000)
    return () => clearInterval(interval)
  }, [currentUser?.id])

  return (
    <aside className="w-60 bg-white border-r border-slate-200 flex flex-col shrink-0 h-screen sticky top-0">
      <div className="px-5 py-5 border-b border-slate-100">
        <span className="text-lg font-bold text-indigo-600 tracking-tight">SoshCap</span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          )
        })}

        <Link
          href="/notifications"
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            pathname === '/notifications' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Bell className="w-4 h-4 shrink-0" />
          Notifications
          {unread > 0 && (
            <span className="ml-auto bg-indigo-600 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </Link>
      </nav>

      <div className="px-3 py-4 border-t border-slate-100">
        <Link
          href={`/profile/${currentUser?.id}`}
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
            <User className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900 truncate">{currentUser?.name}</p>
            <p className="text-xs text-slate-400 truncate">{currentUser?.email}</p>
          </div>
        </Link>
      </div>
    </aside>
  )
}

export default function AppShell({
  children,
  currentUser,
}: {
  children: React.ReactNode
  currentUser: { id: string; name: string; email: string } | null
}) {
  return (
    <div className="flex min-h-screen">
      <Sidebar currentUser={currentUser} />
      <main className="flex-1 overflow-auto pb-20">
        {children}
      </main>
      {currentUser && <DemoSwitcher currentUserId={currentUser.id} />}
    </div>
  )
}
