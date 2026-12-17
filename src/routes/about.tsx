import { seo } from '@/lib/seo'
import { createFileRoute } from '@tanstack/react-router'

import { PublicAboutPage } from '@/features/public/about'

export const Route = createFileRoute('/about')({
  head: () => seo({ title: 'Sobre a Oportunidades', description: 'Conhece a plataforma moçambicana que reúne oportunidades de estudo e trabalho.', path: '/about' }),
  component: PublicAboutPage,
})
