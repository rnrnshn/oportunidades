import { opportunitiesListOptions } from '@/features/public/opportunities/api'
import { seo } from '@/lib/seo'
import { createFileRoute } from '@tanstack/react-router'

import { OpportunitiesPage } from '@/features/public/opportunities-page'

export const Route = createFileRoute('/oportunidades/')({
  loader: ({ context }) => context.queryClient.prefetchQuery(opportunitiesListOptions),
  component: OpportunitiesPage,
  head: () => seo({ title: 'Oportunidades em Moçambique', description: 'Encontra bolsas, estágios, vagas, intercâmbios, workshops e competições.', path: '/oportunidades' }),
})
