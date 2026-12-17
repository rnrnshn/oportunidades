import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'

export function FilterDisclosure({ title, children, defaultOpen = false }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  return <details open={defaultOpen} className="group">
    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 font-semibold text-[#262626] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand [&::-webkit-details-marker]:hidden">
      {title}<ChevronDown className="size-4 shrink-0 motion-safe:transition-transform duration-200 ease-out group-open:rotate-180" aria-hidden="true" />
    </summary>
    <div className="grid gap-4 pb-4">{children}</div>
  </details>
}
