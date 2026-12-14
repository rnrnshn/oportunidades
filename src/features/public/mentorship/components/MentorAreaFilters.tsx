import { BriefcaseBusiness, GraduationCap, Grid2X2, Laptop, Megaphone, PenTool } from 'lucide-react'

import { mentorTopics } from '@/features/public/mentorship/presentation'

const MENTOR_AREAS = [
  { value: '', label: 'Todos', icon: Grid2X2, terms: [] },
  { value: 'design', label: 'Design', icon: PenTool, terms: ['design', 'portfolio', 'ux', 'ui'] },
  { value: 'technology', label: 'Tecnologia', icon: Laptop, terms: ['tecnologia', 'programacao', 'software', 'desenvolvimento web'] },
  { value: 'marketing', label: 'Marketing', icon: Megaphone, terms: ['marketing', 'comunicacao'] },
  { value: 'scholarships', label: 'Bolsas e estudos', icon: GraduationCap, terms: ['bolsa', 'estudos', 'candidaturas academicas', 'educacao'] },
  { value: 'career', label: 'Início de carreira', icon: BriefcaseBusiness, terms: ['carreira', 'estagio', 'primeiro emprego'] },
] as const

export type MentorArea = (typeof MENTOR_AREAS)[number]['value']

export function matchesMentorArea(expertise: string, area: MentorArea) {
  if (!area) return true
  const topics = mentorTopics(expertise).map((topic) => topic.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-MZ'))
  return MENTOR_AREAS.some(({ value, terms }) => value === area && terms.some((term) =>
    topics.some((topic) => term.length < 3 ? topic.split(/[^a-z0-9]+/).includes(term) : topic.includes(term)),
  ))
}

interface MentorAreaFiltersProps {
  value: MentorArea
  onChange: (value: MentorArea) => void
}

export function MentorAreaFilters({ value, onChange }: MentorAreaFiltersProps) {
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">Áreas de mentoria</legend>
      <div className="flex gap-2 overflow-x-auto">
        {MENTOR_AREAS.map(({ value: area, label, icon: Icon }) => (
          <button
            key={area}
            type="button"
            aria-pressed={value === area}
            onClick={() => onChange(area)}
            className="group inline-flex min-h-11 shrink-0 items-center rounded-lg text-navy focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-blue"
          >
            <span className="inline-flex min-h-8 items-center gap-1.5 rounded-md bg-white/70 px-2.5 text-xs font-medium group-hover:bg-white group-aria-pressed:bg-brand-blue-tint group-aria-pressed:font-semibold group-aria-pressed:text-brand-blue group-aria-pressed:group-hover:bg-brand-blue-tint">
              <Icon className="size-3.5 shrink-0 text-brand-blue" aria-hidden="true" />
              {label}
            </span>
          </button>
        ))}
      </div>
    </fieldset>
  )
}
