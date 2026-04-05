import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { CategoryBadge } from '@/components/CategoryBadge'
import RequestActions from '@/components/RequestActions'
import IntroActions from '@/components/IntroActions'
import { Inbox, Send, Users, ArrowRight } from 'lucide-react'
import { formatDistanceToNow } from '@/lib/dateUtils'

export default async function RequestsPage() {
  const session = await auth()
  if (!session?.user?.id) return null

  const userId = session.user.id

  const [received, sent, brokerRequests] = await Promise.all([
    prisma.request.findMany({
      where: { targetUserId: userId },
      include: {
        requester: { select: { id: true, name: true, headline: true, avatarUrl: true } },
        offering: true,
        introductionRequest: {
          include: { broker: { select: { id: true, name: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.request.findMany({
      where: { requesterId: userId },
      include: {
        targetUser: { select: { id: true, name: true, headline: true, avatarUrl: true } },
        offering: true,
        introductionRequest: {
          include: { broker: { select: { id: true, name: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.introductionRequest.findMany({
      where: { brokerId: userId, status: 'PENDING_BROKER' },
      include: {
        request: {
          include: {
            requester: { select: { id: true, name: true, headline: true, avatarUrl: true } },
            targetUser: { select: { id: true, name: true, headline: true, avatarUrl: true } },
            offering: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
  ])

  const pendingReceived = received.filter((r) => r.status === 'PENDING')
  const otherReceived = received.filter((r) => r.status !== 'PENDING')

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-8">Requests</h1>

      {/* Broker intro requests — most urgent */}
      {brokerRequests.length > 0 && (
        <section className="mb-8">
          <h2 className="font-semibold text-amber-900 text-sm uppercase tracking-wide mb-3 flex items-center gap-2">
            <Users className="w-4 h-4" />
            Intro requests waiting for you ({brokerRequests.length})
          </h2>
          <div className="space-y-3">
            {brokerRequests.map((intro) => (
              <div key={intro.id} className="bg-amber-50 border border-amber-200 rounded-xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-amber-900">
                      <Link href={`/profile/${intro.request.requester.id}`} className="hover:underline">
                        {intro.request.requester.name}
                      </Link>
                      {' '}wants an intro to{' '}
                      <Link href={`/profile/${intro.request.targetUser.id}`} className="hover:underline">
                        {intro.request.targetUser.name}
                      </Link>
                    </p>
                    <p className="text-xs text-amber-700 mt-0.5">Offering: {intro.request.offering.title}</p>
                    <p className="text-sm text-amber-800 mt-2 italic">"{intro.request.message}"</p>
                    <p className="text-xs text-amber-600 mt-1">{formatDistanceToNow(intro.createdAt)}</p>
                  </div>
                  <IntroActions introId={intro.id} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Received */}
      <section className="mb-8">
        <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Inbox className="w-4 h-4" />
          Received ({received.length})
        </h2>

        {received.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-xl border border-slate-200">
            <Inbox className="w-7 h-7 text-slate-300 mx-auto mb-2" />
            <p className="text-slate-400 text-sm">No requests yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {[...pendingReceived, ...otherReceived].map((req) => (
              <div key={req.id} className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Link href={`/profile/${req.requester.id}`} className="font-medium text-sm text-slate-900 hover:underline">
                        {req.requester.name}
                      </Link>
                      {req.type === 'INTRO' && (
                        <span className="text-xs text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 flex items-center gap-0.5">
                          <Users className="w-2.5 h-2.5" /> via {req.introductionRequest?.broker?.name}
                        </span>
                      )}
                    </div>
                    <Link href={`/offerings/${req.offering.id}`} className="text-xs text-indigo-600 hover:underline">
                      {req.offering.title}
                    </Link>
                    <p className="text-sm text-slate-600 mt-1.5 italic">"{req.message}"</p>
                    {req.introductionRequest?.brokerNote && (
                      <p className="text-xs text-amber-700 mt-1 bg-amber-50 px-2 py-1 rounded border border-amber-100">
                        Note from {req.introductionRequest.broker?.name}: "{req.introductionRequest.brokerNote}"
                      </p>
                    )}
                    <p className="text-xs text-slate-400 mt-1">{formatDistanceToNow(req.createdAt)}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <CategoryBadge category={req.offering.category} />
                    <RequestActions requestId={req.id} status={req.status} isOwner={true} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Sent */}
      <section>
        <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Send className="w-4 h-4" />
          Sent ({sent.length})
        </h2>

        {sent.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-xl border border-slate-200">
            <p className="text-slate-400 text-sm">
              You haven't sent any requests.{' '}
              <Link href="/discover" className="text-indigo-600 hover:underline">Browse offerings</Link>
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {sent.map((req) => (
              <div key={req.id} className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Link href={`/offerings/${req.offering.id}`} className="font-medium text-sm text-slate-900 hover:underline">
                        {req.offering.title}
                      </Link>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <ArrowRight className="w-3 h-3" />
                      <Link href={`/profile/${req.targetUser.id}`} className="hover:underline">
                        {req.targetUser.name}
                      </Link>
                      {req.type === 'INTRO' && req.introductionRequest && (
                        <span className="text-amber-700">
                          · via {req.introductionRequest.broker?.name} ({req.introductionRequest.status.replace(/_/g, ' ')})
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-500 mt-1.5 italic line-clamp-2">"{req.message}"</p>
                    <p className="text-xs text-slate-400 mt-1">{formatDistanceToNow(req.createdAt)}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <CategoryBadge category={req.offering.category} />
                    <RequestActions requestId={req.id} status={req.status} isOwner={false} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
