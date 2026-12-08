import { useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { getJobMatchCatalogue, type CatalogueProgress } from '@/features/public/job-matches/catalogue'
import { matchJobs } from '@/features/public/job-matches/match'
import {
  JOB_MATCH_RESULTS_KEY,
  type JobMatchResultsData,
  type JobMatchResultsSnapshot,
} from '@/features/public/job-matches/results-state'

const CATALOGUE_KEY = ['opportunities', 'job-match-catalogue'] as const

type SearchState = { startedAt: number } & (
  | { status: 'searching'; phase: 'catalogue' | 'recommendations'; progress?: CatalogueProgress }
  | { status: 'error' | 'complete' }
  | { status: 'payment'; results: JobMatchResultsData }
)

export function useJobMatchSearch(hasAccount: boolean) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [state, setState] = useState<SearchState | null>(null)
  const attempt = useRef(0)

  useEffect(() => () => { attempt.current += 1 }, [])

  function cancel() {
    attempt.current += 1
    setState(null)
  }

  async function openResults(results: JobMatchResultsData, startedAt: number) {
    const searchId = crypto.randomUUID()
    queryClient.setQueryData<JobMatchResultsSnapshot>(JOB_MATCH_RESULTS_KEY, { ...results, searchId })
    setState({ status: 'complete', startedAt })
    await navigate({ to: '/empregos', state: { cvSearchId: searchId, cvJourney: undefined } })
  }

  async function start(experience: string, readingElapsed = 0) {
    const currentAttempt = ++attempt.current
    const startedAt = Date.now() - readingElapsed
    setState({ status: 'searching', phase: 'catalogue', startedAt })

    try {
      const { jobs, demo } = await queryClient.fetchQuery({
        queryKey: CATALOGUE_KEY,
        queryFn: () => getJobMatchCatalogue((progress) => {
          if (attempt.current === currentAttempt) setState({ status: 'searching', phase: 'catalogue', startedAt, progress })
        }),
        staleTime: Infinity,
      })
      if (attempt.current !== currentAttempt) return

      setState((current) => current?.status === 'searching' ? { ...current, phase: 'recommendations' } : current)
      // Let the interface show the new phase before comparing the catalogue.
      await new Promise<void>((resolve) => setTimeout(resolve, 0))
      if (attempt.current !== currentAttempt) return

      const matches = matchJobs(jobs, { experience, role: '', location: '', remote: true })
      const results = { matches, demo }
      if (hasAccount || matches.length === 0) {
        await openResults(results, startedAt)
      } else {
        setState({ status: 'payment', results, startedAt })
      }
    } catch {
      if (attempt.current === currentAttempt) setState({ status: 'error', startedAt })
    }
  }

  async function unlock() {
    if (!import.meta.env.DEV || state?.status !== 'payment') return
    const currentAttempt = attempt.current
    try {
      await openResults(state.results, state.startedAt)
    } catch {
      if (attempt.current === currentAttempt) setState({ status: 'error', startedAt: state.startedAt })
    }
  }

  return { state, start, cancel, unlock }
}
