import { ListingLayout, type ViewMode } from '@/components/layout/ListingLayout'
import { SearchRecommendationCard } from '@/components/search/SearchRecommendationCard'
import { ListingSearchBar, ListingSearchField } from '@/components/layout/ListingSearchBar'
import { Checkbox } from '@/components/ui/checkbox'
import { FilterDisclosure } from '@/components/ui/filter-disclosure'
import { FilterPanel, filterOptionClass } from '@/components/ui/filter-panel'
import { ListingError, ListingLoading } from '@/components/ui/listing-state'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Briefcase, MapPin, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { workCatalogueOptions } from './api'
import { OpportunitiesList } from './components/OpportunitiesList'
import { filterWorkCatalogue, WORK_PAGE_SIZE, type WorkSearch } from './work-search'

interface Props {
  type: 'emprego' | 'estagio'
  category: string
  title: string
  search: WorkSearch
  onSearchChange: (next: WorkSearch) => void
}

export function OpportunitiesTypePage({ type, category, title, search, onSearchChange }: Props) {
  const { data: opportunities = [], isLoading, isError, refetch } = useQuery(workCatalogueOptions(type))
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const isEmployment = type === 'emprego'
  const route = isEmployment ? '/empregos' : '/estagios'
  const locations = search.locais ?? []
  const workModes = search.modalidade ?? []
  const contractTypes = search.contrato ?? []
  const experienceLevels = search.experiencia ?? []
  const activeFiltersCount = Number(Boolean(search.q)) + Number(Boolean(search.local)) + locations.length + workModes.length + contractTypes.length + experienceLevels.length
  const locationOptions = Array.from(new Set(opportunities.map((item) => item.location).filter((value): value is string => Boolean(value)))).map((value) => ({ value, label: value }))
  const filtered = filterWorkCatalogue(opportunities, search)
  const totalPages = Math.max(1, Math.ceil(filtered.length / WORK_PAGE_SIZE))
  const page = Math.min(search.pagina ?? 1, totalPages)
  const items = filtered.slice((page - 1) * WORK_PAGE_SIZE, page * WORK_PAGE_SIZE)
  const updateFilters = (change: WorkSearch) => onSearchChange({ ...search, ...change, pagina: undefined })

  return (
    <ListingLayout
      icon={<Briefcase className="h-4 w-4 text-brand" />}
      category={category}
      title={title}
      resultsCount={isLoading || isError ? undefined : filtered.length}
      activeFiltersCount={activeFiltersCount}
      resultsLabel={isEmployment
        ? filtered.length === 1 ? 'emprego encontrado' : 'empregos encontrados'
        : filtered.length === 1 ? 'oportunidade encontrada' : 'oportunidades encontradas'}
      viewMode={viewMode}
      onViewModeChange={setViewMode}
      sortValue={search.ordem ?? 'relevance'}
      sortOptions={[
        { value: 'relevance', label: 'Mais relevantes' },
        { value: 'deadline', label: 'Prazo mais próximo' },
        { value: 'title', label: 'Título de A–Z' },
      ]}
      onSortChange={(ordem) => updateFilters({ ordem: ordem === 'deadline' || ordem === 'title' ? ordem : undefined })}
      topSlot={<EmploymentSearchBar isEmployment={isEmployment} initialQuery={search.q ?? ''} initialLocation={search.local ?? ''} onSubmit={(q, local) => updateFilters({ q, local })} />}
      recommendationSlot={isEmployment ? <SearchRecommendationCard /> : undefined}
      filterSlot={
        <FilterPanel divided={false} activeCount={activeFiltersCount} onClear={() => onSearchChange({})}>
          <FilterDisclosure title="Localização" defaultOpen><FilterCheckboxes label="Localização" values={locations} options={locationOptions} onChange={(values) => updateFilters({ locais: values })} /></FilterDisclosure>
          {isEmployment && <>
            <FilterDisclosure title="Modalidade" defaultOpen><FilterCheckboxes label="Modalidade" values={workModes} options={[{ value: 'Presencial', label: 'Presencial' }, { value: 'Híbrido', label: 'Híbrido' }, { value: 'Remoto', label: 'Remoto' }]} onChange={(values) => updateFilters({ modalidade: values })} /></FilterDisclosure>
            <FilterDisclosure title="Tipo de contrato" defaultOpen><FilterCheckboxes label="Tipo de contrato" values={contractTypes} options={[{ value: 'Tempo inteiro', label: 'Tempo inteiro' }, { value: 'Contrato', label: 'Contrato' }, { value: 'Tempo parcial', label: 'Tempo parcial' }]} onChange={(values) => updateFilters({ contrato: values })} /></FilterDisclosure>
            <FilterDisclosure title="Experiência" defaultOpen><FilterCheckboxes label="Experiência" values={experienceLevels} options={[{ value: 'Júnior', label: 'Júnior' }, { value: 'Intermédio', label: 'Intermédio' }, { value: 'Sénior', label: 'Sénior' }]} onChange={(values) => updateFilters({ experiencia: values })} /></FilterDisclosure>
          </>}
        </FilterPanel>
      }
      listSlot={isLoading ? <ListingLoading label="oportunidades" /> : isError ? <ListingError onRetry={() => void refetch()} /> : <>
        <OpportunitiesList opportunities={items} viewMode={viewMode} onClear={opportunities.length > 0 && activeFiltersCount > 0 ? () => onSearchChange({}) : undefined} emptyTitle={isEmployment ? 'Sem empregos disponíveis' : 'Sem estágios disponíveis'} />
        {totalPages > 1 && (
          <nav aria-label="Páginas de resultados" className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm">
            {page > 1 && <Link className={paginationLinkClass} to={route} search={{ ...search, pagina: page > 2 ? page - 1 : undefined }}>Anterior</Link>}
            <span className="text-muted">Página {page} de {totalPages}</span>
            {page < totalPages && <Link className={paginationLinkClass} to={route} search={{ ...search, pagina: page + 1 }}>Seguinte</Link>}
          </nav>
        )}
      </>}
    />
  )
}

