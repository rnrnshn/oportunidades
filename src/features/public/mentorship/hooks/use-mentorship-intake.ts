import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'

import { applyToMentor, registerForMentorshipGroup } from '@/features/public/mentorship/api'
import { mentorshipIntakeFormSchema, type MentorshipIntakeFields } from '@/features/public/mentorship/schemas/intake'

export function useMentorshipIntake(groupId?: string) {
  const form = useForm<MentorshipIntakeFields>({
    resolver: zodResolver(mentorshipIntakeFormSchema(!groupId)),
    defaultValues: { name: '', email: '', expertise: '', experience: '' },
  })
  const mutation = useMutation({
    mutationFn: ({ name, email, expertise, experience }: MentorshipIntakeFields) => groupId
      ? registerForMentorshipGroup({ name, email, session_id: groupId })
      : applyToMentor({ name, email, expertise, experience }),
  })

  return { form, submit: form.handleSubmit((values) => mutation.mutate(values)), mutation }
}
