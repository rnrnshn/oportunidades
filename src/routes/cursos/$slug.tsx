import { breadcrumbData, seo, summarize } from '@/lib/seo'
import { createFileRoute } from '@tanstack/react-router'

import { getCourseDetail } from '@/features/public/courses/api'
import { CourseDetailPage } from '@/features/public/course-detail'

export const Route = createFileRoute('/cursos/$slug')({
  loader: ({ params }) => getCourseDetail(params.slug),
  component: CourseDetailPage,
  head: ({ loaderData, params }) => {
    const title = loaderData?.name ?? 'Cursos e programas'
    const path = `/cursos/${encodeURIComponent(loaderData?.slug ?? params.slug)}`
    return seo({
      title,
      description: summarize(loaderData?.description, `Consulta os detalhes de ${title} na Oportunidades.`),
      path,
      image: loaderData?.campus?.campus_image_url,
      structuredData: [breadcrumbData([{
        name: 'Cursos e programas', path: '/cursos',
      }, { name: title, path }])],
    })
  },
})
