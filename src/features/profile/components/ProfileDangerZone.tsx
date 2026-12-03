import { useState } from 'react'
import { X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog'
import { useDeleteProfile, useWithdrawConsent } from '@/features/profile/api'

interface ProfileDangerZoneProps {
  consentGiven: boolean
  profileExists: boolean
}

export function ProfileDangerZone({ consentGiven, profileExists }: ProfileDangerZoneProps) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const withdraw = useWithdrawConsent()
  const remove = useDeleteProfile()

  if (!consentGiven && !profileExists) return null

  return (
    <section aria-labelledby="profile-privacy-title" className="rounded-xl border border-[var(--surface-border)] bg-white p-5 sm:p-6">
      <h2 id="profile-privacy-title" className="text-lg font-bold text-navy">Privacidade</h2>
      <div className="mt-4 flex flex-wrap gap-3">
        {consentGiven ? (
          <Button type="button" variant="outline" disabled={withdraw.isPending} onClick={() => withdraw.mutate(undefined)}>
            {withdraw.isPending ? 'A retirar…' : 'Retirar consentimento'}
          </Button>
        ) : null}
        {profileExists ? (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-[#8a2c2c] hover:bg-[#fff1f1] transition-colors duration-150 ease-out"
          >
            Apagar o meu perfil
          </button>
        ) : null}
      </div>
      {withdraw.isSuccess ? <p role="status" className="mt-3 text-sm text-[#525252]">Consentimento retirado. As recomendações pararam.</p> : null}
      {withdraw.isError || remove.isError ? <p role="alert" className="mt-3 text-sm text-danger">Não foi possível concluir. Tenta novamente.</p> : null}

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="rounded-xl p-6" ariaLabelledby="delete-profile-title" ariaDescribedby="delete-profile-description">
          <button
            type="button"
            aria-label="Fechar"
            onClick={() => setConfirmOpen(false)}
            className="ml-auto flex size-11 items-center justify-center rounded-lg text-[#525252] hover:bg-[#f3f5f7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand transition-colors duration-150 ease-out"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
          <DialogHeader className="text-left">
            <h2 id="delete-profile-title" className="text-xl font-bold text-navy">Apagar o perfil?</h2>
            <p id="delete-profile-description" className="text-sm leading-6 text-[#525252]">
              Apagamos o perfil, as recomendações e os avisos de vagas. As oportunidades guardadas ficam na tua conta.
            </p>
          </DialogHeader>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setConfirmOpen(false)}>Cancelar</Button>
            <Button
              type="button"
              variant="destructive"
              disabled={remove.isPending}
              onClick={() => remove.mutate(undefined, { onSuccess: () => setConfirmOpen(false) })}
            >
              {remove.isPending ? 'A apagar…' : 'Apagar perfil'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  )
}
