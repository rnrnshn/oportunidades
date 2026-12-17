
import { ListingLayout, type ViewMode } from '@/components/layout/ListingLayout'
import { Building2, Search } from 'lucide-react'
import { useState } from 'react'
import { ListingSearchBar, ListingSearchField } from '@/components/layout/ListingSearchBar'
import { ListingError, ListingLoading } from '@/components/ui/listing-state'
import { UniversitiesFilter } from './universities/components/UniversitiesFilter'
import { UniversitiesList } from './universities/components/UniversitiesList'
import { useUniversities } from './universities/hooks/useUniversities'

export function UniversitiesPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const {
    filters,
    sortBy,
    setSortBy,
    filteredUniversities,
    hasUniversities,
    activeFiltersCount,
    resetFilters,
    updateFilters,
    options,
    isLoading,
    isError,
    refetch,
  } = useUniversities()

  return (
    <ListingLayout
      icon={<Building2 className="h-4 w-4 text-brand" />}
      category="Universidades"
      title="Universidades"
      resultsCount={isLoading || isError ? undefined : filteredUniversities.length}
      activeFiltersCount={activeFiltersCount}
      resultsLabel="universidades encontradas"
      viewMode={viewMode}
      onViewModeChange={setViewMode}
      sortValue={sortBy}
      sortOptions={[
        { value: 'relevance', label: 'Mais relevantes' },
        { value: 'deadline', label: 'Admissão mais próxima' },
      ]}
      onSortChange={(value) => setSortBy(value as typeof sortBy)}
      topSlot={(
        <ListingSearchBar label="Pesquisa de universidades" submitLabel="Pesquisar universidades">
          <ListingSearchField label="Universidade, cidade ou área de estudo" placeholder="Universidade ou Maputo" icon={<Search />} value={filters.search} onChange={(search) => updateFilters({ search })} />
        </ListingSearchBar>
      )}
      filterSlot={
        <UniversitiesFilter
          filters={filters}
          resetFilters={resetFilters}
          updateFilters={updateFilters}
          activeFiltersCount={activeFiltersCount}
          locationOptions={options.location}
          fieldOptions={options.field}
          typeOptions={options.type}
          modalityOptions={options.modality}
        />
      }
      listSlot={isLoading ? <ListingLoading label="universidades" /> : isError ? <ListingError onRetry={() => void refetch()} /> : (
        <UniversitiesList
          filteredUniversities={filteredUniversities}
          resetFilters={hasUniversities && activeFiltersCount > 0 ? resetFilters : undefined}
          viewMode={viewMode}
        />
      )}
    />
  )
}
