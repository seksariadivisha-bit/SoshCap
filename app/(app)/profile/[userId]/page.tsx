import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { areConnected, getMutualConnections, getConnectionIds } from '@/lib/graph'
import Link from 'next/link'
import { CategoryBadge } from '@/components/CategoryBadge'
import ConnectButton from '@/components/ConnectButton'
import BrokerButton from '@/components/BrokerButton'
import { MapPin, Users, Edit } from 'lucide-react'

export default async function ProfilePage({ params }: { params: Promise<{ userId: string }> }) {
  const { userId: profileId } = await params
  const session = await auth()
  if (!session?.user?.id) return null

  const currentUserId = session.user.id
  const isOwnProfile = currentUserId === profileId

  const [user, isConn, mutuals, existingConn, connectionIds] = await Promise.all([
    prisma.user.findUnique({
      where: { id: profileId },
      select: { id: true, name: true, headline: true, bio: true, avatarUrl: true, location: true, createdAt: true },
    }),
    isOwnProfile ? Promise.resolve(false) : areConnected(currentUserId, profileId),
    isOwnProfile ? Promise.resolve([]) : getMutualConnections(currentUserId, profileId),
    isOwnProfile
      ? Promise.resolve(null)
      : prisma.connection.findFirst({
          where: {
            OR: [
              { initiatorId: currentUserId, receiverId: profileId },
              { initiatorId: profileId, receiverId: currentUserId },
            ],
          },
        }),
    getConnectionIds(currentUserId),
  ])

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-16 text-center">
        <p className="text-slate-500">User not found</p>
        <Link href="/discover" className="mt-4 inline-block text-indigo-600 hover:underline">Back to Discover</Link>
      </div>
    )
  }

  // Fetch offerings based on relationship
  const visibilityFilter = isOwnProfile || isConn
    ? { in: ['PUBLIC', 'CONNECTIONS', 'PRIVATE'] }
    : { in: ['PUBLIC'] }

  const [offerings, brokeredOfferings] = await Promise.all([
    prisma.offering.findMany({
      where: { ownerId: profileId, isActive: true, visibility: visibilityFilter },
      include: { _count: { select: { requests: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.brokeredOffering.findMany({
      where: { brokerId: profileId },
      include: {
        offering: {
          include: {
            owner: { select: { id: true, name: true, headline: true } },
          },
        },
      },
    }),
  ])

  // Check which offerings current user has already brokered
  const alreadyBrokered = isOwnProfile ? new Set<string>() : new Set(
    (await prisma.brokeredOffering.findMany({
      where: { brokerId: currentUserId, offeringId: { in: offerings.map((o) => o.id) } },
      select: { offeringId: true },
    })).map((b) => b.offeringId)
  )

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      {/* Profile header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-2xl font-bold text-indigo-700 shrink-0">
              {user.name[0]}
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">{user.name}</h1>
              {user.headline && <p className="text-slate-600 mt-0.5">{user.headline}</p>}
              {user.location && (
                <p className="text-sm text-slate-400 mt-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {user.location}
                </p>
              )}
              {!isOwnProfile && mutuals.length > 0 && (
                <p className="text-sm text-indigo-600 mt-1.5 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />
                  {mutuals.length} mutual connection{mutuals.length > 1 ? 's' : ''}: {mutuals.slice(0, 2).map((m) => m.name).join(', ')}
                  {mutuals.length > 2 && ` +${mutuals.length - 2}`}
                </p>
              )}
            </div>
          </div>

          <div className="shrink-0">
            {isOwnProfile ? (
              <Link
                href="/profile/edit"
                className="flex items-center gap-2 text-sm text-slate-600 border border-slate-300 px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors font-medium"
              >
                <Edit className="w-3.5 h-3.5" />
                Edit profile
              </Link>
            ) : (
              <ConnectButton
                targetUserId={profileId}
                isConnected={isConn}
                existingConnection={existingConn}
                currentUserId={currentUserId}
              />
            )}
          </div>
        </div>

        {user.bio && (
          <p className="text-sm text-slate-600 mt-4 pt-4 border-t border-slate-100 leading-relaxed">{user.bio}</p>
        )}
      </div>

      {/* Offerings */}
      <section className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-900">
            {isOwnProfile ? 'Your offerings' : `What ${user.name.split(' ')[0]} offers`}
            <span className="text-slate-400 font-normal ml-2 text-sm">({offerings.length})</span>
          </h2>
          {isOwnProfile && (
            <Link href="/offerings/new" className="text-sm text-indigo-600 hover:underline font-medium">
              + Add offering
            </Link>
          )}
        </div>

        {offerings.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-6 text-center">
            <p className="text-slate-400 text-sm">
              {isOwnProfile ? "You haven't added any offerings yet." : `${user.name.split(' ')[0]} hasn't added offerings visible to you.`}
            </p>
            {isOwnProfile && (
              <Link href="/offerings/new" className="mt-3 inline-block text-sm text-indigo-600 hover:underline">
                Add your first offering →
              </Link>
            )}
          </div>
        ) : (
          <div className="grid gap-3">
            {offerings.map((offering) => (
              <div key={offering.id} className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <Link href={`/offerings/${offering.id}`} className="font-medium text-slate-900 hover:text-indigo-700 transition-colors text-sm">
                      {offering.title}
                    </Link>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{offering.description}</p>
                    <p className="text-xs text-slate-400 mt-1">{offering._count.requests} request{offering._count.requests !== 1 ? 's' : ''}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <CategoryBadge category={offering.category} />
                    {!isOwnProfile && isConn && !alreadyBrokered.has(offering.id) && (
                      <BrokerButton offeringId={offering.id} offeringTitle={offering.title} />
                    )}
                    {alreadyBrokered.has(offering.id) && (
                      <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        Surfacing
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Brokered offerings */}
      {brokeredOfferings.length > 0 && (
        <section>
          <h2 className="font-semibold text-slate-900 mb-4">
            {isOwnProfile ? 'Offerings you surface' : `What ${user.name.split(' ')[0]} can broker`}
            <span className="text-slate-400 font-normal ml-2 text-sm">({brokeredOfferings.length})</span>
          </h2>
          <div className="grid gap-3">
            {brokeredOfferings.map((b) => (
              <div key={b.id} className="bg-white border border-slate-200 rounded-xl p-4 border-l-4 border-l-amber-400">
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <Link href={`/offerings/${b.offering.id}`} className="font-medium text-slate-900 hover:text-indigo-700 text-sm">
                      {b.offering.title}
                    </Link>
                    <p className="text-xs text-slate-500 mt-0.5">by {b.offering.owner.name}</p>
                    {b.note && <p className="text-xs text-amber-700 mt-1 italic">"{b.note}"</p>}
                  </div>
                  <CategoryBadge category={b.offering.category} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
