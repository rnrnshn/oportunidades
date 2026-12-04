// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { NotificationBell } from '@/features/notifications/NotificationBell'

vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to, onClick, className }: { children: ReactNode; to: string; onClick?: () => void; className?: string }) => <a href={to} onClick={(e) => { e.preventDefault(); onClick?.() }} className={className}>{children}</a>,
}))

const LIST = {
  data: [
    { id: 'n1', kind: 'matches', title: 'Novas vagas para ti', body: 'Encontrámos 2 vagas novas.', link: '/recomendacoes', read_at: null, updated_at: '2026-12-04T08:00:00Z' },
    { id: 'n2', kind: 'matches', title: 'Novas vagas para ti', body: 'Encontrámos 1 vaga nova.', link: '/recomendacoes', read_at: '2026-12-03T09:00:00Z', updated_at: '2026-12-03T08:00:00Z' },
  ],
  meta: { unread: 1 },
}

function setup() {
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    if (init?.method === 'POST') return new Response(null, { status: 204 })
    return new Response(JSON.stringify(String(url).endsWith('/v1/account/notifications') ? LIST : {}), { status: 200 })
  })
  vi.stubGlobal('fetch', fetchMock)
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(<QueryClientProvider client={client}><NotificationBell /></QueryClientProvider>)
  return fetchMock
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
})

describe('NotificationBell', () => {
  it('shows the unread count and marks a notification read when opened', async () => {
    const fetchMock = setup()
    const bell = await screen.findByRole('button', { name: 'Notificações, 1 por ler' })
    fireEvent.click(bell)
    fireEvent.click(await screen.findByText('Encontrámos 2 vagas novas.'))
    await waitFor(() => expect(fetchMock.mock.calls.some(([url, init]) => String(url).endsWith('/v1/account/notifications/n1/read') && init?.method === 'POST')).toBe(true))
  })

  it('marks all notifications read', async () => {
    const fetchMock = setup()
    fireEvent.click(await screen.findByRole('button', { name: 'Notificações, 1 por ler' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Marcar todas como lidas' }))
    await waitFor(() => expect(fetchMock.mock.calls.some(([url, init]) => String(url).endsWith('/read-all') && init?.method === 'POST')).toBe(true))
  })
})
