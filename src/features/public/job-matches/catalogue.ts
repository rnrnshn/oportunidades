import { getOpportunitiesByType } from '@/features/public/opportunities/api'
import { fetchOpportunityDetail } from '@/features/public/opportunities/api-detail'
import { mockOpportunityDetails } from '@/features/public/opportunities/mock-details'

export interface CatalogueProgress {
  checked: number
  total: number
  currentCompany?: string
  currentLogo?: string
}

export async function getJobMatchCatalogue(onProgress?: (progress: CatalogueProgress) => void) {
  try {
    const listings = await getOpportunitiesByType('emprego')
    const total = listings.length
    let checked = 0
    onProgress?.({ checked, total })
    const details = await Promise.allSettled(listings.map(async ({ slug, entityName }) => {
      const detail = await fetchOpportunityDetail(slug)
      checked += 1
      onProgress?.({ checked, total, currentCompany: entityName, currentLogo: detail.provider_logo_url })
      return detail
    }))
    const jobs = details.flatMap((detail) => detail.status === 'fulfilled' ? [detail.value] : [])
    if (listings.length && !jobs.length) throw new Error('Não foi possível consultar os detalhes das vagas.')
    return { jobs, demo: false }
  } catch (error) {
    if (!import.meta.env.DEV) throw error
    return { jobs: mockOpportunityDetails, demo: true }
  }
}
