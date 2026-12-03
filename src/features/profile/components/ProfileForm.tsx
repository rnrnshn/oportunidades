import { useEffect, useMemo } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { CustomSelect } from '@/components/ui/custom-select'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { MultiSelect } from '@/components/ui/multi-select'
import { Textarea } from '@/components/ui/textarea'
import { useSaveProfile, type ProfileFields } from '@/features/profile/api'
import { ExperienceFields } from '@/features/profile/components/ExperienceFields'
import {
  AREA_OPTIONS,
  DEGREE_OPTIONS,
  countryOptions,
  mergeDraft,
  profileFormSchema,
  toUpdate,
  type ProfileFormValues,
} from '@/features/profile/profile-form'
import { ApiError } from '@/lib/api-client'

interface ProfileFormProps {
  initialValues: ProfileFormValues
  consentGiven: boolean
  draft: ProfileFields | null
  onNeedConsent: () => void
}

function saveErrorMessage(error: unknown) {
  if (error instanceof ApiError) return error.message
  return 'Não foi possível guardar. Verifica a ligação e tenta novamente.'
}

export function ProfileForm({ initialValues, consentGiven, draft, onNeedConsent }: ProfileFormProps) {
  const save = useSaveProfile()
  const countries = useMemo(countryOptions, [])
  const form = useForm<ProfileFormValues>({ resolver: zodResolver(profileFormSchema), defaultValues: initialValues })
  const { errors } = form.formState

  useEffect(() => {
    if (draft) form.reset(mergeDraft(form.getValues(), draft), { keepDefaultValues: true })
  }, [draft, form])

  useEffect(() => {
    if (!consentGiven && form.getValues('matching_enabled')) form.setValue('matching_enabled', false)
  }, [consentGiven, form])

  function submit(values: ProfileFormValues) {
    save.mutate(toUpdate(values), { onSuccess: () => form.reset(values) })
  }

  return (
    <form noValidate onSubmit={form.handleSubmit(submit)} className="space-y-6">
      <section aria-labelledby="profile-data-title" className="space-y-5 rounded-xl border border-[var(--surface-border)] bg-white p-5 sm:p-6">
        <h2 id="profile-data-title" className="text-lg font-bold text-navy">O teu perfil</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="País" htmlFor="profile-country">
            <Controller control={form.control} name="country_code" render={({ field }) => (
              <CustomSelect id="profile-country" ariaLabel="País" value={field.value} options={countries} onChange={field.onChange} />
            )} />
          </Field>
          <Field label="Cidade" htmlFor="profile-location" error={errors.location?.message}>
            <Input id="profile-location" {...form.register('location')} />
          </Field>
          <Field label="Nível de formação" htmlFor="profile-degree">
            <Controller control={form.control} name="degree_level" render={({ field }) => (
              <CustomSelect id="profile-degree" ariaLabel="Nível de formação" value={field.value} options={DEGREE_OPTIONS} onChange={field.onChange} />
            )} />
          </Field>
          <Field label="Ano de conclusão" htmlFor="profile-year" error={errors.graduation_year?.message}>
            <Input id="profile-year" inputMode="numeric" {...form.register('graduation_year')} />
          </Field>
          <Field label="Instituição" htmlFor="profile-institution" error={errors.institution?.message}>
            <Input id="profile-institution" {...form.register('institution')} />
          </Field>
          <Field label="Curso" htmlFor="profile-course" error={errors.course?.message}>
            <Input id="profile-course" {...form.register('course')} />
          </Field>
        </div>
        <Controller control={form.control} name="areas" render={({ field }) => (
          <MultiSelect label="Áreas de interesse" ariaLabel="Áreas de interesse" options={AREA_OPTIONS} value={field.value} onChange={field.onChange} placeholder="Escolhe as áreas" />
        )} />
        <Field label="Competências, separadas por vírgulas" htmlFor="profile-skills" error={errors.skills?.message}>
          <Input id="profile-skills" {...form.register('skills')} />
        </Field>
        <Field label="Línguas, separadas por vírgulas" htmlFor="profile-languages" error={errors.languages?.message}>
          <Input id="profile-languages" {...form.register('languages')} />
        </Field>
        <Field label="Resumo" htmlFor="profile-summary" error={errors.summary?.message}>
          <Textarea id="profile-summary" {...form.register('summary')} />
        </Field>
        <ExperienceFields form={form} />
      </section>

      <section aria-labelledby="profile-settings-title" className="space-y-3 rounded-xl border border-[var(--surface-border)] bg-white p-5 sm:p-6">
        <h2 id="profile-settings-title" className="text-lg font-bold text-navy">Preferências</h2>
        <CheckboxRow label="Aceito vagas em trabalho remoto">
          <Controller control={form.control} name="open_to_remote" render={({ field }) => (
            <Checkbox checked={field.value} onCheckedChange={(value) => field.onChange(value === true)} />
          )} />
        </CheckboxRow>
        <CheckboxRow label="Receber recomendações de emprego">
          <Controller control={form.control} name="matching_enabled" render={({ field }) => (
            <Checkbox
              checked={field.value}
              onCheckedChange={(value) => {
                if (value === true && !consentGiven) {
                  onNeedConsent()
                  return
                }
                field.onChange(value === true)
              }}
            />
          )} />
        </CheckboxRow>
        <CheckboxRow label="Receber um resumo diário por email">
          <Controller control={form.control} name="notify_email" render={({ field }) => (
            <Checkbox checked={field.value} onCheckedChange={(value) => field.onChange(value === true)} />
          )} />
        </CheckboxRow>
      </section>

      {save.isError ? <p role="alert" className="text-sm text-danger">{saveErrorMessage(save.error)}</p> : null}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={save.isPending} className="bg-brand text-white hover:bg-brand-dark">
          {save.isPending ? 'A guardar…' : 'Guardar perfil'}
        </Button>
        {save.isSuccess && !form.formState.isDirty ? <p role="status" className="text-sm font-medium text-[#176b3a]">Perfil guardado.</p> : null}
      </div>
    </form>
  )
}

function CheckboxRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium text-navy">
      {children}
      {label}
    </label>
  )
}
