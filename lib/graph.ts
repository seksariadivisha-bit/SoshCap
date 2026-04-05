import { prisma } from './prisma'

export async function getConnectionIds(userId: string): Promise<string[]> {
  const connections = await prisma.connection.findMany({
    where: {
      OR: [
        { initiatorId: userId, status: 'ACCEPTED' },
        { receiverId: userId, status: 'ACCEPTED' },
      ],
    },
    select: { initiatorId: true, receiverId: true },
  })
  return connections.map((c) =>
    c.initiatorId === userId ? c.receiverId : c.initiatorId
  )
}

export async function areConnected(
  userId: string,
  targetId: string
): Promise<boolean> {
  if (userId === targetId) return false
  const conn = await prisma.connection.findFirst({
    where: {
      OR: [
        { initiatorId: userId, receiverId: targetId, status: 'ACCEPTED' },
        { initiatorId: targetId, receiverId: userId, status: 'ACCEPTED' },
      ],
    },
  })
  return !!conn
}

export async function getMutualConnections(
  userId: string,
  targetId: string
): Promise<{ id: string; name: string; avatarUrl: string | null; headline: string | null }[]> {
  const [myConns, theirConns] = await Promise.all([
    getConnectionIds(userId),
    getConnectionIds(targetId),
  ])
  const mutualIds = myConns.filter((id) => theirConns.includes(id))
  if (mutualIds.length === 0) return []
  return prisma.user.findMany({
    where: { id: { in: mutualIds } },
    select: { id: true, name: true, avatarUrl: true, headline: true },
  })
}

export async function resolveRequestType(
  requesterId: string,
  offeringOwnerId: string
): Promise<'DIRECT' | 'INTRO'> {
  const connected = await areConnected(requesterId, offeringOwnerId)
  return connected ? 'DIRECT' : 'INTRO'
}
