import { useCallback, useEffect, useRef, useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'

import { useCurrentUser } from '@/features/auth/use-current-user'
import { apiRequest, apiRequestEnvelope } from '@/lib/api-client'

// The guided job search on /vagas-para-ti: profile, consent, matches, companies and events.
// See docs/plans/cv-job-search.md. The API decides readiness (ready, missing) and the daily quota.

export const profileQueryKey = ['job-search', 'profile'] as const
const matchesQueryKey = ['job-search', 'matches'] as const

export const MAX_CV_BYTES = 5 * 1024 * 1024

const ExperienceSchema = z.object({
  title: z.string(),
  organization: z.string(),
  start: z.string(),
  end: z.string(),
  description: z.string(),
})

export const ProfileFieldsSchema = z.object({
  location: z.string(),
  country_code: z.string(),
  open_to_remote: z.boolean(),
  degree_level: z.string(),
  institution: z.string(),
  course: z.string(),
  graduation_year: z.number().int().nullable(),
  areas: z.array(z.string()),
  skills: z.array(z.string()),
  languages: z.array(z.string()),
  experience: z.array(ExperienceSchema),
  summary: z.string(),
})

const ConsentSchema = z.object({
  given: z.boolean(),
  version: z.string(),
  at: z.string().nullable(),
  current_version: z.string(),
})

const ProfileSchema = ProfileFieldsSchema.extend({
  exists: z.boolean(),
  matching_enabled: z.boolean(),
  notify_email: z.boolean(),
  consent: ConsentSchema,
  partner_consent: ConsentSchema,
  match_pending: z.boolean(),
  last_matched_at: z.string().nullable(),
  ready: z.boolean(),
  missing: z.array(z.string()),
  searches_left: z.number(),
  next_search_at: z.string().nullable(),
})

export type ProfileExperience = z.infer<typeof ExperienceSchema>
export type ProfileFields = z.infer<typeof ProfileFieldsSchema>
export type Profile = z.infer<typeof ProfileSchema>
export type ProfileUpdate = ProfileFields & { matching_enabled: boolean; notify_email: boolean }

export function useProfile() {
  const { data: user, isLoading: userLoading } = useCurrentUser()
  const query = useQuery({
    queryKey: profileQueryKey,
    queryFn: async () => ProfileSchema.parse(await apiRequest<unknown>('/v1/account/profile')),
    enabled: Boolean(user),
  })
  return { ...query, user, userLoading }
}

function useProfileMutation<TInput>(request: (input: TInput) => Promise<unknown>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: TInput) => {
      const data = await request(input)
      return data === null || data === undefined ? undefined : ProfileSchema.parse(data)
    },
    onSuccess: (profile) => {
      if (profile) queryClient.setQueryData(profileQueryKey, profile)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: profileQueryKey }),
  })
}

export function useSaveProfile() {
  return useProfileMutation((input: ProfileUpdate) => apiRequest<unknown>('/v1/account/profile', { method: 'PUT', body: JSON.stringify(input) }))
}

export function useGiveConsent() {
  return useProfileMutation((version: string) => apiRequest<unknown>('/v1/account/profile/consent', { method: 'POST', body: JSON.stringify({ version }) }))
}

export function useWithdrawConsent() {
  return useProfileMutation(() => apiRequest<unknown>('/v1/account/profile/consent', { method: 'DELETE' }))
}

export function useGivePartnerConsent() {
  return useProfileMutation((version: string) => apiRequest<unknown>('/v1/account/profile/partner-consent', { method: 'POST', body: JSON.stringify({ version }) }))
}

export function useWithdrawPartnerConsent() {
  return useProfileMutation(() => apiRequest<unknown>('/v1/account/profile/partner-consent', { method: 'DELETE' }))
}

export function useDeleteProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => apiRequest<unknown>('/v1/account/profile', { method: 'DELETE' }),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: profileQueryKey })
      void queryClient.invalidateQueries({ queryKey: matchesQueryKey })
    },
  })
}

// The CV is read in the request and never stored by the API.
export function useParseCV() {
  return useMutation({
    mutationFn: async (file: File) => {
      const body = new FormData()
      body.append('file', file)
      return ProfileFieldsSchema.parse(await apiRequest<unknown>('/v1/account/profile/cv/parse', { method: 'POST', body }))
    },
  })
}

