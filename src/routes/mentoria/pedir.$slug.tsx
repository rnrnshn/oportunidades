import { createFileRoute } from '@tanstack/react-router'
import { MentorRequestPage } from '@/features/public/mentor-request-page'

export const Route = createFileRoute('/mentoria/pedir/$slug')({
  validateSearch: (search: Record<string, unknown>): { horario?: string } => (
    typeof search.horario === 'string' ? { horario: search.horario } : {}
  ),
  component: MentorRequestPage,
  head: () => ({ meta: [{ title: 'Pedir mentoria | Oportunidades' }] }),
})
