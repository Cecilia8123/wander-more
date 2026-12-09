import { computed, ref, type ComputedRef, type Ref } from 'vue'

export interface FieldAttrs {
  id: string
  name: string
  'aria-invalid': 'true' | 'false'
  'aria-describedby': string | undefined
}

export interface FieldOptions {
  initial?: string
  label?: string
  validate?: (value: string, ctx?: unknown) => string | null
}

export interface Field {
  value: Ref<string>
  error: Ref<string | null>
  touched: Ref<boolean>
  validate: (ctx?: unknown) => boolean
  onBlur: (ctx?: unknown) => void
  onInput: () => void
  reset: (next?: string) => void
  attrs: ComputedRef<FieldAttrs>
}

export function useField(name: string, options: FieldOptions = {}): Field {
  const value = ref(options.initial ?? '')
  const error = ref<string | null>(null)
  const touched = ref(false)

  function validate(ctx?: unknown): boolean {
    const message = options.validate ? options.validate(value.value, ctx) : null
    error.value = message
    return message === null
  }

  function onBlur(ctx?: unknown): void {
    touched.value = true
    validate(ctx)
  }

  function onInput(): void {
    if (error.value && options.validate) {
      error.value = options.validate(value.value)
    }
  }

  function reset(next = ''): void {
    value.value = next
    error.value = null
    touched.value = false
  }

  const attrs = computed<FieldAttrs>(() => ({
    id: `field-${name}`,
    name,
    'aria-invalid': error.value ? 'true' : 'false',
    'aria-describedby': error.value ? `${name}-error` : undefined
  }))

  return { value, error, touched, validate, onBlur, onInput, reset, attrs }
}

export function useForm(fields: Record<string, Field>) {
  const submitted = ref(false)

  function validateAll(ctxFor?: (name: string) => unknown): { valid: boolean; firstErrorId: string | null } {
    submitted.value = true
    let firstErrorId: string | null = null
    for (const [name, field] of Object.entries(fields)) {
      const ok = field.validate(ctxFor?.(name))
      if (!ok && !firstErrorId) firstErrorId = `field-${name}`
    }
    return { valid: firstErrorId === null, firstErrorId }
  }

  function focusFirstError(id: string | null): void {
    if (!id) return
    const el = document.getElementById(id)
    if (el) {
      el.focus()
      if (typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ block: 'center', behavior: 'smooth' })
      }
    }
  }

  const isDirty = computed(() => Object.values(fields).some((field) => field.value.value.length > 0))

  function resetAll(): void {
    submitted.value = false
    for (const field of Object.values(fields)) field.reset()
  }

  return { submitted, validateAll, focusFirstError, isDirty, resetAll }
}