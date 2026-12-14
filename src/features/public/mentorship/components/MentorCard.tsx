import { Link } from '@tanstack/react-router'
import { ArrowRight, CalendarClock, Star } from 'lucide-react'

import { Card, cardLinkClass, interactiveCardClass, listingSurfaceClass } from '@/components/ui/card'
import type { Mentor } from '@/features/public/mentorship/api'
import { MentorAvatar } from '@/features/public/mentorship/components/MentorAvatar'
import { formatMentorRating, mentorTopics } from '@/features/public/mentorship/presentation'

export function MentorCard({ mentor }: { mentor: Mentor }) {
  const topics = mentorTopics(mentor.expertise)

  return (
    <Card className={`h-full gap-4 p-5 ${listingSurfaceClass} ${interactiveCardClass}`}>
      <div className="flex items-center gap-4">
        <MentorAvatar name={mentor.name} src={mentor.avatar_url} className="size-16 text-xl md:size-20" />
        <div className="min-w-0">
          <h3 className="text-lg font-bold leading-tight text-navy">{mentor.name}</h3>
          <p className="mt-1 text-sm leading-5 text-[#525252]">{mentor.headline}</p>
          {mentor.rating ? (
            <p className="mt-2 flex items-center gap-1.5 text-sm text-navy">
              <Star className="size-4 fill-[#9a5a00] text-[#9a5a00]" aria-hidden="true" />
              <span><span className="sr-only">Avaliação </span>{formatMentorRating(mentor.rating)}<span className="sr-only"> de 5</span></span>
            </p>
          ) : null}
        </div>
      </div>
      {topics.length > 0 && (
        <ul aria-label="Áreas de mentoria" className="flex flex-wrap gap-2 text-sm text-navy">
          {topics.slice(0, 3).map((topic) => <li key={topic} className="rounded-md bg-info px-2.5 py-1">{topic}</li>)}
        </ul>
      )}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        {mentor.availability && (
          <p className="flex items-center gap-1.5 text-sm text-[#525252]">
            <CalendarClock className="size-4 shrink-0 text-brand" aria-hidden="true" />
            {mentor.availability}
          </p>
        )}
        <Link to="/mentoria/$slug" params={{ slug: mentor.id }} aria-label={`Ver perfil de ${mentor.name}`} className={`${cardLinkClass} ml-auto inline-flex min-h-11 items-center gap-2 rounded text-sm font-semibold text-brand underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue`}>
          Ver perfil <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </Card>
  )
}
