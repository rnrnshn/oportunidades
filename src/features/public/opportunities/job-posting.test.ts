import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { OpportunityDetail } from './api-detail'
import { isOpportunityOpen } from './indexability'
import { jobPostingData } from './job-posting'

const opening: OpportunityDetail = {
  id: '1',
  slug: 'analista',
  title: 'Analista de dados',
  description: 'Preparar relatórios mensais.',
  type: 'emprego',
  entity_name: 'Entidade de exemplo',
  location: 'Maputo',
  country: 'Moçambique',
  is_remote: false,
  apply_url: 'https://example.org/candidatura',
  deadline: '2030-01-10',
  source_published_at: '2030-01-01',
  amount_currency: 'MZN',
  coverage: [],
  verified: true,
  is_active: true,
}

describe('indexação de vagas', () => {
  beforeEach(() => vi.useFakeTimers().setSystemTime(new Date('2030-01-10T21:00:00Z')))
  afterEach(() => vi.useRealTimers())

  it('inclui a data original e interpreta um prazo sem hora no fuso de Maputo', () => {
    expect(jobPostingData(opening)).toMatchObject({
      '@type': 'JobPosting',
      datePosted: '2030-01-01',
      validThrough: '2030-01-10T23:59:59+02:00',
      jobLocation: { address: { addressLocality: 'Maputo', addressCountry: 'MZ' } },
    })
    expect(isOpportunityOpen(opening, Date.parse('2030-01-10T22:00:00Z'))).toBe(false)
  })

  it.each([
    { source_published_at: undefined },
    { source_published_at: '2030-01-11' },
    { deadline: '2030-01-09' },
    { deadline: 'por confirmar' },
    { verified: false },
    { is_active: false },
    { apply_url: undefined },
    { is_remote: true },
    { type: 'bolsa' },
  ])('omite o marcado JobPosting quando os requisitos falham (%j)', (changes) => {
    expect(jobPostingData({ ...opening, ...changes })).toBeUndefined()
  })
})
