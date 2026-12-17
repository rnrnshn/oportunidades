import { scholarshipsListOptions } from '@/features/public/scholarships/api/get-scholarships'
import { seo } from '@/lib/seo'
import { createFileRoute } from '@tanstack/react-router'

import { ScholarshipsPage } from '@/features/public/scholarships'

export const Route = createFileRoute('/bolsas/')({
  loader: ({ context }) => context.queryClient.prefetchQuery(scholarshipsListOptions),
  component: ScholarshipsPage,
  head: () => seo({ title: 'Bolsas de estudo', description: 'Consulta bolsas de estudo em Moçambique e no estrangeiro, prazos, cobertura e requisitos.', path: '/bolsas' }),
})
