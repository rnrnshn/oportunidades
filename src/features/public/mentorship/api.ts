import { z } from 'zod'

import { ApiError, apiRequest, apiUrl } from '@/lib/api-client'
import type { groupRegistrationSchema, mentorApplicationSchema } from '@/features/public/mentorship/schemas/intake'
import { mockMentors } from './mock-mentors'

// Shape returned by GET /v1/mentorship/mentors and /mentors/:id (oportunidades-api/internal/mentorship).
const MentorSchema = z.object({
  id: z.string(),
  name: z.string(),
  headline: z.string(),
  bio: z.string(),
  expertise: z.string(),
  availability: z.string().optional(),
  availability_slots: z.array(z.string()).optional(),
  formats: z.array(z.string()).optional(),
  rating: z.number().optional(),
  sessions_count: z.number().optional(),
  reviews: z.array(z.object({
    id: z.string(),
    author: z.string(),
    rating: z.number(),
    comment: z.string(),
  })).optional(),
  avatar_url: z.string().nullish().transform((value) => value ?? undefined).optional(),
})

export type Mentor = z.infer<typeof MentorSchema>


export class MentorNotFoundError extends Error {}

export async function getMentors(): Promise<Mentor[]> {
  try {
    const response = await fetch(apiUrl('/v1/mentorship/mentors?per_page=50'))
    if (!response.ok) throw new Error('Não foi possível carregar mentores.')
    const body = await response.json()
    return z.object({ data: z.array(MentorSchema) }).parse(body).data
  } catch (error) {
    if (import.meta.env.DEV) return mockMentors
    throw error
  }
}

export async function getMentor(id: string): Promise<Mentor> {
  const mock = import.meta.env.DEV ? mockMentors.find((mentor) => mentor.id === id) : undefined

  try {
    const response = await fetch(apiUrl(`/v1/mentorship/mentors/${encodeURIComponent(id)}`))
    if (response.status === 404 || response.status === 400) throw new MentorNotFoundError('Mentor não encontrado.')
    if (!response.ok) throw new Error('Não foi possível carregar o mentor.')
    const body = await response.json()
    return z.object({ data: MentorSchema }).parse(body).data
  } catch (error) {
    if (import.meta.env.DEV && mock) return mock
    throw error
  }
}

// POST /v1/mentorship/sessions — requires a signed-in user.
export async function requestMentorshipSession(mentorId: string, message: string) {
  await apiRequest<unknown>('/v1/mentorship/sessions', {
    method: 'POST',
    body: JSON.stringify({ mentor_id: mentorId, message }),
  })
}

const intakeReceiptSchema = z.object({ data: z.object({ status: z.literal('pending') }) })

async function submitIntake(path: string, data: z.infer<typeof mentorApplicationSchema> | z.infer<typeof groupRegistrationSchema>) {
  const response = await fetch(apiUrl(path), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!response.ok) throw new Error('Não foi possível enviar o pedido.')
  intakeReceiptSchema.parse(await response.json())
}

export function applyToMentor(data: z.infer<typeof mentorApplicationSchema>) {
  return submitIntake('/v1/mentorship/applications', data)
}

export function registerForMentorshipGroup(data: z.infer<typeof groupRegistrationSchema>) {
  return submitIntake('/v1/mentorship/group-registrations', data)
}

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] ?? name
}

export function mentorErrorMessage(error: unknown) {
  if (error instanceof ApiError) return error.message
  return 'Não foi possível enviar o pedido. Verifica a ligação e tenta novamente.'
}

export const mentorsListOptions = {
  queryKey: ['mentors'],
  queryFn: getMentors,
  staleTime: 60_000,
  retry: false,
}
