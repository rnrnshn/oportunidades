import { isOpportunityOpen } from '@/features/public/opportunities/indexability'
import { breadcrumbData, seo, summarize } from '@/lib/seo'
import { createFileRoute } from '@tanstack/react-router'

import { fetchScholarshipDetail } from '@/features/public/scholarships/api/get-scholarship'
import { ScholarshipDetailPage } from '@/features/public/scholarship-detail'

export const Route = createFileRoute('/bolsas/$slug')({
  loader: ({ params }) => fetchScholarshipDetail(params.slug),
  component: ScholarshipDetailPage,
  head: ({ loaderData, params }) => {
    const title = loaderData?.title ?? 'Bolsas de estudo'
    const path = `/bolsas/${encodeURIComponent(loaderData?.slug ?? params.slug)}`
    return seo({
      title,
      description: summarize(loaderData?.description, `Consulta os detalhes de ${title} na Oportunidades.`),
      path,
      image: loaderData?.hero_image_url,
      noIndex: Boolean(loaderData && (!loaderData.verified || !isOpportunityOpen(loaderData))),
      structuredData: [breadcrumbData([{
        name: 'Bolsas de estudo', path: '/bolsas',
      }, { name: title, path }])],
    })
  },
})
