// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Profile } from '@/features/job-search/api'

vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}))
vi.mock('@/components/SiteFooter', () => ({ default: () => null }))
vi.mock('@/features/auth/AuthDialog', () => ({
  AuthDialog: ({ mode, open }: { mode: string | null; open: boolean }) => (open ? <div role="dialog">{mode}</div> : null),
}))

const state = vi.hoisted(() => ({ user: null as unknown }))
vi.mock('@/features/auth/use-current-user', () => ({
  useCurrentUser: () => ({ data: state.user, isLoading: false }),
}))

const { JobSearchPage } = await import('@/features/job-search/job-search-page')

const consent = (given: boolean) => ({ given, version: given ? '2026-12-05.3' : '', at: given ? '2026-12-06T08:00:00Z' : null, current_version: '2026-12-05.3' })

function profile(overrides: Partial<Profile> = {}): Profile {
  return {
    exists: true, location: 'Maputo', country_code: 'MZ', open_to_remote: false, degree_level: '', institution: '', course: 'Economia',
    graduation_year: null, areas: ['Economia, Gestão e Finanças'], skills: ['Excel', 'SAP', 'Contabilidade'], languages: [],
    experience: [{ title: 'Estagiária', organization: 'BCI', start: '', end: '', description: '' }], summary: '',
    matching_enabled: true, notify_email: false, match_pending: false, last_matched_at: '2026-12-06T08:00:00Z',
    consent: consent(true), partner_consent: { ...consent(false), current_version: '2026-12-06.1' },
    ready: true, missing: [], searches_left: 2, next_search_at: null,
    ...overrides,
  }
}

const MATCHES = {
  data: [
    { id: 'm1', score: 85, reason: 'O teu curso de Economia encaixa.', status: 'new', computed_at: '2026-12-06T08:00:00Z',
      item: { kind: 'external', id: '6f1c2b8e-1d4a-4c39-9b0e-6d2f5a7e9c11', url: 'https://njobs.co.mz/vaga/a/', source: 'njobs', title: 'Analista Financeiro', organization: 'BCI', location: 'Maputo', is_remote: false, deadline: null, partner: false } },
    { id: 'm2', score: 75, reason: 'Pedem Excel.', status: 'seen', computed_at: '2026-12-06T08:00:00Z',
      item: { kind: 'opportunity', id: '2b7d4c1a-8e3f-4a6b-9c5d-1e2f3a4b5c6d', slug: 'contabilista', title: 'Contabilista', organization: 'Millennium', location: 'Beira', is_remote: false, deadline: null, partner: true } },
  ],
  meta: { page: 1, per_page: 50, total: 2, total_pages: 1 },
  companies: [
    { id: 'c1', name: 'CONTACT', agency: true, score: 70, reason: 'Recruta para vagas de finanças, a tua área.', status: 'new', computed_at: '2026-12-06T08:00:00Z',
      vacancies: [{ id: '9a8b7c6d-1e2f-4a3b-8c5d-6e7f8a9b0c1d', title: 'Contabilista Sénior', url: 'https://contact.co.mz/v/1', deadline: null }] },
  ],
}

const EMPTY_MATCHES = { data: [], meta: { page: 1, per_page: 50, total: 0, total_pages: 0 }, companies: [] }

type Handler = (url: string, init?: RequestInit) => Response | Promise<Response> | undefined

