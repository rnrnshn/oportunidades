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
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.title ?? 'Oportunidade'} | Oportunidades` }, { name: 'description', content: loaderData?.description ?? 'Consulta os detalhes da oportunidade.' }] }),
})
