'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Search, ArrowLeft, Users } from 'lucide-react'

type SearchUser = {
  id: string
  name: string
  headline: string | null
  avatarUrl: string | null
  location: string | null
  isConnected: boolean
  mutualCount: number
  pendingConnection: { id: string; initiatorId: string } | null
}

export default function InvitePage() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchUser[]>([])
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [selectedUser, setSelectedUser] = useState<SearchUser | null>(null)

  async function search(q: string) {
    setQuery(q)
    if (q.length < 2) { setResults([]); return }
    setLoading(true)
    const res = await fetch(`/api/users/search?q=${encodeURIComponent(q)}`)
    const data = await res.json()
    setResults(data.users || [])
    setLoading(false)
  }

  async function connect(user: SearchUser) {
    setSending(user.id)
    await fetch('/api/connections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ receiverId: user.id, message }),
    })
    setSending(null)
    setSelectedUser(null)
    setMessage('')
    router.refresh()
    // Refresh search results
    await search(query)
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/network" className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
          <ArrowLeft className="w-4 h-4 text-slate-600" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Find People</h1>
          <p className="text-slate-500 mt-0.5 text-sm">Search for people to connect with</p>
        </div>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => search(e.target.value)}
          placeholder="Search by name, email, or headline..."
          className="w-full pl-9 pr-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          autoFocus
        />
        {loading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        )}
      </div>

      {results.length > 0 && (
        <div className="space-y-3">
          {results.map((user) => (
            <div key={user.id} className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-700 shrink-0">
                    {user.name[0]}
                  </div>
                  <div>
                    <Link href={`/profile/${user.id}`} className="font-medium text-slate-900 hover:underline text-sm">
                      {user.name}
                    </Link>
                    {user.headline && <p className="text-xs text-slate-500 mt-0.5">{user.headline}</p>}
                    {user.location && <p className="text-xs text-slate-400">{user.location}</p>}
                    {user.mutualCount > 0 && (
                      <p className="text-xs text-indigo-600 mt-1 flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {user.mutualCount} mutual connection{user.mutualCount > 1 ? 's' : ''}
                      </p>
                    )}
                  </div>
                </div>

                <div className="shrink-0">
                  {user.isConnected ? (
                    <span className="text-xs text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200 font-medium">
                      Connected
                    </span>
                  ) : user.pendingConnection ? (
                    <span className="text-xs text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full font-medium">
                      Pending
                    </span>
                  ) : selectedUser?.id === user.id ? (
                    <div className="space-y-2 w-48">
                      <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Add a note (optional)"
                        rows={2}
                        className="w-full text-xs border border-slate-300 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => setSelectedUser(null)}
                          className="flex-1 text-xs border border-slate-300 rounded-lg py-1 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => connect(user)}
                          disabled={sending === user.id}
                          className="flex-1 text-xs bg-indigo-600 text-white rounded-lg py-1 hover:bg-indigo-700 disabled:opacity-50 font-medium"
                        >
                          {sending === user.id ? '...' : 'Send'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setSelectedUser(user)}
                      className="text-xs bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                    >
                      Connect
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {query.length >= 2 && !loading && results.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
          <p className="text-slate-500">No users found for "{query}"</p>
        </div>
      )}

      {query.length === 0 && (
        <div className="text-center py-12 text-slate-400">
          <Search className="w-8 h-8 mx-auto mb-3 opacity-40" />
          <p className="text-sm">Type at least 2 characters to search</p>
        </div>
      )}
    </div>
  )
}
