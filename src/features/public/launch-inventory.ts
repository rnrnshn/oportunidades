import { queryOptions, useQuery } from '@tanstack/react-query'
import { z } from 'zod'

import { apiUrl } from '@/lib/api-client'

const InventoryResponse = z.object({ meta: z.object({ total: z.number().int().nonnegative() }) })

const paths = {
  scholarships: '/v1/opportunities?type=bolsa&active=true&verified=true&per_page=1',
  internships: '/v1/opportunities?type=estagio&active=true&verified=true&per_page=1',
  mentors: '/v1/mentorship/mentors?per_page=1',
  universities: '/v1/catalog/universities?verified=true&per_page=1',
  courses: '/v1/catalog/courses?per_page=1',
} as const

type CatalogueCounts = Partial<Record<keyof typeof paths, number>>

export async function getCatalogueCounts(): Promise<CatalogueCounts> {
  const results = await Promise.allSettled(Object.entries(paths).map(async ([category, path]) => {
    const response = await fetch(apiUrl(path))
    if (!response.ok) throw new Error('Não foi possível carregar o catálogo.')
    return [category, InventoryResponse.parse(await response.json()).meta.total] as const
  }))

  const counts = Object.fromEntries(results.flatMap((result) =>
    result.status === 'fulfilled' ? [result.value] : [],
  ))
  if (Object.keys(counts).length === 0) throw new Error('Não foi possível carregar o catálogo.')
  return counts
}

export function selectLaunchInventory(counts: CatalogueCounts) {
  return {
    scholarships: counts.scholarships !== 0,
    internships: counts.internships !== 0,
    mentors: counts.mentors !== 0,
    universities: counts.universities !== 0,
    // Keep links available when counts are unknown and hide categories known to be empty.
    courses: counts.universities !== 0 && counts.courses !== 0,
  }
}

const catalogueCountsQuery = queryOptions({
  queryKey: ['catalogue', 'launch-inventory'],
  queryFn: getCatalogueCounts,
  staleTime: 5 * 60_000,
})

export function useCatalogueCounts() {
  return useQuery(catalogueCountsQuery)
}

export function useLaunchInventory() {
  return useQuery({ ...catalogueCountsQuery, select: selectLaunchInventory })
}
