import { universitiesListOptions } from '@/features/public/universities/api/get-universities'
import { seo } from '@/lib/seo'
import { createFileRoute } from '@tanstack/react-router'

import { UniversitiesPage } from '@/features/public/universities'

export const Route = createFileRoute('/universidades')({
  head: () => seo({ title: 'Universidades em Moçambique', description: 'Consulta universidades, faculdades, cursos e informações de admissão em Moçambique.', path: '/universidades' }),
  loader: ({ context }) => context.queryClient.prefetchQuery(universitiesListOptions),
  component: UniversitiesPage,
})
