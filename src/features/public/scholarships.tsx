import { ListingLayout, type ViewMode } from '@/components/layout/ListingLayout'
import { Search, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { ListingSearchBar, ListingSearchField } from '@/components/layout/ListingSearchBar'
import { ListingError, ListingLoading } from '@/components/ui/listing-state'
import { ScholarshipsFilter } from './scholarships/components/ScholarshipsFilter'
import { ScholarshipsList } from './scholarships/components/ScholarshipsList'
import { useScholarships } from './scholarships/hooks/useScholarships'

export function ScholarshipsPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const {
    filters,
    sortBy,
    setSortBy,
    filteredScholarships,
    hasScholarships,
    activeFiltersCount,
    resetFilters,
    updateFilters,
    options,
    isLoading,
    isError,
    refetch,
  } = useScholarships()

  return (
    <ListingLayout
      icon={<Sparkles className="h-4 w-4 text-brand" />}
      category="Bolsas de Estudo"
      title="Bolsas de estudo"
      resultsCount={isLoading || isError ? undefined : filteredScholarships.length}
      activeFiltersCount={activeFiltersCount}
      resultsLabel={filteredScholarships.length === 1 ? 'bolsa encontrada' : 'bolsas encontradas'}
      viewMode={viewMode}
      onViewModeChange={setViewMode}
      sortValue={sortBy}
      sortOptions={[
        { value: 'relevance', label: 'Mais relevantes' },
        { value: 'deadline', label: 'Prazo mais próximo' },
        { value: 'amount', label: 'Maior valor' },
        { value: 'coverage', label: 'Cobertura completa' },
      ]}
      onSortChange={(value) => setSortBy(value as typeof sortBy)}
      topSlot={(
        <ListingSearchBar label="Pesquisa de bolsas" submitLabel="Pesquisar bolsas">
          <ListingSearchField label="Bolsa, área de estudo ou entidade" placeholder="Engenharia ou STEM" icon={<Search />} value={filters.search} onChange={(search) => updateFilters({ search })} />
        </ListingSearchBar>
      )}
      filterSlot={
        <ScholarshipsFilter
          filters={filters}
          activeFiltersCount={activeFiltersCount}
          updateFilters={updateFilters}
          resetFilters={resetFilters}
          options={options}
        />
      }
      listSlot={isLoading ? <ListingLoading label="bolsas" /> : isError ? <ListingError onRetry={() => void refetch()} /> : (
        <ScholarshipsList
          filteredScholarships={filteredScholarships}
          resetFilters={hasScholarships && activeFiltersCount > 0 ? resetFilters : undefined}
          viewMode={viewMode}
        />
      )}
    />
  )
}
