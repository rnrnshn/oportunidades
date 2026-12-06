import { createFileRoute, redirect } from '@tanstack/react-router'

// The student profile is built and edited in the guided flow on /vagas-para-ti.
export const Route = createFileRoute('/perfil')({
  beforeLoad: () => {
    throw redirect({ to: '/vagas-para-ti' })
  },
  head: () => ({ meta: [{ name: 'robots', content: 'noindex' }] }),
})
