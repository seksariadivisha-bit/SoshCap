import { getDemoUserId } from '@/lib/demo'
import { prisma } from '@/lib/prisma'
import { getConnectionIds } from '@/lib/graph'
import Link from 'next/link'
import { CategoryBadge } from '@/components/CategoryBadge'
import { formatDistanceToNow } from '@/lib/dateUtils'
import { Users, Gift, Inbox, ArrowRight, UserPlus, Zap } from 'lucide-react'

export default async function HomePage() {
  const userId = await getDemoUserId()
  const currentUser = await import('@/lib/demo').then(m => m.getDemoUser())
  const connectionIds = await getConnectionIds(userId)

  // Recent offerings from connections
  const recentOfferings = await prisma.offering.findMany({
    where: {
      ownerId: { in: connectionIds },
      isActive: true,
      OR: [{ visibility: 'PUBLIC' }, { visibility: 'CONNECTIONS' }],
    },
    include: {
      owner: { select: { id: true, name: true, headline: true, avatarUrl: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 8,
  })

  // Pending connection requests received
  const pendingConnections = await prisma.connection.findMany({
    where: { receiverId: userId, status: 'PENDING' },
    include: {
      initiator: { select: { id: true, name: true, headline: true, avatarUrl: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 5,
  })

  // Intro requests where current user is the broker
  const brokerRequests = await prisma.introductionRequest.findMany({
    where: { brokerId: userId, status: 'PENDING_BROKER' },
    include: {
      request: {
        include: {
          requester: { select: { id: true, name: true, headline: true } },
          targetUser: { select: { id: true, name: true, headline: true } },
          offering: true,
        },
      },
    },
    take: 5,
  })

  // Recent requests to my offerings
  const recentRequests = await prisma.request.findMany({
    where: { targetUserId: userId, status: 'PENDING' },
    include: {
      requester: { select: { id: true, name: true, headline: true } },
      offering: { select: { title: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 3,
  })

  // Stats
  const [connCount, offeringCount] = await Promise.all([
    prisma.connection.count({
      where: { OR: [{ initiatorId: userId, status: 'ACCEPTED' }, { receiverId: userId, status: 'ACCEPTED' }] },
    }),
    prisma.offering.count({ where: { ownerId: userId, isActive: true } }),
  ])

  const pendingItemsCount = pendingConnections.length + brokerRequests.length + recentRequests.length

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Welcome back, {currentUser?.name?.split(' ')[0]}</h1>
        <p className="text-slate-500 mt-1">Here's what's happening in your network</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <Link href="/network" className="bg-white border border-slate-200 rounded-xl p-4 hover:border-indigo-300 transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-50 rounded-lg flex items-center justify-center">
              <Users className="w-4 h-4 text-indigo-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{connCount}</p>
              <p className="text-xs text-slate-500">Connections</p>
            </div>
          </div>
        </Link>
        <Link href="/offerings" className="bg-white border border-slate-200 rounded-xl p-4 hover:border-indigo-300 transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-emerald-50 rounded-lg flex items-center justify-center">
              <Gift className="w-4 h-4 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{offeringCount}</p>
              <p className="text-xs text-slate-500">Active Offerings</p>
            </div>
          </div>
        </Link>
        <Link href="/requests" className="bg-white border border-slate-200 rounded-xl p-4 hover:border-indigo-300 transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-amber-50 rounded-lg flex items-center justify-center">
              <Inbox className="w-4 h-4 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{pendingItemsCount}</p>
              <p className="text-xs text-slate-500">Needs Attention</p>
            </div>
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Feed */}
        <div className="col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">From your network</h2>
            <Link href="/discover" className="text-sm text-indigo-600 hover:underline flex items-center gap-1">
              Discover all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {recentOfferings.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
              <Zap className="w-8 h-8 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-medium">Your feed is quiet</p>
              <p className="text-sm text-slate-400 mt-1">Connect with people to see their offerings here</p>
              <Link href="/network" className="inline-block mt-4 text-sm text-indigo-600 font-medium hover:underline">
                Grow your network →
              </Link>
            </div>
          ) : (
            recentOfferings.map((offering) => (
              <Link
                key={offering.id}
                href={`/offerings/${offering.id}`}
                className="block bg-white border border-slate-200 rounded-xl p-4 hover:border-indigo-300 hover:shadow-sm transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center shrink-0 text-xs font-bold text-indigo-700">
                        {offering.owner.name[0]}
                      </div>
                      <span className="text-xs text-slate-500">{offering.owner.name}</span>
                      <span className="text-xs text-slate-300">·</span>
                      <span className="text-xs text-slate-400">{formatDistanceToNow(offering.createdAt)}</span>
                    </div>
                    <p className="font-medium text-slate-900 text-sm leading-snug">{offering.title}</p>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{offering.description}</p>
                  </div>
                  <CategoryBadge category={offering.category} />
                </div>
              </Link>
            ))
          )}
        </div>

        {/* Right panel */}
        <div className="space-y-4">
          {pendingConnections.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <h3 className="font-semibold text-slate-900 text-sm mb-3 flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-indigo-500" />
                Connection requests
              </h3>
              <div className="space-y-3">
                {pendingConnections.map((conn) => (
                  <PendingConnectionCard key={conn.id} conn={conn} />
                ))}
              </div>
              {pendingConnections.length > 0 && (
                <Link href="/network" className="block mt-3 text-xs text-indigo-600 hover:underline text-center">
                  Manage all
                </Link>
              )}
            </div>
          )}

          {brokerRequests.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <h3 className="font-semibold text-amber-900 text-sm mb-3">
                Intro requests for you to broker
              </h3>
              <div className="space-y-3">
                {brokerRequests.map((intro) => (
                  <div key={intro.id} className="text-xs text-amber-800">
                    <span className="font-medium">{intro.request.requester.name}</span> wants an intro to{' '}
                    <span className="font-medium">{intro.request.targetUser.name}</span>
                    <Link href="/requests" className="block mt-1.5 text-amber-700 underline">Review →</Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {recentRequests.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <h3 className="font-semibold text-slate-900 text-sm mb-3">Pending requests</h3>
              <div className="space-y-2">
                {recentRequests.map((req) => (
                  <div key={req.id} className="text-xs">
                    <span className="font-medium text-slate-700">{req.requester.name}</span>
                    <span className="text-slate-500"> requested </span>
                    <span className="font-medium text-slate-700">{req.offering.title}</span>
                  </div>
                ))}
                <Link href="/requests" className="block mt-2 text-xs text-indigo-600 hover:underline">
                  View all requests →
                </Link>
              </div>
            </div>
          )}

          {pendingItemsCount === 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <h3 className="font-semibold text-slate-900 text-sm mb-2">All caught up!</h3>
              <p className="text-xs text-slate-400">No pending actions right now.</p>
              <Link href="/offerings/new" className="block mt-3 text-center text-xs bg-indigo-600 text-white py-2 px-3 rounded-lg hover:bg-indigo-700 transition-colors font-medium">
                + Add an offering
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function PendingConnectionCard({ conn }: { conn: { id: string; message: string | null; initiator: { id: string; name: string; headline: string | null; avatarUrl: string | null } } }) {
  return (
    <div className="flex items-start gap-2">
      <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center shrink-0 text-xs font-bold text-slate-600">
        {conn.initiator.name[0]}
      </div>
      <div className="flex-1 min-w-0">
        <Link href={`/profile/${conn.initiator.id}`} className="text-xs font-medium text-slate-900 hover:underline block truncate">
          {conn.initiator.name}
        </Link>
        {conn.initiator.headline && (
          <p className="text-xs text-slate-400 truncate">{conn.initiator.headline}</p>
        )}
        <div className="flex gap-2 mt-1.5">
          <AcceptButton connectionId={conn.id} />
        </div>
      </div>
    </div>
  )
}

function AcceptButton({ connectionId }: { connectionId: string }) {
  return (
    <Link
      href="/network"
      className="text-xs bg-indigo-600 text-white px-2 py-0.5 rounded hover:bg-indigo-700 transition-colors font-medium"
    >
      Review
    </Link>
  )
}
