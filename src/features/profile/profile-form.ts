import { z } from 'zod'

import type { CustomSelectOption } from '@/components/ui/custom-select'
import type { ProfileFields, ProfileUpdate } from '@/features/profile/api'

// Form values keep list fields as comma-separated text and the year as text, so plain inputs can edit them.

const MAX_SHORT = 120
const MAX_ITEM = 80
const MAX_ITEMS = 30

const shortText = z.string().trim().max(MAX_SHORT, `Máximo de ${MAX_SHORT} caracteres.`)

const listText = z
  .string()
  .refine((value) => splitList(value).length <= MAX_ITEMS, `Máximo de ${MAX_ITEMS} itens.`)
  .refine((value) => splitList(value).every((item) => item.length <= MAX_ITEM), `Cada item pode ter no máximo ${MAX_ITEM} caracteres.`)

export const profileFormSchema = z.object({
  location: shortText,
  country_code: z.string(),
  open_to_remote: z.boolean(),
  degree_level: z.string(),
  institution: shortText,
  course: shortText,
  graduation_year: z
    .string()
    .trim()
    .refine((value) => value === '' || (/^\d{4}$/.test(value) && Number(value) >= 1950 && Number(value) <= 2100), 'Indica um ano entre 1950 e 2100.'),
  areas: z.array(z.string()).max(MAX_ITEMS),
  skills: listText,
  languages: listText,
  experience: z
    .array(
      z.object({
        title: shortText,
        organization: shortText,
        start: z.string().trim().max(20, 'Máximo de 20 caracteres.'),
        end: z.string().trim().max(20, 'Máximo de 20 caracteres.'),
        description: z.string().trim().max(1000, 'Máximo de 1000 caracteres.'),
      }),
    )
    .max(20, 'Máximo de 20 experiências.'),
  summary: z.string().trim().max(2000, 'Máximo de 2000 caracteres.'),
  matching_enabled: z.boolean(),
  notify_email: z.boolean(),
})

export type ProfileFormValues = z.infer<typeof profileFormSchema>

export function splitList(value: string) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

export function toFormValues(fields: ProfileFields, settings: { matching_enabled: boolean; notify_email: boolean }): ProfileFormValues {
  return {
    location: fields.location,
    country_code: fields.country_code,
    open_to_remote: fields.open_to_remote,
    degree_level: fields.degree_level,
    institution: fields.institution,
    course: fields.course,
    graduation_year: fields.graduation_year === null ? '' : String(fields.graduation_year),
    areas: fields.areas,
    skills: fields.skills.join(', '),
    languages: fields.languages.join(', '),
    experience: fields.experience,
    summary: fields.summary,
    matching_enabled: settings.matching_enabled,
    notify_email: settings.notify_email,
  }
}

export function toUpdate(values: ProfileFormValues): ProfileUpdate {
  return {
    ...values,
    graduation_year: values.graduation_year === '' ? null : Number(values.graduation_year),
    skills: splitList(values.skills),
    languages: splitList(values.languages),
    experience: values.experience.filter((item) => item.title.trim() || item.organization.trim()),
  }
}

// A CV draft fills only the fields it found, so manual edits are not wiped by empty values.
export function mergeDraft(current: ProfileFormValues, draft: ProfileFields): ProfileFormValues {
  const next = toFormValues(draft, current)
  return {
    ...current,
    location: next.location || current.location,
    country_code: next.country_code || current.country_code,
    degree_level: next.degree_level || current.degree_level,
    institution: next.institution || current.institution,
    course: next.course || current.course,
    graduation_year: next.graduation_year || current.graduation_year,
    areas: next.areas.length ? next.areas : current.areas,
    skills: next.skills || current.skills,
    languages: next.languages || current.languages,
    experience: next.experience.length ? next.experience : current.experience,
    summary: next.summary || current.summary,
  }
}

// Same areas as the dashboard's opportunity form, so matching compares like with like.
export const AREA_OPTIONS = [
  'Agricultura e Veterinária',
  'Ambiente e Recursos Naturais',
  'Arquitectura e Construção',
  'Artes e Design',
  'Ciências Naturais',
  'Ciências Sociais e Humanas',
  'Comunicação e Jornalismo',
  'Direito',
  'Economia, Gestão e Finanças',
  'Educação',
  'Engenharia',
  'Saúde e Medicina',
  'Tecnologia e Informática',
]

export const DEGREE_OPTIONS: CustomSelectOption[] = [
  { value: '', label: 'Escolhe o nível' },
  { value: 'Ensino secundário', label: 'Ensino secundário' },
  { value: 'Técnico médio', label: 'Técnico médio' },
  { value: 'Licenciatura', label: 'Licenciatura' },
  { value: 'Mestrado', label: 'Mestrado' },
  { value: 'Doutoramento', label: 'Doutoramento' },
]

const PRIORITY_COUNTRIES = ['MZ', 'PT', 'BR', 'ZA', 'AO']

export function countryOptions(): CustomSelectOption[] {
  const names = new Intl.DisplayNames(['pt-PT'], { type: 'region' })
  const rest = 'AE AO AR AT AU BE BR BW CA CH CN CU CV DE DK ES FI FR GB GH GW IE IN IT JP KE KR LS MA MG MU MW MX NA NG NL NO PL PT QA RU RW SA SE SG ST SZ TR TZ UG US ZA ZM ZW'
    .split(' ')
    .filter((code) => !PRIORITY_COUNTRIES.includes(code))
    .map((code) => ({ value: code, label: names.of(code) ?? code }))
    .sort((a, b) => a.label.localeCompare(b.label, 'pt'))
  return [
    { value: '', label: 'Escolhe o país' },
    ...PRIORITY_COUNTRIES.map((code) => ({ value: code, label: names.of(code) ?? code })),
    ...rest,
  ]
}