function mockApi(current: Profile, handler?: Handler) {
  const fetchMock = vi.fn(async (input: string, init?: RequestInit) => {
    const url = String(input)
    const custom = await handler?.(url, init)
    if (custom) return custom
    if (url.endsWith('/v1/account/profile') && (!init?.method || init.method === 'GET')) return new Response(JSON.stringify({ data: current }), { status: 200 })
    if (url.includes('/v1/account/matches?')) return new Response(JSON.stringify(MATCHES), { status: 200 })
    if (url.includes('/v1/account/saved')) return new Response(JSON.stringify({ data: [] }), { status: 200 })
    return new Response(JSON.stringify({ data: {} }), { status: 200 })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  return render(<QueryClientProvider client={client}><JobSearchPage /></QueryClientProvider>)
}

beforeEach(() => {
  state.user = { id: 'u1', name: 'Ana Teste', email: 'a@t.local', role: 'user' }
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
})

describe('/oportunidades-para-ti steps', () => {
  it('asks a visitor to create an account first', () => {
    state.user = null
    mockApi(profile())
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(screen.getByRole('dialog').textContent).toBe('signup')
  })

  it('needs the conditions before the CV or manual entry', async () => {
    mockApi(profile({ exists: false, consent: consent(false), ready: false, missing: ['consent'], last_matched_at: null }))
    renderPage()
    const upload = await screen.findByRole('button', { name: 'Carregar CV' })
    const manual = screen.getByRole('button', { name: /Prefiro preencher à mão/ })
    expect(upload).toHaveProperty('disabled', true)
    expect(manual).toHaveProperty('disabled', true)
    fireEvent.click(screen.getAllByRole('checkbox')[0])
    expect(upload).toHaveProperty('disabled', false)
  })

  it('grants consent and the optional partner consent before manual entry', async () => {
    let current = profile({ exists: false, consent: consent(false), ready: false, missing: ['consent', 'areas'], areas: [], last_matched_at: null })
    const calls: string[] = []
    mockApi(current, (url, init) => {
      if (init?.method === 'POST' && url.endsWith('/profile/consent')) {
        calls.push('consent')
        current = { ...current, consent: consent(true) }
        return new Response(JSON.stringify({ data: current }), { status: 200 })
      }
      if (url.endsWith('/v1/account/profile') && !init?.method) return new Response(JSON.stringify({ data: current }), { status: 200 })
      if (init?.method === 'POST' && url.endsWith('/profile/partner-consent')) {
        calls.push('partner')
        current = { ...current, partner_consent: { ...current.partner_consent, given: true } }
        return new Response(JSON.stringify({ data: current }), { status: 200 })
      }
      return undefined
    })
    renderPage()
    await screen.findByRole('button', { name: 'Carregar CV' })
    const [conditions, partner] = screen.getAllByRole('checkbox')
    fireEvent.click(conditions)
    fireEvent.click(partner)
    fireEvent.click(screen.getByRole('button', { name: /Prefiro preencher à mão/ }))
    expect(await screen.findByRole('heading', { name: 'O teu perfil' })).toBeTruthy()
    expect(calls).toEqual(['consent', 'partner'])
  })

  it('stays on the conditions while the CV is read, then fills the profile', async () => {
    let current = profile({ exists: false, consent: consent(false), ready: false, missing: ['consent'], areas: [], skills: [], course: '', experience: [], last_matched_at: null })
    let resolveParse: (value: Response) => void = () => {}
    mockApi(current, (url, init) => {
      if (url.endsWith('/v1/account/profile') && !init?.method) return new Response(JSON.stringify({ data: current }), { status: 200 })
      if (init?.method === 'POST' && url.endsWith('/profile/consent')) {
        current = { ...current, consent: consent(true) }
        return new Response(JSON.stringify({ data: current }), { status: 200 })
      }
      if (url.endsWith('/profile/cv/parse')) return new Promise<Response>((resolve) => { resolveParse = resolve })
      return undefined
    })
    renderPage()
    await screen.findByRole('button', { name: 'Carregar CV' })
    fireEvent.click(screen.getAllByRole('checkbox')[0])
    const file = new File(['%PDF-1.4'], 'cv.pdf', { type: 'application/pdf' })
    fireEvent.change(screen.getByLabelText('CV em PDF'), { target: { files: [file] } })
    expect(await screen.findByText('A ler o teu CV. Demora alguns segundos.')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Condições' })).toBeTruthy()
    resolveParse(new Response(JSON.stringify({ data: { location: 'Maputo', country_code: 'MZ', open_to_remote: false, degree_level: '', institution: 'UEM', course: 'Economia', graduation_year: 2025, areas: [], skills: ['Excel'], languages: [], experience: [], summary: '' } }), { status: 200 }))
    expect(await screen.findByRole('heading', { name: 'O teu perfil' })).toBeTruthy()
    expect((screen.getByLabelText('Curso', { exact: true }) as HTMLInputElement).value).toBe('Economia')
  })

  it('lists what is missing and keeps the search locked until the profile is ready', async () => {
    mockApi(profile({ skills: ['Excel'], ready: false, missing: ['skills'], last_matched_at: null }))
    renderPage()
    expect(await screen.findByText('Junta pelo menos 3 competências')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Falta 1 item' })).toHaveProperty('disabled', true)
    fireEvent.change(screen.getByLabelText('Competências, separadas por vírgulas'), { target: { value: 'Excel, SAP, Contabilidade' } })
    await waitFor(() => expect(screen.getByRole('button', { name: 'Guardar e ver vagas' })).toHaveProperty('disabled', false))
  })

  it('keeps manual edits when an existing account imports a CV', async () => {
    const current = profile({ ready: false, missing: ['skills'], skills: [], last_matched_at: null })
    const fetchMock = mockApi(current, (url) => {
      if (url.endsWith('/profile/cv/parse')) {
        return Response.json({ data: { ...profile(), course: 'Engenharia' } })
      }
    })
    renderPage()
    const course = await screen.findByLabelText<HTMLInputElement>('Curso', { exact: true })
    fireEvent.change(course, { target: { value: 'Gestão' } })
    fireEvent.change(screen.getByLabelText('CV em PDF para preencher o perfil'), {
      target: { files: [new File(['%PDF-1.4'], 'cv.pdf', { type: 'application/pdf' })] },
    })
    await screen.findByText('Revê os dados preenchidos a partir do CV.')
    expect(course.value).toBe('Gestão')
    expect(screen.getByRole('button', { name: 'Guardar e ver vagas' })).toHaveProperty('disabled', false)
    expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith('/matches/refresh'))).toBe(false)
  })

  it('starts the first search on its own and shows vacancies and companies', async () => {
    let resolveSearch: (value: Response) => void = () => {}
    let resolveMatches: (value: Response) => void = () => {}
    let hasRanked = false
    mockApi(profile({ last_matched_at: null, searches_left: 3 }), (url, init) => {
      if (url.endsWith('/matches/refresh') && init?.method === 'POST') return new Promise<Response>((resolve) => { resolveSearch = resolve })
      if (hasRanked && url.includes('/v1/account/matches?')) return new Promise<Response>((resolve) => { resolveMatches = resolve })
      return undefined
    })
    renderPage()
    expect(await screen.findByText(/Pode demorar até um minuto/)).toBeTruthy()
    expect(screen.queryByText('Analista Financeiro')).toBeNull()
    hasRanked = true
    resolveSearch(Response.json({ data: { ranked: 2, pending: 0, companies: 1 } }))
    expect(await screen.findByText('A carregar as recomendações')).toBeTruthy()
    expect(screen.queryByText('Analista Financeiro')).toBeNull()
    resolveMatches(Response.json(MATCHES))
    expect(await screen.findByText('Encontrámos 2 vagas e 1 empresa para o teu perfil.')).toBeTruthy()
    expect(screen.getByText('Verificada · parceiro')).toBeTruthy()
    expect(screen.getByText('Agência de recrutamento')).toBeTruthy()
  })

  it('records an apply click on an external vacancy', async () => {
    const fetchMock = mockApi(profile())
    renderPage()
    fireEvent.click(await screen.findByRole('link', { name: /Analista Financeiro/ }))
    await waitFor(() => {
      const event = fetchMock.mock.calls.find(([url]) => String(url).endsWith('/v1/account/events'))
      expect(JSON.parse(String(event?.[1]?.body))).toEqual({ name: 'apply_clicked', subject_type: 'external', subject_id: '6f1c2b8e-1d4a-4c39-9b0e-6d2f5a7e9c11' })
    })
  })

  it('shows the limit and the profile-changed banner without searching on its own', async () => {
    const fetchMock = mockApi(profile({ match_pending: true, searches_left: 0, next_search_at: '2026-12-06T22:00:00Z' }))
    renderPage()
    expect(await screen.findByText(/O teu perfil mudou/)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Nova pesquisa' })).toHaveProperty('disabled', true)
    expect(screen.getByText(/Disponível novamente/)).toBeTruthy()
    expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith('/matches/refresh'))).toBe(false)
  })

  it('shows close matches apart, as a partial fit, when nothing fits well', async () => {
    const closeOnly = {
      ...EMPTY_MATCHES,
      close: {
        data: [{ ...MATCHES.data[0], id: 'm9', score: 48, reason: 'Pede Python, que não tens, mas a área é a tua.' }],
        companies: [{ ...MATCHES.companies[0], id: 'c9', name: 'Fundação Exemplo', agency: false, score: 45 }],
      },
    }
    mockApi(profile(), (url) => (url.includes('/v1/account/matches?') ? new Response(JSON.stringify(closeOnly), { status: 200 }) : undefined))
    renderPage()
    expect(await screen.findByText('Encontrámos algumas opções que correspondem em parte ao teu perfil.')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Também podem interessar-te' })).toBeTruthy()
    expect(screen.getByText(/Vê em cada cartão o que combina com o teu perfil/)).toBeTruthy()
    expect(screen.getByText('Pede Python, que não tens, mas a área é a tua.')).toBeTruthy()
    expect(screen.getByText('Fundação Exemplo')).toBeTruthy()
    expect(screen.queryByText('O teu perfil está completo.')).toBeNull()
  })

  it('says plainly when nothing matched, without blaming a complete profile', async () => {
    mockApi(profile(), (url) => (url.includes('/v1/account/matches?') ? new Response(JSON.stringify(EMPTY_MATCHES), { status: 200 }) : undefined))
    renderPage()
    expect(await screen.findByText('Ainda não encontrámos vagas nem empresas para o teu perfil.')).toBeTruthy()
    expect(await screen.findByText('O teu perfil está completo.')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Completar o perfil' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Editar perfil' }))
    expect(await screen.findByRole('heading', { name: 'O teu perfil' })).toBeTruthy()
  })
})
