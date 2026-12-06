import { describe, expect, it } from 'vitest'

import type { ProfileFields } from '@/features/job-search/api'
import { MIN_SUMMARY, mergeDraft, missingFields, profileFormSchema, splitList, toFormValues, toUpdate } from '@/features/job-search/profile-form'

const EMPTY: ProfileFields = {
  location: '', country_code: '', open_to_remote: false, degree_level: '', institution: '', course: '',
  graduation_year: null, areas: [], skills: [], languages: [], experience: [], summary: '',
}

describe('profile form conversions', () => {
  it('round-trips API fields through form values', () => {
    const fields = { ...EMPTY, skills: ['Go', 'SQL'], languages: ['Português'], graduation_year: 2025 }
    const values = toFormValues(fields, { matching_enabled: true, notify_email: false })

    expect(values.skills).toBe('Go, SQL')
    expect(values.graduation_year).toBe('2025')
    expect(toUpdate(values)).toMatchObject({ skills: ['Go', 'SQL'], graduation_year: 2025, matching_enabled: true })
  })

  it('splits comma lists and drops empty items', () => {
    expect(splitList(' Go, , SQL ,')).toEqual(['Go', 'SQL'])
  })

  it('drops experience rows without title or organization', () => {
    const values = toFormValues({ ...EMPTY, experience: [{ title: '', organization: '', start: '2024', end: '', description: '' }] }, { matching_enabled: false, notify_email: false })
    expect(toUpdate(values).experience).toEqual([])
  })

  it('merges a CV draft without wiping fields the CV did not contain', () => {
    const current = toFormValues({ ...EMPTY, location: 'Maputo', skills: ['Excel'] }, { matching_enabled: true, notify_email: true })
    const merged = mergeDraft(current, { ...EMPTY, course: 'Economia', skills: [] })

    expect(merged).toMatchObject({ location: 'Maputo', course: 'Economia', skills: 'Excel', matching_enabled: true, notify_email: true })
  })

  it('validates the year and list limits', () => {
    const base = toFormValues(EMPTY, { matching_enabled: false, notify_email: false })
    expect(profileFormSchema.safeParse({ ...base, graduation_year: '1800' }).success).toBe(false)
    expect(profileFormSchema.safeParse({ ...base, skills: 'a'.repeat(81) }).success).toBe(false)
    expect(profileFormSchema.safeParse({ ...base, graduation_year: '2024', skills: 'Go, SQL' }).success).toBe(true)
  })
})

describe('missingFields mirrors the API readiness rules', () => {
  const ready = () => toFormValues({
    ...EMPTY, areas: ['Engenharia'], course: 'Engenharia Civil', skills: ['AutoCAD', 'Excel', 'Gestão de obra'], location: 'Maputo',
    experience: [{ title: 'Estagiário', organization: 'CMC', start: '', end: '', description: '' }],
  }, { matching_enabled: true, notify_email: false })

  it('passes a complete profile', () => {
    expect(missingFields(ready())).toEqual([])
  })

  it('names each missing item', () => {
    const values = { ...ready(), areas: [], course: '', degree_level: '', skills: 'Excel, Word', location: '', country_code: '', experience: [], summary: 'curto' }
    expect(missingFields(values)).toEqual(['areas', 'course', 'skills', 'location', 'experience'])
  })

  it('accepts a degree level, a country or an 80-character summary instead', () => {
    const values = { ...ready(), course: '', degree_level: 'Licenciatura', location: '', country_code: 'MZ', experience: [], summary: 'a'.repeat(MIN_SUMMARY) }
    expect(missingFields(values)).toEqual([])
  })
})
