import { Compass, MessageSquareText, Star, UserRound, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { type Mentor } from '@/features/public/mentorship/api'
import { MentorAvatar } from '@/features/public/mentorship/components/MentorAvatar'
import { MentorBooking } from '@/features/public/mentorship/components/MentorBooking'
import { SimilarMentors } from '@/features/public/mentorship/components/SimilarMentors'
import { formatMentorRating, mentorTopics } from '@/features/public/mentorship/presentation'

export function MentorProfile({ mentor, candidates, backLink }: { mentor: Mentor; candidates: Mentor[]; backLink: ReactNode }) {
  const topics = mentorTopics(mentor.expertise)
  const reviews = mentor.reviews ?? []
  const hasBio = Boolean(mentor.bio.trim())
  const sections = [
    ...(hasBio ? [{ id: 'sobre', label: 'Sobre' }] : []),
    ...(topics.length ? [{ id: 'areas-de-mentoria', label: 'Áreas de mentoria' }] : []),
    ...(reviews.length ? [{ id: 'avaliacoes', label: 'Avaliações' }] : []),
  ]

  return (
    <>
      <div className="mx-auto max-w-6xl px-5 pt-4 sm:px-6 sm:pt-6">{backLink}</div>
      <header className="mx-auto max-w-6xl px-5 pt-3 sm:px-6">
        <div className="relative isolate overflow-hidden rounded-2xl bg-info px-5 py-8 sm:px-10 sm:py-10">
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-48 bg-[url('/hero/Patterns%202.png')] bg-contain bg-right-bottom bg-no-repeat brightness-0 opacity-5 sm:block" />
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
            <MentorAvatar name={mentor.name} src={mentor.avatar_url} eager className="size-24 border-4 border-white text-3xl sm:size-32 sm:text-4xl" />
            <div className="min-w-0">
              <h1 className="wrap-anywhere text-3xl font-bold leading-tight tracking-tight text-navy sm:text-4xl">{mentor.name}</h1>
              <p className="mt-2 text-base leading-6 text-[#525252] sm:text-lg">{mentor.headline}</p>
              {(mentor.rating || mentor.sessions_count !== undefined) ? (
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-navy">
                  {mentor.rating ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Star aria-hidden="true" className="size-4 fill-[#9a5a00] text-[#9a5a00]" />
                      <span className="sr-only">Avaliação</span><strong>{formatMentorRating(mentor.rating)}</strong><span className="sr-only">de 5</span>
                    </span>
                  ) : null}
                  {mentor.sessions_count !== undefined && (
                    <span>{mentor.sessions_count} {mentor.sessions_count === 1 ? 'sessão' : 'sessões'}</span>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-5 pb-12 pt-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-6 lg:py-12">
        <MentorBooking mentor={mentor} />

        <article className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          {sections.length > 0 && (
            <nav aria-label="Secções do perfil" className="flex flex-wrap gap-x-5 border-b border-[var(--surface-border)]">
              {sections.map(({ id, label }) => (
                <a key={id} href={`#${id}`} className="inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-brand underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">{label}</a>
              ))}
            </nav>
          )}
          {hasBio && (
            <ProfileSection id="sobre" title="Sobre" icon={UserRound}>
              <p className="max-w-prose whitespace-pre-line leading-7 text-[#525252]">{mentor.bio}</p>
            </ProfileSection>
          )}
          {topics.length > 0 && (
            <ProfileSection id="areas-de-mentoria" title="Áreas de mentoria" icon={Compass}>
              <ul className="flex flex-wrap gap-2 text-sm text-navy">
                {topics.map((topic) => <li key={topic} className="rounded-md bg-info px-3 py-2">{topic}</li>)}
              </ul>
            </ProfileSection>
          )}
          {reviews.length > 0 && (
            <ProfileSection id="avaliacoes" title="Avaliações" icon={MessageSquareText}>
              <ul className="divide-y divide-[var(--surface-border)]">
                {reviews.map((review) => (
                  <li key={review.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <p className="font-semibold text-navy">{review.author}</p>
                      <p className="flex items-center gap-1 text-sm text-[#525252]">
                        <Star aria-hidden="true" className="size-4 fill-[#9a5a00] text-[#9a5a00]" />
                        <span>{review.rating}<span className="sr-only"> de 5 estrelas</span></span>
                      </p>
                    </div>
                    <p className="mt-2 leading-7 text-[#525252]">{review.comment}</p>
                  </li>
                ))}
              </ul>
            </ProfileSection>
          )}
        </article>

        <SimilarMentors mentor={mentor} candidates={candidates} />
      </div>
    </>
  )
}

function ProfileSection({ id, title, icon: Icon, children }: { id: string; title: string; icon: LucideIcon; children: ReactNode }) {
  return (
    <section className="border-b border-[var(--surface-border)] py-8 last:border-0" aria-labelledby={id}>
      <h2 id={id} tabIndex={-1} className="mb-4 flex scroll-mt-24 items-center gap-2 text-xl font-bold text-navy"><Icon className="size-5 shrink-0 text-brand" aria-hidden="true" />{title}</h2>
      {children}
    </section>
  )
}
