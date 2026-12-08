// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useBookmark } from '@/features/public/shared/use-bookmark'

vi.mock('@/features/auth/use-current-user', () => ({
  useCurrentUser: () => ({ data: { id: 'u1', name: 'Ana', email: 'a@t.local', role: 'user' } }),
}))

const EXTERNAL_ID = '6f1c2b8e-1d4a-4c39-9b0e-6d2f5a7e9c11'
const OPPORTUNITY_ID = '2b7d4c1a-8e3f-4a6b-9c5d-1e2f3a4b5c6d'

function mockApi(saved: unknown[]) {
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    if (String(url).includes('/v1/account/saved?') && (!init?.method || init.method === 'GET')) {
      return new Response(JSON.stringify({ data: saved }), { status: 200 })
    }
    return new Response(null, { status: 204 })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}

afterEach(() => vi.unstubAllGlobals())

describe('useBookmark', () => {
  it('saves external vacancies through the external endpoint', async () => {
    const fetchMock = mockApi([])
    const { result } = renderHook(() => useBookmark(`external:${EXTERNAL_ID}`), { wrapper })
    await waitFor(() => expect(fetchMock).toHaveBeenCalled())

    act(() => result.current.toggleBookmark())

    await waitFor(() => expect(fetchMock.mock.calls.some(([url, init]) => String(url).endsWith(`/v1/account/saved/external/${EXTERNAL_ID}`) && init?.method === 'PUT')).toBe(true))
  })

  it('tells catalogue and external items with the same id apart', async () => {
    mockApi([{ kind: 'external', id: EXTERNAL_ID, slug: '', title: 'Analista', type: 'emprego', entity_name: 'BCI', url: 'https://njobs.co.mz/vaga/a/', status: 'active' }])
    const external = renderHook(() => useBookmark(`external:${EXTERNAL_ID}`), { wrapper })
    const catalogue = renderHook(() => useBookmark(`opportunity:${EXTERNAL_ID}`), { wrapper })

    await waitFor(() => expect(external.result.current.bookmarked).toBe(true))
    expect(catalogue.result.current.bookmarked).toBe(false)
  })

  it('keeps catalogue items without kind working', async () => {
    const fetchMock = mockApi([{ id: OPPORTUNITY_ID, slug: 'contabilista', title: 'Contabilista', type: 'emprego', entity_name: 'BCI' }])
    const { result } = renderHook(() => useBookmark('opportunity:contabilista'), { wrapper })
    await waitFor(() => expect(result.current.bookmarked).toBe(true))

    act(() => result.current.toggleBookmark())

    await waitFor(() => expect(fetchMock.mock.calls.some(([url, init]) => String(url).endsWith(`/v1/account/saved/${OPPORTUNITY_ID}`) && init?.method === 'DELETE')).toBe(true))
  })
})
