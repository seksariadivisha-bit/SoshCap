import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createNotification } from '@/lib/notifications'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const { action } = await req.json()
  const userId = session.user.id

  const connection = await prisma.connection.findUnique({ where: { id } })
  if (!connection) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  if (connection.receiverId !== userId && action !== 'withdraw') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  if (action === 'withdraw' && connection.initiatorId !== userId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const statusMap: Record<string, string> = {
    accept: 'ACCEPTED',
    decline: 'DECLINED',
    withdraw: 'DECLINED',
  }

  const updated = await prisma.connection.update({
    where: { id },
    data: { status: statusMap[action] || 'DECLINED' },
  })

  if (action === 'accept') {
    const acceptor = await prisma.user.findUnique({ where: { id: userId }, select: { name: true } })
    await createNotification(
      connection.initiatorId,
      'CONNECTION_ACCEPTED',
      'Connection accepted',
      `${acceptor?.name} accepted your connection request`,
      `/profile/${userId}`
    )
  }

  return NextResponse.json(updated)
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const userId = session.user.id

  const connection = await prisma.connection.findUnique({ where: { id } })
  if (!connection) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (connection.initiatorId !== userId && connection.receiverId !== userId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await prisma.connection.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
