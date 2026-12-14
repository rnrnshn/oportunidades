import SiteFooter from '@/components/SiteFooter'
import { CONTACT_EMAIL } from '@/lib/site'
import { Button } from '@/components/ui/button'
import { Link } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'

const steps = [
  {
    title: 'Pesquisa no catálogo',
    description:
      'Pesquisa cursos, bolsas, estágios ou empregos por palavra-chave.',
  },
  {
    title: 'Consulta os requisitos',
    description:
      'Abre o anúncio para consultar os documentos pedidos e a data-limite.',
  },
  {
    title: 'Segue as instruções de candidatura',
    description:
      'Consulta no anúncio como enviar a candidatura à entidade responsável.',
  },
]

export function PublicAboutPage() {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <main className="overflow-hidden bg-white text-[#262626]">
      <HeroBanner />
      <IntroSection headingRef={headingRef} />
      <VisionSection />
      <JourneySection />
      <HighlightsSection />
      <PartnersSection />
      <JoinSection />
      <SiteFooter />
    </main>
  )
}

function HeroBanner() {
  return (
    <section aria-label="Celebração de finalistas" className="bg-white">
      <img
        src="/about/figma-image-4.png"
        alt="Finalistas reunidos numa cerimónia de graduação"
        width={1024}
        height={530}
        className="h-48 w-full object-cover object-center sm:h-64 lg:h-[332px]"
      />
    </section>
  )
}

function BrandMark() {
  return (
    <div className="flex items-center gap-2 text-brand">
      <img src="/logo-icon.png" alt="" width={26} height={30} className="h-7 w-auto" />
      <span className="text-sm font-bold tracking-tight">Oportunidades.</span>
    </div>
  )
}

function IntroSection({ headingRef }: { headingRef: React.RefObject<HTMLHeadingElement | null> }) {
  return (
    <section id="about" aria-labelledby="about-heading" className="scroll-mt-24 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-6 md:grid-cols-2 md:items-center md:gap-12 lg:px-0 lg:py-[70px]">
        <div className="max-w-xl">
          <BrandMark />
          <h1
            id="about-heading"
            ref={headingRef}
            tabIndex={-1}
            className="text-2xl md:text-4xl mt-7 text-balance font-semibold leading-tight text-[#262626] outline-none"
          >
            Sobre a Oportunidades
          </h1>
          <p className="mt-5 text-base leading-7 text-[#525252]">
            A Oportunidades reúne informação sobre cursos, bolsas, estágios e empregos para estudantes e jovens profissionais em Moçambique.
          </p>

          <div className="mt-7 border-l-2 border-[#d6e7ff] pl-5">
            <h2 className="text-lg font-semibold text-[#262626]">A nossa história</h2>
            <p className="mt-3 text-base leading-7 text-[#525252]">
              Criámos o catálogo para reduzir o tempo que os candidatos passam a procurar informação em sites diferentes.
            </p>
          </div>
        </div>

        <img
          src="/about/figma-image-5.jpeg"
          alt="Jovem finalista sentado no campus após a graduação"
          width={1365}
          height={2048}
          loading="lazy"
          className="h-[360px] w-full rounded-xl object-cover object-[center_63%] shadow-sm sm:h-[440px] md:h-[405px]"
        />
      </div>
    </section>
  )
}

