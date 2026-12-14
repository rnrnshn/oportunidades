import { useState } from 'react'

import { cn } from '@/lib/utils'

const COMPANY_LOGOS: ReadonlyMap<string, string> = new Map([
  ['bci', 'bci.svg'],
  ['cervejas de moçambique', 'cdm.svg'],
  ['millennium bim', 'millennium-bim-wordmark.svg'],
  ['movitel', 'movitel.svg'],
  ['paytek', 'paytek.png'],
  ['prodata', 'prodata.svg'],
  ['standard bank', 'standard.svg'],
  ['ux', 'ux.png'],
  ['vodacom moçambique', 'vodacom.svg'],
])

interface CompanyLogoProps {
  name: string
  src?: string | null
  className?: string
}

export function CompanyLogo({ name, src, className }: CompanyLogoProps) {
  const [failed, setFailed] = useState<string[]>([])
  const supplied = src?.trim()
  const localAsset = COMPANY_LOGOS.get(name.trim().replace(/\s+/g, ' ').toLowerCase())
  const local = localAsset ? `/recommendations/companies/${localAsset}` : undefined
  const candidates = [supplied && /^(https?:\/\/|\/(?![\/\\]))/i.test(supplied) ? supplied : undefined, local]
  const image = candidates.find((candidate) => candidate && !failed.includes(candidate))

  return (
    <span className={cn('grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg border border-[var(--listing-border)] bg-white', className)} aria-hidden="true">
      {image ? (
        <img key={image} src={image} alt="" width={64} height={64} loading="lazy" referrerPolicy="no-referrer" className="size-full object-contain p-1.5" onError={() => setFailed((previous) => [...previous, image])} />
      ) : (
        <img src="/logo-mobile.png" alt="" width={171} height={195} loading="lazy" className="size-full object-contain p-[22%] opacity-30 brightness-0" />
      )}
    </span>
  )
}
