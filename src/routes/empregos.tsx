import { useQueryClient } from '@tanstack/react-query'
import { createFileRoute, useLocation } from '@tanstack/react-router'
import SiteFooter from '@/components/SiteFooter'
import { JobMatches } from '@/features/public/job-matches/JobMatches'
import { JobMatchResults } from '@/features/public/job-matches/JobMatchResults'
import { JOB_MATCH_RESULTS_KEY, type JobMatchResultsSnapshot } from '@/features/public/job-matches/results-state'
import { OpportunitiesTypePage } from '@/features/public/opportunities/opportunities-type-page'

export const Route = createFileRoute('/empregos')({
  component: EmploymentPage,
  head: () => ({ meta: [{ title: 'Empregos | Oportunidades' }, { name: 'description', content: 'Encontra empregos em Moçambique.' }] }),
})

function EmploymentPage() {
  const { cvJourney, cvSearchId } = useLocation({ select: (location) => location.state })
  const queryClient = useQueryClient()
  const results = queryClient.getQueryData<JobMatchResultsSnapshot>(JOB_MATCH_RESULTS_KEY)

  if (cvJourney === 'upload') {
    return (
      <>
        <JobMatches />
        <SiteFooter />
      </>
    )
  }

  if (results && results.searchId === cvSearchId) {
    return <JobMatchResults key={results.searchId} matches={results.matches} demo={results.demo} />
  }

  return <OpportunitiesTypePage type="emprego" category="Empregos" title="Explorar Empregos" />
}
