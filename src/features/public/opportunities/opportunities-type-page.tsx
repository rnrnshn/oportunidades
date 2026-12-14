import { ListingLayout, type ViewMode } from '@/components/layout/ListingLayout'
import { SearchRecommendationCard } from '@/components/search/SearchRecommendationCard'
import { ListingSearchBar, ListingSearchField } from '@/components/layout/ListingSearchBar'
import { Checkbox } from '@/components/ui/checkbox'
import { FilterDisclosure } from '@/components/ui/filter-disclosure'
import { FilterPanel, filterOptionClass } from '@/components/ui/filter-panel'
import { ListingError, ListingLoading } from '@/components/ui/listing-state'
import { useQuery } from '@tanstack/react-query'
import { useSearch } from '@tanstack/react-router'
import { Briefcase, MapPin, Search } from 'lucide-react'
import { useState } from 'react'
import { getOpportunitiesByType } from './api'
import { OpportunitiesList } from './components/OpportunitiesList'

interface Props {
  type: string
  category: string
  title: string
}

export function OpportunitiesTypePage({ type, category, title }: Props) {
  const routeSearch = useSearch({ strict: false }) as { q?: unknown }
  const initialSearch = typeof routeSearch.q === 'string' ? routeSearch.q : ''
  const { data: opportunities = [], isLoading, isError, refetch } = useQuery({ queryKey: ['opportunities', 'list', type], queryFn: () => getOpportunitiesByType(type) })
  const [search, setSearch] = useState(initialSearch)
  const [sortBy, setSortBy] = useState('relevance')
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [locations, setLocations] = useState<string[]>([])
  const [locationSearch, setLocationSearch] = useState('')
  const [workModes, setWorkModes] = useState<string[]>([])
  const [contractTypes, setContractTypes] = useState<string[]>([])
  const [experienceLevels, setExperienceLevels] = useState<string[]>([])

  const isEmployment = type === 'emprego'
  const activeFiltersCount = (search ? 1 : 0) + (locationSearch ? 1 : 0) + locations.length + workModes.length + contractTypes.length + experienceLevels.length
  const locationOptions = Array.from(new Set(opportunities.map((item) => item.location).filter((value): value is string => Boolean(value)))).map((value) => ({ value, label: value }))
  const filtered = opportunities.filter((o) => {
    if (search && !`${o.title} ${o.entityName} ${o.area ?? ''}`.toLowerCase().includes(search.toLowerCase())) return false
    if (locationSearch && !`${o.location ?? ''} ${o.country}`.toLowerCase().includes(locationSearch.toLowerCase())) return false
    if (locations.length > 0 && (!o.location || !locations.includes(o.location))) return false
    if (workModes.length > 0 && (!o.workMode || !workModes.includes(o.workMode))) return false
    if (contractTypes.length > 0 && (!o.contractType || !contractTypes.includes(o.contractType))) return false
    if (experienceLevels.length > 0 && (!o.experienceLevel || !experienceLevels.includes(o.experienceLevel))) return false
    return true
  }).sort((a, b) => sortBy === 'deadline' ? (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999') : sortBy === 'title' ? a.title.localeCompare(b.title, 'pt') : 0)

  return (
    <ListingLayout
      icon={<Briefcase className="h-4 w-4 text-brand" />}
      category={category}
      title={title}
      resultsCount={isLoading ? undefined : filtered.length}
      activeFiltersCount={activeFiltersCount}
      resultsLabel={isEmployment
        ? filtered.length === 1 ? 'emprego encontrado' : 'empregos encontrados'
        : filtered.length === 1 ? 'oportunidade encontrada' : 'oportunidades encontradas'}
      viewMode={viewMode}
      onViewModeChange={setViewMode}
      sortValue={sortBy}
      sortOptions={[
        { value: 'relevance', label: 'Mais relevantes' },
        { value: 'deadline', label: 'Prazo mais próximo' },
        { value: 'title', label: 'Título de A–Z' },
      ]}
      onSortChange={setSortBy}
      topSlot={<EmploymentSearchBar isEmployment={isEmployment} search={search} location={locationSearch} onSearchChange={setSearch} onLocationChange={setLocationSearch} />}
      recommendationSlot={isEmployment ? <SearchRecommendationCard /> : undefined}
      filterSlot={
        <FilterPanel divided={false} activeCount={activeFiltersCount} onClear={() => { setSearch(''); setLocationSearch(''); setLocations([]); setWorkModes([]); setContractTypes([]); setExperienceLevels([]) }}>
          <FilterDisclosure title="Localização" defaultOpen><FilterCheckboxes label="Localização" values={locations} options={locationOptions} onChange={setLocations} /></FilterDisclosure>
          {isEmployment && <>
            <FilterDisclosure title="Modalidade" defaultOpen><FilterCheckboxes label="Modalidade" values={workModes} options={[{ value: 'Presencial', label: 'Presencial' }, { value: 'Híbrido', label: 'Híbrido' }, { value: 'Remoto', label: 'Remoto' }]} onChange={setWorkModes} /></FilterDisclosure>
            <FilterDisclosure title="Tipo de contrato" defaultOpen><FilterCheckboxes label="Tipo de contrato" values={contractTypes} options={[{ value: 'Tempo inteiro', label: 'Tempo inteiro' }, { value: 'Contrato', label: 'Contrato' }, { value: 'Tempo parcial', label: 'Tempo parcial' }]} onChange={setContractTypes} /></FilterDisclosure>
            <FilterDisclosure title="Experiência" defaultOpen><FilterCheckboxes label="Experiência" values={experienceLevels} options={[{ value: 'Júnior', label: 'Júnior' }, { value: 'Intermédio', label: 'Intermédio' }, { value: 'Sénior', label: 'Sénior' }]} onChange={setExperienceLevels} /></FilterDisclosure>
          </>}
        </FilterPanel>
      }
      listSlot={isLoading ? <ListingLoading label="oportunidades" /> : isError ? <ListingError onRetry={() => void refetch()} /> : <OpportunitiesList opportunities={filtered} viewMode={viewMode} />}
    />
  )
}

function EmploymentSearchBar({ isEmployment, search, location, onSearchChange, onLocationChange }: { isEmployment: boolean; search: string; location: string; onSearchChange: (value: string) => void; onLocationChange: (value: string) => void }) {
  return (
    <ListingSearchBar label={isEmployment ? "Pesquisa de empregos" : "Pesquisa de estágios"} submitLabel={isEmployment ? "Pesquisar empregos" : "Pesquisar estágios"} twoFields>
      <ListingSearchField label={isEmployment ? "Cargo, competência ou empresa" : "Área ou organização"} placeholder={isEmployment ? "Programador ou MozTech" : "Comunicação ou Informática"} icon={<Search />} value={search} onChange={onSearchChange} />
      <ListingSearchField label="Cidade, distrito ou província" placeholder="Maputo" icon={<MapPin />} value={location} onChange={onLocationChange} />
    </ListingSearchBar>
  )
}

function FilterCheckboxes({ label, values, options, onChange }: { label: string; values: string[]; options: Array<{ value: string; label: string }>; onChange: (values: string[]) => void }) {
  return <fieldset><legend className="sr-only">{label}</legend><div className="space-y-1">{options.map((option) => <label key={option.value} className={filterOptionClass}><Checkbox checked={values.includes(option.value)} onCheckedChange={() => onChange(values.includes(option.value) ? values.filter((value) => value !== option.value) : [...values, option.value])} /><span>{option.label}</span></label>)}</div></fieldset>
}
