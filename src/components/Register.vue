<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useToast } from 'primevue/usetoast'

import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Button from 'primevue/button'

const name = ref('')
const login = ref('')
const password = ref('')

const router = useRouter()
const toast = useToast()

function registerUser() {
  if (!name.value || !login.value || !password.value) {
    toast.add({
      severity: 'warn',
      summary: 'Ошибка',
      detail: 'Заполните все поля',
      life: 3000
    })
    return
  }

  const user = {
    name: name.value,
    login: login.value,
    password: password.value
  }

  localStorage.setItem('registeredUser', JSON.stringify(user))

  toast.add({
    severity: 'success',
    summary: 'Успешно',
    detail: 'Регистрация прошла успешно',
    life: 3000
  })

  setTimeout(() => {
    router.replace('/')
  }, 1000)
}
</script>

<template>
  <div class="page">
    <div class="register-wrapper">
      <div class="brand-section">
        <div class="logo-box">
          US
        </div>

        <h1>University System</h1>
        <p>Academic management panel</p>
      </div>

      <div class="register-box">
        <div class="form-header">
          <h2>Регистрация</h2>
          <p>Создайте аккаунт для доступа к системе</p>
        </div>

        <div class="field">
          <label>Имя</label>
          <InputText
              v-model="name"
              placeholder="Введите имя"
          />
        </div>

        <div class="field">
          <label>Логин</label>
          <InputText
              v-model="login"
              placeholder="Введите логин"
          />
        </div>

        <div class="field">
          <label>Пароль</label>
          <Password
              v-model="password"
              placeholder="Введите пароль"
              :feedback="false"
              toggleMask
          />
        </div>

        <Button
            label="Зарегистрироваться"
            class="register-button"
            @click="registerUser"
        />

        <p class="login-link">
          Уже есть аккаунт?
          <RouterLink to="/">Войти</RouterLink>
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background:
      radial-gradient(circle at top left, rgba(37, 99, 235, 0.22), transparent 35%),
      linear-gradient(135deg, #0f172a, #111827);
  padding: 24px;
}

.register-wrapper {
  width: 100%;
  max-width: 440px;
  animation: fadeIn 0.3s ease;
}

.brand-section {
  text-align: center;
  color: white;
  margin-bottom: 24px;
}

.logo-box {
  width: 64px;
  height: 64px;
  margin: 0 auto 16px;
  border-radius: 18px;
  background: #2563eb;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 24px;
  font-weight: 800;
  box-shadow: 0 14px 32px rgba(37, 99, 235, 0.35);
}

.brand-section h1 {
  margin: 0;
  font-size: 30px;
  font-weight: 800;
}

.brand-section p {
  margin: 8px 0 0;
  color: #cbd5e1;
  font-size: 15px;
}

.register-box {
  width: 100%;
  padding: 36px;
  background: rgba(255, 255, 255, 0.98);
  border-radius: 22px;
  color: #111827;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.32);
  border: 1px solid rgba(255, 255, 255, 0.35);
}

.form-header {
  text-align: center;
  margin-bottom: 28px;
}

.form-header h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 800;
  color: #111827;
}

.form-header p {
  margin: 8px 0 0;
  color: #64748b;
  font-size: 14px;
}

.field {
  margin-bottom: 18px;
}

.field label {
  display: block;
  margin-bottom: 8px;
  color: #374151;
  font-size: 14px;
  font-weight: 700;
}

:deep(.p-inputtext),
:deep(.p-password),
:deep(.p-password-input),
:deep(.p-button) {
  width: 100%;
  box-sizing: border-box;
}

:deep(.p-inputtext),
:deep(.p-password-input) {
  height: 48px;
  background: #ffffff;
  color: #111827;
  border: 1px solid #d1d5db;
  border-radius: 12px;
  padding: 0 16px;
  font-size: 15px;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

:deep(.p-inputtext::placeholder),
:deep(.p-password-input::placeholder) {
  color: #9ca3af;
}

:deep(.p-inputtext:focus),
:deep(.p-password-input:focus) {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
}

:deep(.register-button) {
  height: 50px;
  margin-top: 10px;
  background: #2563eb;
  border: none;
  border-radius: 12px;
  color: white;
  font-weight: 700;
  font-size: 16px;
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
}

:deep(.register-button:hover) {
  background: #1d4ed8;
  transform: translateY(-1px);
  box-shadow: 0 12px 24px rgba(37, 99, 235, 0.25);
}

:deep(.register-button:active) {
  transform: scale(0.98);
}

.login-link {
  margin-top: 20px;
  text-align: center;
  font-size: 14px;
  color: #475569;
}

.login-link a {
  color: #2563eb;
  text-decoration: none;
  font-weight: 700;
}

.login-link a:hover {
  text-decoration: underline;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 520px) {
  .register-box {
    padding: 28px 22px;
  }

  .brand-section h1 {
    font-size: 26px;
  }
}
</style>