import { seo } from '@/lib/seo'
import { Outlet, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/mentoria')({
  component: MentoriaLayout,
  head: () => seo({ title: 'Mentoria em Moçambique', description: 'Encontra mentores para conversar sobre estudos, trabalho e desenvolvimento profissional.', path: '/mentoria' }),
})

function MentoriaLayout() {
  return <Outlet />
}
