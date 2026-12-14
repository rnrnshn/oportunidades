import type { ReactNode } from 'react'

import { listingSurfaceClass } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export const filterOptionClass =
  "flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-1 text-sm hover:bg-canvas-soft"

type FilterPanelProps = {
  children: ReactNode
  activeCount: number
  onClear: () => void
  className?: string
  divided?: boolean
}

export function FilterPanel({ children, activeCount, onClear, className, divided = true }: FilterPanelProps) {
  return (
    <section className={cn(listingSurfaceClass, 'px-4 py-2', className)}>
      <div className={divided ? "divide-y divide-[var(--listing-border)]" : "space-y-2"}>{children}</div>
      <button
        type="button"
        onClick={onClear}
        className="mt-2 min-h-11 w-full rounded-lg px-2 text-sm font-medium text-[#b42318] hover:bg-[#fff2f0] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0049af] transition-colors duration-150 ease-out"
      >
        Limpar filtros ({activeCount})
      </button>
    </section>
  )
}
