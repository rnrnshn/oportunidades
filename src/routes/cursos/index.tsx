import { coursesListOptions } from '@/features/public/courses/api'
import { seo } from '@/lib/seo'
import { createFileRoute } from '@tanstack/react-router'

import { CoursesPage } from '@/features/public/courses-page'

export const Route = createFileRoute('/cursos/')({
  loader: ({ context }) => context.queryClient.prefetchQuery(coursesListOptions),
  component: CoursesPage,
  head: () => seo({ title: 'Cursos e programas em Moçambique', description: 'Compara cursos superiores por universidade, área, nível e regime de estudos.', path: '/cursos' }),
})
