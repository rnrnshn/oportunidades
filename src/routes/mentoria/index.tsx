import { MentorsPage } from '@/features/public/mentors-page'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/mentoria/')({
  validateSearch: (search: Record<string, unknown>): { seccao?: 'grupos' } => (
    search.seccao === 'grupos' ? { seccao: 'grupos' } : {}
  ),
  component: MentorsPage,
})
