import { useEffect, useMemo, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCurrentUser } from '@/features/auth/use-current-user'
import { getOpportunitiesByType } from '@/features/public/opportunities/api'
import { requestSignIn } from '@/lib/auth-store'
import { CompanyLogoStrip } from './CompanyLogoStrip'
import { getCvHighlights } from './cv-highlights'
import { CvUpload } from './CvUpload'
import { useJobMatchSearch } from './hooks/use-job-match-search'
import { JobMatchHowItWorks } from './JobMatchHowItWorks'
import { JobMatchProgress } from './JobMatchProgress'
import { JobMatchTestimonials } from './JobMatchTestimonials'
import { JobSearchSources } from './JobSearchSources'
import { cvFileAccept, readCv } from './read-cv'
import { PUBLISHED_TESTIMONIALS } from './testimonials'

const PAGE = 'min-h-[calc(100svh-4rem)] bg-white pb-16 text-navy'
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue'
const LANDING_CTA = `mx-auto mt-4 flex min-h-20 w-full rounded-xl text-xl font-semibold shadow-sm sm:max-w-90 ${FOCUS}`

type CvSelection =
  | { name: string; status: 'reading'; startedAt: number }
  | { name: string; status: 'ready'; text: string; elapsed: number }
  | { name: string; status: 'invalid'; message: string }

