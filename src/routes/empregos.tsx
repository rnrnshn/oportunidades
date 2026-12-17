import { seo } from '@/lib/seo'
import { createFileRoute } from '@tanstack/react-router'

import { OpportunitiesTypePage } from '@/features/public/opportunities/opportunities-type-page'

import { workCatalogueOptions } from '@/features/public/opportunities/api'
import { validateWorkSearch, workListingSeo } from '@/features/public/opportunities/work-search'

export const Route = createFileRoute('/empregos')({
  validateSearch: validateWorkSearch,
  loader: ({ context }) => context.queryClient.prefetchQuery(workCatalogueOptions('emprego')),
  component: Page,
  head: ({ match }) => seo({ title: 'Empregos em Moçambique', description: 'Consulta vagas de emprego por cargo, empresa e localização em Moçambique.', ...workListingSeo(match.search, '/empregos') }),
})

function Page() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  return <OpportunitiesTypePage type="emprego" category="Empregos" title="Empregos" search={search} onSearchChange={(next) => void navigate({ search: next })} />
}