function VisionSection() {
  const principles = [
    {
      title: 'Visão',
      description:
        'Facilitar a procura de informação sobre estudos e trabalho em Moçambique.',
    },
    {
      title: 'Missão',
      description:
        'Reunir anúncios, contactos e instruções de candidatura.',
    },
    {
      title: 'Propósito social',
      description:
        'Ajudar quem tem dificuldade em encontrar informação para se candidatar.',
    },
  ]

  return (
    <section id="principles" aria-labelledby="principles-heading" className="scroll-mt-24 bg-white pb-14 lg:pb-[70px]">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 sm:px-6 md:grid-cols-2 md:items-center md:gap-12 lg:px-0">
        <img
          src="/about/figma-image-5.jpeg"
          alt="Finalista sorridente com traje académico"
          width={1365}
          height={2048}
          loading="lazy"
          className="h-[360px] w-full rounded-xl object-cover object-[center_58%] shadow-sm sm:h-[405px]"
        />

        <div>
          <h2 id="principles-heading" className="sr-only">
            Visão, missão e propósito social
          </h2>
          <dl className="space-y-7">
            {principles.map((principle) => (
              <div key={principle.title}>
                <dt className="text-lg font-semibold text-[#262626]">{principle.title}</dt>
                <dd className="mt-3 text-base leading-7 text-[#525252]">
                  {principle.description}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

function JourneySection() {
  return (
    <section id="journey" aria-labelledby="journey-heading" className="relative scroll-mt-24 overflow-hidden bg-[#fff6e7] py-12 lg:py-16">
      <div className="pointer-events-none absolute inset-x-[-12%] bottom-[-110px] h-40 -rotate-2 bg-white" aria-hidden="true" />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-6 lg:px-0">
        <h2 id="journey-heading" className="text-2xl font-semibold text-[#262626]">
          Como usar o catálogo
        </h2>

        <ol className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-5 md:grid md:grid-cols-3 md:overflow-visible md:pb-0">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="relative min-w-[82vw] snap-center overflow-hidden rounded-xl border border-[#e8e8e8] bg-white p-6 sm:min-w-[360px] md:min-w-0 md:p-8"
            >
              <div className="mb-8 flex items-center gap-4" aria-hidden="true">
                <span className="h-5 w-5 shrink-0 rounded-full border-2 border-[#6b6b6b] bg-white" />
                <span className="h-px flex-1 border-t border-dashed border-[#ababab]" />
              </div>
              <h3 className="relative z-10 text-lg font-semibold text-[#262626]">{step.title}</h3>
              <p className="relative z-10 mt-3 text-base leading-7 text-[#525252]">{step.description}</p>
              <span className="pointer-events-none absolute bottom-0 right-5 text-[7rem] font-black leading-none text-[#262626]/[0.045]" aria-hidden="true">
                {index + 1}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function HighlightsSection() {
  return (
    <section id="impact" aria-labelledby="highlights-heading" className="scroll-mt-24 bg-white py-14 lg:py-16">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-0">
        <h2 id="highlights-heading" className="text-2xl font-semibold text-[#262626]">
          Antes de te candidatares
        </h2>
        <p className="mt-3 text-base leading-7 text-[#525252]">
          Confirma os requisitos e o prazo no anúncio da entidade responsável.
        </p>

      </div>
    </section>
  )
}

function PartnersSection() {
  return (
    <section id="partners" aria-labelledby="partners-heading" className="scroll-mt-24 bg-white pb-14 lg:pb-16">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-0">
        <div className="rounded-2xl bg-[#f5f7fb] p-6 sm:p-8">
          <h2 id="partners-heading" className="text-2xl font-semibold text-[#262626]">
            Parcerias
          </h2>
          <p className="mt-3 max-w-3xl text-base leading-7 text-[#525252]">
            As universidades e organizações interessadas em divulgar oportunidades podem contactar a nossa equipa.
          </p>
          <a href={`mailto:${CONTACT_EMAIL}`} className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-brand underline">Contactar a equipa</a>
        </div>
      </div>
    </section>
  )
}

function JoinSection() {
  return (
    <section aria-labelledby="join-heading" className="bg-white pb-16">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-0">
        <div className="grid overflow-hidden rounded-2xl border border-[#dcdcdc] bg-white md:grid-cols-2 md:items-stretch">
          <img
            src="/about/figma-image-4.png"
            alt="Grupo de finalistas numa cerimónia de graduação"
            width={1024}
            height={530}
            loading="lazy"
            className="h-52 w-full object-cover md:h-full"
          />
          <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-12">
            <h2 id="join-heading" className="text-2xl font-semibold text-[#0049af]">
              Oportunidades académicas
            </h2>
            <Button asChild className="mt-6 h-12 w-fit rounded-xl bg-brand-blue px-6 text-base font-semibold text-white hover:bg-[#00398b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">
              <Link to="/oportunidades">Ver oportunidades académicas</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
