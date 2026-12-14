import { Link } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { CompanyLogoStrip } from '@/features/public/job-matches/CompanyLogoStrip'
import { JobMatchHowItWorks } from '@/features/public/job-matches/JobMatchHowItWorks'
import { JobMatchTestimonials } from '@/features/public/job-matches/JobMatchTestimonials'
import { PUBLISHED_TESTIMONIALS } from '@/features/public/job-matches/testimonials'
import type { SignInMode } from '@/lib/auth-store'

export function AccountStep({ onAuth }: { onAuth: (mode: SignInMode) => void }) {
  return (
    <>
      <section aria-labelledby="account-step-title" className="bg-info px-5 py-8 text-center sm:px-6 sm:pb-12">
        <Link to="/empregos" className="inline-flex min-h-11 items-center gap-2 rounded text-sm font-semibold text-brand-blue hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">
          <ArrowLeft className="size-4" aria-hidden="true" /> Voltar às vagas
        </Link>
        <h1 id="account-step-title" tabIndex={-1} className="mt-4 text-balance text-3xl font-bold tracking-tight focus:outline-none sm:text-5xl">Oportunidades para ti</h1>
        <p className="mx-auto mt-4 max-w-md leading-7 text-[#525252]">Usa o teu CV ou descreve a tua experiência para encontrares vagas que combinam contigo.</p>
        <div className="mx-auto mt-6 flex max-w-sm flex-col gap-2">
          <Button type="button" size="lg" onClick={() => onAuth('signup')}>Criar conta</Button>
          <Button type="button" variant="ghost" className="text-brand-blue" onClick={() => onAuth('login')}>Já tenho conta</Button>
        </div>
      </section>
      <div className="px-5 pb-12 sm:px-6 sm:pb-16">
        <CompanyLogoStrip />
        <JobMatchHowItWorks />
        <JobMatchTestimonials testimonials={PUBLISHED_TESTIMONIALS} />
      </div>
    </>
  )
}
