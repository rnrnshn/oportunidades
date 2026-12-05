// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Profile } from '@/features/profile/api'

vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
vi.mock('@tanstack/react-router', () => ({ Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a> }))
vi.mock('@/features/account/components/account-layout', () => ({ AccountLayout: ({ children }: { children: ReactNode }) => <main>{children}</main> }))
vi.mock('@/features/auth/use-current-user', () => ({ useCurrentUser: () => ({ data: { id: 'u1', name: 'Ana', email: 'a@t.local', role: 'user' }, isLoading: false }) }))

const state = vi.hoisted(() => ({ profile: undefined as unknown, mutate: vi.fn() }))
vi.mock('@/features/profile/api', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useProfile: () => ({ data: state.profile, isLoading: false, isError: false, refetch: vi.fn() }),
  useSaveProfile: () => ({ mutate: state.mutate, reset: vi.fn(), isPending: false, isSuccess: false, isError: false }),
}))

const { NotificationsPage } = await import('@/features/account/notifications-page')

function profile(overrides: Partial<Profile> = {}): Profile {
  return {
    exists: true, location: 'Maputo', country_code: 'MZ', open_to_remote: false, degree_level: '', institution: '', course: 'Economia',
    graduation_year: 2025, areas: [], skills: ['Excel'], languages: [], experience: [], summary: '',
    matching_enabled: true, notify_email: false, match_pending: false, last_matched_at: null,
    consent: { given: true, version: '2026-12-05', at: '2026-12-05T00:00:00Z', current_version: '2026-12-05' },
    ...overrides,
  }
}

beforeEach(() => { state.mutate = vi.fn() })
afterEach(() => cleanup())

describe('NotificationsPage', () => {
  it('links to /perfil when the student has not consented', () => {
    state.profile = profile({ consent: { given: false, version: '', at: null, current_version: '2026-12-05' }, matching_enabled: false })
    render(<NotificationsPage />)
    expect(screen.getByRole('link', { name: 'Criar o meu perfil' }).getAttribute('href')).toBe('/perfil')
    expect(screen.queryByRole('checkbox')).toBeNull()
  })

  it('saves the real settings and keeps the rest of the profile', () => {
    state.profile = profile()
    render(<NotificationsPage />)
    const save = screen.getByRole('button', { name: 'Guardar preferências' })
    expect(save).toHaveProperty('disabled', true)

    fireEvent.click(screen.getByRole('checkbox', { name: 'Recomendações de emprego' }))
    fireEvent.click(save)

    expect(state.mutate).toHaveBeenCalledWith(expect.objectContaining({ matching_enabled: false, course: 'Economia', skills: ['Excel'], graduation_year: 2025 }))
    expect(screen.queryByText('Resumo diário por email')).toBeNull()
    expect(screen.queryByText('Novas oportunidades')).toBeNull()
  })
})
