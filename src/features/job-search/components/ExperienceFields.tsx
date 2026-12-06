import { useFieldArray, type UseFormReturn } from 'react-hook-form'
import { Plus, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { ProfileFormValues } from '@/features/job-search/profile-form'

const EMPTY_EXPERIENCE = { title: '', organization: '', start: '', end: '', description: '' }

export function ExperienceFields({ form }: { form: UseFormReturn<ProfileFormValues> }) {
  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'experience' })
  const errors = form.formState.errors.experience

  return (
    <fieldset className="space-y-4">
      <legend className="text-xs font-medium leading-[1.7] text-navy">Experiência</legend>
      {fields.map((item, index) => {
        const id = `experience-${index}`
        const itemErrors = errors?.[index]
        return (
          <div key={item.id} className="space-y-4 rounded-lg bg-[#f7f9fc] p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Função" htmlFor={`${id}-title`} error={itemErrors?.title?.message}>
                <Input id={`${id}-title`} {...form.register(`experience.${index}.title`)} />
              </Field>
              <Field label="Organização" htmlFor={`${id}-organization`} error={itemErrors?.organization?.message}>
                <Input id={`${id}-organization`} {...form.register(`experience.${index}.organization`)} />
              </Field>
              <Field label="Início" htmlFor={`${id}-start`} error={itemErrors?.start?.message}>
                <Input id={`${id}-start`} {...form.register(`experience.${index}.start`)} />
              </Field>
              <Field label="Fim" htmlFor={`${id}-end`} error={itemErrors?.end?.message}>
                <Input id={`${id}-end`} {...form.register(`experience.${index}.end`)} />
              </Field>
            </div>
            <Field label="O que fizeste" htmlFor={`${id}-description`} error={itemErrors?.description?.message}>
              <Textarea id={`${id}-description`} {...form.register(`experience.${index}.description`)} />
            </Field>
            <button
              type="button"
              onClick={() => remove(index)}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-[#8a2c2c] hover:bg-[#fff1f1] transition-colors duration-150 ease-out"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              Remover experiência
            </button>
          </div>
        )
      })}
      {typeof errors?.message === 'string' ? <p role="alert" className="text-xs text-danger">{errors.message}</p> : null}
      {fields.length < 20 ? (
        <Button type="button" variant="outline" onClick={() => append(EMPTY_EXPERIENCE)}>
          <Plus aria-hidden="true" />
          Adicionar experiência
        </Button>
      ) : null}
    </fieldset>
  )
}
