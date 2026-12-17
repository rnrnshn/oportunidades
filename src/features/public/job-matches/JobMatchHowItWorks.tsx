import { cn } from '@/lib/utils'

const STEPS = [
  { title: 'Completa o teu perfil', text: 'Entra na tua conta e anexa o CV ou descreve a tua experiência.', iconPosition: 'left-0' },
  { title: 'Encontramos vagas compatíveis', text: 'Comparamos a tua experiência com os requisitos das vagas activas.', iconPosition: '-left-full' },
  { title: 'Vê as recomendações', text: 'Descobre por que cada vaga combina contigo e onde te podes candidatar.', iconPosition: '-left-[200%]' },
] as const

export function JobMatchHowItWorks() {
  return (
    <section aria-labelledby="match-how-title" className="mx-auto max-w-5xl px-5 pt-12 sm:px-6 sm:pt-16">
      <h2 id="match-how-title" className="text-center text-2xl font-semibold">Como funciona</h2>
      <ol className="mt-6 grid gap-6 md:grid-cols-3 md:gap-8">
        {STEPS.map(({ title, text, iconPosition }) => (
          <li key={title} className="mx-auto max-w-xs text-center">
            <div aria-hidden="true" className="relative mx-auto size-28 overflow-hidden">
              <img
                src="/recommendations/job-match-steps.png"
                alt=""
                width={2172}
                height={724}
                loading="lazy"
                className={cn('absolute top-0 h-full w-[300%] max-w-none', iconPosition)}
              />
            </div>
            <h3 className="mt-2 font-semibold">{title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-[#525252]">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
