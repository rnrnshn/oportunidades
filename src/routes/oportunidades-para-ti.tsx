import { seo } from '@/lib/seo'
import { createFileRoute } from '@tanstack/react-router'

import { JobSearchPage } from '@/features/job-search/job-search-page'

export const Route = createFileRoute('/oportunidades-para-ti')({
  component: JobSearchPage,
  head: () => seo({ title: 'Oportunidades para ti', description: 'Usa o teu CV ou preenche o perfil para encontrares vagas que combinam com a tua experiência.', path: '/oportunidades-para-ti' }),
})
