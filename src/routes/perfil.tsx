import { createFileRoute, redirect } from '@tanstack/react-router'

// The student profile is built and edited in the guided flow on /oportunidades-para-ti.
export const Route = createFileRoute('/perfil')({
  beforeLoad: () => {
    throw redirect({ to: '/oportunidades-para-ti' })
  },
  head: () => ({ meta: [{ name: 'robots', content: 'noindex' }] }),
})
