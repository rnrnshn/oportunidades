import { Button } from '@/components/ui/button'
import { Card, CardContent, listingSurfaceClass } from '@/components/ui/card'
import type { Opportunity } from '../types'
import { OpportunityCard } from './OpportunityCard'
import type { ViewMode } from '@/components/layout/ListingLayout'

type OpportunitiesListProps = {
  opportunities: Opportunity[]
  viewMode?: ViewMode
  onClear?: () => void
}

export function OpportunitiesList({ opportunities, viewMode = 'list', onClear }: OpportunitiesListProps) {
  if (opportunities.length === 0) {
    return (
      <Card className={listingSurfaceClass}>
        <CardContent className="p-6">
          <p className="text-lg font-semibold text-navy">
            {onClear ? 'Nenhum resultado para esta pesquisa' : 'Sem oportunidades disponíveis'}
          </p>
          <p className="text-sm text-muted">
            {onClear ? 'Experimenta outro termo ou limpa os filtros.' : 'Volta mais tarde para consultar novas oportunidades.'}
          </p>
          {onClear && <Button variant="outline" className="mt-4" onClick={onClear}>Limpar filtros</Button>}
        </CardContent>
      </Card>
    )
  }

  return (
    <section className={viewMode === 'grid' ? 'grid gap-4 md:grid-cols-2' : 'space-y-4'}>
      {opportunities.map((opportunity) => (
        <OpportunityCard key={opportunity.id} opportunity={opportunity} />
      ))}
    </section>
  )
}
