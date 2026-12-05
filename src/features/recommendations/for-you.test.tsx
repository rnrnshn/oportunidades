// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Profile } from '@/features/profile/api'

vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}))
vi.mock('@/components/layout/TaskPage', () => ({
  TaskPage: ({ title, children }: { title: string; children: ReactNode }) => <main><h1>{title}</h1>{children}</main>,
}))
vi.mock('@/features/auth/AuthDialog', () => ({ AuthDialog: () => null }))
vi.mock('@/features/public/recommendations-page', () => ({
  RecommendationsPage: ({ notice }: { notice?: ReactNode }) => <main>{notice}<p>Questionário</p></main>,
}))
vi.mock('@/features/auth/use-current-user', () => ({
  useCurrentUser: () => ({ data: { id: 'u1', name: 'Ana', email: 'a@t.local', role: 'user' } }),
}))

const state = vi.hoisted(() => ({ profile: null as unknown, signedIn: true, saveProfile: vi.fn() }))
vi.mock('@/features/profile/api', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useProfile: () => ({ data: state.profile, signedIn: state.signedIn, userLoading: false, isLoading: false }),
  useSaveProfile: () => ({ mutate: state.saveProfile, isPending: false, isError: false }),
}))

const { ForYouPage } = await import('@/features/recommendations/for-you-page')
const { MatchList } = await import('@/features/recommendations/components/MatchList')

function profile(overrides: Partial<Profile> = {}): Profile {
  return {
    exists: true, location: '', country_code: 'MZ', open_to_remote: false, degree_level: '', institution: '', course: 'Economia',
    graduation_year: null, areas: [], skills: ['Excel'], languages: [], experience: [], summary: '',
    matching_enabled: true, notify_email: false, match_pending: false, last_matched_at: '2026-12-04T08:00:00Z',
    consent: { given: true, version: '2026-12-03', at: '2026-12-04T00:00:00Z', current_version: '2026-12-03' },
    ...overrides,
  }
}

const MATCHES = {
  data: [
    { id: 'm1', score: 85, reason: 'O teu curso de Economia encaixa.', status: 'new', computed_at: '2026-12-04T08:00:00Z',
      item: { kind: 'external', id: '6f1c2b8e-1d4a-4c39-9b0e-6d2f5a7e9c11', url: 'https://njobs.co.mz/vaga/a/', source: 'njobs', title: 'Analista Financeiro', organization: 'BCI', location: 'Maputo', is_remote: false, deadline: null } },
    { id: 'm2', score: 70, reason: 'Pedem Excel.', status: 'seen', computed_at: '2026-12-04T08:00:00Z',
      item: { kind: 'opportunity', id: '2b7d4c1a-8e3f-4a6b-9c5d-1e2f3a4b5c6d', slug: 'contabilista', title: 'Contabilista', organization: 'Millennium', location: 'Beira', is_remote: true, deadline: '2026-12-20T23:59:59Z' } },
  ],
  meta: { page: 1, per_page: 20, total: 2, total_pages: 1 },
}

