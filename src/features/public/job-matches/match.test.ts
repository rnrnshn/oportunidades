import { describe, expect, it } from 'vitest'

import type { OpportunityDetail } from '@/features/public/opportunities/api-detail'
import { matchJobs, type Preferences } from './match'

function vacancy(id: string, data: Partial<OpportunityDetail> = {}): OpportunityDetail {
  return {
    id,
    slug: id,
    title: 'Especialista de Operações',
    type: 'emprego',
    entity_name: 'Empresa de exemplo',
    description: '',
    country: 'Moçambique',
    location: 'Maputo',
    is_remote: false,
    amount_currency: 'MZN',
    coverage: [],
    verified: true,
    is_active: true,
    ...data,
  }
}

function preferences(experience: string, other: Partial<Preferences> = {}): Preferences {
  return { experience, role: '', location: '', remote: true, ...other }
}

describe('job matches', () => {
  it('joins transferable CV evidence to actual job needs and flags a missing skill', () => {
    const jobs = [
      vacancy('general', {
        description: 'Experiência de trabalho em equipa e capacidade de comunicação.',
      }),
      vacancy('payments', {
        description: '<p>Acompanha pagamentos digitais na plataforma.</p>',
        requirements: '<ul><li>Experiência na integração de lojistas</li><li>Domínio de SQL</li></ul>',
      }),
    ]
    const result = matchJobs(jobs, preferences(
      'Mobile wallet product design and customer onboarding. Experiência de trabalho em equipa. Contacto: candidata@example.com.',
    ))

    expect(result.map(({ job }) => job.id)).toEqual(['payments'])
    expect(result[0]).toMatchObject({
      evidence: ['customer onboarding', 'mobile wallet'],
      reasons: [
        expect.stringMatching(/customer onboarding.+integração de lojistas/),
        expect.stringMatching(/mobile wallet.+pagamentos digitais/),
      ],
      check: 'Domínio de SQL',
    })
    expect(JSON.stringify(result)).not.toContain('candidata@example.com')
  })

  it('does not treat a missing skill or a different tool as experience with the required one', () => {
    const jobs = [
      vacancy('sql', { requirements: 'Domínio de SQL' }),
      vacancy('python', { requirements: 'Experiência em Python' }),
      vacancy('javascript', { requirements: 'Experiência em JavaScript' }),
    ]

    const results = matchJobs(jobs, preferences('Experiência com desenvolvimento de software e JavaScript. Sem experiência em SQL.'))
    expect(results.map(({ job }) => job.id)).toEqual(['javascript'])
    expect(results[0].evidence).toEqual(['javascript'])
  })

  it('offers a distinctive single match for a short, specialised CV excerpt', () => {
    const jobs = [vacancy('fitotecnia', { requirements: 'Experiência em fitotecnia' })]
    const results = matchJobs(jobs, preferences('Fitotecnia'))
    expect(results[0].reasons).toEqual([expect.stringContaining('fitotecnia')])
  })

  it('keeps only active eligible jobs, and ranks direct matches above related ones', () => {
    const part = { description: 'Pagamentos digitais' }
    const jobs = [
      vacancy('remote', { ...part, is_remote: true }),
      vacancy('expired', { ...part, deadline: '2000-01-01' }),
      vacancy('other-city', { ...part, location: 'Beira' }),
      vacancy('inactive', { ...part, is_active: false }),
      vacancy('internship', { ...part, type: 'estagio' }),
      vacancy('transferable', part),
      vacancy('direct', { description: 'Gestão de carteiras digitais' }),
    ]

    expect(matchJobs(jobs, preferences('Carteiras digitais', { location: 'Maputo', remote: false }))
      .map(({ job }) => job.id)).toEqual(['direct', 'transferable'])
  })

  it('caps results at six matches', () => {
    const jobs = Array.from({ length: 8 }, (_, index) => vacancy(`job-${index}`, { requirements: 'Conhecimentos de contabilidade' }))
    expect(matchJobs(jobs, preferences('Contabilidade'))).toHaveLength(6)
  })
})
