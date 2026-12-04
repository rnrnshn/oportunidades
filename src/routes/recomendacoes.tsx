import { createFileRoute } from '@tanstack/react-router'

import { ForYouPage } from '@/features/recommendations/for-you-page'

export const Route = createFileRoute('/recomendacoes')({
  component: ForYouPage,
  head: () => ({ meta: [{ title: 'Recomendações | Oportunidades' }, { name: 'description', content: 'Encontra oportunidades adequadas aos teus objectivos.' }] }),
})
