import { Quote } from 'lucide-react'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import type { CandidateTestimonial } from './testimonials'

const CAROUSEL_OPTIONS = {
  align: 'start',
  breakpoints: { '(prefers-reduced-motion: reduce)': { duration: 0 } },
} as const

const CONTROL_CLASS = 'static size-11 translate-y-0 rounded-full border-neutral-300 text-brand-blue shadow-none hover:bg-brand-blue-tint/40 hover:text-brand-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue'

interface JobMatchTestimonialsProps {
  testimonials: readonly CandidateTestimonial[]
}

export function JobMatchTestimonials({ testimonials }: JobMatchTestimonialsProps) {
  if (testimonials.length === 0) return null

  return (
    <section aria-labelledby="candidate-testimonials-title" className="mx-auto mt-12 max-w-5xl px-5 sm:mt-16 sm:px-6">
      <h2 id="candidate-testimonials-title" className="text-2xl font-semibold tracking-tight text-navy sm:text-4xl">
        O que dizem os candidatos
      </h2>
      <Carousel aria-label="Depoimentos de candidatos" aria-roledescription="carrossel" opts={CAROUSEL_OPTIONS} className="mt-6 sm:mt-8">
        <CarouselContent id="candidate-testimonials" className="-ml-4 sm:-ml-6">
          {testimonials.map(({ id, quote, author, context }) => (
            <CarouselItem key={id} aria-roledescription="depoimento" className="pl-4 sm:pl-6 md:basis-1/2">
              <figure className="flex h-full flex-col rounded-xl bg-brand-blue-tint/25 p-6 sm:p-8">
                <Quote aria-hidden="true" className="size-7 text-brand-blue" />
                <blockquote className="mt-4 grow wrap-anywhere leading-relaxed text-navy">
                  <p>«{quote}»</p>
                </blockquote>
                <figcaption className="mt-6 wrap-anywhere text-navy">
                  <p className="font-semibold">{author}</p>
                  {context && <p className="mt-1 text-sm text-[#525252]">{context}</p>}
                </figcaption>
              </figure>
            </CarouselItem>
          ))}
        </CarouselContent>
        {testimonials.length > 1 && (
          <div className={testimonials.length === 2 ? 'mt-4 flex justify-end gap-2 md:hidden' : 'mt-4 flex justify-end gap-2'}>
            <CarouselPrevious type="button" className={CONTROL_CLASS} aria-controls="candidate-testimonials" aria-label="Depoimento anterior" />
            <CarouselNext type="button" className={CONTROL_CLASS} aria-controls="candidate-testimonials" aria-label="Próximo depoimento" />
          </div>
        )}
      </Carousel>
    </section>
  )
}
