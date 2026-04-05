import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { areConnected, resolveRequestType } from '@/lib/graph'
import { createNotification } from '@/lib/notifications'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userId = session.user.id

  const received = await prisma.request.findMany({
    where: { targetUserId: userId },
    include: {
      requester: { select: { id: true, name: true, headline: true, avatarUrl: true } },
      offering: true,
      introductionRequest: {
        include: { broker: { select: { id: true, name: true, headline: true, avatarUrl: true } } },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  const sent = await prisma.request.findMany({
    where: { requesterId: userId },
    include: {
      targetUser: { select: { id: true, name: true, headline: true, avatarUrl: true } },
      offering: true,
      introductionRequest: {
        include: { broker: { select: { id: true, name: true, headline: true, avatarUrl: true } } },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  // Intro requests where current user is the broker
  const brokerRequests = await prisma.introductionRequest.findMany({
    where: { brokerId: userId, status: 'PENDING_BROKER' },
    include: {
      request: {
        include: {
          requester: { select: { id: true, name: true, headline: true, avatarUrl: true } },
          targetUser: { select: { id: true, name: true, headline: true, avatarUrl: true } },
          offering: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ received, sent, brokerRequests })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { offeringId, message, brokerId } = await req.json()
  const requesterId = session.user.id

  if (!offeringId || !message) {
    return NextResponse.json({ error: 'offeringId and message are required' }, { status: 400 })
  }

  const offering = await prisma.offering.findUnique({ where: { id: offeringId } })
  if (!offering || !offering.isActive) {
    return NextResponse.json({ error: 'Offering not found or inactive' }, { status: 404 })
  }

  if (offering.ownerId === requesterId) {
    return NextResponse.json({ error: 'Cannot request your own offering' }, { status: 400 })
  }

  const duplicate = await prisma.request.findFirst({
    where: { offeringId, requesterId, status: { in: ['PENDING', 'ACCEPTED'] } },
  })
  if (duplicate) {
    return NextResponse.json({ error: 'You already have an active request for this offering' }, { status: 409 })
  }

  const type = await resolveRequestType(requesterId, offering.ownerId)

  if (type === 'INTRO' && !brokerId) {
    // Find a mutual connection automatically
    const { getMutualConnections } = await import('@/lib/graph')
    const mutuals = await getMutualConnections(requesterId, offering.ownerId)
    if (mutuals.length === 0) {
      return NextResponse.json({ error: 'No mutual connection found to broker this intro' }, { status: 400 })
    }
    // Use first mutual as default broker - caller should specify
    return NextResponse.json({
      error: 'INTRO_REQUIRED',
      mutuals,
      message: 'Please specify a brokerId from the mutual connections list',
    }, { status: 422 })
  }

  if (type === 'INTRO' && brokerId) {
    // Validate broker is connected to both parties
    const [brokerToRequester, brokerToTarget] = await Promise.all([
      areConnected(brokerId, requesterId),
      areConnected(brokerId, offering.ownerId),
    ])
    if (!brokerToRequester || !brokerToTarget) {
      return NextResponse.json({ error: 'Selected broker is not connected to both parties' }, { status: 400 })
    }
  }

  const request = await prisma.request.create({
    data: {
      offeringId,
      requesterId,
      targetUserId: offering.ownerId,
      message,
      type,
      status: 'PENDING',
    },
  })

  if (type === 'INTRO' && brokerId) {
    await prisma.introductionRequest.create({
      data: { requestId: request.id, brokerId, status: 'PENDING_BROKER' },
    })

    const requester = await prisma.user.findUnique({ where: { id: requesterId }, select: { name: true } })
    const target = await prisma.user.findUnique({ where: { id: offering.ownerId }, select: { name: true } })

    await createNotification(
      brokerId,
      'INTRO_REQUEST_TO_BROKER',
      'Introduction request',
      `${requester?.name} is asking you to intro them to ${target?.name}'s offering: "${offering.title}"`,
      `/requests`
    )
  } else {
    const requester = await prisma.user.findUnique({ where: { id: requesterId }, select: { name: true } })
    await createNotification(
      offering.ownerId,
      'OFFERING_REQUEST',
      'New request for your offering',
      `${requester?.name} requested: "${offering.title}"`,
      `/requests`
    )
  }

  return NextResponse.json(request, { status: 201 })
}
