import { ChevronDown, type LucideIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { CompanyLogo } from '@/features/public/opportunities/components/CompanyLogo'
import { cn } from '@/lib/utils'

const ACTION_FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue focus-visible:ring-0'

export function ProgressAvatar({ displayName, avatarUrl, icon: Icon }: {
  displayName?: string
  avatarUrl?: string
  icon: LucideIcon
}) {
  const [failedAvatar, setFailedAvatar] = useState<string>()
  const names = displayName?.trim().split(/\s+/)
  const initials = names?.map((name) => Array.from(name)[0]).filter(Boolean)
  const avatarText = initials?.length ? [initials[0], initials.length > 1 ? initials[initials.length - 1] : ''].join('').toLocaleUpperCase('pt-MZ') : ''

  return (
    <span aria-hidden="true" className="grid size-16 place-items-center overflow-hidden rounded-full bg-brand-blue-tint text-brand-blue">
      {avatarUrl && failedAvatar !== avatarUrl ? (
        <img src={avatarUrl} alt="" width={64} height={64} className="size-full object-cover" onError={() => setFailedAvatar(avatarUrl)} />
      ) : avatarText ? (
        <span className="text-2xl font-semibold">{avatarText}</span>
      ) : <Icon className="size-7" />}
    </span>
  )
}

export function ElapsedTime({ startedAt }: { startedAt: number }) {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    const update = () => setSeconds(Math.max(0, Math.floor((Date.now() - startedAt) / 1000)))
    update()
    const interval = window.setInterval(update, 1_000)
    return () => window.clearInterval(interval)
  }, [startedAt])

  const minutes = Math.floor(seconds / 60)
  const secondsPart = String(seconds % 60).padStart(2, '0')

  return (
    <p className="mt-1 text-sm tabular-nums text-[#525252]">
      <span className="sr-only">Tempo decorrido: </span>
      <time dateTime={`PT${seconds}S`}>{minutes}:{secondsPart}</time>
    </p>
  )
}

export function ProfileHighlights({ highlights }: { highlights: readonly string[] }) {
  const [preview, ...rest] = highlights
  return (
    <div className="mt-2 text-[#525252]">
      <p className="wrap-anywhere">{preview}</p>
      {rest.length > 0 && <details className="group">
        <summary className={cn('inline-flex min-h-11 cursor-pointer list-none items-center gap-1 rounded-md px-2 text-sm font-semibold text-brand-blue [&::-webkit-details-marker]:hidden', ACTION_FOCUS)}>
          <span className="group-open:hidden">Ler mais</span>
          <span className="hidden group-open:inline">Ler menos</span>
          <ChevronDown aria-hidden="true" className="size-4 group-open:rotate-180" />
        </summary>
        <ul className="mx-auto mt-2 max-w-sm list-disc space-y-2 ps-5 text-start text-sm">
          {rest.map((highlight, index) => <li key={`${index}-${highlight}`} className="wrap-anywhere">{highlight}</li>)}
        </ul>
      </details>}
    </div>
  )
}

export function CompanyLabel({ company, logo }: { company: string; logo?: string }) {
  return (
    <p className="mt-1 flex items-center gap-2 wrap-anywhere text-sm text-[#525252]">
      <CompanyLogo name={company} src={logo} className="size-6 rounded-sm [&>img]:p-0.5" />
      <span>Última consultada: {company}</span>
    </p>
  )
}
