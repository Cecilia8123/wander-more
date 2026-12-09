<script setup lang="ts">
import { ref } from 'vue'
import WmField from '@/components/base/WmField.vue'
import WmButton from '@/components/base/WmButton.vue'
import { MSG } from '@/constants/messages'
import { PHONE_PATTERN } from '@/constants/limits'
import { useField, useForm } from '@/composables/useField'
import { validateNickname, validatePhone } from '@/services/validators'

const emit = defineEmits<{ submit: [nickname: string]; cancel: [] }>()

const nicknameField = useField('nickname', { validate: (value) => validateNickname(value) })
const phoneField = useField('phone', { validate: (value) => validatePhone(value) })
const form = useForm({ nickname: nicknameField, phone: phoneField })
const submitting = ref(false)

function onSubmit(): void {
  const result = form.validateAll()
  if (!result.valid) {
    form.focusFirstError(result.firstErrorId)
    return
  }
  if (submitting.value) return
  submitting.value = true
  emit('submit', nicknameField.value.value.trim())
  window.setTimeout(() => {
    submitting.value = false
  }, 300)
}
</script>

<template>
  <form class="wm-login-form" novalidate @submit.prevent="onSubmit">
    <WmField
      id="field-nickname"
      :label="MSG.nicknameLabel"
      required
      :error="nicknameField.error.value"
      error-id="nickname-error"
    >
      <input
        id="field-nickname"
        v-model="nicknameField.value.value"
        class="wm-field__input"
        type="text"
        name="nickname"
        autocomplete="nickname"
        enterkeyhint="next"
        :placeholder="MSG.nicknamePlaceholder"
        :aria-invalid="nicknameField.error.value ? 'true' : 'false'"
        :aria-describedby="nicknameField.error.value ? 'nickname-error' : undefined"
        @blur="nicknameField.onBlur()"
        @input="nicknameField.onInput()"
      />
    </WmField>

    <WmField
      id="field-phone"
      :label="MSG.phoneLabel"
      required
      :error="phoneField.error.value"
      error-id="phone-error"
      :hint="MSG.localOnlyNote"
    >
      <input
        id="field-phone"
        v-model="phoneField.value.value"
        class="wm-field__input"
        type="tel"
        name="phone"
        inputmode="numeric"
        autocomplete="tel"
        maxlength="11"
        :placeholder="MSG.phonePlaceholder"
        :pattern="PHONE_PATTERN.source"
        :aria-invalid="phoneField.error.value ? 'true' : 'false'"
        :aria-describedby="phoneField.error.value ? 'phone-error' : undefined"
        @blur="phoneField.onBlur()"
        @input="phoneField.onInput()"
      />
    </WmField>

    <div class="wm-login-form__actions">
      <WmButton type="submit" block :loading="submitting">
        {{ submitting ? MSG.loginSubmitting : MSG.loginSubmit }}
      </WmButton>
      <button type="button" class="wm-login-form__cancel" @click="emit('cancel')">
        {{ MSG.loginCancel }}
      </button>
    </div>
  </form>
</template>

<style scoped lang="scss">
.wm-login-form {
  display: grid;
  gap: var(--wm-sp-3);
}

.wm-login-form__actions {
  display: grid;
  gap: var(--wm-sp-2);
  margin-top: var(--wm-sp-2);
}

.wm-login-form__cancel {
  min-height: 40px;
  color: var(--wm-secondary);
  font-size: var(--wm-fs-sm);
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>