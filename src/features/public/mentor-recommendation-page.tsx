import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import SiteFooter from '@/components/SiteFooter'
import { Button } from '@/components/ui/button'
import { ListingError } from '@/components/ui/listing-state'
import { getMentors } from '@/features/public/mentorship/api'

const TOPICS = [
  { label: 'Início de carreira', value: 'carreira' },
  { label: 'Tecnologia', value: 'tecnologia' },
  { label: 'Marketing', value: 'marketing' },
  { label: 'Bolsas e candidaturas', value: 'bolsas' },
] as const

export function MentorRecommendationPage() {
  const [topic, setTopic] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => { headingRef.current?.focus() }, [submitted])
  const { data: mentors = [], isPending, isError, refetch } = useQuery({
    queryKey: ['mentors'],
    queryFn: getMentors,
    enabled: submitted,
  })
  const results = mentors.filter(({ expertise }) => expertise.toLocaleLowerCase().includes(topic))

  return (
    <main className="bg-white text-navy">
      <div className="mx-auto min-h-[70vh] max-w-3xl px-5 py-8 sm:px-6 md:py-12">
        <Link to="/mentoria" className="inline-flex min-h-11 items-center gap-2 font-semibold text-brand hover:underline"><ArrowLeft className="size-4" aria-hidden="true" />Voltar à mentoria</Link>
        {!submitted ? (
          <form className="mt-6" onSubmit={(event) => { event.preventDefault(); setSubmitted(true) }}>
            <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-bold tracking-tight">Filtrar mentores por tema</h1>
            <fieldset className="mt-8">
              <legend className="text-lg font-bold">Em que precisas de ajuda?</legend>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {TOPICS.map(({ label, value }) => (
                  <label key={value} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-[#767676] px-4 py-3 font-medium has-checked:border-brand has-checked:bg-[#edf4ff]">
                    <input type="radio" name="topic" value={value} checked={value === topic} onChange={() => setTopic(value)} className="size-5 accent-brand" required />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
            <Button type="submit" disabled={!topic} className="mt-8 bg-brand text-white hover:bg-brand-dark">Ver mentores <ArrowRight className="size-4" aria-hidden="true" /></Button>
          </form>
        ) : (
          <section className="mt-6" aria-labelledby="mentor-matches">
            <h1 id="mentor-matches" tabIndex={-1} ref={headingRef} className="text-3xl font-bold tracking-tight">Mentores em {TOPICS.find(({ value }) => value === topic)?.label.toLocaleLowerCase()}</h1>
            {isPending ? (
              <p role="status" className="mt-6 text-[#525252]">A carregar mentores…</p>
            ) : isError ? (
              <div className="mt-6"><ListingError onRetry={() => void refetch()} /></div>
            ) : results.length === 0 ? (
              <p className="mt-6 text-[#525252]">Ainda não há mentores neste tema. Experimenta outro.</p>
            ) : (
              <ul className="mt-8 divide-y divide-[#d7dce3] border-y border-[#d7dce3]">
                {results.map((mentor) => (
                  <li key={mentor.id}>
                    <Link to="/mentoria/$slug" params={{ slug: mentor.id }} className="group flex min-h-24 items-center justify-between gap-4 py-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
                      <span><span className="block font-bold">{mentor.name}</span><span className="mt-1 block text-sm text-[#525252]">{mentor.headline}</span></span>
                      <ArrowRight className="size-5 shrink-0 text-brand motion-safe:transition-transform motion-safe:group-hover:translate-x-1" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Button type="button" variant="outline" onClick={() => setSubmitted(false)} className="mt-6">Escolher outro tema</Button>
          </section>
        )}
      </div>
      <SiteFooter />
    </main>
  )
}
