import { z } from 'zod'

const contactFields = {
  name: z.string().trim().min(1, 'Indica o teu nome.').max(120, 'Usa até 120 caracteres.'),
  email: z.string().trim().toLowerCase().max(254, 'O email é demasiado longo.').pipe(z.email('Indica um endereço de email válido.')),
}

const expertise = z.string().trim().min(1, 'Indica a tua área de mentoria.').max(120, 'Usa até 120 caracteres.')
const experience = z.string().trim().min(1, 'Descreve brevemente a tua experiência.').max(1000, 'Usa até 1000 caracteres.')

export const mentorApplicationSchema = z.object({ ...contactFields, expertise, experience })
export const groupRegistrationSchema = z.object({ ...contactFields, session_id: z.string().min(1) })

export function mentorshipIntakeFormSchema(application: boolean) {
  return z.object({
    ...contactFields,
    expertise: application ? expertise : z.string(),
    experience: application ? experience : z.string(),
  })
}

export type MentorshipIntakeFields = z.infer<ReturnType<typeof mentorshipIntakeFormSchema>>
