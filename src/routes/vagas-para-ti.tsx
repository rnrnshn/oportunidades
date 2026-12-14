import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/vagas-para-ti')({
  beforeLoad: () => {
    throw redirect({ to: '/oportunidades-para-ti', replace: true })
  },
})
