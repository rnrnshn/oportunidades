import { FilterDisclosure } from '@/components/ui/filter-disclosure'
import { FilterPanel } from '@/components/ui/filter-panel'
import { SelectField } from './ui-parts'
import { Filters } from '../types'

type UniversitiesFilterProps = {
  filters: Filters
  resetFilters: () => void
  updateFilters: (patch: Partial<Filters>) => void
  activeFiltersCount: number
  locationOptions: string[]
  fieldOptions: string[]
  typeOptions: string[]
  modalityOptions: string[]
}

export function UniversitiesFilter({
  filters,
  resetFilters,
  updateFilters,
  activeFiltersCount,
  locationOptions,
  fieldOptions,
  typeOptions,
  modalityOptions,
}: UniversitiesFilterProps) {
  void modalityOptions
  return (
    <FilterPanel divided={false} activeCount={activeFiltersCount} onClear={resetFilters}>
      <FilterDisclosure title="Localização">
        <SelectField
          label="Localização"
          placeholder="Seleciona uma localização"
          value={filters.location}
          options={locationOptions}
          onChange={(value) => updateFilters({ location: value })}
        />
      </FilterDisclosure>

      <FilterDisclosure title="Área de estudo" defaultOpen>
        <SelectField
          label="Área de estudo"
          placeholder="Seleciona a área"
          value={filters.field}
          options={fieldOptions}
          onChange={(value) => updateFilters({ field: value })}
        />
      </FilterDisclosure>

      <FilterDisclosure title="Universidade">
        <SelectField
          label="Tipo de instituição"
          placeholder="Pública ou privada"
          value={filters.type}
          options={typeOptions}
          onChange={(value) => updateFilters({ type: value })}
        />
      </FilterDisclosure>

      <FilterDisclosure title="Período de admissão">
        <SelectField
          label="Período de admissão"
          placeholder="Próximos 15/30/60 dias"
          value={filters.deadlineWindow}
          options={['15', '30', '60']}
          formatOption={(value) => `Até ${value} dias`}
          onChange={(value) => updateFilters({ deadlineWindow: value })}
        />
      </FilterDisclosure>
    </FilterPanel>
  )
}
