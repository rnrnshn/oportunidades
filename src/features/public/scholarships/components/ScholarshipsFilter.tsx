import { MultiSelect } from '@/components/ui/multi-select'
import { FilterDisclosure } from '@/components/ui/filter-disclosure'
import { FilterPanel } from '@/components/ui/filter-panel'
import { Filters, coverageOptions } from '../types'
import { SelectField } from './ui-parts'

type ScholarshipsFilterProps = {
  filters: Filters
  activeFiltersCount: number
  updateFilters: (patch: Partial<Filters>) => void
  resetFilters: () => void
  options: {
    location: string[]
    field: string[]
    level: string[]
    modality: string[]
    type: string[]
    language: string[]
  }
}

export function ScholarshipsFilter({
  filters,
  activeFiltersCount,
  updateFilters,
  resetFilters,
  options,
}: ScholarshipsFilterProps) {
  return (
    <FilterPanel divided={false} activeCount={activeFiltersCount} onClear={resetFilters}>
      <FilterDisclosure title="Localização">
        <SelectField
          label="Localização"
          placeholder="Seleciona uma localização"
          value={filters.location}
          options={options.location}
          onChange={(value) => updateFilters({ location: value })}
        />
      </FilterDisclosure>

      <FilterDisclosure title="Área de estudo" defaultOpen>
        <SelectField
          label="Área de estudo"
          placeholder="Seleciona a área"
          value={filters.field}
          options={options.field}
          onChange={(value) => updateFilters({ field: value })}
        />

        <SelectField
          label="Nível"
          placeholder="Seleciona o nível"
          value={filters.level}
          options={options.level}
          onChange={(value) => updateFilters({ level: value })}
        />
      </FilterDisclosure>

      <FilterDisclosure title="Modalidade">
        <SelectField
          label="Modalidade"
          placeholder="Online, presencial ou híbrido"
          value={filters.modality}
          options={options.modality}
          onChange={(value) => updateFilters({ modality: value })}
        />
      </FilterDisclosure>

      <FilterDisclosure title="Cobertura">
        <SelectField
          label="Tipo de bolsa"
          placeholder="Mérito, necessidade..."
          value={filters.type}
          options={options.type}
          onChange={(value) => updateFilters({ type: value })}
        />

        <MultiSelect
          label="Cobertura"
          options={coverageOptions}
          value={filters.coverage}
          onChange={(value) => updateFilters({ coverage: value })}
          placeholder="Seleciona a cobertura"
        />
      </FilterDisclosure>

      <FilterDisclosure title="Idioma e prazo">
        <SelectField
          label="Idioma"
          placeholder="Idioma do programa"
          value={filters.language}
          options={options.language}
          onChange={(value) => updateFilters({ language: value })}
        />
        <SelectField
          label="Prazo de candidatura"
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