const MatchSchema = z.object({
  id: z.string(),
  score: z.number(),
  reason: z.string(),
  status: z.enum(['new', 'seen', 'dismissed']),
  computed_at: z.string(),
  item: z.object({
    kind: z.enum(['opportunity', 'external']),
    id: z.string(),
    slug: z.string().optional(),
    url: z.string().optional(),
    source: z.string().optional(),
    title: z.string(),
    organization: z.string(),
    location: z.string(),
    is_remote: z.boolean(),
    deadline: z.string().nullable(),
    partner: z.boolean().default(false),
  }),
})

const CompanySchema = z.object({
  id: z.string(),
  name: z.string(),
  agency: z.boolean(),
  score: z.number(),
  reason: z.string(),
  status: z.enum(['new', 'seen', 'dismissed']),
  computed_at: z.string(),
  vacancies: z.array(z.object({ id: z.string(), title: z.string(), url: z.string(), deadline: z.string().nullable() })),
})

const MatchesResponseSchema = z.object({
  data: z.array(MatchSchema),
  meta: z.object({ page: z.number(), per_page: z.number(), total: z.number(), total_pages: z.number() }),
  companies: z.array(CompanySchema).default([]),
  // Close matches: a partial fit, shown apart and labelled as such.
  close: z.object({ data: z.array(MatchSchema), companies: z.array(CompanySchema) }).default({ data: [], companies: [] }),
})

export type Match = z.infer<typeof MatchSchema>
export type CompanyMatch = z.infer<typeof CompanySchema>
export type MatchFilter = 'active' | 'dismissed'

export function useMatches(filter: MatchFilter, enabled: boolean) {
  return useQuery({
    queryKey: [...matchesQueryKey, filter],
    queryFn: async () => MatchesResponseSchema.parse(await apiRequestEnvelope<unknown>(`/v1/account/matches?status=${filter}&per_page=50`)),
    enabled,
    placeholderData: keepPreviousData,
  })
}

export function useUpdateMatchStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Match['status'] }) =>
      apiRequest<unknown>(`/v1/account/matches/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    onSettled: (_data, _error, variables) => {
      if (variables.status !== 'seen') void queryClient.invalidateQueries({ queryKey: matchesQueryKey })
    },
  })
}

export function useUpdateCompanyStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: CompanyMatch['status'] }) =>
      apiRequest<unknown>(`/v1/account/company-matches/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    onSettled: (_data, _error, variables) => {
      if (variables.status !== 'seen') void queryClient.invalidateQueries({ queryKey: matchesQueryKey })
    },
  })
}

const SearchResultSchema = z.object({ ranked: z.number(), pending: z.number(), companies: z.number().default(0) })

export type SearchResult = z.infer<typeof SearchResultSchema>

type SearchState = { status: 'idle' | 'running' | 'done' | 'error'; result?: SearchResult; error?: unknown }

// Runs a search while the student waits (up to about a minute). The in-flight promise is kept in a
// ref so a remount (React re-mounts components in development) neither loses the result nor starts a
// second search. autoStart runs one search on mount, used once for the first search.
export function useJobSearch(autoStart: boolean) {
  const queryClient = useQueryClient()
  const [state, setState] = useState<SearchState>({ status: 'idle' })
  const inFlight = useRef<Promise<SearchResult> | null>(null)
  const autoStarted = useRef(false)

  const run = useCallback(() => {
    if (inFlight.current) return
    const promise = apiRequest<unknown>('/v1/account/matches/refresh', { method: 'POST' }).then((data) => SearchResultSchema.parse(data))
    inFlight.current = promise
    setState({ status: 'running' })
    promise
      .then(
        (result) => setState({ status: 'done', result }),
        (error: unknown) => setState({ status: 'error', error }),
      )
      .finally(() => {
        inFlight.current = null
        void queryClient.invalidateQueries({ queryKey: matchesQueryKey })
        void queryClient.invalidateQueries({ queryKey: profileQueryKey })
      })
  }, [queryClient])

  useEffect(() => {
    if (autoStart && !autoStarted.current) {
      autoStarted.current = true
      run()
    }
  }, [autoStart, run])

  return { ...state, isRunning: state.status === 'running', run }
}

export type TrackedEvent = 'result_opened' | 'apply_clicked'

// Records a first-party event (no third-party analytics). Failures are ignored: tracking never blocks the student.
export function trackEvent(name: TrackedEvent, subjectType: 'opportunity' | 'external' | 'company', subjectId: string) {
  void apiRequest<unknown>('/v1/account/events', { method: 'POST', body: JSON.stringify({ name, subject_type: subjectType, subject_id: subjectId }) }).catch(() => undefined)
}
