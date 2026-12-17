import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'

interface OpportunityDetailLayoutProps {
  backLink: ReactNode
  title: string
  organisation?: string
  organisationLogo?: ReactNode
  cover?: ReactNode
  context?: ReactNode
  actions?: ReactNode
  overview?: ReactNode
  campusLayout?: boolean
  summary: ReactNode
  summaryTitle?: string
  children?: ReactNode
}

export function OpportunityDetailLayout({ backLink, title, organisation, organisationLogo, cover, context, actions, overview, campusLayout, summary, summaryTitle = 'Sobre esta oportunidade', children }: OpportunityDetailLayoutProps) {
  const back = (
    <div className={`inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center [&>a]:focus-visible:outline-2 [&>a]:focus-visible:outline-offset-4 [&>a]:focus-visible:outline-current ${campusLayout ? 'text-brand-blue' : ''}`}>
      <ArrowLeft className="size-4" aria-hidden="true" />
      {backLink}
    </div>
  )
  const heading = (
    <div className={`min-w-0 ${campusLayout ? 'space-y-2' : 'space-y-4 lg:py-4'}`}>
      {organisation && (
        <div className="flex items-center gap-3 font-semibold">
          {organisationLogo}
          <span className="wrap-anywhere">{organisation}</span>
        </div>
      )}
      <div className="flex items-center gap-3">
        {!organisation && organisationLogo}
        <h1 className="max-w-3xl wrap-anywhere text-3xl font-bold leading-tight tracking-tight md:text-4xl">{title}</h1>
      </div>
      {context && <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-brand-blue-tint">{context}</div>}
      {!campusLayout && actions && <div className="flex flex-wrap gap-3 pt-1">{actions}</div>}
    </div>
  )
  const body = (
    <>
      {summary && (
        <section aria-labelledby="quick-summary">
          <h2 id="quick-summary" className="text-xl font-bold">{summaryTitle}</h2>
          <div className="mt-4 max-w-3xl wrap-anywhere leading-7 text-[#525252]">{summary}</div>
        </section>
      )}
      {children}
    </>
  )

  if (campusLayout) {
    return (
      <main className="bg-white text-navy">
        <div className="mx-auto max-w-6xl px-5 pb-12 pt-4 sm:px-6">
          <header className="mb-6">
            {back}
            <div className="mt-3 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
              {heading}
              {actions && <div className="flex flex-wrap gap-2 xl:shrink-0">{actions}</div>}
            </div>
          </header>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-x-8">
            {cover && <div className="lg:col-span-2">{cover}</div>}
            {overview && (
              <aside aria-label="Informação essencial" className={`relative min-w-0 self-start rounded-xl border border-[var(--surface-border)] bg-white shadow-[var(--listing-shadow)] lg:col-start-2 ${cover ? 'lg:row-start-2 lg:-mt-40 lg:mr-6' : 'lg:row-start-1'}`}>
                {overview}
              </aside>
            )}
            <article className={`min-w-0 space-y-8 lg:col-start-1 ${cover ? 'lg:row-start-2' : 'lg:row-start-1'}`}>
              {body}
            </article>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="bg-white text-navy lg:grid lg:grid-cols-[minmax(1.5rem,1fr)_minmax(0,49rem)_20rem_minmax(1.5rem,1fr)] lg:grid-rows-[auto_1fr]">
      <header className="bg-brand-dark text-white lg:col-span-full lg:row-start-1">
        <div className="mx-auto max-w-6xl px-5 pb-8 pt-4 sm:px-6">
          {back}
          <div className="mt-4 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
            {heading}
          </div>
        </div>
      </header>
      {overview && (
        <aside aria-label="Informação essencial" className="relative mx-5 mt-6 min-w-0 self-start rounded-xl border border-[var(--surface-border)] bg-white shadow-[var(--listing-shadow)] sm:mx-6 lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:mx-0 lg:mb-8 lg:mt-19">
          {overview}
        </aside>
      )}
      <article className="min-w-0 space-y-8 px-5 py-8 sm:px-6 lg:col-start-2 lg:row-start-2 lg:py-12 lg:pl-0 lg:pr-12">
        {body}
      </article>
    </main>
  )
}
