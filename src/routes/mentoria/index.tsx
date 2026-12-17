import { groupSessionsOptions } from '@/features/public/mentorship/group-sessions'
import { mentorsListOptions } from '@/features/public/mentorship/api'
import { MentorsPage } from '@/features/public/mentors-page'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/mentoria/')({
  validateSearch: (search: Record<string, unknown>): { seccao?: 'grupos' } => (
    search.seccao === 'grupos' ? { seccao: 'grupos' } : {}
  ),
  loaderDeps: ({ search }) => ({ seccao: search.seccao }),
  loader: ({ context, deps }) => deps.seccao === 'grupos'
    ? context.queryClient.prefetchQuery(groupSessionsOptions)
    : context.queryClient.prefetchQuery(mentorsListOptions),
  component: MentorsPage,
})
