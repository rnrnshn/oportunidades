import { createFileRoute } from '@tanstack/react-router'

import { DashboardRedirect, redirectToDashboard } from '@/components/DashboardRedirect'
import { DASHBOARD_SAVED_URL } from '@/lib/site'

export const Route = createFileRoute('/guardados')({
  beforeLoad: redirectToDashboard(DASHBOARD_SAVED_URL),
  component: () => <DashboardRedirect href={DASHBOARD_SAVED_URL} />,
  head: () => ({ meta: [{ name: 'robots', content: 'noindex' }] }),
})
