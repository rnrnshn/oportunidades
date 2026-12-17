import { breadcrumbData, seo, summarize } from '@/lib/seo'
import { isOpportunityOpen } from '@/features/public/opportunities/indexability'
import { jobPostingData } from '@/features/public/opportunities/job-posting'
import { createFileRoute, redirect } from '@tanstack/react-router'

import { fetchOpportunityDetail } from '@/features/public/opportunities/api-detail'
import { OpportunityDetailPage } from '@/features/public/opportunity-detail'

export const Route = createFileRoute('/oportunidades/$slug')({
  loader: async ({ params }) => {
    const opportunity = await fetchOpportunityDetail(params.slug)
    if (opportunity.type === 'bolsa') throw redirect({ to: '/bolsas/$slug', params: { slug: opportunity.slug }, replace: true })
    return opportunity
  },
  component: OpportunityDetailPage,
  head: ({ loaderData: item, params }) => {
    const title = item?.title ?? 'Oportunidade'
    const path = `/oportunidades/${encodeURIComponent(item?.slug ?? params.slug)}`
    const parent = item?.type === 'emprego' ? { name: 'Empregos', path: '/empregos' }
      : item?.type === 'estagio' ? { name: 'Estágios', path: '/estagios' }
      : { name: 'Oportunidades', path: '/oportunidades' }
    const job = item && jobPostingData(item)
    return seo({
      title,
      path,
      description: summarize(item?.description, 'Consulta os detalhes da oportunidade.'),
      image: item?.hero_image_url,
      noIndex: Boolean(item && (!item.verified || !isOpportunityOpen(item))),
      structuredData: [breadcrumbData([parent, { name: title, path }]), ...(job ? [job] : [])],
    })
  },
})
