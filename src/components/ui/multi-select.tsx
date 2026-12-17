import * as React from 'react'
import { ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Checkbox } from '@/components/ui/checkbox'
import { fieldClass, listingFieldLabelClass } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface MultiSelectProps {
  label?: string
  ariaLabel?: string
  options: string[]
  value: string[]
  onChange: (value: string[]) => void
  placeholder?: string
}

export function MultiSelect({
  label,
  ariaLabel,
  options,
  value,
  onChange,
  placeholder = 'Select items',
}: MultiSelectProps) {
  const triggerId = React.useId()
  const [open, setOpen] = React.useState(false)

  const handleSelect = (option: string, checked: boolean) => {
    if (checked) {
      onChange([...value, option])
    } else {
      onChange(value.filter((item) => item !== option))
    }
  }

  const activeCount = value.length

  return (
    <div className={listingFieldLabelClass}>
      {label && <label htmlFor={triggerId}>{label}</label>}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={triggerId}
            variant="outline"
            role="combobox"
            aria-expanded={open}
            aria-label={ariaLabel ?? label ?? placeholder}
            className={cn(fieldClass, 'h-[var(--field-height)] justify-between font-normal hover:bg-[var(--field-background)]')}
          >
            <span className={cn('truncate', activeCount === 0 && 'text-[var(--field-placeholder)]')}>
              {activeCount > 0
                ? `${activeCount} selecionado${activeCount > 1 ? 's' : ''}`
                : placeholder}
            </span>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-[var(--radix-popover-trigger-width)] p-0"
          align="start"
        >
          <div className="max-h-64 overflow-y-auto p-1">
            {options.map((option) => (
              <label
                key={option}
                className="flex cursor-pointer items-center justify-start gap-2 rounded-sm px-2 py-2 text-sm text-navy hover:bg-canvas-soft hover:text-brand transition-colors duration-150 ease-out"
              >
                <Checkbox
                  checked={value.includes(option)}
                  onCheckedChange={(checked) => handleSelect(option, checked as boolean)}
                />
                <span className="flex-1 truncate">{option}</span>
              </label>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
