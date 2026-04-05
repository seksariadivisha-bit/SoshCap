import { cookies } from 'next/headers'
import { prisma } from './prisma'
export { DEMO_USERS, DEFAULT_USER_ID } from './demo-users'
import { DEFAULT_USER_ID } from './demo-users'

export async function getDemoUserId(): Promise<string> {
  const jar = await cookies()
  return jar.get('demo_user_id')?.value || DEFAULT_USER_ID
}

export async function getDemoUser() {
  const id = await getDemoUserId()
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, headline: true, bio: true, avatarUrl: true, location: true },
  })
  return user || (await prisma.user.findUnique({
    where: { id: DEFAULT_USER_ID },
    select: { id: true, name: true, email: true, headline: true, bio: true, avatarUrl: true, location: true },
  }))
}
