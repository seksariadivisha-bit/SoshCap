import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createNotification } from '@/lib/notifications'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const request = await prisma.request.findUnique({
    where: { id },
    include: {
      requester: { select: { id: true, name: true, headline: true, avatarUrl: true, bio: true } },
      targetUser: { select: { id: true, name: true, headline: true, avatarUrl: true } },
      offering: { include: { owner: { select: { id: true, name: true } } } },
      introductionRequest: {
        include: { broker: { select: { id: true, name: true, headline: true, avatarUrl: true } } },
      },
    },
  })

  if (!request) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(request)
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const { action, note } = await req.json()
  const userId = session.user.id

  const request = await prisma.request.findUnique({
    where: { id },
    include: { offering: true, introductionRequest: true },
  })
  if (!request) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  if (action === 'withdraw') {
    if (request.requesterId !== userId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    const updated = await prisma.request.update({ where: { id }, data: { status: 'WITHDRAWN' } })
    return NextResponse.json(updated)
  }

  if (request.targetUserId !== userId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  let newStatus = ''
  if (action === 'accept') newStatus = 'ACCEPTED'
  else if (action === 'decline') newStatus = 'DECLINED'
  else if (action === 'complete') newStatus = 'COMPLETED'
  else return NextResponse.json({ error: 'Invalid action' }, { status: 400 })

  const updated = await prisma.request.update({
    where: { id },
    data: { status: newStatus },
  })

  if (request.introductionRequest && action === 'accept') {
    await prisma.introductionRequest.update({
      where: { requestId: id },
      data: { status: 'ACCEPTED' },
    })
  }

  const owner = await prisma.user.findUnique({ where: { id: userId }, select: { name: true } })
  const notifMap: Record<string, string> = {
    accept: 'REQUEST_ACCEPTED',
    decline: 'REQUEST_DECLINED',
    complete: 'REQUEST_COMPLETED',
  }

  const bodyMap: Record<string, string> = {
    accept: `${owner?.name} accepted your request for "${request.offering.title}"`,
    decline: `${owner?.name} declined your request for "${request.offering.title}"`,
    complete: `${owner?.name} marked your request for "${request.offering.title}" as complete`,
  }

  await createNotification(
    request.requesterId,
    notifMap[action],
    action === 'accept' ? 'Request accepted!' : action === 'complete' ? 'Request completed!' : 'Request declined',
    bodyMap[action],
    `/requests`
  )

  // Also notify broker if intro was accepted
  if (request.introductionRequest?.brokerId && action === 'accept') {
    await createNotification(
      request.introductionRequest.brokerId,
      'REQUEST_ACCEPTED',
      'Introduction successful!',
      `${owner?.name} accepted the intro you made for "${request.offering.title}"`,
      `/requests`
    )
  }

  return NextResponse.json(updated)
}
