import { isoDate } from '@/lib/seo'
import type { OpportunityDetail } from './api-detail'
import { isOpportunityOpen } from './indexability'

export function jobPostingData(job: OpportunityDetail) {
  const datePosted = isoDate(job.source_published_at)
  const expires = isoDate(job.deadline)
  const mozambique = /^(moçambique|mocambique|mozambique|mz)$/i.test(job.country.trim())
  const locality = job.location?.trim()
  if (
    job.type !== 'emprego' || !job.verified || !isOpportunityOpen(job) ||
    !datePosted || Date.parse(datePosted) > Date.now() || (job.deadline && !expires) ||
    !job.title.trim() || !job.description.trim() || !job.entity_name.trim() ||
    !job.apply_url || !/^(https?:\/\/|mailto:)/i.test(job.apply_url) ||
    job.is_remote || !mozambique || !locality
  ) return undefined

  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: [job.description, job.requirements].filter(Boolean).join('\n\n'),
    datePosted,
    ...(expires ? { validThrough: expires.length === 10 ? `${expires}T23:59:59+02:00` : expires } : {}),
    hiringOrganization: { '@type': 'Organization', name: job.entity_name },
    jobLocation: {
      '@type': 'Place',
      address: { '@type': 'PostalAddress', addressLocality: locality, addressCountry: 'MZ' },
    },
  }
}
