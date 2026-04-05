import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'
import { getMutualConnections, getConnectionIds } from '@/lib/graph'

export async function GET(req: NextRequest) {
  const jar = await cookies()
  const userId = jar.get('demo_user_id')?.value || 'cmnlvu16g0000al0cek6ting8'

  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q') || ''

  if (!q || q.length < 2) return NextResponse.json({ users: [] })

  const myConnectionIds = await getConnectionIds(userId)

  const users = await prisma.user.findMany({
    where: {
      id: { not: userId },
      OR: [
        { name: { contains: q } },
        { email: { contains: q } },
        { headline: { contains: q } },
      ],
    },
    select: { id: true, name: true, headline: true, avatarUrl: true, location: true },
    take: 10,
  })

  const withContext = await Promise.all(
    users.map(async (u) => {
      const isConnected = myConnectionIds.includes(u.id)
      const mutuals = isConnected ? [] : await getMutualConnections(userId, u.id)
      const pendingConn = await prisma.connection.findFirst({
        where: {
          OR: [
            { initiatorId: userId, receiverId: u.id },
            { initiatorId: u.id, receiverId: userId },
          ],
          status: 'PENDING',
        },
      })
      return { ...u, isConnected, mutualCount: mutuals.length, pendingConnection: pendingConn || null }
    })
  )

  return NextResponse.json({ users: withContext })
}
