import { CalendarDays, ChevronRight, MapPin } from 'lucide-react'
import type { Ref } from 'react'

import { CompanyLogo } from '@/features/public/opportunities/components/CompanyLogo'
import { cn } from '@/lib/utils'
import type { JobMatch } from '@/features/public/job-matches/match'

interface JobMatchListItemProps {
  match: JobMatch
  active: boolean
  panelId: string
  buttonRef?: Ref<HTMLButtonElement>
  onOpen: () => void
}

const DEADLINE_FORMAT = new Intl.DateTimeFormat('pt-MZ', { dateStyle: 'long', timeZone: 'UTC' })
const COMPACT_DEADLINE_FORMAT = new Intl.DateTimeFormat('pt-MZ', { day: 'numeric', month: 'short', timeZone: 'UTC' })
export function JobMatchListItem({ match, active, panelId, buttonRef, onOpen }: JobMatchListItemProps) {
  const { job } = match

  return (
    <button
      ref={buttonRef}
      type="button"
      aria-current={active || undefined}
      aria-controls={panelId}
      onClick={onOpen}
      className={cn(
        'group grid min-h-11 w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 px-4 py-4 text-left transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-blue sm:px-5',
        active ? 'bg-[#edf4ff] text-brand-blue' : 'bg-white text-navy hover:bg-neutral-50',
      )}
    >
      <CompanyLogo name={job.entity_name} src={job.provider_logo_url} />
      <span className="min-w-0">
        <span className="block wrap-anywhere text-base font-semibold leading-tight">{job.title}</span>
        <span className="mt-1 block wrap-anywhere text-sm text-[#525252]">{job.entity_name}</span>
        <span className="mt-2 block"><JobMatchMetadata job={job} compact /></span>
      </span>
      <ChevronRight aria-hidden="true" className={cn('size-4 self-center', active ? 'text-brand-blue' : 'text-neutral-500')} />
    </button>
  )
}

export function JobMatchMetadata({ job, compact = false }: { job: JobMatch['job']; compact?: boolean }) {
  const deadlineDay = job.deadline?.slice(0, 10)
  const deadline = deadlineDay ? new Date(`${deadlineDay}T12:00:00Z`) : null
  const place = [...new Set([job.location?.trim() || job.country.trim(), job.is_remote ? 'Remoto' : null].filter(Boolean))].join(' · ')
  const formatter = compact ? COMPACT_DEADLINE_FORMAT : DEADLINE_FORMAT

  return (
    <span className={cn('flex flex-wrap gap-x-4 gap-y-1 text-[#525252]', compact ? 'text-xs' : 'text-sm')}>
      {place && (
        <span className="inline-flex min-w-0 max-w-full items-start gap-1.5">
          <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span className="wrap-anywhere">{place}</span>
        </span>
      )}
      <span className="inline-flex min-w-0 max-w-full items-start gap-1.5">
        <CalendarDays aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        {deadline && !Number.isNaN(deadline.getTime()) && deadline.toISOString().slice(0, 10) === deadlineDay
          ? <span>Até <time dateTime={deadlineDay}>{formatter.format(deadline)}</time></span>
          : <span>{compact ? 'Prazo a confirmar' : 'Prazo a confirmar no anúncio'}</span>}
      </span>
    </span>
  )
}
