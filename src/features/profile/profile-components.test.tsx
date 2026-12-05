// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { ProfileFields } from '@/features/profile/api'
import { ConsentDialog } from '@/features/profile/components/ConsentDialog'
import { CvDropZone } from '@/features/profile/components/CvDropZone'
import { ProfileForm } from '@/features/profile/components/ProfileForm'
import { toFormValues } from '@/features/profile/profile-form'

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}))

// jsdom has no ResizeObserver; Radix controls need one.
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })

const EMPTY: ProfileFields = {
  location: '', country_code: '', open_to_remote: false, degree_level: '', institution: '', course: '',
  graduation_year: null, areas: [], skills: [], languages: [], experience: [], summary: '',
}

const PROFILE_RESPONSE = {
  data: { ...EMPTY, exists: true, matching_enabled: false, notify_email: false, match_pending: false, last_matched_at: null,
    consent: { given: true, version: '2026-12-03', at: '2026-12-04T00:00:00Z', current_version: '2026-12-03' } },
}

function mockFetch(status: number, body: unknown) {
  const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function renderWithClient(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
})

describe('ConsentDialog', () => {
  it('sends the shown version only after the student accepts', async () => {
    const fetchMock = mockFetch(200, PROFILE_RESPONSE)
    const onOpenChange = vi.fn()
    renderWithClient(<ConsentDialog open onOpenChange={onOpenChange} version="2026-12-03" />)
    const button = screen.getByRole('button', { name: 'Aceitar' })

    expect(button).toHaveProperty('disabled', true)
    fireEvent.click(screen.getByRole('checkbox'))
    fireEvent.click(button)

    await waitFor(() => expect(fetchMock).toHaveBeenCalled())
    const [url, init] = fetchMock.mock.calls[0]
    expect(String(url)).toContain('/v1/account/profile/consent')
    expect(JSON.parse(init.body as string)).toEqual({ version: '2026-12-03' })
  })
})

describe('CvDropZone', () => {
  function upload(file: File) {
    const input = document.querySelector('input[type="file"]') as HTMLInputElement
    fireEvent.change(input, { target: { files: [file] } })
  }

  it('asks for consent instead of opening the file picker', () => {
    const onNeedConsent = vi.fn()
    renderWithClient(<CvDropZone enabled={false} onDraft={vi.fn()} onNeedConsent={onNeedConsent} />)
    fireEvent.click(screen.getByRole('button', { name: 'Escolher ficheiro' }))
    expect(onNeedConsent).toHaveBeenCalled()
  })

  it('closes the consent dialog after accepting', async () => {
    mockFetch(200, PROFILE_RESPONSE)
    const onOpenChange = vi.fn()
    renderWithClient(<ConsentDialog open onOpenChange={onOpenChange} version="2026-12-05.2" />)
    fireEvent.click(screen.getByRole('checkbox'))
    fireEvent.click(screen.getByRole('button', { name: 'Aceitar' }))
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
  })

  it('rejects files that are not PDFs or are too large before calling the API', () => {
    const fetchMock = mockFetch(200, {})
    renderWithClient(<CvDropZone enabled onDraft={vi.fn()} onNeedConsent={vi.fn()} />)

    upload(new File(['x'], 'cv.docx', { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }))
    expect(screen.getByRole('alert').textContent).toContain('PDF')

    upload(new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'cv.pdf', { type: 'application/pdf' }))
    expect(screen.getByRole('alert').textContent).toContain('5 MB')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('shows the API message when automatic reading is unavailable', async () => {
    mockFetch(503, { error: { code: 'CV_PARSE_UNAVAILABLE', message: 'A leitura automática do CV ainda não está disponível. Preenche o perfil manualmente.' } })
    renderWithClient(<CvDropZone enabled onDraft={vi.fn()} onNeedConsent={vi.fn()} />)

    upload(new File(['%PDF-1.7'], 'cv.pdf', { type: 'application/pdf' }))

    expect((await screen.findByRole('alert')).textContent).toContain('Preenche o perfil manualmente')
  })

  it('passes the parsed draft to the form', async () => {
    mockFetch(200, { data: { ...EMPTY, course: 'Economia' } })
    const onDraft = vi.fn()
    renderWithClient(<CvDropZone enabled onDraft={onDraft} onNeedConsent={vi.fn()} />)

    upload(new File(['%PDF-1.7'], 'cv.pdf', { type: 'application/pdf' }))

    await waitFor(() => expect(onDraft).toHaveBeenCalledWith(expect.objectContaining({ course: 'Economia' })))
  })
})

describe('ProfileForm', () => {
  const initialValues = toFormValues(EMPTY, { matching_enabled: false, notify_email: false })

  it('asks for consent instead of turning matching on', () => {
    const onNeedConsent = vi.fn()
    renderWithClient(<ProfileForm initialValues={initialValues} consentGiven={false} draft={null} onNeedConsent={onNeedConsent} />)
    const matching = screen.getByRole('checkbox', { name: 'Receber recomendações de emprego' })

    fireEvent.click(matching)

    expect(onNeedConsent).toHaveBeenCalled()
    expect(matching.getAttribute('aria-checked')).toBe('false')
  })

  it('shows validation errors and does not submit', async () => {
    const fetchMock = mockFetch(200, PROFILE_RESPONSE)
    renderWithClient(<ProfileForm initialValues={initialValues} consentGiven draft={null} onNeedConsent={vi.fn()} />)

    fireEvent.change(screen.getByLabelText('Ano de conclusão'), { target: { value: '1800' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar perfil' }))

    expect(await screen.findByText('Indica um ano entre 1950 e 2100.')).toBeTruthy()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('submits lists as arrays and fills fields from a CV draft', async () => {
    const fetchMock = mockFetch(200, PROFILE_RESPONSE)
    const { rerender } = renderWithClient(<ProfileForm initialValues={initialValues} consentGiven draft={null} onNeedConsent={vi.fn()} />)

    rerender(
      <QueryClientProvider client={new QueryClient()}>
        <ProfileForm initialValues={initialValues} consentGiven draft={{ ...EMPTY, course: 'Economia', skills: ['Excel', 'SQL'] }} onNeedConsent={vi.fn()} />
      </QueryClientProvider>,
    )
    await waitFor(() => expect((screen.getByLabelText('Curso') as HTMLInputElement).value).toBe('Economia'))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Receber recomendações de emprego' }))
    fireEvent.click(screen.getByRole('button', { name: 'Guardar perfil' }))

    await waitFor(() => expect(fetchMock).toHaveBeenCalled())
    const body = JSON.parse(fetchMock.mock.calls[0][1].body as string)
    expect(body).toMatchObject({ course: 'Economia', skills: ['Excel', 'SQL'], matching_enabled: true, graduation_year: null })
  })
})
