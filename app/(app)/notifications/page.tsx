import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Bell } from 'lucide-react'
import { formatDistanceToNow } from '@/lib/dateUtils'
import MarkAllReadButton from '@/components/MarkAllReadButton'

export default async function NotificationsPage() {
  const session = await auth()
  if (!session?.user?.id) return null

  const notifications = await prisma.notification.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
          {unreadCount > 0 && (
            <p className="text-slate-500 text-sm mt-0.5">{unreadCount} unread</p>
          )}
        </div>
        {unreadCount > 0 && <MarkAllReadButton />}
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-slate-200">
          <Bell className="w-8 h-8 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">No notifications yet</p>
          <p className="text-sm text-slate-400 mt-1">Activity in your network will appear here</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notif) => (
            <Link
              key={notif.id}
              href={notif.linkUrl || '#'}
              className={`flex items-start gap-4 p-4 rounded-xl border transition-colors ${
                notif.read
                  ? 'bg-white border-slate-200 hover:border-slate-300'
                  : 'bg-indigo-50 border-indigo-200 hover:border-indigo-300'
              }`}
            >
              <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${notif.read ? 'bg-slate-200' : 'bg-indigo-500'}`} />
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${notif.read ? 'text-slate-700' : 'text-slate-900'}`}>{notif.title}</p>
                <p className={`text-sm mt-0.5 ${notif.read ? 'text-slate-400' : 'text-slate-600'}`}>{notif.body}</p>
                <p className="text-xs text-slate-400 mt-1">{formatDistanceToNow(notif.createdAt)}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
