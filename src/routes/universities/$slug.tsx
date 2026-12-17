import { breadcrumbData, seo, summarize } from '@/lib/seo'
import { createFileRoute } from '@tanstack/react-router'

import { fetchUniversityDetail } from '@/features/universities/api'
import { UniversityDetailPage } from '@/features/universities/university-detail'

export const Route = createFileRoute('/universities/$slug')({
  loader: ({ params }) => fetchUniversityDetail(params.slug),
  component: UniversityDetailPage,
  head: ({ loaderData, params }) => {
    const title = loaderData?.name ?? 'Universidades'
    const path = `/universities/${encodeURIComponent(loaderData?.slug ?? params.slug)}`
    return seo({
      title,
      description: summarize(loaderData?.description, `Consulta os detalhes de ${title} na Oportunidades.`),
      path,
      image: loaderData?.campus_image_url,
      noIndex: loaderData?.verified === false,
      structuredData: [breadcrumbData([{
        name: 'Universidades', path: '/universidades',
      }, { name: title, path }])],
    })
  },
})
