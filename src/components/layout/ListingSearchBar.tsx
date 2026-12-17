import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Input, listingFieldLabelClass } from '@/components/ui/input'

interface ListingSearchBarProps {
  label: string
  submitLabel: string
  children: ReactNode
  twoFields?: boolean
  onSearch?: () => void
}

export function ListingSearchBar({ label, submitLabel, children, twoFields, onSearch }: ListingSearchBarProps) {
  const columns = twoFields ? 'md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]' : 'md:grid-cols-[minmax(0,1fr)_auto]'

  return (
    <div className="relative pt-8 sm:pt-12">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 bottom-6 overflow-hidden bg-brand">
        <div className="absolute inset-y-0 left-0 w-40 bg-[url('/hero/Patterns%201.png')] bg-contain bg-left-top bg-no-repeat opacity-20 sm:w-64" />
        <div className="absolute inset-y-0 right-0 w-40 bg-[url('/hero/Patterns%202.png')] bg-contain bg-right-bottom bg-no-repeat opacity-20 sm:w-64" />
      </div>
      <div className="relative mx-auto w-full max-w-6xl px-5 sm:px-6">
        <form
          role="search"
          aria-label={label}
          className={`grid gap-3 rounded-xl bg-info p-5 shadow-[var(--listing-shadow)] sm:p-6 md:items-end ${columns}`}
          onSubmit={(event) => {
            event.preventDefault()
            onSearch?.()
          }}
        >
          {children}
          <Button type="submit" className="min-h-11 px-7">{submitLabel}</Button>
        </form>
      </div>
    </div>
  )
}

interface ListingSearchFieldProps {
  label: string
  placeholder: string
  icon: ReactNode
  value: string
  onChange: (value: string) => void
}

export function ListingSearchField({ label, placeholder, icon, value, onChange }: ListingSearchFieldProps) {
  return (
    <label className={listingFieldLabelClass}>
      {label}
      <span className="relative block">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-brand [&>svg]:size-4" aria-hidden="true">{icon}</span>
        <Input type="search" value={value} onChange={(event) => onChange(event.target.value)} className="pl-10 font-normal focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-brand-blue" placeholder={placeholder} />
      </span>
    </label>
  )
}
