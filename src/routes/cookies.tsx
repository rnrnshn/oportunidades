import { createFileRoute } from '@tanstack/react-router'

import { CookiesPage } from '@/features/legal/cookies'
import { seo } from '@/lib/seo'

export const Route = createFileRoute('/cookies')({
  head: () => seo({ title: 'Política de Cookies', description: 'Cookies e armazenamento local usados pela Oportunidades.', path: '/cookies' }),
  component: CookiesPage,
})
