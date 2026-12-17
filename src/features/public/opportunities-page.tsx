import { ListingLayout, type ViewMode } from '@/components/layout/ListingLayout'
import { CustomSelect } from '@/components/ui/custom-select'
import { ListingSearchBar, ListingSearchField } from '@/components/layout/ListingSearchBar'
import { FilterDisclosure } from '@/components/ui/filter-disclosure'
import { FilterPanel } from '@/components/ui/filter-panel'
import { ListingError, ListingLoading } from '@/components/ui/listing-state'
import { useQuery } from '@tanstack/react-query'
import { useSearch } from '@tanstack/react-router'
import { Briefcase, Search } from 'lucide-react'
import { useState } from 'react'
import { opportunitiesListOptions } from './opportunities/api'
import { OpportunitiesList } from './opportunities/components/OpportunitiesList'

const typeOptions = [
  { value: '', label: 'Todos os tipos' },
  { value: 'bolsa', label: 'Bolsa' },
  { value: 'estagio', label: 'Estágio' },
  { value: 'emprego', label: 'Emprego' },
  { value: 'intercambio', label: 'Intercâmbio' },
  { value: 'workshop', label: 'Workshop' },
  { value: 'competicao', label: 'Competição' },
]

export function OpportunitiesPage() {
  const routeSearch = useSearch({ strict: false }) as { q?: unknown; type?: unknown }
  const initialSearch = typeof routeSearch.q === 'string' ? routeSearch.q : ''
  const initialType = typeof routeSearch.type === 'string' ? routeSearch.type : ''
  const { data: opportunities = [], isLoading, isError, refetch } = useQuery(opportunitiesListOptions)
  const [search, setSearch] = useState(initialSearch)
  const [typeFilter, setTypeFilter] = useState(initialType)
  const [sortBy, setSortBy] = useState('relevance')
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const activeFiltersCount = [search, typeFilter].filter(Boolean).length

  const filtered = opportunities.filter((o) => {
    if (typeFilter && o.type !== typeFilter) return false
    if (search && !`${o.title} ${o.entityName}`.toLowerCase().includes(search.toLowerCase())) return false
    return true
  }).sort((a, b) => {
    if (sortBy === 'title') return a.title.localeCompare(b.title, 'pt')
    if (sortBy === 'deadline') return (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999')
    return 0
  })

  function resetFilters() {
    setSearch('')
    setTypeFilter('')
  }

  return (
    <ListingLayout
      icon={<Briefcase className="h-4 w-4 text-brand" />}
      category="Oportunidades"
      title="Oportunidades académicas"
      resultsCount={isLoading || isError ? undefined : filtered.length}
      activeFiltersCount={activeFiltersCount}
      resultsLabel="oportunidades encontradas"
      viewMode={viewMode}
      onViewModeChange={setViewMode}
      sortValue={sortBy}
      sortOptions={[
        { value: 'relevance', label: 'Mais relevantes' },
        { value: 'deadline', label: 'Prazo mais próximo' },
        { value: 'title', label: 'Título de A–Z' },
      ]}
      onSortChange={setSortBy}
      topSlot={(
        <ListingSearchBar label="Pesquisa de oportunidades" submitLabel="Pesquisar oportunidades">
          <ListingSearchField label="Título ou organização" placeholder="Programa ou instituição" icon={<Search />} value={search} onChange={setSearch} />
        </ListingSearchBar>
      )}
      filterSlot={
        <FilterPanel divided={false} activeCount={activeFiltersCount} onClear={resetFilters}>
          <FilterDisclosure title="Tipo de oportunidade" defaultOpen><div className="space-y-2">
            <p className="text-sm font-semibold text-navy">Tipo de oportunidade</p>
            <CustomSelect value={typeFilter} options={typeOptions} onChange={setTypeFilter} ariaLabel="Tipo de oportunidade" className="w-full" />
          </div></FilterDisclosure>
        </FilterPanel>
      }
      listSlot={isLoading ? <ListingLoading label="oportunidades" /> : isError ? <ListingError onRetry={() => void refetch()} /> : <OpportunitiesList opportunities={filtered} viewMode={viewMode} onClear={opportunities.length > 0 && activeFiltersCount > 0 ? resetFilters : undefined} />}
    />
  )
}
