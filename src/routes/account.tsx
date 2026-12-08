import { createFileRoute } from '@tanstack/react-router'

import { DashboardRedirect, redirectToDashboard } from '@/components/DashboardRedirect'
import { DASHBOARD_ACCOUNT_URL } from '@/lib/site'

export const Route = createFileRoute('/account')({
  beforeLoad: redirectToDashboard(DASHBOARD_ACCOUNT_URL),
  component: () => <DashboardRedirect href={DASHBOARD_ACCOUNT_URL} />,
  head: () => ({ meta: [{ name: 'robots', content: 'noindex' }] }),
})
