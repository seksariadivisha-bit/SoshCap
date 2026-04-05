'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Users, ChevronDown, ChevronUp } from 'lucide-react'
import { DEMO_USERS } from '@/lib/demo-users'

export default function DemoSwitcher({ currentUserId }: { currentUserId: string }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [switching, setSwitching] = useState<string | null>(null)

  const current = DEMO_USERS.find((u) => u.id === currentUserId) || DEMO_USERS[0]

  async function switchTo(userId: string) {
    if (userId === currentUserId) { setOpen(false); return }
    setSwitching(userId)
    await fetch('/api/demo/switch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId }),
    })
    setSwitching(null)
    setOpen(false)
    router.refresh()
  }

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50">
      {open && (
        <div className="mb-2 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden w-80">
          <div className="px-4 py-3 border-b border-slate-100">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Browse as a different person</p>
          </div>
          <div className="py-1.5">
            {DEMO_USERS.map((u) => (
              <button
                key={u.id}
                onClick={() => switchTo(u.id)}
                disabled={switching === u.id}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-slate-50 transition-colors ${u.id === currentUserId ? 'bg-indigo-50' : ''}`}
              >
                <span className="text-lg w-7 text-center">{u.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${u.id === currentUserId ? 'text-indigo-700' : 'text-slate-900'}`}>
                    {u.name}
                    {u.id === currentUserId && <span className="ml-1.5 text-xs font-normal text-indigo-500">● you</span>}
                  </p>
                  <p className="text-xs text-slate-400 truncate">{u.headline}</p>
                </div>
                {switching === u.id && (
                  <div className="w-3.5 h-3.5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin shrink-0" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2.5 bg-slate-900 text-white text-sm font-medium px-4 py-2.5 rounded-full shadow-xl hover:bg-slate-800 transition-colors"
      >
        <span className="text-base">{current.emoji}</span>
        <span>Viewing as <strong>{current.name.split(' ')[0]}</strong></span>
        <span className="text-slate-400 text-xs">{current.headline}</span>
        {open ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" /> : <ChevronUp className="w-3.5 h-3.5 text-slate-400" />}
      </button>
    </div>
  )
}
