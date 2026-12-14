import { createFileRoute } from '@tanstack/react-router'

import { JobSearchPage } from '@/features/job-search/job-search-page'

export const Route = createFileRoute('/oportunidades-para-ti')({
  component: JobSearchPage,
  head: () => ({
    meta: [
      { title: 'Oportunidades para ti | Oportunidades' },
      { name: 'description', content: 'Usa o teu CV ou preenche o teu perfil para encontrares vagas e empresas que combinam com a tua experiência.' },
    ],
  }),
})
