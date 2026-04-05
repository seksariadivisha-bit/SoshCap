import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createNotification } from '@/lib/notifications'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const { action, brokerNote } = await req.json()
  const userId = session.user.id

  const intro = await prisma.introductionRequest.findUnique({
    where: { id },
    include: {
      request: {
        include: { offering: true, requester: true },
      },
    },
  })

  if (!intro) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (intro.brokerId !== userId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  if (action === 'accept') {
    await prisma.introductionRequest.update({
      where: { id },
      data: { status: 'PENDING_TARGET', brokerNote },
    })

    const broker = await prisma.user.findUnique({ where: { id: userId }, select: { name: true } })
    await createNotification(
      intro.request.targetUserId,
      'INTRO_REQUEST_TO_TARGET',
      'Connection wants to make an intro',
      `${broker?.name} wants to intro ${intro.request.requester.name} to your offering: "${intro.request.offering.title}"`,
      `/requests`
    )

    return NextResponse.json({ status: 'PENDING_TARGET' })
  }

  if (action === 'decline') {
    await prisma.introductionRequest.update({
      where: { id },
      data: { status: 'DECLINED_BROKER' },
    })
    await prisma.request.update({
      where: { id: intro.requestId },
      data: { status: 'DECLINED' },
    })

    await createNotification(
      intro.request.requesterId,
      'REQUEST_DECLINED',
      'Intro request declined',
      `Your introduction request for "${intro.request.offering.title}" was declined`,
      `/requests`
    )

    return NextResponse.json({ status: 'DECLINED_BROKER' })
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
}
