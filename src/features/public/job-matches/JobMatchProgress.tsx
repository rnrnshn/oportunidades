import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'
import { ArrowRight, Check, Circle, FileCheck2, ListChecks, LoaderCircle, Search, TriangleAlert } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { CompanyLabel, ElapsedTime, ProfileHighlights, ProgressAvatar } from './JobMatchProgressProfile'

type ProgressStatus = 'reading' | 'ready' | 'searching' | 'error' | 'payment' | 'complete'
type StepState = 'done' | 'active' | 'pending' | 'error'

interface JobMatchProgressProps {
  status: ProgressStatus
  count?: number
  demo?: boolean
  checked?: number
  total?: number
  currentCompany?: string
  currentLogo?: string
  displayName?: string
  avatarUrl?: string
  profileHighlights?: readonly string[]
  startedAt?: number
  readError?: string
  cvSource?: string
  fileControl?: ReactNode
  canContinue?: boolean
  onContinue?: () => void
  phase?: 'catalogue' | 'recommendations'
  onCancel: () => void
  onRetry: () => void
  onUnlock: () => void
}

const STEP_STATUS = {
  done: { Icon: Check, text: 'Concluído', className: 'text-brand-blue' },
  active: { Icon: LoaderCircle, text: 'Em curso', className: 'text-brand-blue' },
  pending: { Icon: Circle, text: 'Por iniciar', className: 'text-[#525252]' },
  error: { Icon: TriangleAlert, text: 'Interrompido', className: 'text-[#b42318]' },
} as const

const STAGE_TITLE = {
  reading: 'A ler o teu CV',
  ready: 'O teu CV está pronto',
  searching: 'A procurar vagas para ti',
  error: 'Não foi possível pesquisar as vagas',
  payment: 'A tua pesquisa está pronta',
  complete: 'A mostrar as recomendações',
} as const

const ACTION_FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue focus-visible:ring-0'

