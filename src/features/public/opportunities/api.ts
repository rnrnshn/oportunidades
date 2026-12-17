import { z } from 'zod'

import { isOpportunityOpen } from './indexability'
import type { Opportunity } from './types'

const API_URL = (import.meta.env.SSR && process.env.API_INTERNAL_URL) || import.meta.env.VITE_API_URL || 'http://localhost:8080'

const OpportunitySchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  type: z.string(),
  entity_name: z.string(),
  provider_logo_url: z.string().nullish(),
  deadline: z.string().nullish(),
  is_active: z.boolean().optional(),
  country: z.string(),
  location: z.string().optional(),
  is_remote: z.boolean(),
  area: z.string().optional(),
  degree_level: z.string().optional(),
  program_area: z.string().optional(),
  work_mode: z.string().optional(),
  employment_type: z.string().optional(),
  experience_level: z.string().optional(),
  published_at: z.string().optional(),
})

const OpportunitiesResponseSchema = z.object({
  data: z.array(OpportunitySchema),
  meta: z.object({ total_pages: z.number().int().nonnegative() }).optional(),
})

type ApiOpportunity = z.infer<typeof OpportunitySchema>

function toOpportunity(item: ApiOpportunity): Opportunity {
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    type: item.type,
    entityName: item.entity_name,
    providerLogoUrl: item.provider_logo_url ?? undefined,
    deadline: item.deadline ?? undefined,
    country: item.country,
    location: item.location,
    isRemote: item.is_remote,
    area: item.area || item.program_area,
    degreeLevel: item.degree_level,
    workMode: item.work_mode || (item.is_remote ? 'Remoto' : 'Presencial'),
    contractType: item.employment_type,
    experienceLevel: item.experience_level,
    publishedAt: item.published_at,
  }
}

async function fetchOpportunityPage(query: string, limit = 50, page = 1) {
  const response = await fetch(`${API_URL}/v1/opportunities?${query}active=true&verified=true&per_page=${limit}&page=${page}`, { signal: AbortSignal.timeout(5000) })
  if (!response.ok) throw new Error('Não foi possível carregar oportunidades.')
  const result = OpportunitiesResponseSchema.parse(await response.json())
  return { items: result.data.filter((item) => isOpportunityOpen(item)).map(toOpportunity), pages: result.meta?.total_pages ?? 1 }
}

export async function getOpportunities(): Promise<Opportunity[]> {
  return (await fetchOpportunityPage('')).items
}

export async function getOpportunitiesByType(type: string, limit?: number): Promise<Opportunity[]> {
  return (await fetchOpportunityPage(`type=${encodeURIComponent(type)}&`, limit)).items
}

export const opportunitiesListOptions = {
  queryKey: ['opportunities'],
  queryFn: getOpportunities,
  staleTime: 60_000,
  retry: false,
}


async function getWorkCatalogue(type: string) {
  const query = `type=${encodeURIComponent(type)}&`
  const { items, pages } = await fetchOpportunityPage(query, 100)
  for (let page = 2; page <= pages; page += 4) {
    const batch = Array.from({ length: Math.min(4, pages - page + 1) }, (_, index) => (
      fetchOpportunityPage(query, 100, page + index)
    ))
    const results = await Promise.all(batch)
    for (const result of results) items.push(...result.items)
  }
  return [...new Map(items.map((item) => [item.id, item])).values()]
}

export function workCatalogueOptions(type: string) {
  return {
    queryKey: ['opportunities', 'work-catalogue', type],
    queryFn: () => getWorkCatalogue(type),
    staleTime: 60_000,
    retry: false,
  }
}
