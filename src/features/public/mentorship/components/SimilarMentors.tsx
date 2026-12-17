import { Link } from '@tanstack/react-router'
import { ArrowRight, UsersRound } from 'lucide-react'

import { listingSurfaceClass } from '@/components/ui/card'
import type { Mentor } from '@/features/public/mentorship/api'
import { MentorAvatar } from '@/features/public/mentorship/components/MentorAvatar'
import { mentorTopics } from '@/features/public/mentorship/presentation'

const normalizeTopic = (topic: string) => topic.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-MZ')

export function SimilarMentors({ mentor, candidates }: { mentor: Mentor; candidates: Mentor[] }) {
  const topics = new Set(mentorTopics(mentor.expertise).map(normalizeTopic))
  const others = candidates.filter((candidate) => candidate.id !== mentor.id)
  const similar = others
    .map((candidate) => ({
      candidate,
      shared: mentorTopics(candidate.expertise).filter((topic) => topics.has(normalizeTopic(topic))),
    }))
    .filter(({ shared }) => shared.length > 0)
    .sort((a, b) => b.shared.length - a.shared.length)
  const profiles = (similar.length ? similar : others.map((candidate) => ({ candidate, shared: [] }))).slice(0, 3)
  if (!profiles.length) return null

  return (
    <aside aria-labelledby="similar-mentors" className={`h-fit p-5 sm:p-6 lg:col-start-2 lg:row-start-2 ${listingSurfaceClass}`}>
      <h2 id="similar-mentors" className="flex items-center gap-2 text-lg font-bold text-navy">
        <UsersRound className="size-5 shrink-0 text-brand" aria-hidden="true" />
        {similar.length ? 'Mentores semelhantes' : 'Outros mentores'}
      </h2>
      <ul className="mt-3 divide-y divide-[var(--surface-border)]">
        {profiles.map(({ candidate, shared }) => (
          <li key={candidate.id} className="py-3">
            <Link to="/mentoria/$slug" params={{ slug: candidate.id }} className="group flex min-h-11 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">
              <MentorAvatar name={candidate.name} src={candidate.avatar_url} className="size-12" />
              <span className="min-w-0 flex-1">
                <span className="block wrap-anywhere text-sm font-semibold text-navy group-hover:underline">{candidate.name}</span>
                <span className="mt-0.5 block text-sm leading-5 text-[#525252]">{candidate.headline}</span>
                {shared.length > 0 && <span className="mt-1 block text-xs leading-5 text-brand">{shared.join(' · ')}</span>}
              </span>
              <ArrowRight className="size-4 shrink-0 text-brand" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <Link to="/mentoria" className="inline-flex min-h-11 items-center rounded text-sm font-semibold text-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">Ver todos os mentores</Link>
    </aside>
  )
}
