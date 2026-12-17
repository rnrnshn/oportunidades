import { useState } from 'react'
import { X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog'
import {
  useDeleteProfile,
  useGivePartnerConsent,
  useWithdrawConsent,
  useWithdrawPartnerConsent,
  type Profile,
} from '@/features/job-search/api'
import { PARTNER_CONSENT_TEXT } from '@/features/job-search/components/Conditions'

// Withdraw consent, change the partner consent, or delete the profile. These moved here from the dashboard.
export function PrivacySection({ profile }: { profile: Profile }) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const withdraw = useWithdrawConsent()
  const givePartner = useGivePartnerConsent()
  const withdrawPartner = useWithdrawPartnerConsent()
  const remove = useDeleteProfile()
  const failed = withdraw.isError || givePartner.isError || withdrawPartner.isError || remove.isError

  if (!profile.exists && !profile.consent.given) return null

  return (
    <details className="group min-w-0 rounded-xl border border-[var(--surface-border)] p-4 sm:p-5">
      <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-navy">Privacidade e consentimentos</summary>
      <div className="mt-3 space-y-4 text-sm text-[#363636]">
        <label className="flex cursor-pointer items-start gap-3 leading-6">
          <Checkbox
            className="mt-1"
            checked={profile.partner_consent.given}
            disabled={givePartner.isPending || withdrawPartner.isPending}
            onCheckedChange={(value) => (value === true ? givePartner.mutate(profile.partner_consent.current_version) : withdrawPartner.mutate(undefined))}
          />
          <span>{PARTNER_CONSENT_TEXT} <span className="text-[#525252]">(Opcional)</span></span>
        </label>
        <div className="flex flex-wrap gap-3">
          {profile.consent.given ? (
            <Button type="button" variant="outline" className="max-w-full whitespace-normal" disabled={withdraw.isPending} onClick={() => withdraw.mutate(undefined)}>
              {withdraw.isPending ? 'A retirar…' : 'Retirar consentimento das recomendações'}
            </Button>
          ) : null}
          {profile.exists ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex min-h-11 items-center rounded-lg px-3 font-semibold text-[#8a2c2c] hover:bg-[#fff1f1] transition-colors duration-150 ease-out"
            >
              Apagar o meu perfil
            </button>
          ) : null}
        </div>
        {failed ? <p role="alert" className="text-danger">Não foi possível concluir. Tenta novamente.</p> : null}
      </div>

      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent className="rounded-xl p-6" ariaLabelledby="delete-profile-title" ariaDescribedby="delete-profile-description">
          <button
            type="button"
            aria-label="Fechar"
            onClick={() => setConfirmDelete(false)}
            className="ml-auto flex size-11 items-center justify-center rounded-lg text-[#525252] hover:bg-[#f3f5f7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand transition-colors duration-150 ease-out"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
          <DialogHeader className="text-left">
            <h2 id="delete-profile-title" className="text-xl font-bold text-navy">Apagar o perfil?</h2>
            <p id="delete-profile-description" className="text-sm leading-6 text-[#525252]">
              Apagamos o perfil, as vagas e as empresas recomendadas. As oportunidades guardadas ficam na tua conta.
            </p>
          </DialogHeader>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setConfirmDelete(false)}>Cancelar</Button>
            <Button type="button" variant="destructive" disabled={remove.isPending} onClick={() => remove.mutate(undefined, { onSuccess: () => setConfirmDelete(false) })}>
              {remove.isPending ? 'A apagar…' : 'Apagar perfil'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </details>
  )
}
