import { useEffect, useMemo, useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, CircleCheck, FileText } from 'lucide-react'
import { Controller, useForm, useWatch } from 'react-hook-form'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { CustomSelect } from '@/components/ui/custom-select'
import { Field } from '@/components/ui/field'
import { Input, listingFieldsClass } from '@/components/ui/input'
import { MultiSelect } from '@/components/ui/multi-select'
import { Textarea } from '@/components/ui/textarea'
import { useParseCV, useSaveProfile, validateProfileCv, type Profile, type ProfileFields } from '@/features/job-search/api'
import { ExperienceFields } from '@/features/job-search/components/ExperienceFields'
import { PrivacySection } from '@/features/job-search/components/PrivacySection'
import {
  AREA_OPTIONS,
  DEGREE_OPTIONS,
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

const PROFILE_COLUMNS = 'lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-x-8'

interface ProfileStepProps {
  profile: Profile
  draft: ProfileFields | null
  onSaved: (profile: Profile) => void
}

// Step 3: the profile, core fields first, with live feedback on what is still missing.
// Saving always turns recommendations on: that is what this page is for.
export function ProfileStep({ profile, draft, onSaved }: ProfileStepProps) {
  const save = useSaveProfile()
  const parse = useParseCV()
  const cvInput = useRef<HTMLInputElement>(null)
  const [cvError, setCvError] = useState('')
  const [cvImported, setCvImported] = useState(false)
  const countries = useMemo(countryOptions, [])
  const initial = useMemo(() => {
    const values = toFormValues(profile, profile)
    return draft ? mergeDraft(values, draft) : values
  }, [profile, draft])
  const form = useForm<ProfileFormValues>({ resolver: zodResolver(profileFormSchema), defaultValues: initial })
  const { errors, dirtyFields } = form.formState
  const values = useWatch({ control: form.control }) as ProfileFormValues
  const missing = missingFields({ ...initial, ...values })
  const ready = missing.length === 0
  const imported = Boolean(draft) || cvImported

  // A CV read after the form opened (the student went back to step 2) fills in what it found.
  useEffect(() => {
    if (draft) form.reset(mergeDraft(form.getValues(), draft), { keepDefaultValues: true })
  }, [draft, form])

  async function importCv(file?: File) {
    if (!file || save.isPending || parse.isPending) return
    setCvError('')
    const validationError = validateProfileCv(file)
    if (validationError) return setCvError(validationError)
    try {
      const extracted = await parse.mutateAsync(file)
      form.reset(mergeDraft(form.getValues(), extracted), { keepDirtyValues: Object.keys(dirtyFields).length > 0, keepDefaultValues: true })
      setCvImported(true)
    } catch (error) {
      setCvError(error instanceof ApiError ? error.message : 'Não foi possível ler o CV. Podes preencher o perfil à mão.')
    }
  }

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
      <header>
        <h2 id="profile-step-title" tabIndex={-1} className="scroll-mt-24 text-2xl font-bold tracking-tight text-navy outline-none sm:text-3xl">O teu perfil</h2>
        <p className="mt-2 text-sm leading-6 text-[#525252] sm:text-base">
          {ready ? 'Revê os teus dados antes de pesquisar vagas.' : imported ? 'Revê os dados do CV e completa o que falta.' : 'Importa o teu CV ou preenche os dados em falta.'}
        </p>
      </header>

      <form noValidate onSubmit={form.handleSubmit(submit)} className={`grid items-start gap-6 lg:grid-rows-[auto_1fr] lg:gap-y-4 ${PROFILE_COLUMNS}`}>
        <aside aria-label="Estado do perfil e importação de CV" className="min-w-0 space-y-4 rounded-xl bg-info p-4 sm:p-5 lg:col-start-2 lg:row-start-1">
          <div role="status">
            <p className="flex items-center gap-2 font-semibold text-navy">
              {ready && <CircleCheck className="size-5 shrink-0 text-[#176b3a]" aria-hidden="true" />}
              {ready ? 'Perfil pronto para pesquisar' : 'Falta completar'}
            </p>
            {!ready && (
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-5 text-[#525252]">
                {missing.map((item) => <li key={item}>{MISSING_LABELS[item]}</li>)}
              </ul>
            )}
          </div>
          <div className="space-y-2 border-t border-[var(--surface-border)] pt-3">
            <input
              ref={cvInput}
              type="file"
              accept=".pdf,application/pdf"
              className="sr-only"
              tabIndex={-1}
              aria-label="CV em PDF para preencher o perfil"
              disabled={parse.isPending || save.isPending}
              onChange={(event) => { void importCv(event.target.files?.[0]); event.target.value = '' }}
            />
            <Button
              type="button"
              variant="ghost"
              disabled={parse.isPending || save.isPending}
              onClick={() => cvInput.current?.click()}
              aria-describedby="profile-cv-format"
              className="-ml-2 px-2 font-semibold text-brand-blue hover:bg-white hover:text-brand-blue focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue [&:has(>svg)]:px-2"
            >
              <FileText aria-hidden="true" />
              {parse.isPending ? 'A ler o CV…' : imported ? 'Importar outro CV' : 'Preencher com o meu CV'}
            </Button>
            <p id="profile-cv-format" className="text-sm text-[#525252]">PDF até 5 MB</p>
            {parse.isPending && <p role="status" className="sr-only">A ler o CV…</p>}
            {cvError && <p role="alert" className="text-sm text-danger">{cvError}</p>}
            {cvImported && !cvError && <p role="status" className="text-sm text-[#525252]">Revê os dados preenchidos a partir do CV.</p>}
          </div>
        </aside>

        <div className={`min-w-0 space-y-6 rounded-xl border border-[var(--surface-border)] bg-white p-4 sm:p-6 lg:col-start-1 lg:row-span-2 lg:row-start-1 [&>section+section]:border-t [&>section+section]:border-[var(--surface-border)] [&>section+section]:pt-6 ${listingFieldsClass}`}>
          <section aria-labelledby="profile-interests-title">
            <h3 id="profile-interests-title" className="text-lg font-semibold text-navy">Interesses e competências</h3>
            <div className="mt-4 space-y-4">
              <Controller control={form.control} name="areas" render={({ field }) => (
                <MultiSelect label="Áreas de interesse" ariaLabel="Áreas de interesse" options={AREA_OPTIONS} value={field.value} onChange={field.onChange} placeholder="Escolhe as áreas" />
              )} />
              <Field label="Competências, separadas por vírgulas" htmlFor="profile-skills" hint="Por exemplo: Excel, contabilidade, atendimento ao cliente" error={errors.skills?.message}>
                <Input id="profile-skills" {...form.register('skills')} />
              </Field>
            </div>
          </section>
          <section aria-labelledby="profile-education-title">
            <h3 id="profile-education-title" className="text-lg font-semibold text-navy">Formação</h3>
            <div className="mt-4 space-y-4">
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
            </div>
          </section>
          <section aria-labelledby="profile-location-title">
            <h3 id="profile-location-title" className="text-lg font-semibold text-navy">Localização</h3>
            <div className="mt-4 space-y-4">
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
            </div>
          </section>
          <section aria-labelledby="profile-experience-title">
            <h3 id="profile-experience-title" className="text-lg font-semibold text-navy">Experiência e línguas</h3>
            <div className="mt-4 space-y-4">
              <ExperienceFields form={form} />
              <Field label="Resumo" htmlFor="profile-summary" hint="Quem és e o que procuras, em poucas frases." error={errors.summary?.message}>
                <Textarea id="profile-summary" {...form.register('summary')} />
              </Field>
              <Field label="Línguas, separadas por vírgulas" htmlFor="profile-languages" error={errors.languages?.message}>
                <Input id="profile-languages" {...form.register('languages')} />
              </Field>
            </div>
          </section>
        </div>

        <div className="sticky bottom-0 -mx-5 space-y-3 border-t border-[var(--surface-border)] bg-white px-5 py-4 sm:mx-0 sm:rounded-xl sm:border sm:p-4 lg:static lg:col-start-2 lg:row-start-2 lg:border-0 lg:p-0">
          {save.isError ? (
            <p role="alert" className="text-sm text-danger">{save.error instanceof ApiError ? save.error.message : 'Não foi possível guardar. Verifica a ligação e tenta novamente.'}</p>
          ) : null}
          <Button type="submit" disabled={!ready || save.isPending || parse.isPending} className="w-full focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">
            {save.isPending ? 'A guardar…' : missing.length > 0 ? `Falta${missing.length > 1 ? 'm' : ''} ${missing.length} ${missing.length > 1 ? 'itens' : 'item'}` : 'Guardar e ver vagas'}
            {ready && !save.isPending && <ArrowRight aria-hidden="true" />}
          </Button>
        </div>
      </form>

      <div className={`grid empty:hidden ${PROFILE_COLUMNS}`}>
        <PrivacySection profile={profile} />
      </div>
    </section>
  )
}
