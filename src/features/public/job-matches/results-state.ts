import type { JobMatch } from './match'

export const JOB_MATCH_RESULTS_KEY = ['opportunities', 'cv-results'] as const

export interface JobMatchResultsData {
  matches: readonly JobMatch[]
  demo: boolean
}

export interface JobMatchResultsSnapshot extends JobMatchResultsData {
  searchId: string
}

declare module '@tanstack/react-router' {
  interface HistoryState {
    cvJourney?: 'upload'
    cvSearchId?: string
  }
}
