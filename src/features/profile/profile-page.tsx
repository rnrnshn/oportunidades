import { useState } from 'react'
import { ShieldCheck } from 'lucide-react'

import { TaskPage } from '@/components/layout/TaskPage'
import { Button } from '@/components/ui/button'
import { AuthDialog } from '@/features/auth/AuthDialog'
import { useProfile, type ProfileFields } from '@/features/profile/api'
import { ConsentDialog } from '@/features/profile/components/ConsentDialog'
import { CvDropZone } from '@/features/profile/components/CvDropZone'
import { ProfileDangerZone } from '@/features/profile/components/ProfileDangerZone'
import { ProfileForm } from '@/features/profile/components/ProfileForm'
import { toFormValues } from '@/features/profile/profile-form'
import type { SignInMode } from '@/lib/auth-store'

export function ProfilePage() {
  const { data: profile, signedIn, userLoading, isLoading, isError, refetch } = useProfile()
  const [authMode, setAuthMode] = useState<SignInMode | null>(null)
  const [draft, setDraft] = useState<ProfileFields | null>(null)
  const [consentOpen, setConsentOpen] = useState(false)
  const openConsent = () => setConsentOpen(true)

  return (
    <TaskPage title="O meu perfil" backTo="/account" backLabel="Voltar à conta">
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
          {!profile.consent.given ? (
            <section className="flex flex-col gap-3 rounded-xl bg-[#f7f9fc] p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-2 text-sm font-medium text-navy">
                <ShieldCheck className="size-5 shrink-0 text-brand" aria-hidden="true" />
                Aceita as condições para receberes recomendações e preencheres o perfil com o CV.
              </p>
              <Button type="button" variant="outline" onClick={openConsent}>Ver condições</Button>
            </section>
          ) : null}
          <ConsentDialog open={consentOpen} onOpenChange={setConsentOpen} version={profile.consent.current_version} />
          <CvDropZone enabled={profile.consent.given} onDraft={setDraft} onNeedConsent={openConsent} />
          <ProfileForm
            initialValues={toFormValues(profile, profile)}
            consentGiven={profile.consent.given}
            draft={draft}
            onNeedConsent={openConsent}
          />
          <ProfileDangerZone consentGiven={profile.consent.given} profileExists={profile.exists} />
        </div>
      )}
      <AuthDialog mode={authMode} open={Boolean(authMode)} onOpenChange={(open) => { if (!open) setAuthMode(null) }} onSwitchMode={setAuthMode} />
    </TaskPage>
  )
}
