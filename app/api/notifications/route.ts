import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const jar = await cookies()
  const userId = jar.get('demo_user_id')?.value || 'cmnlvu16g0000al0cek6ting8'

  const { searchParams } = new URL(req.url)
  const unreadOnly = searchParams.get('unread') === 'true'

  const where = {
    userId: userId,
    ...(unreadOnly ? { read: false } : {}),
  }

  const notifications = await prisma.notification.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  const count = await prisma.notification.count({ where: { userId: userId, read: false } })

  return NextResponse.json({ notifications, unreadCount: count })
}

export async function PATCH(req: NextRequest) {
  const jar = await cookies()
  const userId = jar.get('demo_user_id')?.value || 'cmnlvu16g0000al0cek6ting8'

  const { ids, all } = await req.json()

  if (all) {
    await prisma.notification.updateMany({
      where: { userId: userId },
      data: { read: true },
    })
  } else if (ids?.length) {
    await prisma.notification.updateMany({
      where: { id: { in: ids }, userId: userId },
      data: { read: true },
    })
  }

  return NextResponse.json({ ok: true })
}
