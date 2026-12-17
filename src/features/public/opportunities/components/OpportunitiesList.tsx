import { ListingEmpty } from '@/components/ui/listing-state'
import type { Opportunity } from '../types'
import { OpportunityCard } from './OpportunityCard'
import type { ViewMode } from '@/components/layout/ListingLayout'

type OpportunitiesListProps = {
  opportunities: Opportunity[]
  viewMode?: ViewMode
  onClear?: () => void
  emptyTitle?: string
}

export function OpportunitiesList({ opportunities, viewMode = 'list', onClear, emptyTitle = 'Sem oportunidades disponíveis' }: OpportunitiesListProps) {
  if (opportunities.length === 0) return <ListingEmpty unavailableTitle={emptyTitle} onClear={onClear} />

  return (
    <section className={viewMode === 'grid' ? 'grid gap-4 md:grid-cols-2' : 'space-y-4'}>
      {opportunities.map((opportunity) => (
        <OpportunityCard key={opportunity.id} opportunity={opportunity} />
      ))}
    </section>
  )
}
