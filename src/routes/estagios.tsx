import { seo } from '@/lib/seo'
import { createFileRoute } from '@tanstack/react-router'
import { OpportunitiesTypePage } from '@/features/public/opportunities/opportunities-type-page'

import { workCatalogueOptions } from '@/features/public/opportunities/api'
import { validateWorkSearch, workListingSeo } from '@/features/public/opportunities/work-search'

export const Route = createFileRoute('/estagios')({
  validateSearch: validateWorkSearch,
  loader: ({ context }) => context.queryClient.prefetchQuery(workCatalogueOptions('estagio')),
  component: Page,
  head: ({ match }) => seo({ title: 'Estágios em Moçambique', description: 'Encontra estágios em Moçambique e consulta os requisitos e prazos de candidatura.', ...workListingSeo(match.search, '/estagios') }),
})

function Page() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  return <OpportunitiesTypePage type="estagio" category="Estágios" title="Estágios" search={search} onSearchChange={(next) => void navigate({ search: next })} />
}
