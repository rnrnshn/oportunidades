import { createFileRoute } from '@tanstack/react-router'

import { DashboardRedirect, redirectToDashboard } from '@/components/DashboardRedirect'
import { DASHBOARD_ACCOUNT_URL } from '@/lib/site'

// Old sub-pages (/account/password, /account/notifications) all go to the dashboard account page.
export const Route = createFileRoute('/account_/$')({
  beforeLoad: redirectToDashboard(DASHBOARD_ACCOUNT_URL),
  component: () => <DashboardRedirect href={DASHBOARD_ACCOUNT_URL} />,
  head: () => ({ meta: [{ name: 'robots', content: 'noindex' }] }),
})
