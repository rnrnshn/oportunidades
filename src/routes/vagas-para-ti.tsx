import { createFileRoute } from '@tanstack/react-router'

import { JobSearchPage } from '@/features/job-search/job-search-page'

export const Route = createFileRoute('/vagas-para-ti')({
  component: JobSearchPage,
  head: () => ({
    meta: [
      { title: 'Vagas para ti | Oportunidades' },
      { name: 'description', content: 'Cria o teu perfil e vê as vagas e as empresas que combinam contigo, com o porquê de cada uma.' },
    ],
  }),
})
