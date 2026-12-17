import { notFound, rootRouteId } from '@tanstack/react-router'
import { z } from 'zod'

import { mockOpportunityDetails } from './mock-details'

const API_URL = (import.meta.env.SSR && process.env.API_INTERNAL_URL) || import.meta.env.VITE_API_URL || 'http://localhost:8080'

const OpportunityDetailResponseSchema = z.object({
  data: z.object({
    id: z.string(),
    slug: z.string(),
    title: z.string(),
    type: z.string(),
    entity_name: z.string(),
    description: z.string(),
    requirements: z.string().optional(),
    deadline: z.string().nullish().transform((value) => value ?? undefined).optional(),
    source_published_at: z.string().nullish(),
    apply_url: z.string().optional(),
    external_url_label: z.string().optional(),
    country: z.string(),
    location: z.string().optional(),
    is_remote: z.boolean(),
    language: z.string().optional(),
    area: z.string().optional(),
    hero_image_url: z.string().optional(),
    provider_logo_url: z.string().nullish().transform((value) => value ?? undefined).optional(),
    provider_description: z.string().nullish().transform((value) => value?.trim() || undefined).optional(),
    contact_name: z.string().nullish().transform((value) => value?.trim() || undefined).optional(),
    contact_email: z.string().nullish().transform((value) => {
      const email = z.email().safeParse(value?.trim())
      return email.success ? email.data : undefined
    }).optional(),
    amount_min: z.string().optional(),
    amount_max: z.string().optional(),
    amount_currency: z.string(),
    coverage: z.array(z.string()),
    eligibility: z.string().optional(),
    application_process: z.string().optional(),
    degree_level: z.string().optional(),
    program_area: z.string().optional(),
    verified: z.boolean(),
    is_active: z.boolean(),
  }),
})

export type OpportunityDetail = z.infer<typeof OpportunityDetailResponseSchema>['data']

export async function fetchOpportunityDetail(slug: string): Promise<OpportunityDetail> {
  const mockOpportunity = mockOpportunityDetails.find((opportunity) => opportunity.slug === slug)

  const response = await fetch(`${API_URL}/v1/opportunities/${encodeURIComponent(slug)}`).catch((error: unknown) => {
    if (!import.meta.env.DEV) throw error
    return undefined
  })
  if (!response && import.meta.env.DEV && mockOpportunity) return mockOpportunity
  if (!response) throw new Error('Não foi possível carregar o conteúdo.')
  if (response.status === 404) throw notFound({ routeId: rootRouteId })
  if (!response.ok) throw new Error('Não foi possível carregar a oportunidade.')
  const { data } = OpportunityDetailResponseSchema.parse(await response.json())
  if (data.contact_email || !data.apply_url?.toLowerCase().startsWith('mailto:')) return data

  const address = data.apply_url.slice('mailto:'.length).split('?')[0]
  const email = z.email().safeParse(address)
  return email.success ? { ...data, contact_email: email.data } : data
}
