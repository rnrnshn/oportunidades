import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import SiteFooter from '@/components/SiteFooter'
import { AuthDialog } from '@/features/auth/AuthDialog'
import { useProfile, type ProfileFields } from '@/features/job-search/api'
import { AccountStep } from '@/features/job-search/components/AccountStep'
import { ConsentStep } from '@/features/job-search/components/ConsentStep'
import { ProfileStep } from '@/features/job-search/components/ProfileStep'
import { ResultsStep } from '@/features/job-search/components/ResultsStep'
import { StepIndicator, type Step } from '@/features/job-search/components/StepIndicator'
import type { SignInMode } from '@/lib/auth-store'

// /oportunidades-para-ti: one guided flow. Account → conditions + CV → profile → matches.
// The page opens on the first step that is not done; see docs/plans/cv-job-search.md.
export function JobSearchPage() {
  const { data: profile, user, userLoading, isLoading, isError, refetch } = useProfile()
  const [authMode, setAuthMode] = useState<SignInMode | null>(null)
  const [refreshAfterSave, setRefreshAfterSave] = useState(false)
  const [draft, setDraft] = useState<ProfileFields | null>(null)
  // Set when the student chooses a step themselves (edit the profile, or go on after the conditions).
  const [chosen, setChosen] = useState<Step | null>(null)

  const consentOk = Boolean(profile?.consent.given && profile.consent.version === profile.consent.current_version)
  const automatic: Step = !user ? 1 : !consentOk ? 2 : !profile?.ready ? 3 : 4
  // A chosen step never skips ahead of what is done.
  const step: Step = chosen && chosen <= Math.max(automatic, consentOk ? 3 : 2) ? chosen : automatic
  const showingResults = step === 4 && Boolean(profile) && !isError && !isLoading && !userLoading
  const showingLanding = !user && !userLoading
  const showingProfile = step === 3 && Boolean(profile) && !isError && !isLoading && !userLoading
  const container = showingResults || showingProfile ? 'max-w-6xl' : 'max-w-3xl'

  // When the step changes (not on the first render), move focus to the new step's heading, so
  // keyboard and screen-reader users land on it instead of the top of the page.
  const shownStep = useRef<Step | null>(null)
  useEffect(() => {
    if (userLoading || (user && isLoading)) return
    if (shownStep.current !== null && shownStep.current !== step) {
      document.querySelector<HTMLElement>('[id$="-step-title"]')?.focus()
    }
    shownStep.current = step
  }, [step, userLoading, user, isLoading])

  let body
  if (userLoading || (user && isLoading)) {
    body = <p role="status" className="text-sm text-[#525252]">A carregar…</p>
  } else if (!user) {
    body = <AccountStep onAuth={setAuthMode} />
  } else if (isError || !profile) {
    body = (
      <div role="alert" className="rounded-xl border border-[#e6c2c2] bg-[#fff7f7] p-5">
        <p className="font-bold text-navy">Não foi possível carregar o teu perfil</p>
        <Button type="button" variant="outline" className="mt-4" onClick={() => void refetch()}>Tentar novamente</Button>
      </div>
    )
  } else if (step === 2) {
    body = <ConsentStep profile={profile} onStart={() => setChosen(2)} onDone={(next) => { setDraft(next); setChosen(3) }} />
  } else if (step === 3) {
    body = <ProfileStep profile={profile} draft={draft} onSaved={(saved) => { setDraft(null); setRefreshAfterSave(saved.ready); setChosen(saved.ready ? 4 : 3) }} />
  } else {
    body = <ResultsStep profile={profile} refreshAfterSave={refreshAfterSave} onEditProfile={() => { setRefreshAfterSave(false); setChosen(3) }} />
  }

  return (
    <main id="main-content" className={`text-navy ${showingResults ? 'bg-[var(--search-canvas)]' : 'bg-white'}`}>
      {!showingResults && !showingLanding && (
        <header className="bg-info">
          <div className={showingProfile
            ? 'mx-auto flex max-w-6xl flex-col gap-4 px-5 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between'
            : 'mx-auto max-w-3xl px-5 py-6 sm:px-6 sm:py-8'}>
            <div>
              <h1 className={showingProfile ? 'text-lg font-bold tracking-tight sm:text-xl' : 'text-2xl font-bold leading-tight tracking-tight md:text-4xl'}>Oportunidades para ti</h1>
              {!showingProfile && <p className="mt-2 max-w-lg leading-7 text-[#525252]">Usa a tua experiência para encontrar vagas e perceber por que foram recomendadas.</p>}
            </div>
            <div className={showingProfile ? undefined : 'mt-4'}>
              <StepIndicator current={step} />
            </div>
          </div>
        </header>
      )}
      {showingLanding ? body : (
        <div className={`mx-auto px-5 py-8 sm:px-6 ${container} ${showingResults || showingProfile ? 'lg:py-10' : 'lg:py-12'}`}>{body}</div>
      )}
      <SiteFooter />
      <AuthDialog mode={authMode} open={Boolean(authMode)} onOpenChange={(open) => { if (!open) setAuthMode(null) }} onSwitchMode={setAuthMode} />
    </main>
  )
}
