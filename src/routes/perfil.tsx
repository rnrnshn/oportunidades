import { createFileRoute } from '@tanstack/react-router'

import { DashboardRedirect, redirectToDashboard } from '@/components/DashboardRedirect'
import { DASHBOARD_PROFILE_URL } from '@/lib/site'

export const Route = createFileRoute('/perfil')({
  beforeLoad: redirectToDashboard(DASHBOARD_PROFILE_URL),
  component: () => <DashboardRedirect href={DASHBOARD_PROFILE_URL} />,
  head: () => ({ meta: [{ name: 'robots', content: 'noindex' }] }),
})
