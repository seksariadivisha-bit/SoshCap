import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { UserPlus, Users, Search } from 'lucide-react'
import NetworkActions from '@/components/NetworkActions'

export default async function NetworkPage() {
  const session = await auth()
  if (!session?.user?.id) return null

  const userId = session.user.id

  const [connections, pending] = await Promise.all([
    prisma.connection.findMany({
      where: {
        OR: [
          { initiatorId: userId, status: 'ACCEPTED' },
          { receiverId: userId, status: 'ACCEPTED' },
        ],
      },
      include: {
        initiator: { select: { id: true, name: true, headline: true, avatarUrl: true, location: true } },
        receiver: { select: { id: true, name: true, headline: true, avatarUrl: true, location: true } },
      },
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.connection.findMany({
      where: {
        OR: [
          { initiatorId: userId, status: 'PENDING' },
          { receiverId: userId, status: 'PENDING' },
        ],
      },
      include: {
        initiator: { select: { id: true, name: true, headline: true, avatarUrl: true } },
        receiver: { select: { id: true, name: true, headline: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
  ])

  const myConnections = connections.map((c) => ({
    id: c.id,
    user: c.initiatorId === userId ? c.receiver : c.initiator,
  }))

  const incomingPending = pending.filter((c) => c.receiverId === userId)
  const outgoingPending = pending.filter((c) => c.initiatorId === userId)

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Network</h1>
          <p className="text-slate-500 mt-1">{myConnections.length} connection{myConnections.length !== 1 ? 's' : ''}</p>
        </div>
        <Link
          href="/network/invite"
          className="flex items-center gap-2 bg-indigo-600 text-white font-medium text-sm px-4 py-2.5 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          Connect
        </Link>
      </div>

      {/* Pending incoming */}
      {incomingPending.length > 0 && (
        <div className="mb-8 bg-amber-50 border border-amber-200 rounded-xl p-5">
          <h2 className="font-semibold text-amber-900 mb-4 flex items-center gap-2">
            <UserPlus className="w-4 h-4" />
            Connection requests ({incomingPending.length})
          </h2>
          <div className="grid gap-3">
            {incomingPending.map((conn) => (
              <div key={conn.id} className="flex items-center justify-between bg-white rounded-xl p-4 border border-amber-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600">
                    {conn.initiator.name[0]}
                  </div>
                  <div>
                    <Link href={`/profile/${conn.initiator.id}`} className="font-medium text-slate-900 hover:underline text-sm">
                      {conn.initiator.name}
                    </Link>
                    {conn.initiator.headline && (
                      <p className="text-xs text-slate-500">{conn.initiator.headline}</p>
                    )}
                    {conn.message && (
                      <p className="text-xs text-slate-400 mt-1 italic">"{conn.message}"</p>
                    )}
                  </div>
                </div>
                <NetworkActions connectionId={conn.id} action="incoming" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Outgoing pending */}
      {outgoingPending.length > 0 && (
        <div className="mb-8">
          <h2 className="font-semibold text-slate-700 mb-4">Pending ({outgoingPending.length})</h2>
          <div className="grid gap-3">
            {outgoingPending.map((conn) => (
              <div key={conn.id} className="flex items-center justify-between bg-white rounded-xl p-4 border border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600">
                    {conn.receiver.name[0]}
                  </div>
                  <div>
                    <Link href={`/profile/${conn.receiver.id}`} className="font-medium text-slate-900 hover:underline text-sm">
                      {conn.receiver.name}
                    </Link>
                    {conn.receiver.headline && (
                      <p className="text-xs text-slate-500">{conn.receiver.headline}</p>
                    )}
                  </div>
                </div>
                <span className="text-xs text-slate-400 bg-slate-100 px-3 py-1 rounded-full">Pending</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Connections */}
      <div>
        <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Users className="w-4 h-4" />
          Connections ({myConnections.length})
        </h2>

        {myConnections.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-slate-200">
            <Users className="w-8 h-8 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">No connections yet</p>
            <p className="text-sm text-slate-400 mt-1">Start building your trusted network</p>
            <Link
              href="/network/invite"
              className="inline-block mt-4 text-sm bg-indigo-600 text-white font-medium px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Find people to connect with
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {myConnections.map(({ id, user }) => (
              <div key={id} className="bg-white border border-slate-200 rounded-xl p-4 hover:border-slate-300 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-700 shrink-0 text-sm">
                    {user.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link href={`/profile/${user.id}`} className="font-medium text-slate-900 hover:underline text-sm block truncate">
                      {user.name}
                    </Link>
                    {user.headline && <p className="text-xs text-slate-500 truncate">{user.headline}</p>}
                    {user.location && <p className="text-xs text-slate-400">{user.location}</p>}
                    <Link href={`/profile/${user.id}`} className="inline-block mt-2 text-xs text-indigo-600 hover:underline">
                      View profile →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