const paginationLinkClass = 'inline-flex min-h-11 items-center rounded-lg px-3 font-semibold text-brand-blue underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue'

function EmploymentSearchBar({ isEmployment, initialQuery, initialLocation, onSubmit }: {
  isEmployment: boolean
  initialQuery: string
  initialLocation: string
  onSubmit: (query: string, location: string) => void
}) {
  const [query, setQuery] = useState(initialQuery)
  const [location, setLocation] = useState(initialLocation)

  useEffect(() => setQuery(initialQuery), [initialQuery])
  useEffect(() => setLocation(initialLocation), [initialLocation])

  return (
    <ListingSearchBar label={isEmployment ? "Pesquisa de empregos" : "Pesquisa de estágios"} submitLabel={isEmployment ? "Pesquisar empregos" : "Pesquisar estágios"} twoFields onSearch={() => onSubmit(query, location)}>
      <ListingSearchField label={isEmployment ? "Cargo, competência ou empresa" : "Área ou organização"} placeholder={isEmployment ? "Programador ou MozTech" : "Comunicação ou Informática"} icon={<Search />} value={query} onChange={setQuery} />
      <ListingSearchField label="Cidade, distrito ou província" placeholder="Maputo" icon={<MapPin />} value={location} onChange={setLocation} />
    </ListingSearchBar>
  )
}

function FilterCheckboxes({ label, values, options, onChange }: { label: string; values: string[]; options: Array<{ value: string; label: string }>; onChange: (values: string[]) => void }) {
  return <fieldset><legend className="sr-only">{label}</legend><div className="space-y-1">{options.map((option) => <label key={option.value} className={filterOptionClass}><Checkbox checked={values.includes(option.value)} onCheckedChange={() => onChange(values.includes(option.value) ? values.filter((value) => value !== option.value) : [...values, option.value])} /><span>{option.label}</span></label>)}</div></fieldset>
}
