<script setup lang="ts">
withDefaults(
  defineProps<{
    id: string
    label: string
    error?: string | null
    required?: boolean
    hint?: string
    errorId?: string
  }>(),
  { error: null, required: false, hint: '', errorId: undefined }
)
</script>

<template>
  <div class="wm-field" :class="{ 'wm-field--error': !!error }">
    <label class="wm-field__label" :for="id">
      {{ label }}<span v-if="required" class="wm-field__required" aria-hidden="true">*</span>
    </label>
    <slot />
    <p v-if="error" :id="errorId ?? `${id}-error`" class="wm-field__error" role="alert">
      {{ error }}
    </p>
    <p v-else-if="hint" class="wm-field__hint">{{ hint }}</p>
  </div>
</template>

<style scoped lang="scss">
.wm-field__hint {
  margin-top: var(--wm-sp-1);
  color: var(--wm-secondary);
  font-size: var(--wm-fs-xs);
  line-height: 1.4;
}
</style>