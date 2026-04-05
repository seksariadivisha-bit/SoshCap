import AppShell from '@/components/AppShell'
import { getDemoUser } from '@/lib/demo'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getDemoUser()
  const currentUser = user ? { id: user.id, name: user.name, email: user.email || '' } : null
  return <AppShell currentUser={currentUser}>{children}</AppShell>
}
