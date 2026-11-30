<script setup lang="ts">
import { CircleAlert, CircleCheck, LockKeyhole } from '@lucide/vue'
import { reactive, ref } from 'vue'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { ApiError } from '@/lib/http'

import { useUpdatePassword } from '../queries'
import type { PasswordChange, PasswordErrors } from '../types'
import { validatePasswordChange } from '../validation'

const emptyForm = (): PasswordChange => ({
  current_password: '',
  password: '',
  password_confirmation: '',
})

const form = reactive(emptyForm())
const errors = ref<PasswordErrors>({})
/** A failure that belongs to no field, such as a lost connection. */
const formError = ref('')
const successMessage = ref('')

const { mutate: savePassword, isPending: saving } = useUpdatePassword()

function focusCurrentPassword() {
  document.getElementById('current-password')?.focus()
}

function clear() {
  Object.assign(form, emptyForm())
  errors.value = {}
  formError.value = ''
  successMessage.value = ''
  focusCurrentPassword()
}

function submit() {
  successMessage.value = ''
  formError.value = ''

  const change: PasswordChange = {
    current_password: form.current_password.trim(),
    password: form.password.trim(),
    password_confirmation: form.password_confirmation.trim(),
  }
  errors.value = validatePasswordChange(change)
  if (Object.keys(errors.value).length > 0) {
    return
  }

  savePassword(change, {
    onSuccess: (message) => {
      clear()
      successMessage.value = message
    },
    onError: (failure) => {
      if (failure instanceof ApiError && failure.status === 422) {
        errors.value = {
          current_password: failure.errors.current_password?.[0],
          password: failure.errors.password?.[0],
          password_confirmation: failure.errors.password_confirmation?.[0],
        }
        return
      }
      formError.value = failure.message
    },
  })
}
</script>

<template>
  <Card class="max-w-md">
    <CardHeader>
      <CardTitle class="flex items-center gap-2">
        Change Login Password
        <LockKeyhole class="size-4 text-muted-foreground" />
      </CardTitle>
    </CardHeader>
    <CardContent class="grid gap-4">
      <Alert v-if="successMessage" class="border-emerald-600/30 text-emerald-700">
        <CircleCheck />
        <AlertDescription class="text-emerald-700">{{ successMessage }}</AlertDescription>
      </Alert>
      <Alert v-if="formError" variant="destructive">
        <CircleAlert />
        <AlertDescription>{{ formError }}</AlertDescription>
      </Alert>

      <form novalidate @submit.prevent="submit">
        <FieldGroup>
          <Field :data-invalid="Boolean(errors.current_password)">
            <FieldLabel for="current-password">Old Password</FieldLabel>
            <Input
              id="current-password"
              v-model="form.current_password"
              type="password"
              placeholder="Old Password"
              autocomplete="current-password"
              autofocus
              :aria-invalid="Boolean(errors.current_password)"
            />
            <FieldError :errors="[errors.current_password]" />
          </Field>

          <Field :data-invalid="Boolean(errors.password)">
            <FieldLabel for="new-password">New Password</FieldLabel>
            <Input
              id="new-password"
              v-model="form.password"
              type="password"
              placeholder="New Password"
              autocomplete="new-password"
              :aria-invalid="Boolean(errors.password)"
            />
            <FieldError :errors="[errors.password]" />
          </Field>

          <Field :data-invalid="Boolean(errors.password_confirmation)">
            <FieldLabel for="confirm-password">Confirm New Password</FieldLabel>
            <Input
              id="confirm-password"
              v-model="form.password_confirmation"
              type="password"
              placeholder="Confirm Password"
              autocomplete="new-password"
              :aria-invalid="Boolean(errors.password_confirmation)"
            />
            <FieldError :errors="[errors.password_confirmation]" />
          </Field>

          <div class="flex justify-center gap-3">
            <Button type="submit" :disabled="saving">
              <Spinner v-if="saving" />
              {{ saving ? 'Updating...' : 'Update' }}
            </Button>
            <Button type="button" variant="secondary" @click="clear">Clear</Button>
          </div>
        </FieldGroup>
      </form>
    </CardContent>
  </Card>
</template>
