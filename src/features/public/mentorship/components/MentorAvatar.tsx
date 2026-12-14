import { useState } from 'react'
import { cn } from '@/lib/utils'

interface MentorAvatarProps {
  name: string
  src?: string
  className?: string
  eager?: boolean
}

export function MentorAvatar({ name, src, className, eager = false }: MentorAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string>()
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toLocaleUpperCase('pt-MZ')

  return (
    <span aria-hidden="true" className={cn('grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-[#d6e7ff] font-semibold text-brand', className)}>
      {src && src !== failedSrc ? (
        <img src={src} alt="" width={320} height={320} loading={eager ? 'eager' : 'lazy'} className="size-full object-cover" onError={() => setFailedSrc(src)} />
      ) : initials}
    </span>
  )
}
