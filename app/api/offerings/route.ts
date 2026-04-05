import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getConnectionIds } from '@/lib/graph'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userId = session.user.id
  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q') || ''
  const category = searchParams.get('category') || ''
  const ownerId = searchParams.get('userId') || ''

  const connectionIds = await getConnectionIds(userId)

  // Build visibility filter
  const visibilityFilter = ownerId
    ? undefined // if viewing specific user's offerings, apply different logic
    : {
        OR: [
          { visibility: 'PUBLIC' },
          { visibility: 'CONNECTIONS', ownerId: { in: connectionIds } },
          { ownerId: userId },
        ],
      }

  const where: Record<string, unknown> = {
    isActive: true,
    ...(visibilityFilter || {}),
    ...(ownerId ? { ownerId } : {}),
    ...(category ? { category } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { description: { contains: q } },
            { tags: { contains: q } },
          ],
        }
      : {}),
  }

  // For specific user's profile, show public + connections offerings if connected
  if (ownerId) {
    const isConnected = connectionIds.includes(ownerId) || ownerId === userId
    where.OR = isConnected || ownerId === userId
      ? [{ visibility: 'PUBLIC' }, { visibility: 'CONNECTIONS' }, { visibility: 'PRIVATE' }]
      : [{ visibility: 'PUBLIC' }]
  }

  const offerings = await prisma.offering.findMany({
    where,
    include: {
      owner: { select: { id: true, name: true, headline: true, avatarUrl: true } },
      _count: { select: { requests: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  // Also get brokered offerings visible to the user (through their connections)
  let brokered: unknown[] = []
  if (!ownerId) {
    brokered = await prisma.brokeredOffering.findMany({
      where: {
        brokerId: { in: connectionIds },
        offering: {
          isActive: true,
          ...(category ? { category } : {}),
          ...(q
            ? {
                OR: [
                  { title: { contains: q } },
                  { description: { contains: q } },
                  { tags: { contains: q } },
                ],
              }
            : {}),
        },
      },
      include: {
        offering: {
          include: {
            owner: { select: { id: true, name: true, headline: true, avatarUrl: true } },
            _count: { select: { requests: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })
  }

  return NextResponse.json({ offerings, brokered, connectionIds })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { title, description, category, visibility, tags } = await req.json()

  if (!title || !description || !category) {
    return NextResponse.json({ error: 'Title, description, and category are required' }, { status: 400 })
  }

  const offering = await prisma.offering.create({
    data: {
      ownerId: session.user.id,
      title,
      description,
      category,
      visibility: visibility || 'CONNECTIONS',
      tags: Array.isArray(tags) ? tags.join(',') : (tags || ''),
    },
    include: {
      owner: { select: { id: true, name: true, headline: true, avatarUrl: true } },
    },
  })

  return NextResponse.json(offering, { status: 201 })
}
