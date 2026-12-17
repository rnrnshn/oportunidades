import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'

import { Search } from 'lucide-react'

import { ListingSearchBar, ListingSearchField } from '@/components/layout/ListingSearchBar'
import { ListingLayout } from '@/components/layout/ListingLayout'
import { Checkbox } from '@/components/ui/checkbox'
import { FilterDisclosure } from '@/components/ui/filter-disclosure'
import { FilterPanel, filterOptionClass } from '@/components/ui/filter-panel'
import { ListingError, ListingLoading } from '@/components/ui/listing-state'
import { SearchableSelect } from '@/components/ui/searchable-select'

import { coursesListOptions } from './courses/api'
import { CoursesList } from './courses/components/CoursesList'

const allOption = { value: '', label: 'Todas' }

export function CoursesPage() {
  const { data: courses = [], isLoading, isError, refetch } = useQuery(coursesListOptions)
  const [search, setSearch] = useState('')
  const [universityQuery, setUniversityQuery] = useState('')
  const [university, setUniversity] = useState('')
  const [subject, setSubject] = useState('')
  const [level, setLevel] = useState('')
  const [regime, setRegime] = useState('')
  const [sortBy, setSortBy] = useState('relevance')

  const universityOptions = useMemo(() => [allOption, ...Array.from(new Set(courses.map((course) => course.universityName))).map((value) => ({ value, label: value }))], [courses])
  const subjectOptions = useMemo(() => [allOption, ...Array.from(new Set(courses.map((course) => course.area))).map((value) => ({ value, label: value }))], [courses])
  const activeCount = [university, search, subject, level, regime].filter(Boolean).length
  const filtered = courses.filter((course) => {
    if (university && course.universityName !== university) return false
    if (subject && course.area !== subject) return false
    if (level && course.level.toLowerCase() !== level) return false
    if (regime && course.regime.toLowerCase() !== regime) return false
    if (search && !`${course.name} ${course.area} ${course.universityName}`.toLowerCase().includes(search.toLowerCase())) return false
    return true
  }).sort((a, b) => sortBy === 'name' ? a.name.localeCompare(b.name, 'pt') : 0)

  function resetFilters() {
    setSearch('')
    setUniversity('')
    setUniversityQuery('')
    setSubject('')
    setLevel('')
    setRegime('')
  }

  return (
    <ListingLayout
      category="Cursos e Programas"
      title="Cursos e programas"
      resultsCount={isLoading || isError ? undefined : filtered.length}
      resultsLabel="cursos encontrados"
      activeFiltersCount={activeCount}
      sortValue={sortBy}
      sortOptions={[
        { value: 'relevance', label: 'Mais relevantes' },
        { value: 'name', label: 'A–Z, curso' },
      ]}
      onSortChange={setSortBy}
      topSlot={(
        <ListingSearchBar label="Pesquisa de cursos" submitLabel="Pesquisar cursos">
          <ListingSearchField label="Curso, área de estudo ou universidade" placeholder="Informática ou UEM" icon={<Search />} value={search} onChange={setSearch} />
        </ListingSearchBar>
      )}
      filterSlot={
        <CourseFilters
          universityQuery={universityQuery}
          university={university}
          subject={subject}
          level={level}
          regime={regime}
          universityOptions={universityOptions}
          subjectOptions={subjectOptions}
          activeCount={activeCount}
          onUniversityQuery={setUniversityQuery}
          onUniversity={setUniversity}
          onSubject={setSubject}
          onLevel={setLevel}
          onRegime={setRegime}
          onReset={resetFilters}
        />
      }
      listSlot={isLoading ? <ListingLoading label="cursos" /> : isError ? <ListingError onRetry={() => void refetch()} /> : <CoursesList courses={filtered} onReset={courses.length > 0 && activeCount > 0 ? resetFilters : undefined} />}
    />
  )
}

interface FilterProps {
  universityQuery: string
  university: string
  subject: string
  level: string
  regime: string
  activeCount: number
  universityOptions: Array<{ value: string; label: string }>
  subjectOptions: Array<{ value: string; label: string }>
  onUniversityQuery: (value: string) => void
  onUniversity: (value: string) => void
  onSubject: (value: string) => void
  onLevel: (value: string) => void
  onRegime: (value: string) => void
  onReset: () => void
}

function CourseFilters(props: FilterProps) {
  return (
    <FilterPanel divided={false} activeCount={props.activeCount} onClear={props.onReset}>
      <FilterDisclosure title="Universidade" defaultOpen>
        <SearchableSelect label="Pesquisar universidade" value={props.university} query={props.universityQuery} options={props.universityOptions} placeholder="Nome da universidade" onQueryChange={props.onUniversityQuery} onChange={props.onUniversity} />
      </FilterDisclosure>
      <FilterDisclosure title="Área de estudo" defaultOpen>
        <fieldset className="space-y-1"><legend className="sr-only">Selecionar área de estudo</legend>{props.subjectOptions.filter((option) => option.value).map((option) => <label key={option.value} className={filterOptionClass}><Checkbox checked={props.subject === option.value} onCheckedChange={() => props.onSubject(props.subject === option.value ? '' : option.value)} /><span className="truncate">{option.label}</span></label>)}</fieldset>
      </FilterDisclosure>
      <FilterChecks title="Níveis" name="level" options={[['licenciatura', 'Licenciatura'], ['mestrado', 'Mestrado']]} value={props.level} onChange={props.onLevel} />
      <FilterChecks title="Modalidade" name="regime" options={[['presencial', 'Presencial'], ['online', 'A distância'], ['híbrida', 'Híbrida']]} value={props.regime} onChange={props.onRegime} />
    </FilterPanel>
  )
}

function FilterChecks({ title, name, options, value, onChange }: { title: string; name: string; options: string[][]; value: string; onChange: (value: string) => void }) {
  return (
    <FilterDisclosure title={title}>
      <fieldset><legend className="sr-only">{title}</legend><div className="space-y-1">{options.map(([option, label]) => <label key={option} className={filterOptionClass}><Checkbox name={name} checked={value === option} onCheckedChange={() => onChange(value === option ? '' : option)} />{label}</label>)}</div></fieldset>
    </FilterDisclosure>
  )
}