function withClient(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

function mockApi(handler?: (url: string, init?: RequestInit) => Response | undefined) {
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    const custom = handler?.(String(url), init)
    if (custom) return custom
    if (String(url).includes('/v1/account/matches?')) return new Response(JSON.stringify(MATCHES), { status: 200 })
    if (String(url).includes('/v1/account/saved?')) return new Response(JSON.stringify({ data: [] }), { status: 200 })
    return new Response(JSON.stringify({ data: {} }), { status: 200 })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

beforeEach(() => {
  state.profile = profile()
  state.signedIn = true
  state.saveProfile = vi.fn()
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
})

describe('/recomendacoes states', () => {
  it('shows the quiz with a sign-up call to action when signed out', () => {
    state.signedIn = false
    state.profile = undefined
    withClient(<ForYouPage />)
    expect(screen.getByText('Questionário')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Cria conta para receber vagas para ti' })).toBeTruthy()
  })

  it('links to /perfil when the student has no consent', () => {
    state.profile = profile({ consent: { given: false, version: '', at: null, current_version: '2026-12-03' }, matching_enabled: false })
    withClient(<ForYouPage />)
    expect(screen.getByText('Questionário')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Criar o meu perfil' }).getAttribute('href')).toBe('/perfil')
  })

  it('offers to turn matching on when it is off', () => {
    state.profile = profile({ matching_enabled: false })
    withClient(<ForYouPage />)
    fireEvent.click(screen.getByRole('button', { name: 'Ligar recomendações' }))
    expect(state.saveProfile).toHaveBeenCalledWith(expect.objectContaining({ matching_enabled: true, course: 'Economia', skills: ['Excel'] }))
  })

  it('starts a search on its own on the first visit', async () => {
    let resolveSearch: (value: Response) => void = () => {}
    const fetchMock = mockApi((url, init) => {
      if (url.endsWith('/matches/refresh') && init?.method === 'POST') return undefined
      if (url.includes('/v1/account/matches?')) return new Response(JSON.stringify({ data: [], meta: { page: 1, per_page: 20, total: 0, total_pages: 0 } }), { status: 200 })
      return undefined
    })
    fetchMock.mockImplementation(async (url: string, init?: RequestInit) => {
      if (String(url).endsWith('/matches/refresh') && init?.method === 'POST') return new Promise<Response>((resolve) => { resolveSearch = resolve })
      if (String(url).includes('/v1/account/matches?')) return new Response(JSON.stringify({ data: [], meta: { page: 1, per_page: 20, total: 0, total_pages: 0 } }), { status: 200 })
      return new Response(JSON.stringify({ data: [] }), { status: 200 })
    })
    state.profile = profile({ match_pending: true, last_matched_at: null })
    withClient(<ForYouPage />)
    expect(await screen.findByText('A procurar vagas para ti. Pode demorar até um minuto.')).toBeTruthy()
    expect(screen.getByRole('button', { name: /A procurar/ })).toHaveProperty('disabled', true)
    resolveSearch(new Response(JSON.stringify({ data: { ranked: 0, pending: 0 } }), { status: 200 }))
    expect(await screen.findByText(/Pesquisa concluída/)).toBeTruthy()
  })
})

describe('MatchList', () => {
  it('shows reasons and the web label, marks new matches seen and dismisses', async () => {
    const fetchMock = mockApi()
    withClient(<MatchList autoSearch={false} />)

    expect(await screen.findByText('O teu curso de Economia encaixa.')).toBeTruthy()
    expect(screen.getByText(/Encontrado na web · não verificado/)).toBeTruthy()
    expect(screen.getByRole('link', { name: /Analista Financeiro/ }).getAttribute('href')).toBe('https://njobs.co.mz/vaga/a/')
    expect(screen.getByText('Beira · Remoto')).toBeTruthy()

    const patches = () => fetchMock.mock.calls.filter(([, init]) => init?.method === 'PATCH').map(([url, init]) => [String(url).split('/').pop(), JSON.parse(String(init?.body)).status])
    await waitFor(() => expect(patches()).toEqual([['m1', 'seen']]))

    fireEvent.click(screen.getByRole('button', { name: 'Dispensar Contabilista' }))
    await waitFor(() => expect(patches()).toContainEqual(['m2', 'dismissed']))
  })

  it('explains when the next search is allowed', async () => {
    mockApi((url, init) => (url.endsWith('/matches/refresh') && init?.method === 'POST'
      ? new Response(JSON.stringify({ error: { code: 'SEARCH_TOO_SOON', message: 'Já fizeste uma pesquisa recentemente.', details: { next_allowed_at: '2026-12-05T18:00:00Z' } } }), { status: 429 })
      : undefined))
    withClient(<MatchList autoSearch={false} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Procurar vagas para mim' }))
    expect((await screen.findByRole('alert')).textContent).toContain('Podes pesquisar de novo a partir de')
  })
})
