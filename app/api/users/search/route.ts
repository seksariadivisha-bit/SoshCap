import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getMutualConnections, getConnectionIds } from '@/lib/graph'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q') || ''

  if (!q || q.length < 2) return NextResponse.json({ users: [] })

  const userId = session.user.id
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
