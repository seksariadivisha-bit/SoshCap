import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { areConnected } from '@/lib/graph'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { offeringId, note } = await req.json()
  const brokerId = session.user.id

  const offering = await prisma.offering.findUnique({ where: { id: offeringId } })
  if (!offering) return NextResponse.json({ error: 'Offering not found' }, { status: 404 })
  if (offering.ownerId === brokerId) {
    return NextResponse.json({ error: 'Cannot broker your own offering' }, { status: 400 })
  }

  const connected = await areConnected(brokerId, offering.ownerId)
  if (!connected) {
    return NextResponse.json({ error: 'You must be connected to the offering owner to broker it' }, { status: 403 })
  }

  const existing = await prisma.brokeredOffering.findUnique({
    where: { brokerId_offeringId: { brokerId, offeringId } },
  })
  if (existing) {
    return NextResponse.json({ error: 'Already brokering this offering' }, { status: 409 })
  }

  const brokered = await prisma.brokeredOffering.create({
    data: { brokerId, offeringId, note },
    include: { offering: { include: { owner: { select: { id: true, name: true } } } } },
  })

  return NextResponse.json(brokered, { status: 201 })
}
