import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { areConnected, getMutualConnections } from '@/lib/graph'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const userId = session.user.id

  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, headline: true, bio: true, avatarUrl: true, location: true, createdAt: true },
  })

  if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const [connected, mutuals, existingConn] = await Promise.all([
    areConnected(userId, id),
    getMutualConnections(userId, id),
    prisma.connection.findFirst({
      where: {
        OR: [
          { initiatorId: userId, receiverId: id },
          { initiatorId: id, receiverId: userId },
        ],
      },
    }),
  ])

  return NextResponse.json({ user, isConnected: connected, mutuals, existingConnection: existingConn })
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  if (id !== session.user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { name, headline, bio, avatarUrl, location } = await req.json()

  const updated = await prisma.user.update({
    where: { id },
    data: {
      ...(name !== undefined ? { name } : {}),
      ...(headline !== undefined ? { headline } : {}),
      ...(bio !== undefined ? { bio } : {}),
      ...(avatarUrl !== undefined ? { avatarUrl } : {}),
      ...(location !== undefined ? { location } : {}),
    },
    select: { id: true, name: true, headline: true, bio: true, avatarUrl: true, location: true },
  })

  return NextResponse.json(updated)
}
