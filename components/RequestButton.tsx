'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

type MutualUser = { id: string; name: string; avatarUrl: string | null; headline: string | null }

interface Props {
  offeringId: string
  offeringTitle: string
  ownerId: string
  isDirect: boolean
  mutuals: MutualUser[]
  currentUserId: string
  brokeredBy?: string
}

export default function RequestButton({
  offeringId,
  offeringTitle,
  ownerId,
  isDirect,
  mutuals,
  currentUserId,
  brokeredBy,
}: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [selectedBroker, setSelectedBroker] = useState(mutuals[0]?.id || '')
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (currentUserId === ownerId) return null
  if (!isDirect && mutuals.length === 0) {
    return (
      <span className="text-xs text-slate-400 px-3 py-1.5 border border-slate-200 rounded-lg">
        No path available
      </span>
    )
  }

  async function submit() {
    if (!message.trim()) { setError('Please write a message'); return }
    setLoading(true)
    setError('')

    const body: Record<string, unknown> = { offeringId, message }
    if (!isDirect) body.brokerId = selectedBroker

    const res = await fetch('/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    if (!res.ok) {
      const d = await res.json()
      setError(d.error || 'Failed to send request')
      setLoading(false)
      return
    }

    setOpen(false)
    setMessage('')
    setStep(1)
    setLoading(false)
    router.push('/requests')
    router.refresh()
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${
          isDirect
            ? 'bg-indigo-600 text-white hover:bg-indigo-700'
            : 'bg-amber-100 text-amber-800 hover:bg-amber-200 border border-amber-300'
        }`}
      >
        {isDirect ? 'Request directly' : `Request via ${brokeredBy || mutuals[0]?.name}`}
      </button>

      {open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setOpen(false)}>
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl" onClick={(e) => e.stopPropagation()}>
            {step === 1 ? (
              <>
                <h3 className="font-semibold text-slate-900 mb-1">
                  {isDirect ? 'Request directly' : 'Request an intro'}
                </h3>
                <p className="text-sm text-slate-500 mb-4">
                  <span className="font-medium text-slate-700">{offeringTitle}</span>
                </p>

                {!isDirect && (
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Intro via</label>
                    <select
                      value={selectedBroker}
                      onChange={(e) => setSelectedBroker(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {mutuals.map((m) => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                      ))}
                    </select>
                    <p className="text-xs text-slate-400 mt-1">
                      This is a double opt-in intro — your mutual will need to agree before the offering owner sees your request.
                    </p>
                  </div>
                )}

                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Your message</label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    maxLength={500}
                    rows={4}
                    placeholder="Introduce yourself and explain why you're reaching out..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  />
                  <p className="text-xs text-slate-400 text-right mt-0.5">{message.length}/500</p>
                </div>

                {error && <p className="text-sm text-red-600 mb-3">{error}</p>}

                <div className="flex gap-2">
                  <button
                    onClick={() => setOpen(false)}
                    className="flex-1 py-2 border border-slate-300 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={submit}
                    disabled={loading}
                    className="flex-1 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Sending...' : isDirect ? 'Send request' : 'Request intro'}
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}
    </>
  )
}
