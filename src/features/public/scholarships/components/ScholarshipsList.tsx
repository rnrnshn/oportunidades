import { ListingEmpty } from '@/components/ui/listing-state'
import { Scholarship } from '../types'
import { ScholarshipCard } from './ScholarshipCard'
import type { ViewMode } from '@/components/layout/ListingLayout'

type ScholarshipsListProps = {
  filteredScholarships: Scholarship[]
  resetFilters?: () => void
  viewMode: ViewMode
}

export function ScholarshipsList({
  filteredScholarships,
  resetFilters,
  viewMode,
}: ScholarshipsListProps) {
  if (filteredScholarships.length === 0) return <ListingEmpty unavailableTitle="Sem bolsas disponíveis" onClear={resetFilters} />

  return (
    <section className={viewMode === 'grid' ? 'grid gap-4 md:grid-cols-2' : 'space-y-4'}>
      {filteredScholarships.map((scholarship) => (
        <ScholarshipCard key={scholarship.id} scholarship={scholarship} />
      ))}
    </section>
  )
}
