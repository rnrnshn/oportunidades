import { useMutation } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'

import { useCurrentUser } from '@/features/auth/use-current-user'
import { requestMentorshipSession, type Mentor } from '@/features/public/mentorship/api'

const DEFAULT_CHANNELS = ['Google Meet', 'WhatsApp', 'Mensagens']

export function useMentorRequest(mentor: Mentor, preferredSlot?: string) {
  const { data: user, isLoading: userLoading } = useCurrentUser()
  const [message, setMessage] = useState('')
  const [channel, setChannel] = useState('')
  const [selectedSlot, setSelectedSlot] = useState<string>()
  const send = useMutation({ mutationFn: (text: string) => requestMentorshipSession(mentor.id, text) })
  const slots = mentor.availability_slots ?? []
  const channels = mentor.formats?.length ? mentor.formats : DEFAULT_CHANNELS
  const requestedSlot = selectedSlot ?? preferredSlot
  const slot = requestedSlot && slots.includes(requestedSlot) ? requestedSlot : ''

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!user || !message.trim() || send.isPending) return
    send.mutate([`Horário: ${slot || 'A combinar'}`, `Canal: ${channel || 'A combinar'}`, '', message.trim()].join('\n'))
  }

  return {
    user, userLoading, message, setMessage, channel, setChannel,
    slots, slot, setSlot: setSelectedSlot, channels, submit,
    isPending: send.isPending, isSuccess: send.isSuccess, error: send.error,
  }
}
