'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function NetworkActions({
  connectionId,
  action,
}: {
  connectionId: string
  action: 'incoming' | 'outgoing'
}) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)

  async function act(act: string) {
    setLoading(act)
    await fetch(`/api/connections/${connectionId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: act }),
    })
    setLoading(null)
    router.refresh()
  }

  if (action === 'incoming') {
    return (
      <div className="flex gap-2">
        <button
          onClick={() => act('accept')}
          disabled={!!loading}
          className="text-xs bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 font-medium"
        >
          {loading === 'accept' ? '...' : 'Accept'}
        </button>
        <button
          onClick={() => act('decline')}
          disabled={!!loading}
          className="text-xs border border-slate-300 text-slate-600 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
        >
          {loading === 'decline' ? '...' : 'Decline'}
        </button>
      </div>
    )
  }

  return null
}