export function JobMatches() {
  const [selection, setSelection] = useState<CvSelection | null>(null)
  const { data: user, isPending: isSessionPending } = useCurrentUser()
  const { state: search, start, cancel, unlock } = useJobMatchSearch(Boolean(user))
  const savedCv = user?.saved_cv
  const cv = selection ?? (savedCv ? { name: savedCv.file_name, status: 'ready' as const, text: savedCv.text, elapsed: 0 } : null)
  const cvText = cv?.status === 'ready' ? cv.text : undefined
  const highlights = useMemo(() => cvText ? getCvHighlights(cvText) : [], [cvText])
  const readError = selection?.status === 'invalid' ? selection.message : undefined
  const cvInput = useRef<HTMLInputElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const backLink = useRef<HTMLAnchorElement>(null)
  const readAttempt = useRef(0)
  const hasActiveJourney = Boolean(search || selection)
  const { data: publishedJobs } = useQuery({
    queryKey: ['opportunities', 'list', 'emprego'],
    queryFn: () => getOpportunitiesByType('emprego'),
    enabled: !hasActiveJourney,
    staleTime: 5 * 60 * 1000,
    retry: false,
  })

  useEffect(() => () => { readAttempt.current += 1 }, [])

  useEffect(() => {
    if (hasActiveJourney) return
    heading.current?.focus({ preventScroll: true })
    backLink.current?.scrollIntoView({ block: 'nearest' })
  }, [hasActiveJourney])

  async function attachCv(file: File) {
    const currentAttempt = ++readAttempt.current
    const startedAt = Date.now()
    setSelection({ name: file.name, status: 'reading', startedAt })
    try {
      const text = await readCv(file)
      if (readAttempt.current !== currentAttempt) return
      setSelection({ name: file.name, status: 'ready', text, elapsed: Date.now() - startedAt })
    } catch (error) {
      if (readAttempt.current !== currentAttempt) return
      setSelection({
        name: file.name,
        status: 'invalid',
        message: error instanceof Error ? error.message : 'Não foi possível ler o CV. Experimenta outro ficheiro.',
      })
    }
  }

  function cancelReading() {
    readAttempt.current += 1
    setSelection(null)
  }

  function searchByCv() {
    if (cv?.status === 'ready' && !isSessionPending) void start(cv.text, cv.elapsed)
  }

  const fileControl = cvFileAccept ? (
    <CvUpload
      cvInput={cvInput}
      fileName={cv?.name}
      saved={Boolean(savedCv && !selection)}
      reading={selection?.status === 'reading'}
      cvError={readError ?? null}
      onAttach={(file) => void attachCv(file)}
      onMultipleFiles={(file) => setSelection({ name: file.name, status: 'invalid', message: 'Anexa apenas um CV de cada vez.' })}
    />
  ) : null

  if (search || selection) {
    const status = search?.status ?? (selection?.status === 'invalid' ? 'error' : selection?.status ?? 'reading')
    const progress = search?.status === 'searching' ? search.progress : undefined

    return (
      <main className={PAGE}>
        <JobMatchProgress
          status={status}
          phase={search?.status === 'searching' ? search.phase : undefined}
          checked={progress?.checked}
          total={progress?.total}
          currentCompany={progress?.currentCompany}
          currentLogo={progress?.currentLogo}
          startedAt={search?.startedAt ?? (selection?.status === 'reading' ? selection.startedAt : undefined)}
          count={search?.status === 'payment' ? search.results.matches.length : undefined}
          demo={search?.status === 'payment' && search.results.demo}
          displayName={user?.name}
          avatarUrl={user?.avatar_url}
          profileHighlights={highlights}
          cvSource={selection ? 'CV anexado' : 'CV guardado'}
          readError={readError}
          fileControl={status === 'ready' || readError ? fileControl : undefined}
          canContinue={!isSessionPending}
          onContinue={searchByCv}
          onCancel={search ? cancel : cancelReading}
          onRetry={readError ? () => cvInput.current?.click() : searchByCv}
          onUnlock={() => void unlock()}
        />
      </main>
    )
  }

  return (
    <main className={PAGE}>
      <div className="mx-auto max-w-6xl px-5 pb-6 pt-6 sm:px-6 sm:pb-8">
        <section aria-labelledby="job-matches-title" className="mx-auto max-w-3xl text-center motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-200 motion-safe:ease-out">
          <div className="mb-4 flex justify-center sm:mb-6">
            <Link
              ref={backLink}
              to="/empregos"
              state={{ cvJourney: undefined, cvSearchId: undefined }}
              className={`inline-flex min-h-11 scroll-mt-24 items-center gap-2 rounded-md text-sm font-semibold text-brand-blue underline-offset-4 hover:underline ${FOCUS}`}
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              Voltar às vagas
            </Link>
          </div>
          <h1 id="job-matches-title" ref={heading} tabIndex={-1} className="text-balance text-4xl font-bold tracking-tight outline-none md:text-7xl">
            Encontra vagas que combinam com o teu perfil
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-pretty text-[#525252] sm:text-lg">Pesquisa vagas activas da Oportunidades com o teu CV.</p>
          <form onSubmit={(event) => { event.preventDefault(); searchByCv() }} className="mx-auto mt-8 max-w-lg text-left">
            {fileControl ?? (cv ? (
              <div className="rounded-xl bg-[#edf4ff] p-4 text-brand-blue">
                <p className="text-sm">CV guardado</p>
                <p className="wrap-anywhere font-semibold">{cv.name}</p>
              </div>
            ) : <p role="status" className="rounded-lg bg-neutral-50 p-4 text-[#525252]">A pesquisa por CV ainda não está disponível.</p>)}
            {savedCv && (
              <Button type="submit" disabled={isSessionPending} className={LANDING_CTA}>Pesquisar com o meu CV</Button>
            )}
          </form>
          {cvFileAccept && !isSessionPending && !user && (
            <div className="mx-auto mt-4 max-w-lg text-sm text-[#525252]">
              <p>Vê quantas vagas encontrámos antes de pagar. Pagamento único, sem conta.</p>
              <p>Já tens conta? <button type="button" onClick={() => requestSignIn()} className={`inline-flex min-h-11 items-center font-semibold text-brand-blue underline ${FOCUS}`}>Entra para usar o teu CV guardado.</button></p>
            </div>
          )}
        </section>
      </div>
      <div className="px-5 sm:px-6">
        <JobSearchSources />
        <CompanyLogoStrip companyNames={(publishedJobs ?? []).map((job) => job.entityName)} />
      </div>
      <JobMatchHowItWorks />
      <JobMatchTestimonials testimonials={PUBLISHED_TESTIMONIALS} />
    </main>
  )
}
