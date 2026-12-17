import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'

export const legalLinkClass = 'font-semibold text-brand-blue underline underline-offset-4 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue'

export type LegalSection = { id?: string; title: string; body: ReactNode }

export function LegalPage({ title, updatedAt, intro, sections }: { title: string; updatedAt: string; intro: string; sections: LegalSection[] }) {
  return (
    <main className="bg-canvas-soft text-navy">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:py-16">
        <article className="rounded-2xl border border-sand-strong bg-white p-5 shadow-sm sm:p-8">
          <h1 className="text-3xl font-bold tracking-tight text-balance">{title}</h1>
          <p className="mt-2 text-sm text-[#525252]">Última actualização: {updatedAt}</p>
          <p className="mt-6 text-pretty leading-7 text-[#525252]">{intro}</p>
          <div className="mt-8 space-y-8">
            {sections.map((section, index) => (
              <section id={section.id} key={section.title} className="scroll-mt-24 space-y-2">
                <h2 className="text-lg font-semibold text-navy">
                  {index + 1}. {section.title}
                </h2>
                <div className="space-y-3 text-pretty leading-7 text-[#525252]">{section.body}</div>
              </section>
            ))}
          </div>
          <nav aria-label="Informação legal" className="mt-8 flex flex-wrap gap-x-5 gap-y-2 border-t border-[var(--surface-border)] pt-4 text-sm">
            <Link to="/privacidade" className={`inline-flex min-h-11 items-center ${legalLinkClass}`}>Privacidade</Link>
            <Link to="/cookies" className={`inline-flex min-h-11 items-center ${legalLinkClass}`}>Cookies</Link>
            <Link to="/termos" className={`inline-flex min-h-11 items-center ${legalLinkClass}`}>Termos de utilização</Link>
          </nav>
        </article>
      </div>
    </main>
  )
}
