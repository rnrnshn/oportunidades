import { afterEach, describe, expect, it, vi } from 'vitest'

import { apiRequest } from '@/lib/api-client'

function stubFetch(response: Response) {
  const fetchMock = vi.fn().mockResolvedValue(response)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('apiRequest', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('resolves 204 No Content without reading a body', async () => {
    stubFetch(new Response(null, { status: 204 }))
    await expect(apiRequest('/v1/account/profile', { method: 'DELETE' })).resolves.toBeUndefined()
  })

  it('does not force a JSON content type on FormData bodies', async () => {
    const fetchMock = stubFetch(new Response(JSON.stringify({ data: { ok: true } }), { status: 200 }))
    await apiRequest('/v1/account/profile/cv/parse', { method: 'POST', body: new FormData() })
    const headers = fetchMock.mock.calls[0][1].headers as Record<string, string>
    expect(headers['Content-Type']).toBeUndefined()
  })

  it('sends JSON content type for other bodies', async () => {
    const fetchMock = stubFetch(new Response(JSON.stringify({ data: {} }), { status: 200 }))
    await apiRequest('/v1/account/profile', { method: 'PUT', body: '{}' })
    const headers = fetchMock.mock.calls[0][1].headers as Record<string, string>
    expect(headers['Content-Type']).toBe('application/json')
  })
})
