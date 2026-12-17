import { seo } from '@/lib/seo'
import { createFileRoute } from '@tanstack/react-router'

import { PublicHomePage } from '@/features/public/home'

export const Route = createFileRoute('/')({
  head: () => seo({ title: 'Cursos, bolsas e empregos em Moçambique', description: 'Pesquisa oportunidades de estudo e trabalho em Moçambique. Consulta requisitos e segue para a candidatura.', path: '/' }),
  component: PublicHomePage,
})
