'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function IntroActions({ introId }: { introId: string }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [brokerNote, setBrokerNote] = useState('')
  const [loading, setLoading] = useState<string | null>(null)

  async function act(action: string) {
    setLoading(action)
    await fetch(`/api/introductions/${introId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, brokerNote }),
    })
    setLoading(null)
    setOpen(false)
    router.refresh()
  }

  return (
    <>
      <div className="flex gap-2">
        <button
          onClick={() => setOpen(true)}
          className="text-xs bg-amber-600 text-white px-3 py-1.5 rounded-lg hover:bg-amber-700 font-medium"
        >
          Make intro
        </button>
        <button
          onClick={() => act('decline')}
          disabled={!!loading}
          className="text-xs border border-amber-300 text-amber-800 px-3 py-1.5 rounded-lg hover:bg-amber-100"
        >
          {loading === 'decline' ? '...' : 'Decline'}
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setOpen(false)}>
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-semibold text-slate-900 mb-2">Vouch for this intro</h3>
            <p className="text-sm text-slate-500 mb-4">
              Add a note to the offering owner explaining why you're making this intro (optional but recommended).
            </p>
            <textarea
              value={brokerNote}
              onChange={(e) => setBrokerNote(e.target.value)}
              rows={3}
              placeholder="e.g. 'I've known them for 3 years — they're serious and would be a great fit for your offering.'"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none mb-4"
            />
            <div className="flex gap-2">
              <button onClick={() => setOpen(false)} className="flex-1 py-2 border border-slate-300 rounded-lg text-sm text-slate-600 hover:bg-slate-50">
                Cancel
              </button>
              <button
                onClick={() => act('accept')}
                disabled={!!loading}
                className="flex-1 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading === 'accept' ? 'Making intro...' : 'Make the intro'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
