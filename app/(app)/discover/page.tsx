import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getConnectionIds, getMutualConnections } from '@/lib/graph'
import Link from 'next/link'
import { CategoryBadge } from '@/components/CategoryBadge'
import { CATEGORIES } from '@/lib/constants'
import { Search, ArrowRight, Users } from 'lucide-react'
import RequestButton from '@/components/RequestButton'

interface SearchParams {
  q?: string
  category?: string
}

export default async function DiscoverPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams
  const session = await auth()
  if (!session?.user?.id) return null

  const userId = session.user.id
  const q = sp.q || ''
  const category = sp.category || ''

  const connectionIds = await getConnectionIds(userId)

  const offeringWhere: Record<string, unknown> = {
    isActive: true,
    ownerId: { not: userId },
    OR: [
      { visibility: 'PUBLIC' },
      { visibility: 'CONNECTIONS', ownerId: { in: connectionIds } },
    ],
    ...(category ? { category } : {}),
    ...(q ? {
      AND: [
        {
          OR: [
            { title: { contains: q } },
            { description: { contains: q } },
            { tags: { contains: q } },
          ],
        },
      ],
    } : {}),
  }

  const offerings = await prisma.offering.findMany({
    where: offeringWhere,
    include: {
      owner: { select: { id: true, name: true, headline: true, avatarUrl: true } },
      _count: { select: { requests: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 30,
  })

  // Brokered offerings through connections
  const brokered = await prisma.brokeredOffering.findMany({
    where: {
      brokerId: { in: connectionIds },
      offering: {
        isActive: true,
        ownerId: { not: userId },
        ...(category ? { category } : {}),
        ...(q ? {
          OR: [
            { title: { contains: q } },
            { description: { contains: q } },
          ],
        } : {}),
      },
    },
    include: {
      offering: {
        include: {
          owner: { select: { id: true, name: true, headline: true } },
          _count: { select: { requests: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 20,
  })

  // Fetch broker details for brokered offerings
  const brokerIds = Array.from(new Set(brokered.map((b) => b.brokerId)))
  const brokers = await prisma.user.findMany({
    where: { id: { in: brokerIds } },
    select: { id: true, name: true },
  })
  const brokerMap = Object.fromEntries(brokers.map((b) => [b.id, b]))

  // For each direct offering, determine if user is 1st degree (can request directly)
  const offeringsWithContext = await Promise.all(
    offerings.map(async (o) => {
      const isDirect = connectionIds.includes(o.ownerId)
      const mutuals = isDirect ? [] : await getMutualConnections(userId, o.ownerId)
      return { ...o, isDirect, mutuals }
    })
  )

  // Deduplicate brokered (don't show if already in direct offerings)
  const directOfferingIds = new Set(offerings.map((o) => o.id))
  const uniqueBrokered = brokered.filter((b) => !directOfferingIds.has(b.offeringId))

  const total = offerings.length + uniqueBrokered.length

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Discover Offerings</h1>
        <p className="text-slate-500 mt-1">Browse what your network can offer</p>
      </div>

      {/* Search + filter */}
      <form method="GET" className="flex gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search offerings..."
            className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          />
        </div>
        <select
          name="category"
          defaultValue={category}
          className="border border-slate-300 rounded-lg text-sm px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
        >
          <option value="">All categories</option>
          {Object.entries(CATEGORIES).map(([key, val]) => (
            <option key={key} value={key}>{val.label}</option>
          ))}
        </select>
        <button type="submit" className="bg-indigo-600 text-white text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-indigo-700 transition-colors">
          Search
        </button>
        {(q || category) && (
          <Link href="/discover" className="text-sm text-slate-500 hover:text-slate-700 px-3 py-2.5">
            Clear
          </Link>
        )}
      </form>

      <p className="text-sm text-slate-500 mb-5">
        {total} offering{total !== 1 ? 's' : ''} visible to you
      </p>

      {total === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-slate-200">
          <p className="text-slate-500 font-medium">No offerings found</p>
          <p className="text-sm text-slate-400 mt-1">Try a different search or grow your network</p>
          <Link href="/network" className="inline-block mt-4 text-sm text-indigo-600 hover:underline">
            Find people to connect with →
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Direct offerings */}
          {offeringsWithContext.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
                From your network ({offeringsWithContext.length})
              </h2>
              <div className="grid gap-3">
                {offeringsWithContext.map((offering) => (
                  <OfferingCard
                    key={offering.id}
                    offering={offering}
                    isDirect={offering.isDirect}
                    mutuals={offering.mutuals}
                    currentUserId={userId}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Brokered offerings */}
          {uniqueBrokered.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
                Surfaced by your connections ({uniqueBrokered.length})
              </h2>
              <div className="grid gap-3">
                {uniqueBrokered.map((b) => (
                  <BrokeredOfferingCard
                    key={b.id}
                    brokered={b}
                    broker={brokerMap[b.brokerId]}
                    currentUserId={userId}
                    connectionIds={connectionIds}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}

type MutualUser = { id: string; name: string; avatarUrl: string | null; headline: string | null }

function OfferingCard({
  offering,
  isDirect,
  mutuals,
  currentUserId,
}: {
  offering: {
    id: string
    title: string
    description: string
    category: string
    tags: string
    visibility: string
    owner: { id: string; name: string; headline: string | null; avatarUrl: string | null }
    _count: { requests: number }
  }
  isDirect: boolean
  mutuals: MutualUser[]
  currentUserId: string
}) {
  const tags = offering.tags ? offering.tags.split(',').filter(Boolean) : []

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-300 transition-all">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center shrink-0 text-xs font-bold text-indigo-700">
              {offering.owner.name[0]}
            </div>
            <Link href={`/profile/${offering.owner.id}`} className="text-xs text-slate-600 hover:underline font-medium">
              {offering.owner.name}
            </Link>
            {offering.owner.headline && (
              <span className="text-xs text-slate-400 truncate">· {offering.owner.headline}</span>
            )}
          </div>

          <Link href={`/offerings/${offering.id}`}>
            <h3 className="font-semibold text-slate-900 hover:text-indigo-700 transition-colors">{offering.title}</h3>
          </Link>
          <p className="text-sm text-slate-500 mt-1 line-clamp-2">{offering.description}</p>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {tags.map((tag) => (
                <span key={tag} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{tag}</span>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col items-end gap-2 shrink-0">
          <CategoryBadge category={offering.category} />
          <RequestButton
            offeringId={offering.id}
            offeringTitle={offering.title}
            ownerId={offering.owner.id}
            isDirect={isDirect}
            mutuals={mutuals}
            currentUserId={currentUserId}
          />
        </div>
      </div>

      {!isDirect && mutuals.length > 0 && (
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs text-slate-500">
          <Users className="w-3 h-3" />
          {mutuals.length} mutual connection{mutuals.length > 1 ? 's' : ''} · intro available via{' '}
          <span className="font-medium text-slate-700">{mutuals[0].name}</span>
          {mutuals.length > 1 && ` +${mutuals.length - 1}`}
        </div>
      )}
    </div>
  )
}

function BrokeredOfferingCard({
  brokered,
  broker,
  currentUserId,
  connectionIds,
}: {
  brokered: {
    id: string
    brokerId: string
    note: string | null
    offering: {
      id: string
      title: string
      description: string
      category: string
      tags: string
      owner: { id: string; name: string; headline: string | null }
      _count: { requests: number }
    }
  }
  broker: { id: string; name: string } | undefined
  currentUserId: string
  connectionIds: string[]
}) {
  const { offering } = brokered
  const tags = offering.tags ? offering.tags.split(',').filter(Boolean) : []

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 border-l-4 border-l-amber-400">
      <div className="flex items-center gap-1.5 text-xs text-amber-700 font-medium mb-3">
        <Users className="w-3 h-3" />
        Surfaced by {broker?.name || 'a connection'}
        {brokered.note && <span className="text-amber-600 font-normal">· "{brokered.note}"</span>}
      </div>

      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center shrink-0 text-xs font-bold text-slate-600">
              {offering.owner.name[0]}
            </div>
            <Link href={`/profile/${offering.owner.id}`} className="text-xs text-slate-600 hover:underline">
              {offering.owner.name}
            </Link>
          </div>

          <Link href={`/offerings/${offering.id}`}>
            <h3 className="font-semibold text-slate-900 hover:text-indigo-700 transition-colors">{offering.title}</h3>
          </Link>
          <p className="text-sm text-slate-500 mt-1 line-clamp-2">{offering.description}</p>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {tags.map((tag) => (
                <span key={tag} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{tag}</span>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col items-end gap-2 shrink-0">
          <CategoryBadge category={offering.category} />
          <RequestButton
            offeringId={offering.id}
            offeringTitle={offering.title}
            ownerId={offering.owner.id}
            isDirect={connectionIds.includes(offering.owner.id)}
            mutuals={broker ? [{ id: broker.id, name: broker.name, avatarUrl: null, headline: null }] : []}
            currentUserId={currentUserId}
            brokeredBy={broker?.name}
          />
        </div>
      </div>
    </div>
  )
}
