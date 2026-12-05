import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog'
import { useGiveConsent } from '@/features/profile/api'
import { ApiError } from '@/lib/api-client'

interface ConsentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  version: string
}

// The conditions name version `version`; change CurrentConsentVersion in the API whenever this text changes.
export function ConsentDialog({ open, onOpenChange, version }: ConsentDialogProps) {
  const [accepted, setAccepted] = useState(false)
  const consent = useGiveConsent()

  function close() {
    onOpenChange(false)
    setAccepted(false)
    consent.reset()
  }

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? onOpenChange(true) : close())}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-xl p-6" ariaLabelledby="consent-title" ariaDescribedby="consent-conditions">
        <button
          type="button"
          aria-label="Fechar"
          onClick={close}
          className="ml-auto flex size-11 items-center justify-center rounded-lg text-[#525252] hover:bg-[#f3f5f7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand transition-colors duration-150 ease-out"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
        <DialogHeader className="text-left">
          <h2 id="consent-title" className="text-xl font-bold text-navy">Condições das recomendações de emprego</h2>
        </DialogHeader>
        <ol id="consent-conditions" className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6 text-[#525252]">
          <li>Ao dar o seu consentimento, o Utilizador autoriza o Oportunidades a tratar os dados do seu perfil com a finalidade de lhe recomendar ofertas de emprego quando o Utilizador as solicitar na plataforma.</li>
          <li>Para efeitos de comparação com as ofertas de emprego, os dados do perfil, com exclusão do nome e do endereço de correio electrónico, são transmitidos a um prestador de serviços de inteligência artificial que actua por conta e sob instruções do Oportunidades.</li>
          <li>Caso o Utilizador submeta o seu CV, este é processado pelo referido prestador exclusivamente para o preenchimento do formulário do perfil, não sendo conservado após esse processamento.</li>
          <li>O Utilizador pode, a qualquer momento e na página do perfil, retirar o consentimento ou eliminar o perfil e as recomendações, sem prejuízo da licitude do tratamento efectuado com base no consentimento anteriormente dado.</li>
        </ol>
        <p className="mt-3 text-sm text-[#525252]">
          Para mais informações, consulte a <Link to="/privacidade" className="font-semibold text-brand hover:underline">Política de Privacidade</Link>. Versão {version}.
        </p>
        <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium text-navy">
          <Checkbox checked={accepted} onCheckedChange={(value) => setAccepted(value === true)} />
          Li e aceito as condições acima e autorizo o tratamento dos meus dados para efeitos de recomendações de emprego.
        </label>
        {consent.isError ? (
          <p role="alert" className="mt-2 text-sm text-danger">
            {consent.error instanceof ApiError ? consent.error.message : 'Não foi possível guardar. Tente novamente.'}
          </p>
        ) : null}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button type="button" variant="outline" onClick={close}>Cancelar</Button>
          <Button type="button" disabled={!accepted || consent.isPending} onClick={() => consent.mutate(version, { onSuccess: close })}>
            {consent.isPending ? 'A guardar…' : 'Aceitar'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
