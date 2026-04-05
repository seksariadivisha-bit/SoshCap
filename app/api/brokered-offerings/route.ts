import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'
import { areConnected } from '@/lib/graph'

export async function POST(req: NextRequest) {
  const jar = await cookies()
  const userId = jar.get('demo_user_id')?.value || 'cmnlvu16g0000al0cek6ting8'

  const { offeringId, note } = await req.json()
  const brokerId = userId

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
