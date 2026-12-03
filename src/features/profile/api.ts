import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'

import { useCurrentUser } from '@/features/auth/use-current-user'
import { apiRequest } from '@/lib/api-client'

// Student profile used for job matching (/v1/account/profile). See docs/plans/student-matching.md.

export const profileQueryKey = ['profile', 'me'] as const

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

const ProfileSchema = ProfileFieldsSchema.extend({
  exists: z.boolean(),
  matching_enabled: z.boolean(),
  notify_email: z.boolean(),
  consent: z.object({
    given: z.boolean(),
    version: z.string(),
    at: z.string().nullable(),
    current_version: z.string(),
  }),
  match_pending: z.boolean(),
  last_matched_at: z.string().nullable(),
})

export type ProfileExperience = z.infer<typeof ExperienceSchema>
export type ProfileFields = z.infer<typeof ProfileFieldsSchema>
export type Profile = z.infer<typeof ProfileSchema>
export type ProfileUpdate = ProfileFields & { matching_enabled: boolean; notify_email: boolean }

async function fetchProfile() {
  return ProfileSchema.parse(await apiRequest<unknown>('/v1/account/profile'))
}

export function useProfile() {
  const { data: user, isLoading: userLoading } = useCurrentUser()
  const query = useQuery({ queryKey: profileQueryKey, queryFn: fetchProfile, enabled: Boolean(user) })
  return { ...query, signedIn: Boolean(user), userLoading }
}

function useProfileMutation<TInput>(request: (input: TInput) => Promise<unknown>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: TInput) => {
      const data = await request(input)
      return data === undefined ? undefined : ProfileSchema.parse(data)
    },
    onSuccess: (profile) => {
      if (profile) queryClient.setQueryData(profileQueryKey, profile)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: profileQueryKey }),
  })
}

export function useSaveProfile() {
  return useProfileMutation((input: ProfileUpdate) =>
    apiRequest<unknown>('/v1/account/profile', { method: 'PUT', body: JSON.stringify(input) }),
  )
}

export function useGiveConsent() {
  return useProfileMutation((version: string) =>
    apiRequest<unknown>('/v1/account/profile/consent', { method: 'POST', body: JSON.stringify({ version }) }),
  )
}

export function useWithdrawConsent() {
  return useProfileMutation(() => apiRequest<unknown>('/v1/account/profile/consent', { method: 'DELETE' }))
}

export function useDeleteProfile() {
  return useProfileMutation(() => apiRequest<undefined>('/v1/account/profile', { method: 'DELETE' }))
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
