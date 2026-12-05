// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { DASHBOARD_FOR_YOU_URL, DASHBOARD_PROFILE_URL } from '@/lib/site'

vi.mock('@/features/auth/AuthDialog', () => ({ AuthDialog: () => null }))
vi.mock('@/features/public/recommendations-page', () => ({
  RecommendationsPage: ({ notice }: { notice?: ReactNode }) => <main>{notice}<p>Questionário</p></main>,
}))

const state = vi.hoisted(() => ({ user: null as unknown }))
vi.mock('@/features/auth/use-current-user', () => ({
  useCurrentUser: () => ({ data: state.user, isLoading: false }),
}))

const { ForYouPage } = await import('@/features/recommendations/for-you-page')

function renderPage(consentGiven?: boolean) {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ data: { consent: { given: consentGiven ?? false } } }), { status: 200 })))
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(<QueryClientProvider client={client}><ForYouPage /></QueryClientProvider>)
}

beforeEach(() => {
  state.user = { id: 'u1', name: 'Ana', email: 'a@t.local', role: 'user' }
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('/recomendacoes', () => {
  it('shows the quiz with a sign-up call to action when signed out', () => {
    state.user = null
    renderPage()
    expect(screen.getByText('Questionário')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Cria conta para receber vagas para ti' })).toBeTruthy()
  })

  it('links to the dashboard profile when the user has not accepted the conditions', async () => {
    renderPage(false)
    expect((await screen.findByRole('link', { name: 'Criar o meu perfil' })).getAttribute('href')).toBe(DASHBOARD_PROFILE_URL)
    expect(screen.getByText('Questionário')).toBeTruthy()
  })

  it('links to the dashboard matches when the profile is ready', async () => {
    renderPage(true)
    expect((await screen.findByRole('link', { name: 'Ver vagas para ti' })).getAttribute('href')).toBe(DASHBOARD_FOR_YOU_URL)
  })
})
