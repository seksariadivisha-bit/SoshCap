import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const offering = await prisma.offering.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, name: true, headline: true, avatarUrl: true, bio: true } },
      requests: {
        include: {
          requester: { select: { id: true, name: true, headline: true, avatarUrl: true } },
          introductionRequest: true,
        },
        orderBy: { createdAt: 'desc' },
      },
      brokered: {
        select: { id: true, brokerId: true, note: true },
      },
    },
  })

  if (!offering) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(offering)
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const offering = await prisma.offering.findUnique({ where: { id } })
  if (!offering) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (offering.ownerId !== session.user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { title, description, category, visibility, tags, isActive } = await req.json()

  const updated = await prisma.offering.update({
    where: { id },
    data: {
      ...(title !== undefined ? { title } : {}),
      ...(description !== undefined ? { description } : {}),
      ...(category !== undefined ? { category } : {}),
      ...(visibility !== undefined ? { visibility } : {}),
      ...(tags !== undefined ? { tags: Array.isArray(tags) ? tags.join(',') : tags } : {}),
      ...(isActive !== undefined ? { isActive } : {}),
    },
  })

  return NextResponse.json(updated)
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const offering = await prisma.offering.findUnique({ where: { id } })
  if (!offering) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (offering.ownerId !== session.user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  await prisma.offering.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