export function JobMatchProgress({
  status,
  count = 0,
  demo = false,
  checked = 0,
  total,
  currentCompany,
  currentLogo,
  displayName,
  avatarUrl,
  profileHighlights,
  startedAt,
  readError,
  cvSource,
  fileControl,
  canContinue = true,
  onContinue,
  phase = 'catalogue',
  onCancel,
  onRetry,
  onUnlock,
}: JobMatchProgressProps) {
  const titleId = useId()
  const heading = useRef<HTMLHeadingElement>(null)
  const reading = status === 'reading'
  const ready = status === 'ready'
  const searching = status === 'searching'
  const working = reading || searching
  const preparing = phase === 'recommendations'
  const readingFailed = status === 'error' && Boolean(readError)
  const { cvState, searchState } = getStepStates(status, readingFailed)
  const StageIcon = status === 'error' ? TriangleAlert : reading || ready ? FileCheck2 : searching && !preparing ? Search : ListChecks
  const measuredTotal = total !== undefined && total > 0 ? total : undefined
  const countLabel = measuredTotal !== undefined ? `Vagas consultadas: ${checked} de ${measuredTotal}` : undefined
  const trackedTotal = searching && !preparing ? measuredTotal : undefined
  const percentage = trackedTotal !== undefined ? Math.min(100, checked / trackedTotal * 100) : undefined
  const progressLabel = reading ? 'Ler o CV' : preparing ? 'Preparar recomendações' : 'Pesquisar vagas'

  useEffect(() => {
    heading.current?.focus()
  }, [status])

  return (
    <section
      aria-labelledby={titleId}
      className="mx-auto max-w-xl px-5 pt-10 sm:px-6 sm:pt-14 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-200 motion-safe:ease-out"
    >
      <div className="mb-8 text-center">
        <h1 id={titleId} ref={heading} tabIndex={-1} aria-describedby={readingFailed ? 'match-cv-error' : undefined} className="text-balance text-2xl font-bold tracking-tight text-navy outline-none md:text-4xl">
          {readingFailed ? 'Não foi possível ler o CV' : STAGE_TITLE[status]}
        </h1>
        <span className="relative mx-auto mt-5 grid size-22 place-items-center">
          {working && (
            <svg
              aria-hidden="true"
              viewBox="0 0 88 88"
              className={cn('absolute inset-0 size-full -rotate-90 fill-none', percentage === undefined && 'motion-safe:animate-spin')}
            >
              <circle cx="44" cy="44" r="40" className="stroke-brand-blue-tint" strokeWidth="3" />
              <circle
                cx="44"
                cy="44"
                r="40"
                pathLength="100"
                strokeDasharray={`${percentage ?? 24} 100`}
                strokeWidth="3"
                strokeLinecap="round"
                className="stroke-brand-blue"
              />
            </svg>
          )}
          <ProgressAvatar displayName={displayName} avatarUrl={avatarUrl} icon={StageIcon} />
        </span>
        {working && typeof startedAt === 'number' && Number.isFinite(startedAt) && <ElapsedTime startedAt={startedAt} />}
        {displayName && <p className="mt-4 font-semibold text-navy">{displayName}</p>}
        {profileHighlights?.length ? <ProfileHighlights highlights={profileHighlights} /> : null}
        {working && (
          <progress
            aria-label={progressLabel}
            aria-valuetext={trackedTotal !== undefined ? countLabel : undefined}
            max={trackedTotal}
            value={trackedTotal !== undefined ? Math.min(checked, trackedTotal) : undefined}
            className="sr-only"
          />
        )}
        <p role="status" className="sr-only">{searching && preparing ? 'Pesquisa concluída. A preparar recomendações.' : ''}</p>
        {readingFailed && <p id="match-cv-error" className="mt-4 text-sm text-[#b42318]">{readError}</p>}
        {status === 'payment' && count > 0 && (
          <p className="mt-3 text-[#525252]">
            Encontrámos <strong className="text-navy">{count} {count === 1 ? 'vaga compatível' : 'vagas compatíveis'}</strong> com o teu CV.
          </p>
        )}
        {demo && !working && <p className="mt-2 text-sm text-[#525252]">Vagas de exemplo</p>}
      </div>

      <ol className="divide-y divide-[#dbe4ef] overflow-hidden rounded-xl border border-[#dbe4ef] bg-white">
        <ProgressStep label={cvState === 'done' ? 'CV lido' : 'Ler o CV'} icon={FileCheck2} state={cvState} detail={reading ? cvSource : undefined} />
        <ProgressStep
          label="Pesquisar vagas"
          icon={Search}
          state={searchState}
          detail={searching ? preparing ? 'A comparar as vagas com o teu CV' : countLabel ?? 'A consultar o catálogo' : undefined}
          company={searching && !preparing ? currentCompany : undefined}
          companyLogo={currentLogo}
        />
        <ProgressStep label="Preparar a primeira mensagem" icon={ListChecks} state="pending" />
      </ol>

      {(ready || readingFailed) && fileControl && <div className="mt-4">{fileControl}</div>}

      {status === 'payment' && count > 0 && (
        <div className="mt-4 rounded-xl bg-brand-blue-tint p-4 text-sm text-navy">
          {import.meta.env.DEV ? (
            <p>Simulação de pagamento. Total: <strong>0 MT</strong>.</p>
          ) : (
            <p>O pagamento avulso ainda não está disponível.</p>
          )}
        </div>
      )}

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {status === 'error' && (!readingFailed || !fileControl) && (
          <Button type="button" className={ACTION_FOCUS} onClick={onRetry}>Tentar novamente</Button>
        )}
        {ready && onContinue && (
          <Button type="button" className={ACTION_FOCUS} disabled={!canContinue} onClick={onContinue}>
            Pesquisar vagas
            <ArrowRight aria-hidden="true" />
          </Button>
        )}
        {status === 'payment' && count > 0 && import.meta.env.DEV && (
          <Button type="button" className={ACTION_FOCUS} onClick={onUnlock}>
            Simular pagamento e ver resultados
            <ArrowRight aria-hidden="true" />
          </Button>
        )}
        {status !== 'complete' && (
          <Button type="button" variant="outline" className={cn('border-[#767676]', ACTION_FOCUS)} onClick={onCancel}>
            {reading || ready || readingFailed ? 'Voltar' : 'Voltar ao CV'}
          </Button>
        )}
      </div>
    </section>
  )
}

interface ProgressStepProps {
  label: string
  icon: LucideIcon
  state: StepState
  detail?: string
  company?: string
  companyLogo?: string
}

function ProgressStep({ label, icon: Icon, state, detail, company, companyLogo }: ProgressStepProps) {
  const { Icon: StatusIcon, text, className } = STEP_STATUS[state]

  return (
    <li
      aria-current={state === 'active' ? 'step' : undefined}
      className={cn('flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3', state === 'active' && 'bg-[#edf4ff]')}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Icon aria-hidden="true" className="size-5 shrink-0 text-brand-blue" />
        <div className="min-w-0">
          <span className="font-medium text-navy">{label}</span>
          {detail && <p className="text-sm text-[#525252]">{detail}</p>}
          {company && <CompanyLabel company={company} logo={companyLogo} />}
        </div>
      </div>
      <span className={cn('flex items-center gap-2 text-sm', className)}>
        <StatusIcon aria-hidden="true" className={cn('size-4 shrink-0', state === 'active' && 'motion-safe:animate-spin')} />
        {text}
      </span>
    </li>
  )
}

function getStepStates(status: ProgressStatus, readingFailed: boolean): Record<'cvState' | 'searchState', StepState> {
  if (status === 'reading' || readingFailed) {
    return { cvState: readingFailed ? 'error' : 'active', searchState: 'pending' }
  }
  if (status === 'ready') {
    return { cvState: 'done', searchState: 'pending' }
  }
  if (status === 'searching') {
    return { cvState: 'done', searchState: 'active' }
  }
  if (status === 'error') {
    return { cvState: 'done', searchState: 'error' }
  }
  return { cvState: 'done', searchState: 'done' }
}
