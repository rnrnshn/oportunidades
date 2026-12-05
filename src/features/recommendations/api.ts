import { useCallback, useEffect, useRef, useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'

import { profileQueryKey } from '@/features/profile/api'
import { apiRequest, apiRequestEnvelope } from '@/lib/api-client'

// Job matches for the signed-in student (/v1/account/matches). See docs/plans/student-matching.md.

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
  }),
})

const MatchesResponseSchema = z.object({
  data: z.array(MatchSchema),
  meta: z.object({ page: z.number(), per_page: z.number(), total: z.number(), total_pages: z.number() }),
})

export type Match = z.infer<typeof MatchSchema>
export type MatchFilter = 'active' | 'dismissed'

export const matchesQueryKey = ['matches'] as const

async function fetchMatches(filter: MatchFilter, page: number) {
  return MatchesResponseSchema.parse(await apiRequestEnvelope<unknown>(`/v1/account/matches?status=${filter}&page=${page}&per_page=20`))
}

export function useMatches(filter: MatchFilter, page: number, enabled: boolean) {
  return useQuery({
    queryKey: [...matchesQueryKey, filter, page],
    queryFn: () => fetchMatches(filter, page),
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

const SearchResultSchema = z.object({ ranked: z.number(), pending: z.number() })

export type SearchResult = z.infer<typeof SearchResultSchema>

async function requestSearch() {
  return SearchResultSchema.parse(await apiRequest<unknown>('/v1/account/matches/refresh', { method: 'POST' }))
}

type SearchState = { status: 'idle' | 'running' | 'done' | 'error'; result?: SearchResult; error?: unknown }

// Runs a search while the student waits (up to about a minute); results are saved as matches.
// The in-flight promise is kept in a ref so a remount (React re-mounts components in development)
// neither loses the result nor starts a second search. autoStart runs one search on mount.
export function useJobSearch(autoStart: boolean) {
  const queryClient = useQueryClient()
  const [state, setState] = useState<SearchState>({ status: 'idle' })
  const inFlight = useRef<Promise<SearchResult> | null>(null)
  const autoStarted = useRef(false)

  const run = useCallback(() => {
    if (inFlight.current) return
    const promise = requestSearch()
    inFlight.current = promise
    setState({ status: 'running' })
    promise
      .then((result) => setState({ status: 'done', result }), (error: unknown) => setState({ status: 'error', error }))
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
