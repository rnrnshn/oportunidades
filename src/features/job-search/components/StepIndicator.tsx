import { Check } from 'lucide-react'

import { cn } from '@/lib/utils'

export type Step = 1 | 2 | 3 | 4

const STEPS: { step: Step; label: string }[] = [
  { step: 1, label: 'Conta' },
  { step: 2, label: 'Condições' },
  { step: 3, label: 'Perfil' },
  { step: 4, label: 'Vagas' },
]

export function StepIndicator({ current }: { current: Step }) {
  return (
    <ol aria-label="Passos" className="flex items-center gap-2 text-xs font-semibold sm:gap-3 sm:text-sm">
      {STEPS.map(({ step, label }, index) => {
        const done = step < current
        const active = step === current
        return (
          <li key={step} className="flex items-center gap-2 sm:gap-3" aria-current={active ? 'step' : undefined}>
            <span
              className={cn(
                'flex size-7 shrink-0 items-center justify-center rounded-full border text-xs',
                done && 'border-brand bg-brand text-white',
                active && 'border-brand bg-[#e6f0ff] text-brand',
                !done && !active && 'border-[#8b8b8b] text-[#525252]',
              )}
            >
              {done ? <Check className="size-4" aria-hidden="true" /> : step}
            </span>
            <span className={cn(active ? 'text-navy' : 'text-[#525252]', !active && 'max-sm:sr-only')}>
              {label}
              {done ? <span className="sr-only"> (concluído)</span> : null}
            </span>
            {index < STEPS.length - 1 ? <span aria-hidden="true" className="h-px w-4 bg-[#d7dce3] sm:w-8" /> : null}
          </li>
        )
      })}
    </ol>
  )
}
