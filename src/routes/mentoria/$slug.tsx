import { createFileRoute, notFound, rootRouteId } from '@tanstack/react-router'

import { MentorDetailPage } from '@/features/public/mentor-detail'
import { getMentor, MentorNotFoundError } from '@/features/public/mentorship/api'
import { breadcrumbData, seo, summarize } from '@/lib/seo'

export const Route = createFileRoute('/mentoria/$slug')({
  loader: async ({ params }) => {
    try {
      return await getMentor(params.slug)
    } catch (error) {
      if (error instanceof MentorNotFoundError) throw notFound({ routeId: rootRouteId })
      throw error
    }
  },
  component: MentorDetailPage,
  head: ({ loaderData: mentor, params }) => {
    const title = mentor?.name ?? 'Perfil de mentor'
    const path = `/mentoria/${encodeURIComponent(mentor?.id ?? params.slug)}`
    return seo({
      title,
      description: summarize(mentor?.bio, mentor?.headline || 'Consulta o perfil de mentoria.'),
      path,
      image: mentor?.avatar_url,
      structuredData: [breadcrumbData([{ name: 'Mentoria', path: '/mentoria' }, { name: title, path }])],
    })
  },
})
