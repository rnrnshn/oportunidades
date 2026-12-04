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

export function useRefreshMatches() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => apiRequest<unknown>('/v1/account/matches/refresh', { method: 'POST' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: profileQueryKey }),
  })
}
