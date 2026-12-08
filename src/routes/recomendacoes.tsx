import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/recomendacoes')({
  beforeLoad: () => {
    throw redirect({ to: '/oportunidades-para-ti', replace: true })
  },
})
