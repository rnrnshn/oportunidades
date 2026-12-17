import { useRef, useState } from 'react'
import { ArrowRight, CalendarClock, MessageCircle, Phone, UserRound, Video } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { listingSurfaceClass } from '@/components/ui/card'
import type { Mentor } from '@/features/public/mentorship/api'
import { MentorRequestDialog } from '@/features/public/mentorship/components/MentorRequestDialog'

const CHANNEL_ICONS = {
  'google meet': { icon: Video, color: 'text-brand' },
  whatsapp: { icon: Phone, color: 'text-[#176b3a]' },
} as const

export function MentorBooking({ mentor }: { mentor: Mentor }) {
  const slots = mentor.availability_slots ?? []
  const [request, setRequest] = useState<{ preferredSlot?: string }>()
  const triggerRef = useRef<HTMLButtonElement>(null)

  function openRequest(trigger: HTMLButtonElement, preferredSlot?: string) {
    triggerRef.current = trigger
    setRequest({ preferredSlot })
  }

  function closeRequest() {
    setRequest(undefined)
    window.requestAnimationFrame(() => triggerRef.current?.focus())
  }

  return (
    <aside aria-labelledby="mentor-booking" className={`h-fit p-5 sm:p-6 lg:col-start-2 lg:row-start-1 ${listingSurfaceClass}`}>
      <h2 id="mentor-booking" className="flex items-center gap-2 text-xl font-bold text-navy">
        <UserRound className="size-5 shrink-0 text-brand" aria-hidden="true" /> Sessão individual
      </h2>
      {mentor.availability && (
        <p className="mt-3 flex items-center gap-2 text-sm font-medium text-navy">
          <CalendarClock aria-hidden="true" className="size-4 shrink-0 text-brand" />
          {mentor.availability}
        </p>
      )}
      {slots.length > 0 && (
        <div className="mt-5">
          <h3 className="text-sm font-semibold text-navy">Horários disponíveis</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {slots.map((slot) => (
              <li key={slot}>
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={(event) => openRequest(event.currentTarget, slot)}
                  className="inline-flex min-h-11 items-center rounded-lg border border-[var(--listing-field-border)] px-3 py-2 text-sm font-medium text-navy hover:border-brand-blue hover:bg-[var(--bg-info)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                >
                  {slot}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {!!mentor.formats?.length && (
        <ul aria-label="Canais de conversa" className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm text-[#525252]">
          {mentor.formats.map((channel) => {
            const key = channel.trim().toLowerCase()
            const { icon: Icon, color } = key === 'google meet' || key === 'whatsapp'
              ? CHANNEL_ICONS[key]
              : { icon: MessageCircle, color: 'text-brand' }
            return <li key={channel} className="inline-flex items-center gap-1.5"><Icon aria-hidden="true" className={`size-4 shrink-0 ${color}`} />{channel}</li>
          })}
        </ul>
      )}
      <Button type="button" aria-haspopup="dialog" onClick={(event) => openRequest(event.currentTarget)} className="mt-5 w-full">
        Pedir sessão <ArrowRight aria-hidden="true" />
      </Button>
      <p className="mt-3 text-xs leading-5 text-[#525252]">A sessão é combinada com o mentor e decorre fora da plataforma.</p>
      {request && <MentorRequestDialog mentor={mentor} preferredSlot={request.preferredSlot} onClose={closeRequest} />}
    </aside>
  )
}
