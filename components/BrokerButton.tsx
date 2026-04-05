'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function BrokerButton({ offeringId, offeringTitle }: { offeringId: string; offeringTitle: string }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit() {
    setLoading(true)
    await fetch('/api/brokered-offerings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ offeringId, note }),
    })
    setLoading(false)
    setOpen(false)
    setNote('')
    router.refresh()
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="text-xs text-amber-700 border border-amber-300 bg-amber-50 px-2.5 py-1 rounded-lg hover:bg-amber-100 transition-colors font-medium"
      >
        Surface for connections
      </button>

      {open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setOpen(false)}>
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-semibold text-slate-900 mb-1">Surface for your connections</h3>
            <p className="text-sm text-slate-500 mb-4">
              <span className="font-medium text-slate-700">{offeringTitle}</span>
            </p>
            <p className="text-xs text-slate-500 mb-3 bg-amber-50 border border-amber-200 rounded-lg p-3">
              Your connections will see this offering with your name as the broker. They can request an intro through you.
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Your note (optional)</label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                placeholder="Why do you vouch for this? 'My colleague Sarah is incredible at fundraising strategy...'"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              />
            </div>
            <div className="flex gap-2">
              <button onClick={() => setOpen(false)} className="flex-1 py-2 border border-slate-300 rounded-lg text-sm text-slate-600 hover:bg-slate-50">
                Cancel
              </button>
              <button
                onClick={submit}
                disabled={loading}
                className="flex-1 py-2 bg-amber-500 text-white rounded-lg text-sm font-medium hover:bg-amber-600 disabled:opacity-50"
              >
                {loading ? 'Surfacing...' : 'Surface it'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
