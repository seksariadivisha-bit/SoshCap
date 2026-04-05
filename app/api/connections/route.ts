import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'
import { createNotification } from '@/lib/notifications'

export async function GET() {
  const jar = await cookies()
  const userId = jar.get('demo_user_id')?.value || 'cmnlvu16g0000al0cek6ting8'


  const connections = await prisma.connection.findMany({
    where: {
      OR: [
        { initiatorId: userId, status: 'ACCEPTED' },
        { receiverId: userId, status: 'ACCEPTED' },
      ],
    },
    include: {
      initiator: { select: { id: true, name: true, headline: true, avatarUrl: true, location: true } },
      receiver: { select: { id: true, name: true, headline: true, avatarUrl: true, location: true } },
    },
    orderBy: { updatedAt: 'desc' },
  })

  const pending = await prisma.connection.findMany({
    where: {
      OR: [
        { initiatorId: userId, status: 'PENDING' },
        { receiverId: userId, status: 'PENDING' },
      ],
    },
    include: {
      initiator: { select: { id: true, name: true, headline: true, avatarUrl: true } },
      receiver: { select: { id: true, name: true, headline: true, avatarUrl: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ connections, pending })
}

export async function POST(req: NextRequest) {
  const jar = await cookies()
  const userId = jar.get('demo_user_id')?.value || 'cmnlvu16g0000al0cek6ting8'

  const { receiverId, message } = await req.json()
  const initiatorId = userId

  if (initiatorId === receiverId) {
    return NextResponse.json({ error: 'Cannot connect to yourself' }, { status: 400 })
  }

  const existing = await prisma.connection.findFirst({
    where: {
      OR: [
        { initiatorId, receiverId },
        { initiatorId: receiverId, receiverId: initiatorId },
      ],
    },
  })

  if (existing) {
    return NextResponse.json({ error: 'Connection already exists', status: existing.status }, { status: 409 })
  }

  const connection = await prisma.connection.create({
    data: { initiatorId, receiverId, message },
  })

  const sender = await prisma.user.findUnique({ where: { id: initiatorId }, select: { name: true } })
  await createNotification(
    receiverId,
    'CONNECTION_REQUEST',
    'New connection request',
    `${sender?.name} wants to connect with you`,
    `/network`
  )

  return NextResponse.json(connection, { status: 201 })
}
