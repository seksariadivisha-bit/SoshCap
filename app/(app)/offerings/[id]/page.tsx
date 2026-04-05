import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { areConnected, getMutualConnections } from '@/lib/graph'
import Link from 'next/link'
import { CategoryBadge } from '@/components/CategoryBadge'
import RequestButton from '@/components/RequestButton'
import BrokerButton from '@/components/BrokerButton'
import RequestActions from '@/components/RequestActions'
import { CATEGORIES } from '@/lib/constants'
import { ArrowLeft, Eye, EyeOff, Users } from 'lucide-react'
import { formatDistanceToNow } from '@/lib/dateUtils'

export default async function OfferingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await auth()
  if (!session?.user?.id) return null

  const currentUserId = session.user.id

  const offering = await prisma.offering.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, name: true, headline: true, avatarUrl: true, bio: true } },
      requests: {
        include: {
          requester: { select: { id: true, name: true, headline: true, avatarUrl: true } },
          introductionRequest: {
            include: { broker: { select: { id: true, name: true } } },
          },
        },
        orderBy: { createdAt: 'desc' },
      },
      brokered: {
        select: { id: true, brokerId: true, note: true },
      },
    },
  })

  if (!offering) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-16 text-center">
        <p className="text-slate-500">Offering not found</p>
        <Link href="/discover" className="mt-4 inline-block text-indigo-600 hover:underline">Back to Discover</Link>
      </div>
    )
  }

  const isOwner = offering.ownerId === currentUserId
  const isConn = isOwner ? false : await areConnected(currentUserId, offering.ownerId)
  const mutuals = (isOwner || isConn) ? [] : await getMutualConnections(currentUserId, offering.ownerId)

  const alreadyBrokered = !isOwner && isConn
    ? !!(await prisma.brokeredOffering.findUnique({
        where: { brokerId_offeringId: { brokerId: currentUserId, offeringId: id } },
      }))
    : false

  const existingRequest = !isOwner
    ? await prisma.request.findFirst({
        where: { offeringId: id, requesterId: currentUserId, status: { in: ['PENDING', 'ACCEPTED'] } },
      })
    : null

  const tags = offering.tags ? offering.tags.split(',').filter(Boolean) : []
  const cat = CATEGORIES[offering.category] || CATEGORIES.OTHER

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/discover" className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
          <ArrowLeft className="w-4 h-4 text-slate-600" />
        </Link>
        <span className="text-sm text-slate-400">Back to Discover</span>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <CategoryBadge category={offering.category} />
              <span className="text-xs text-slate-400 flex items-center gap-1">
                {offering.visibility === 'PUBLIC' ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                {offering.visibility}
              </span>
              {!offering.isActive && (
                <span className="text-xs text-red-600 bg-red-50 px-2 py-0.5 rounded-full border border-red-200">Inactive</span>
              )}
            </div>
            <h1 className="text-2xl font-bold text-slate-900">{offering.title}</h1>
          </div>

          {isOwner ? (
            <Link href={`/offerings/${id}/edit`} className="text-sm text-slate-600 border border-slate-300 px-4 py-2 rounded-lg hover:bg-slate-50 shrink-0">
              Edit
            </Link>
          ) : existingRequest ? (
            <span className="text-sm text-amber-700 bg-amber-50 px-4 py-2 rounded-lg border border-amber-200 font-medium shrink-0">
              {existingRequest.status === 'PENDING' ? 'Request sent' : 'Accepted'}
            </span>
          ) : offering.isActive ? (
            <RequestButton
              offeringId={offering.id}
              offeringTitle={offering.title}
              ownerId={offering.ownerId}
              isDirect={isConn}
              mutuals={mutuals}
              currentUserId={currentUserId}
            />
          ) : null}
        </div>

        {/* Owner */}
        <Link href={`/profile/${offering.owner.id}`} className="flex items-center gap-2.5 mb-5 group">
          <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-700 shrink-0">
            {offering.owner.name[0]}
          </div>
          <div>
            <p className="text-sm font-medium text-slate-900 group-hover:underline">{offering.owner.name}</p>
            {offering.owner.headline && <p className="text-xs text-slate-500">{offering.owner.headline}</p>}
          </div>
        </Link>

        <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{offering.description}</p>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-4">
            {tags.map((tag) => (
              <span key={tag} className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">{tag}</span>
            ))}
          </div>
        )}

        {!isOwner && isConn && !alreadyBrokered && (
          <div className="mt-5 pt-5 border-t border-slate-100">
            <p className="text-sm text-slate-500 mb-2">Think your connections would benefit from this?</p>
            <BrokerButton offeringId={offering.id} offeringTitle={offering.title} />
          </div>
        )}

        {alreadyBrokered && (
          <div className="mt-5 pt-5 border-t border-slate-100">
            <span className="text-sm text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 inline-flex items-center gap-1">
              <Users className="w-3.5 h-3.5" /> You're surfacing this for your connections
            </span>
          </div>
        )}
      </div>

      {/* Requests (owner view) */}
      {isOwner && offering.requests.length > 0 && (
        <div>
          <h2 className="font-semibold text-slate-900 mb-4">
            Requests ({offering.requests.length})
          </h2>
          <div className="space-y-3">
            {offering.requests.map((req) => (
              <div key={req.id} className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600 shrink-0 text-sm">
                      {req.requester.name[0]}
                    </div>
                    <div>
                      <Link href={`/profile/${req.requester.id}`} className="font-medium text-slate-900 hover:underline text-sm">
                        {req.requester.name}
                      </Link>
                      {req.requester.headline && <p className="text-xs text-slate-500">{req.requester.headline}</p>}
                      {req.introductionRequest?.broker && (
                        <p className="text-xs text-amber-700 mt-0.5">
                          via {req.introductionRequest.broker.name} · {req.introductionRequest.status.replace(/_/g, ' ')}
                        </p>
                      )}
                      <p className="text-sm text-slate-600 mt-2 italic">"{req.message}"</p>
                      <p className="text-xs text-slate-400 mt-1">{formatDistanceToNow(req.createdAt)}</p>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <RequestActions requestId={req.id} status={req.status} isOwner={true} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
