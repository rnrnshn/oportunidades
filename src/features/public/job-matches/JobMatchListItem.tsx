import { CalendarDays, ChevronRight, MapPin } from 'lucide-react'
import { useState, type Ref } from 'react'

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
const COMPANY_LOGOS: ReadonlyMap<string, string> = new Map([
  ['bci', 'bci.svg'],
  ['cervejas de moçambique', 'cdm.svg'],
  ['millennium bim', 'millennium-bim-wordmark.svg'],
  ['movitel', 'movitel.svg'],
  ['paytek', 'paytek.png'],
  ['prodata', 'prodata.svg'],
  ['standard bank', 'standard-wordmark.svg'],
  ['ux', 'ux.png'],
  ['vodacom moçambique', 'vodacom.svg'],
])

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
      <CompanyMark name={job.entity_name} src={job.provider_logo_url} />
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

function CompanyMark({ name, src }: { name: string; src?: string }) {
  const [failed, setFailed] = useState<string[]>([])
  const supplied = src?.trim()
  const localAsset = COMPANY_LOGOS.get(name.trim().replace(/\s+/g, ' ').toLowerCase())
  const local = localAsset && `/recommendations/companies/${localAsset}`
  const candidates = [supplied && /^(https?:\/\/|\/(?!\/))/i.test(supplied) ? supplied : undefined, local]
  const image = candidates.find((candidate) => candidate && !failed.includes(candidate))
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part.slice(0, 1)).join('').toUpperCase()

  return (
    <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg border border-[var(--surface-border)] bg-white text-sm font-semibold text-navy">
      {image
        ? <img src={image} alt="" width={44} height={44} loading="lazy" referrerPolicy="no-referrer" className={cn('size-full object-contain p-1', localAsset === 'standard-wordmark.svg' && image === local && 'invert')} onError={() => setFailed((previous) => [...previous, image])} />
        : initials}
    </span>
  )
}
