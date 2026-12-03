import { useRef, useState } from 'react'

import { TaskPage } from '@/components/layout/TaskPage'
import { Button } from '@/components/ui/button'
import { AuthDialog } from '@/features/auth/AuthDialog'
import { useProfile, type ProfileFields } from '@/features/profile/api'
import { ConsentPanel } from '@/features/profile/components/ConsentPanel'
import { CvDropZone } from '@/features/profile/components/CvDropZone'
import { ProfileDangerZone } from '@/features/profile/components/ProfileDangerZone'
import { ProfileForm } from '@/features/profile/components/ProfileForm'
import { toFormValues } from '@/features/profile/profile-form'
import type { SignInMode } from '@/lib/auth-store'

export function ProfilePage() {
  const { data: profile, signedIn, userLoading, isLoading, isError, refetch } = useProfile()
  const [authMode, setAuthMode] = useState<SignInMode | null>(null)
  const [draft, setDraft] = useState<ProfileFields | null>(null)
  const consentHeadingRef = useRef<HTMLHeadingElement>(null)

  function focusConsent() {
    consentHeadingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    consentHeadingRef.current?.focus({ preventScroll: true })
  }

  return (
    <TaskPage title="O meu perfil" backTo="/recomendacoes" backLabel="Voltar às recomendações">
      {userLoading || (signedIn && isLoading) ? (
        <p role="status" className="text-sm text-[#525252]">A carregar…</p>
      ) : !signedIn ? (
        <section className="max-w-2xl rounded-xl border border-[var(--surface-border)] bg-white p-6">
          <h2 className="text-lg font-bold text-navy">Entra para criares o teu perfil</h2>
          <Button type="button" className="mt-5" onClick={() => setAuthMode('login')}>Entrar</Button>
        </section>
      ) : isError || !profile ? (
        <div role="alert" className="max-w-2xl rounded-xl border border-[#e6c2c2] bg-[#fff7f7] p-5">
          <p className="font-bold text-navy">Não foi possível carregar o perfil</p>
          <Button type="button" variant="outline" className="mt-4" onClick={() => void refetch()}>Tentar novamente</Button>
        </div>
      ) : (
        <div className="max-w-3xl space-y-6">
          {!profile.consent.given ? <ConsentPanel version={profile.consent.current_version} headingRef={consentHeadingRef} /> : null}
          <CvDropZone enabled={profile.consent.given} onDraft={setDraft} />
          <ProfileForm
            initialValues={toFormValues(profile, profile)}
            consentGiven={profile.consent.given}
            draft={draft}
            onNeedConsent={focusConsent}
          />
          <ProfileDangerZone consentGiven={profile.consent.given} profileExists={profile.exists} />
        </div>
      )}
      <AuthDialog mode={authMode} open={Boolean(authMode)} onOpenChange={(open) => { if (!open) setAuthMode(null) }} onSwitchMode={setAuthMode} />
    </TaskPage>
  )
}
