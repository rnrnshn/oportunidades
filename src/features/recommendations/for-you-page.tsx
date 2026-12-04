import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Sparkles } from 'lucide-react'

import { TaskPage } from '@/components/layout/TaskPage'
import { Button } from '@/components/ui/button'
import { AuthDialog } from '@/features/auth/AuthDialog'
import { useProfile, useSaveProfile, type Profile } from '@/features/profile/api'
import { toFormValues, toUpdate } from '@/features/profile/profile-form'
import { RecommendationsPage } from '@/features/public/recommendations-page'
import { MatchList } from '@/features/recommendations/components/MatchList'
import type { SignInMode } from '@/lib/auth-store'

// /recomendacoes: the quiz for visitors without a matching profile, "Para ti" for students with one.
export function ForYouPage() {
  const { data: profile, signedIn, userLoading, isLoading } = useProfile()
  const [authMode, setAuthMode] = useState<SignInMode | null>(null)

  if (userLoading || (signedIn && isLoading)) {
    return (
      <TaskPage title="Para ti" backTo="/" backLabel="Voltar ao início">
        <p role="status" className="text-sm text-[#525252]">A carregar…</p>
      </TaskPage>
    )
  }

  if (!signedIn) {
    return (
      <>
        <RecommendationsPage
          notice={
            <Callout title="Recebe vagas escolhidas para ti">
              <Button type="button" className="bg-brand text-white hover:bg-brand-dark" onClick={() => setAuthMode('signup')}>Cria conta para receber vagas para ti</Button>
            </Callout>
          }
        />
        <AuthDialog mode={authMode} open={Boolean(authMode)} onOpenChange={(open) => { if (!open) setAuthMode(null) }} onSwitchMode={setAuthMode} />
      </>
    )
  }

  if (!profile || !profile.consent.given) {
    return (
      <RecommendationsPage
        notice={
          <Callout title="Recebe vagas escolhidas para ti">
            <Button asChild className="bg-brand text-white hover:bg-brand-dark"><Link to="/perfil">Criar o meu perfil</Link></Button>
          </Callout>
        }
      />
    )
  }

  return (
    <TaskPage title="Para ti" backTo="/account" backLabel="Voltar à conta">
      {profile.matching_enabled ? <MatchList matchPending={profile.match_pending && !profile.last_matched_at} /> : <MatchingOff profile={profile} />}
    </TaskPage>
  )
}

function MatchingOff({ profile }: { profile: Profile }) {
  const save = useSaveProfile()
  return (
    <section aria-labelledby="matching-off-title" className="max-w-2xl rounded-xl border border-[var(--surface-border)] bg-[#f7f9fc] p-6">
      <h2 id="matching-off-title" className="text-lg font-bold text-navy">As recomendações estão desligadas</h2>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button
          type="button"
          disabled={save.isPending}
          className="bg-brand text-white hover:bg-brand-dark"
          onClick={() => save.mutate(toUpdate({ ...toFormValues(profile, profile), matching_enabled: true }))}
        >
          {save.isPending ? 'A ligar…' : 'Ligar recomendações'}
        </Button>
        <Button asChild variant="outline"><Link to="/perfil">Ver o meu perfil</Link></Button>
      </div>
      {save.isError ? <p role="alert" className="mt-3 text-sm text-danger">Não foi possível ligar as recomendações. Tenta novamente.</p> : null}
    </section>
  )
}

function Callout({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8 flex flex-col gap-4 rounded-xl bg-[#f7f9fc] p-5 sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-center gap-2 font-bold text-navy">
        <Sparkles className="size-5 shrink-0 text-brand" aria-hidden="true" />
        {title}
      </p>
      {children}
    </section>
  )
}
