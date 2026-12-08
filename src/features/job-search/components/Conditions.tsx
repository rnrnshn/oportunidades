import { Link } from '@tanstack/react-router'
import { X } from 'lucide-react'

import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog'

// The recommendation conditions. They name version `version`; change CurrentConsentVersion in the API
// whenever this text changes.
export function ConditionsDialog({ open, onOpenChange, version }: { open: boolean; onOpenChange: (open: boolean) => void; version: string }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-xl p-6" ariaLabelledby="conditions-title" ariaDescribedby="conditions-list">
        <button
          type="button"
          aria-label="Fechar"
          onClick={() => onOpenChange(false)}
          className="ml-auto flex size-11 items-center justify-center rounded-lg text-[#525252] hover:bg-[#f3f5f7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand transition-colors duration-150 ease-out"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
        <DialogHeader className="text-left">
          <h2 id="conditions-title" className="text-xl font-bold text-navy">Condições das recomendações de emprego</h2>
        </DialogHeader>
        <ol id="conditions-list" className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6 text-[#525252]">
          <li>Ao aceitar estas condições, o Utilizador autoriza o Oportunidades a tratar os dados do seu perfil para lhe recomendar, quando as solicitar na plataforma, ofertas de emprego e entidades que publicaram ofertas recentes na sua área.</li>
          <li>Para comparar o perfil com as ofertas, os dados do perfil, sem o nome nem o endereço de correio electrónico, são transmitidos a um prestador de serviços de inteligência artificial que actua por conta e sob instruções do Oportunidades.</li>
          <li>O CV que o Utilizador submeter é processado pelo mesmo prestador apenas para preencher o formulário do perfil, e não é conservado depois disso.</li>
          <li>O Oportunidades regista a utilização das recomendações (pesquisas, ofertas abertas, guardadas e candidaturas iniciadas) para as melhorar e para apresentar números agregados, que não identificam o Utilizador.</li>
          <li>A autorização para empresas parceiras é opcional e independente destas condições.</li>
          <li>O Utilizador pode, a qualquer momento, na página do perfil, retirar o consentimento ou apagar o perfil e as recomendações. A retirada não afecta o tratamento já efectuado com base no consentimento anterior.</li>
        </ol>
        <p className="mt-3 text-sm text-[#525252]">
          Para mais informações, consulte a <Link to="/privacidade" className="font-semibold text-brand hover:underline">Política de Privacidade</Link>. Versão {version}.
        </p>
      </DialogContent>
    </Dialog>
  )
}

// The optional partner consent sentence. Change CurrentPartnerConsentVersion in the API when it changes.
export const PARTNER_CONSENT_TEXT =
  'Autorizo que empresas parceiras do Oportunidades vejam o meu perfil, me encontrem quando procuram candidatos e me contactem sobre vagas. Posso retirar esta autorização a qualquer momento.'
