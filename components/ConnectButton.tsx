'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { UserPlus, UserCheck, Clock } from 'lucide-react'

interface Props {
  targetUserId: string
  isConnected: boolean
  existingConnection: { id: string; initiatorId: string; status: string } | null
  currentUserId: string
}

export default function ConnectButton({ targetUserId, isConnected, existingConnection, currentUserId }: Props) {
  const router = useRouter()
  const [message, setMessage] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)

  if (isConnected) {
    return (
      <span className="flex items-center gap-1.5 text-sm text-emerald-700 bg-emerald-50 px-4 py-2 rounded-lg border border-emerald-200 font-medium">
        <UserCheck className="w-4 h-4" /> Connected
      </span>
    )
  }

  if (existingConnection) {
    const isPending = existingConnection.status === 'PENDING'
    if (!isPending) return null

    if (existingConnection.initiatorId !== currentUserId) {
      // They sent us a request
      return (
        <div className="flex gap-2">
          <button
            onClick={async () => {
              await fetch(`/api/connections/${existingConnection.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'accept' }),
              })
              router.refresh()
            }}
            className="text-sm bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
          >
            Accept
          </button>
          <button
            onClick={async () => {
              await fetch(`/api/connections/${existingConnection.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'decline' }),
              })
              router.refresh()
            }}
            className="text-sm border border-slate-300 px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors text-slate-600"
          >
            Decline
          </button>
        </div>
      )
    }

    return (
      <span className="flex items-center gap-1.5 text-sm text-slate-500 bg-slate-100 px-4 py-2 rounded-lg font-medium">
        <Clock className="w-4 h-4" /> Pending
      </span>
    )
  }

  async function sendRequest() {
    setLoading(true)
    await fetch('/api/connections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ receiverId: targetUserId, message }),
    })
    setLoading(false)
    setShowForm(false)
    router.refresh()
  }

  if (showForm) {
    return (
      <div className="space-y-2 w-56">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Add a personal note (optional)"
          rows={3}
          className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
        />
        <div className="flex gap-2">
          <button onClick={() => setShowForm(false)} className="flex-1 text-sm border border-slate-300 rounded-lg py-2 hover:bg-slate-50">
            Cancel
          </button>
          <button
            onClick={sendRequest}
            disabled={loading}
            className="flex-1 text-sm bg-indigo-600 text-white rounded-lg py-2 hover:bg-indigo-700 disabled:opacity-50 font-medium"
          >
            {loading ? '...' : 'Send'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <button
      onClick={() => setShowForm(true)}
      className="flex items-center gap-2 text-sm bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
    >
      <UserPlus className="w-4 h-4" />
      Connect
    </button>
  )
}
