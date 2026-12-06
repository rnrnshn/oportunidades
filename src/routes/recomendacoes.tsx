import { createFileRoute, redirect } from '@tanstack/react-router'

// The quiz (features/public/recommendations-page, features/recommendations/for-you-page) is hidden
// until the recommendations feature is settled; links to it were removed and old links go home.
export const Route = createFileRoute('/recomendacoes')({
  beforeLoad: () => {
    throw redirect({ to: '/' })
  },
  head: () => ({ meta: [{ name: 'robots', content: 'noindex' }] }),
})
