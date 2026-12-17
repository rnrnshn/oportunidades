import { articlesListOptions } from '@/features/public/articles/api'
import { seo } from '@/lib/seo'
import { createFileRoute } from '@tanstack/react-router'

import { ArticlesPage } from '@/features/public/articles-page'

export const Route = createFileRoute('/artigos/')({
  loader: ({ context }) => context.queryClient.prefetchQuery(articlesListOptions),
  component: ArticlesPage,
  head: () => seo({ title: 'Artigos e guias', description: 'Lê guias sobre candidaturas, bolsas, estudos e carreira em Moçambique.', path: '/artigos' }),
})
