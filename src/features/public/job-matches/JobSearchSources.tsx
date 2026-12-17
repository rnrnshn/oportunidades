import { cn } from '@/lib/utils'

import { LogoTicker } from './LogoTicker'

const JOB_PORTALS = [
  { name: 'Oportunidades', src: '/logo-mobile.png' },
  { name: 'Emprego.co.mz', src: '/recommendations/portals/emprego.svg' },
  { name: 'MMO Emprego', src: '/recommendations/portals/mmo-emprego.webp' },
  { name: 'O Emprego', src: '/recommendations/portals/o-emprego.png' },
  { name: 'Sovagas', src: '/recommendations/portals/sovagas.png' },
  { name: 'Trovagas', src: '/recommendations/portals/trovagas.png', className: 'brightness-0' },
  { name: 'Planet Vagas Moz', src: '/recommendations/portals/planet-vagas.png' },
  { name: 'Vagas SOS Mozambique', src: '/recommendations/portals/vagas-sos.png' },
] satisfies ReadonlyArray<{ name: string; src: string; className?: string }>

export function JobSearchSources() {
  return (
    <section aria-labelledby="job-portals-title" className="mx-auto mt-6 max-w-5xl text-center sm:mt-8">
      <h2 id="job-portals-title" className="mb-2 text-sm text-[#525252]">A pesquisa por CV usa apenas as vagas da Oportunidades.</h2>
      <LogoTicker>
        {JOB_PORTALS.map(({ name, src, className }) => (
          <li key={name} className="grid h-12 w-20 shrink-0 place-items-center">
            <img src={src} alt={name} width={80} height={36} className={cn('h-9 w-full object-contain grayscale opacity-80', className)} />
          </li>
        ))}
      </LogoTicker>
    </section>
  )
}
