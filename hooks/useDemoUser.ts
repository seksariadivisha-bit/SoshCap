'use client'

import { useEffect, useState } from 'react'

export function useDemoUser() {
  const [userId, setUserId] = useState<string>('')

  useEffect(() => {
    // Read the demo_user_id cookie
    const match = document.cookie.match(/demo_user_id=([^;]+)/)
    if (match) {
      setUserId(match[1])
    } else {
      // Default to Sarah Chen
      setUserId('cmnlvu16g0000al0cek6ting8')
    }
  }, [])

  return { userId }
}
