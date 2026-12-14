import type { ReactNode } from 'react'
import { Bookmark, CalendarDays, MapPin } from 'lucide-react'

import { Button } from '@/components/ui/button'

export function OpportunitySummaryCard({ title, facts, location, deadline, children }: { title: string; facts: Array<{ icon: ReactNode; label: string; value: string }>; location: string; deadline?: string; children?: ReactNode }) {
  const essentialFacts = [
    location ? { icon: <MapPin />, label: 'Localização', value: location } : null,
    ...facts,
    deadline ? { icon: <CalendarDays />, label: 'Prazo', value: deadline } : null,
  ].filter((item): item is { icon: ReactNode; label: string; value: string } => item !== null)
  return (
    <div className="rounded-xl bg-white p-5 text-navy sm:p-6">
      <h2 className="text-lg font-bold text-navy">{title}</h2>
      {essentialFacts.length > 0 && <dl className="mt-2 divide-y divide-[var(--surface-border)]">
        {essentialFacts.map((fact) => (
          <div key={fact.label} className="flex min-w-0 items-center gap-3 py-2">
            <span className="shrink-0 text-brand [&>svg]:size-5" aria-hidden="true">{fact.icon}</span>
            <div className="min-w-0 wrap-anywhere">
              <dt className="text-xs font-medium text-[#525252]">{fact.label}</dt>
              <dd className="mt-0.5 text-base font-semibold text-navy">{fact.value}</dd>
            </div>
          </div>
        ))}
      </dl>}
      {children && <div className="border-t border-[var(--surface-border)] pt-3">{children}</div>}
    </div>
  )
}

export function deadlineStatus(isClosed: boolean, daysRemaining: number | null) {
  if (isClosed) return 'Candidatura encerrada'
  if (daysRemaining === null) return 'Prazo por confirmar'
  if (daysRemaining === 0) return 'Termina hoje'
  if (daysRemaining === 1) return '1 dia restante'
  return `${daysRemaining} dias restantes`
}

export function ApplicationSafetyNotice({ message }: { message: string }) {
  return (
    <section aria-labelledby="safe-applications" className="flex items-start gap-3 rounded-xl bg-[#fff7e6] p-5 sm:items-center sm:gap-4">
      <img src="/search/candidaturas-seguras-3d.png" alt="" width={56} height={56} loading="lazy" className="size-11 shrink-0 object-contain sm:size-14" />
      <div className="min-w-0">
        <h2 id="safe-applications" className="font-bold text-navy">Candidaturas seguras</h2>
        <p className="mt-1 text-sm leading-6 text-[#525252]">{message}</p>
      </div>
    </section>
  )
}


export function DetailBookmark({ bookmarked, label, onToggle }: { bookmarked: boolean; label: string; onToggle: () => void }) {
  return (
    <Button type="button" variant="outline" aria-pressed={bookmarked} aria-label={label} onClick={onToggle} className="min-h-11 border-white/60 bg-transparent text-white hover:bg-white/10 hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
      <Bookmark className={bookmarked ? 'fill-current' : undefined} aria-hidden="true" />
      {bookmarked ? 'Guardada' : label}
    </Button>
  )
}

export const detailPrimaryActionClass = 'h-auto min-h-11 max-w-full whitespace-normal bg-white py-2 text-center text-brand-blue hover:bg-brand-blue-tint focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

export function RelatedCatalogue({ title, allLink, children }: { title: string; allLink: ReactNode; children: ReactNode }) {
  return (
    <section aria-label={title} className="bg-info">
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-6 md:py-12">
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <h2 className="text-2xl font-bold text-navy">{title}</h2>
          <div className="text-sm font-semibold text-brand-blue [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center [&>a]:hover:underline [&>a]:focus-visible:outline-2 [&>a]:focus-visible:outline-offset-2 [&>a]:focus-visible:outline-brand-blue">{allLink}</div>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">{children}</div>
      </div>
    </section>
  )
}
