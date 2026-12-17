import { LoaderCircle, Search } from 'lucide-react'

import { cn } from '@/lib/utils'

export function SearchProgress({ receivingResults }: { receivingResults: boolean }) {
  return (
    <div role="status" className="flex min-h-56 flex-col items-center justify-center rounded-xl border border-[var(--listing-border)] bg-white px-5 py-8 text-center">
      <div className="relative grid size-16 place-items-center text-brand-blue" aria-hidden="true">
        <LoaderCircle className="absolute inset-0 size-full motion-safe:animate-spin" strokeWidth={1.5} />
        <Search className="size-6" />
      </div>
      <p className="mt-4 text-base font-semibold text-navy">{receivingResults ? 'A carregar as recomendações' : 'A procurar oportunidades para ti'}</p>
      <p className="mt-1 text-sm leading-6 text-[#525252]">
        {receivingResults ? 'A obter os resultados da tua pesquisa.' : 'Estamos a comparar o teu perfil com as vagas publicadas. Pode demorar até um minuto.'}
      </p>
      <div aria-hidden="true" className="mt-5 flex gap-1.5">
        <span className={cn('h-1 w-8 rounded-full bg-brand-blue', !receivingResults && 'motion-safe:animate-pulse')} />
        <span className={cn('h-1 w-8 rounded-full', receivingResults ? 'bg-brand-blue motion-safe:animate-pulse' : 'bg-brand-blue-tint')} />
      </div>
    </div>
  )
}
