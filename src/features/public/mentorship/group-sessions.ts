import { z } from 'zod'

import { apiUrl } from '@/lib/api-client'

const groupSessionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  topic: z.string(),
  level: z.string(),
  starts_at: z.iso.datetime({ offset: true }),
  available_places: z.number().int().nonnegative(),
  registration_open: z.boolean(),
})

export type GroupSession = z.infer<typeof groupSessionSchema>

const dateFormatter = new Intl.DateTimeFormat('pt-PT', {
  dateStyle: 'long',
  timeStyle: 'short',
  timeZone: 'Africa/Maputo',
})

export function formatGroupSchedule(session: GroupSession) {
  return dateFormatter.format(new Date(session.starts_at))
}

export function isGroupRegistrationOpen(session: GroupSession, now = Date.now()) {
  return session.registration_open && session.available_places > 0 && Date.parse(session.starts_at) > now
}

async function getGroupSessions(): Promise<GroupSession[]> {
  const response = await fetch(apiUrl('/v1/mentorship/group-sessions'), { signal: AbortSignal.timeout(5000) })
  if (response.status === 404) return []
  if (!response.ok) throw new Error('Não foi possível carregar as sessões em grupo.')
  const { data } = z.object({ data: z.array(groupSessionSchema) }).parse(await response.json())
  return data.filter((session) => Date.parse(session.starts_at) > Date.now())
    .sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at))
}

export const groupSessionsOptions = {
  queryKey: ['mentorship', 'group-sessions'],
  queryFn: getGroupSessions,
  staleTime: 60_000,
  retry: false,
}
