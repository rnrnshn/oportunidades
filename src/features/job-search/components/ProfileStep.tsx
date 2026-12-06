import { useEffect, useMemo } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check, Circle } from 'lucide-react'
import { Controller, useForm, useWatch } from 'react-hook-form'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { CustomSelect } from '@/components/ui/custom-select'
import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { MultiSelect } from '@/components/ui/multi-select'
import { Textarea } from '@/components/ui/textarea'
import { useSaveProfile, type Profile, type ProfileFields } from '@/features/job-search/api'
import { ExperienceFields } from '@/features/job-search/components/ExperienceFields'
import { PrivacySection } from '@/features/job-search/components/PrivacySection'
import {
  AREA_OPTIONS,
  DEGREE_OPTIONS,
  FIELD_ITEMS,
  MISSING_LABELS,
  countryOptions,
  mergeDraft,
  missingFields,
  profileFormSchema,
  toFormValues,
  toUpdate,
  type ProfileFormValues,
} from '@/features/job-search/profile-form'
import { ApiError } from '@/lib/api-client'

interface ProfileStepProps {
  profile: Profile
  draft: ProfileFields | null
  onSaved: (profile: Profile) => void
}

// Step 3: the profile, core fields first, with live feedback on what is still missing.
// Saving always turns recommendations on: that is what this page is for.
export function ProfileStep({ profile, draft, onSaved }: ProfileStepProps) {
  const save = useSaveProfile()
  const countries = useMemo(countryOptions, [])
  const initial = useMemo(() => {
    const values = toFormValues(profile, profile)
    return draft ? mergeDraft(values, draft) : values
  }, [profile, draft])
  const form = useForm<ProfileFormValues>({ resolver: zodResolver(profileFormSchema), defaultValues: initial })
  const { errors } = form.formState
  const values = useWatch({ control: form.control }) as ProfileFormValues
  const missing = missingFields({ ...initial, ...values })
  const done = FIELD_ITEMS.length - missing.length

  // A CV read after the form opened (the student went back to step 2) fills in what it found.
  useEffect(() => {
    if (draft) form.reset(mergeDraft(form.getValues(), draft), { keepDefaultValues: true })
  }, [draft, form])

  function submit(formValues: ProfileFormValues) {
    save.mutate(toUpdate({ ...formValues, matching_enabled: true }), {
      onSuccess: (saved) => {
        form.reset(formValues)
        if (saved) onSaved(saved)
      },
    })
  }

  return (
    <section aria-labelledby="profile-step-title" className="space-y-6">
      <div>
        <h2 id="profile-step-title" tabIndex={-1} className="outline-none text-xl font-bold text-navy">O teu perfil</h2>
        <p className="mt-2 text-sm leading-6 text-[#525252]">
          {draft ? 'Preenchemos o que encontrámos no teu CV. Revê e completa o que faltar.' : 'Quanto mais completo, melhor comparamos o teu perfil com as vagas.'}
        </p>
      </div>

      <div aria-live="polite" className="rounded-xl bg-[#f7f9fc] p-4">
        <div className="flex items-center justify-between gap-3 text-sm font-semibold text-navy">
          <span>{missing.length === 0 ? 'Perfil pronto' : 'Para procurar vagas falta:'}</span>
          <span>{done} de {FIELD_ITEMS.length}</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#d7dce3]" aria-hidden="true">
          <div className="h-full rounded-full bg-brand transition-[width] duration-300 ease-out" style={{ width: `${(done / FIELD_ITEMS.length) * 100}%` }} />
        </div>
        <ul className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
          {FIELD_ITEMS.map((item) => {
            const ok = !missing.includes(item)
            return (
              <li key={item} className={ok ? 'flex items-start gap-2 text-[#176b3a]' : 'flex items-start gap-2 text-[#363636]'}>
                {ok ? <Check className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> : <Circle className="mt-0.5 size-4 shrink-0 text-[#8b8b8b]" aria-hidden="true" />}
                <span>{MISSING_LABELS[item]}<span className="sr-only">{ok ? ' (feito)' : ' (em falta)'}</span></span>
              </li>
            )
          })}
        </ul>
      </div>

      <form noValidate onSubmit={form.handleSubmit(submit)} className="space-y-6">
        <Controller control={form.control} name="areas" render={({ field }) => (
          <MultiSelect label="Áreas de interesse" ariaLabel="Áreas de interesse" options={AREA_OPTIONS} value={field.value} onChange={field.onChange} placeholder="Escolhe as áreas" />
        )} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Curso" htmlFor="profile-course" error={errors.course?.message}>
            <Input id="profile-course" {...form.register('course')} />
          </Field>
          <Field label="Nível de formação" htmlFor="profile-degree">
            <Controller control={form.control} name="degree_level" render={({ field }) => (
              <CustomSelect id="profile-degree" ariaLabel="Nível de formação" value={field.value} options={DEGREE_OPTIONS} onChange={field.onChange} />
            )} />
          </Field>
          <Field label="Instituição" htmlFor="profile-institution" error={errors.institution?.message}>
            <Input id="profile-institution" {...form.register('institution')} />
          </Field>
          <Field label="Ano de conclusão" htmlFor="profile-year" error={errors.graduation_year?.message}>
            <Input id="profile-year" inputMode="numeric" {...form.register('graduation_year')} />
          </Field>
        </div>
        <Field label="Competências, separadas por vírgulas" htmlFor="profile-skills" hint="Por exemplo: Excel, contabilidade, atendimento ao cliente" error={errors.skills?.message}>
          <Input id="profile-skills" {...form.register('skills')} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Cidade" htmlFor="profile-location" error={errors.location?.message}>
            <Input id="profile-location" {...form.register('location')} />
          </Field>
          <Field label="País" htmlFor="profile-country">
            <Controller control={form.control} name="country_code" render={({ field }) => (
              <CustomSelect id="profile-country" ariaLabel="País" value={field.value} options={countries} onChange={field.onChange} />
            )} />
          </Field>
        </div>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium text-navy">
          <Controller control={form.control} name="open_to_remote" render={({ field }) => (
            <Checkbox checked={field.value} onCheckedChange={(value) => field.onChange(value === true)} />
          )} />
          Aceito vagas em trabalho remoto
        </label>
        <ExperienceFields form={form} />
        <Field label="Resumo" htmlFor="profile-summary" hint="Quem és e o que procuras, em poucas frases." error={errors.summary?.message}>
          <Textarea id="profile-summary" {...form.register('summary')} />
        </Field>
        <Field label="Línguas, separadas por vírgulas" htmlFor="profile-languages" error={errors.languages?.message}>
          <Input id="profile-languages" {...form.register('languages')} />
        </Field>

        {save.isError ? (
          <p role="alert" className="text-sm text-danger">{save.error instanceof ApiError ? save.error.message : 'Não foi possível guardar. Verifica a ligação e tenta novamente.'}</p>
        ) : null}
        <div className="sticky bottom-0 -mx-5 border-t border-[var(--surface-border)] bg-white px-5 py-4 sm:static sm:mx-0 sm:border-0 sm:p-0">
          <Button type="submit" disabled={missing.length > 0 || save.isPending} className="min-h-12 w-full bg-brand px-6 text-white hover:bg-brand-dark sm:w-auto">
            {save.isPending ? 'A guardar…' : missing.length > 0 ? `Falta${missing.length > 1 ? 'm' : ''} ${missing.length} ${missing.length > 1 ? 'itens' : 'item'}` : 'Guardar e ver vagas'}
          </Button>
        </div>
      </form>

      <PrivacySection profile={profile} />
    </section>
  )
}
