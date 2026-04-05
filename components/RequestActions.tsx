'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function RequestActions({
  requestId,
  status,
  isOwner,
}: {
  requestId: string
  status: string
  isOwner: boolean
}) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)

  async function act(action: string) {
    setLoading(action)
    await fetch(`/api/requests/${requestId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    })
    setLoading(null)
    router.refresh()
  }

  if (status === 'PENDING' && isOwner) {
    return (
      <div className="flex gap-2">
        <button
          onClick={() => act('accept')}
          disabled={!!loading}
          className="text-xs bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700 disabled:opacity-50 font-medium"
        >
          {loading === 'accept' ? '...' : 'Accept'}
        </button>
        <button
          onClick={() => act('decline')}
          disabled={!!loading}
          className="text-xs border border-slate-300 text-slate-600 px-3 py-1.5 rounded-lg hover:bg-slate-50 disabled:opacity-50"
        >
          {loading === 'decline' ? '...' : 'Decline'}
        </button>
      </div>
    )
  }

  if (status === 'ACCEPTED' && isOwner) {
    return (
      <button
        onClick={() => act('complete')}
        disabled={!!loading}
        className="text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-lg hover:bg-emerald-700 disabled:opacity-50 font-medium"
      >
        {loading === 'complete' ? '...' : 'Mark complete'}
      </button>
    )
  }

  const statusStyles: Record<string, string> = {
    PENDING: 'text-amber-700 bg-amber-50 border-amber-200',
    ACCEPTED: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    DECLINED: 'text-red-600 bg-red-50 border-red-200',
    COMPLETED: 'text-slate-600 bg-slate-50 border-slate-200',
    WITHDRAWN: 'text-slate-400 bg-slate-50 border-slate-100',
  }

  return (
    <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${statusStyles[status] || statusStyles.PENDING}`}>
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  )
}
