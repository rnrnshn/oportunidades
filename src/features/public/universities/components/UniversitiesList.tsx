import { ListingEmpty } from '@/components/ui/listing-state'
import { University } from '../types'
import { UniversityCard } from './UniversityCard'
import type { ViewMode } from '@/components/layout/ListingLayout'

type UniversitiesListProps = {
  filteredUniversities: University[]
  resetFilters?: () => void
  viewMode: ViewMode
}

export function UniversitiesList({
  filteredUniversities,
  resetFilters,
  viewMode,
}: UniversitiesListProps) {
  if (filteredUniversities.length === 0) return <ListingEmpty unavailableTitle="Sem universidades no catálogo" onClear={resetFilters} />

  return (
    <section className={viewMode === 'grid' ? 'grid gap-4 md:grid-cols-2' : 'space-y-4'}>
      {filteredUniversities.map((university) => (
        <UniversityCard key={university.id} university={university} />
      ))}
    </section>
  )
}
