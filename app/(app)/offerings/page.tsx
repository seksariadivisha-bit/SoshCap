import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { CategoryBadge } from '@/components/CategoryBadge'
import { Gift, Plus, Eye, EyeOff } from 'lucide-react'
import ToggleOfferingButton from '@/components/ToggleOfferingButton'

export default async function OfferingsPage() {
  const session = await auth()
  if (!session?.user?.id) return null

  const offerings = await prisma.offering.findMany({
    where: { ownerId: session.user.id },
    include: { _count: { select: { requests: true } } },
    orderBy: { createdAt: 'desc' },
  })

  const active = offerings.filter((o) => o.isActive)
  const inactive = offerings.filter((o) => !o.isActive)

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Offerings</h1>
          <p className="text-slate-500 mt-1">{active.length} active, {inactive.length} inactive</p>
        </div>
        <Link
          href="/offerings/new"
          className="flex items-center gap-2 bg-indigo-600 text-white font-medium text-sm px-4 py-2.5 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New offering
        </Link>
      </div>

      {offerings.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-slate-200">
          <Gift className="w-10 h-10 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 font-medium">No offerings yet</p>
          <p className="text-sm text-slate-400 mt-1 max-w-xs mx-auto">
            List what you can genuinely offer — referrals, intros, expertise, supplier contacts.
          </p>
          <Link href="/offerings/new" className="inline-block mt-5 text-sm bg-indigo-600 text-white font-medium px-5 py-2.5 rounded-lg hover:bg-indigo-700 transition-colors">
            Create your first offering
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {[...active, ...inactive].map((offering) => (
            <div key={offering.id} className={`bg-white border rounded-xl p-5 ${offering.isActive ? 'border-slate-200' : 'border-slate-100 opacity-60'}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Link href={`/offerings/${offering.id}`} className="font-semibold text-slate-900 hover:text-indigo-700 transition-colors">
                      {offering.title}
                    </Link>
                    {!offering.isActive && (
                      <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">Inactive</span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500 line-clamp-2">{offering.description}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                    <span>{offering._count.requests} request{offering._count.requests !== 1 ? 's' : ''}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      {offering.visibility === 'PUBLIC' ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      {offering.visibility}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <CategoryBadge category={offering.category} />
                  <div className="flex gap-2">
                    <ToggleOfferingButton offeringId={offering.id} isActive={offering.isActive} />
                    <Link href={`/offerings/${offering.id}`} className="text-xs text-indigo-600 hover:underline font-medium">
                      Manage
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
