import { createFileRoute } from '@tanstack/react-router'

import { ProfilePage } from '@/features/profile/profile-page'

export const Route = createFileRoute('/perfil')({
  component: ProfilePage,
  head: () => ({ meta: [{ title: 'O meu perfil | Oportunidades' }, { name: 'robots', content: 'noindex' }] }),
})
