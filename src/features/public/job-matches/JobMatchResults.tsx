import { Link } from '@tanstack/react-router'
import { ArrowLeft, FileText } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'

import SiteFooter from '@/components/SiteFooter'
import { Button } from '@/components/ui/button'
import { JobMatchDetails } from '@/features/public/job-matches/JobMatchDetails'
import { JobMatchListItem } from '@/features/public/job-matches/JobMatchListItem'
import { JobMatchMessagePanel } from '@/features/public/job-matches/JobMatchMessagePanel'
import type { JobMatch } from '@/features/public/job-matches/match'
import { cn } from '@/lib/utils'

interface JobMatchResultsProps {
  matches: readonly JobMatch[]
  demo: boolean
}

type View = 'list' | 'details' | 'message'
type FocusTarget = 'row' | 'details' | 'prepare' | 'message'

const FOCUS_CLASS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue'
const NAV_LINK = `inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-brand-blue underline-offset-4 hover:underline ${FOCUS_CLASS}`

export function JobMatchResults({ matches, demo }: JobMatchResultsProps) {
  const rankedMatches = matches.slice(0, 6)
  const [activeId, setActiveId] = useState(rankedMatches[0]?.job.id)
  const [view, setView] = useState<View>('list')
  const [drafts, setDrafts] = useState<ReadonlyMap<string, string>>(() => new Map())
  const activeMatch = rankedMatches.find(({ job }) => job.id === activeId) ?? rankedMatches[0]
  const panelId = useId()
  const detailsHeadingId = `${panelId}-details`
  const heading = useRef<HTMLHeadingElement>(null)
  const panel = useRef<HTMLElement>(null)
  const row = useRef<HTMLButtonElement>(null)
  const prepare = useRef<HTMLButtonElement>(null)
  const pendingFocus = useRef<FocusTarget>(null)
  const isList = view === 'list'
  const isMessage = view === 'message'

  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
    heading.current?.scrollIntoView({ block: 'nearest' })
  }, [])

  useEffect(() => {
    const target = pendingFocus.current
    pendingFocus.current = null
    if (!target) return

    const element = target === 'row' ? row.current
      : target === 'prepare' ? prepare.current
      : target === 'message' ? panel.current?.querySelector<HTMLElement>('#job-match-message-heading')
      : panel.current?.querySelector<HTMLElement>('h2')
    element?.focus({ preventScroll: true })
    element?.scrollIntoView({ block: 'nearest' })
  }, [activeId, view])

  function openDetails(match: JobMatch) {
    if (view === 'details' && match.job.id === activeId) return
    pendingFocus.current = 'details'
    setActiveId(match.job.id)
    setView('details')
  }

  function changeView(nextView: View, focus: FocusTarget) {
    pendingFocus.current = focus
    setView(nextView)
  }

  function updateDraft(id: string, message: string) {
    setDrafts((previous) => new Map(previous).set(id, message))
  }

  return (
    <>
      <main className="min-h-[70svh] bg-white text-navy">
        <div className="mx-auto max-w-6xl px-5 pb-12 pt-5 sm:px-6 sm:pb-16 sm:pt-6">
          <header className={cn('mb-5 sm:mb-6', !isList && 'max-lg:mb-0')}>
            <div className={cn('flex flex-wrap items-center justify-between gap-x-4', !isList && 'max-lg:hidden')}>
              <Link to="/empregos" className={NAV_LINK} state={{ cvSearchId: undefined, cvJourney: undefined }}>
                <ArrowLeft className="size-4" aria-hidden="true" /> Ver todas as vagas
              </Link>
              {activeMatch && (
                <Link to="/empregos" state={{ cvJourney: 'upload' }} className={NAV_LINK}>
                  <FileText className="size-4" aria-hidden="true" /> Usar outro CV
                </Link>
              )}
            </div>
            <h1 ref={heading} tabIndex={-1} className={cn('mt-5 scroll-mt-24 text-2xl font-bold tracking-tight outline-none md:text-4xl', !isList && 'max-lg:sr-only')}>
              Vagas compatíveis com o teu CV
            </h1>
            <div className={cn('mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-[#525252]', !isList && 'max-lg:hidden')}>
              <p>{rankedMatches.length} {rankedMatches.length === 1 ? 'vaga encontrada' : 'vagas encontradas'}</p>
              {demo && <span className="rounded-md bg-neutral-100 px-2 py-1 font-medium">Vagas de exemplo</span>}
            </div>
          </header>

          {activeMatch ? (
            <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] xl:gap-6">
              <section aria-labelledby="cv-matches-list" className={cn('min-w-0', !isList && 'hidden lg:block')}>
                <h2 id="cv-matches-list" className="sr-only">Vagas recomendadas</h2>
                <ol className="divide-y divide-[var(--surface-border)] overflow-hidden rounded-xl border border-[var(--surface-border)]">
                  {rankedMatches.map((match) => (
                    <li key={match.job.id}>
                      <JobMatchListItem
                        match={match}
                        active={activeMatch.job.id === match.job.id}
                        panelId={panelId}
                        buttonRef={activeMatch.job.id === match.job.id ? row : undefined}
                        onOpen={() => openDetails(match)}
                      />
                    </li>
                  ))}
                </ol>
              </section>

              <section
                id={panelId}
                ref={panel}
                aria-labelledby={isMessage ? 'job-match-message-heading' : detailsHeadingId}
                className={cn('min-w-0 bg-white lg:rounded-xl lg:border lg:border-[var(--surface-border)]', isList && 'hidden lg:block')}
              >
                {isMessage ? (
                  <div className="lg:p-6 xl:p-8">
                    <JobMatchMessagePanel
                      key={activeMatch.job.id}
                      match={activeMatch}
                      message={drafts.get(activeMatch.job.id)}
                      onMessageChange={(message) => updateDraft(activeMatch.job.id, message)}
                      onBack={() => changeView('details', 'prepare')}
                    />
                  </div>
                ) : (
                  <JobMatchDetails
                    match={activeMatch}
                    headingId={detailsHeadingId}
                    prepareRef={prepare}
                    onBack={() => changeView('list', 'row')}
                    onPrepare={() => changeView('message', 'message')}
                  />
                )}
              </section>
            </div>
          ) : (
            <section aria-labelledby="cv-match-empty" className="max-w-2xl rounded-xl border border-[var(--surface-border)] p-5 sm:p-6">
              <h2 id="cv-match-empty" className="text-xl font-semibold">Não encontrámos vagas compatíveis</h2>
              <p className="mt-2 text-[#525252]">Experimenta pesquisar com outro CV ou explora as vagas disponíveis.</p>
              <Button asChild className={cn('mt-4', FOCUS_CLASS)}>
                <Link to="/empregos" state={{ cvJourney: 'upload' }}>Usar outro CV</Link>
              </Button>
            </section>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
