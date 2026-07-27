<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { getCurrentUser } from '@/services/authService'
import { getStudentData } from '@/services/studentService'
import AppNavbar from '@/components/AppNavbar.vue'
import Tag from 'primevue/tag'
import Button from 'primevue/button'
import ProgressSpinner from 'primevue/progressspinner'

const student = ref<any>(null)
const loading = ref(true)
const error = ref('')
const currentUser = computed(() => {
  return getCurrentUser()
})

const studentDisplayName = computed(() => {
  return currentUser.value?.name || student.value?.fullName || 'Student'
})

async function loadStudent() {
  try {
    loading.value = true
    error.value = ''
    student.value = await getStudentData()
  } catch {
    error.value = 'Не удалось загрузить данные студента. Проверьте подключение к backend-серверу.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadStudent()
})
</script>

<template>
  <div v-if="loading" class="state-page">
    <div class="state-card loading-card">
      <ProgressSpinner
          style="width: 64px; height: 64px"
          strokeWidth="4"
          animationDuration=".9s"
      />

      <h3>Загрузка данных студента</h3>
      <p>Подготавливаю личный кабинет и учебную информацию...</p>

      <div class="loading-dots">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  </div>

  <div v-else-if="error" class="state-page">
    <div class="state-card error-card">
      <div class="error-icon">!</div>

      <h3>Не удалось загрузить данные</h3>
      <p>{{ error }}</p>

      <Button
          label="Повторить"
          icon="pi pi-refresh"
          severity="secondary"
          @click="loadStudent()"
      />
    </div>
  </div>

  <div v-else-if="student" class="dashboard-page">
    <AppNavbar />

    <header class="dashboard-header">
      <div>
        <h1>Student Dashboard</h1>
        <p>Личный кабинет студента</p>
      </div>
    </header>

    <main class="dashboard-content">
      <section class="profile-card">
        <div class="avatar">
          {{ studentDisplayName.charAt(0) }}
        </div>

        <div>
          <div class="profile-title">
            <h2>{{ studentDisplayName }}</h2>
            <Tag :value="student.status" severity="success" />
          </div>

          <p>{{ student.role }}</p>
          <p>{{ student.speciality }}</p>
        </div>
      </section>

      <section class="stats-grid">
        <div
            v-for="item in student.stats"
            :key="item.title"
            class="stat-card"
        >
          <div class="stat-icon">
            <i
                :class="{
                'pi pi-chart-line': item.title === 'GPA',
                'pi pi-calendar': item.title === 'Курс',
                'pi pi-book': item.title === 'Предметы',
                'pi pi-check-circle': item.title === 'Посещаемость'
              }"
            ></i>
          </div>

          <div>
            <p>{{ item.title }}</p>
            <h3>{{ item.value }}</h3>
          </div>
        </div>
      </section>

      <section class="quick-actions">
        <h3>Быстрые действия</h3>

        <div class="quick-actions-grid">
          <div class="quick-action-card">
            <div class="quick-action-icon">
              <i class="pi pi-calendar"></i>
            </div>

            <div>
              <strong>Расписание</strong>
              <span>Посмотреть ближайшие занятия</span>
            </div>
          </div>

          <div class="quick-action-card">
            <div class="quick-action-icon">
              <i class="pi pi-bell"></i>
            </div>

            <div>
              <strong>Уведомления</strong>
              <span>Проверить новые сообщения</span>
            </div>
          </div>

          <div class="quick-action-card">
            <div class="quick-action-icon">
              <i class="pi pi-file"></i>
            </div>

            <div>
              <strong>Документы</strong>
              <span>Открыть учебные документы</span>
            </div>
          </div>
        </div>
      </section>

      <section class="info-grid">
        <div class="info-card">
          <h3>Основная информация</h3>

          <p><strong>ID студента:</strong> {{ student.studentId }}</p>
          <p><strong>Группа:</strong> {{ student.group }}</p>
          <p><strong>Курс:</strong> {{ student.course }}</p>
          <p><strong>GPA:</strong> {{ student.gpa }}</p>
          <p><strong>Статус:</strong> {{ student.status }}</p>
        </div>

        <div class="info-card">
          <h3>Контакты</h3>

          <p><strong>Email:</strong> {{ student.email }}</p>
          <p><strong>Телефон:</strong> {{ student.phone }}</p>
          <p><strong>Куратор:</strong> {{ student.advisor }}</p>
        </div>
      </section>

      <section class="info-grid">
        <div class="info-card">
          <h3>Расписание</h3>

          <div
              v-for="lesson in student.schedule"
              :key="lesson.subject"
              class="list-item"
          >
            <strong>{{ lesson.day }}</strong>
            <span>{{ lesson.subject }}</span>
            <small>{{ lesson.time }} | Кабинет {{ lesson.room }}</small>
          </div>
        </div>

        <div class="info-card">
          <h3>Уведомления</h3>

          <ul>
            <li
                v-for="notification in student.notifications"
                :key="notification"
            >
              {{ notification }}
            </li>
          </ul>

          <h3 class="documents-title">Документы</h3>

          <ul>
            <li
                v-for="document in student.documents"
                :key="document"
            >
              {{ document }}
            </li>
          </ul>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.dashboard-page {
  min-height: 100vh;
  background: #f3f4f6;
  color: #111827;
  animation: fadeIn 0.25s ease;
}

.dashboard-header {
  background:
      radial-gradient(circle at top left, rgba(37, 99, 235, 0.22), transparent 35%),
      linear-gradient(135deg, #0f172a, #111827);
  color: white;
  padding: 32px 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.dashboard-header h1 {
  margin: 0;
  font-size: 28px;
}

.dashboard-header p {
  margin: 6px 0 0;
  color: #cbd5e1;
}

.dashboard-content {
  padding: 32px 40px;
}

.profile-card {
  background: white;
  border-radius: 16px;
  padding: 28px;
  display: flex;
  align-items: center;
  gap: 20px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  margin-bottom: 24px;
}

.avatar {
  width: 76px;
  height: 76px;
  border-radius: 50%;
  background: #2563eb;
  color: white;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 34px;
  font-weight: 700;
}

.profile-card h2 {
  margin: 0 0 8px;
}

.profile-card p {
  margin: 4px 0;
  color: #4b5563;
}

.profile-title {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

:deep(.p-tag) {
  border-radius: 999px;
  padding: 6px 10px;
  font-weight: 700;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  background: white;
  border-radius: 16px;
  padding: 22px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-card p {
  margin: 0 0 8px;
  color: #6b7280;
}

.stat-card h3 {
  margin: 0;
  font-size: 28px;
  color: #2563eb;
}

.stat-icon {
  width: 52px;
  height: 52px;
  min-width: 52px;
  border-radius: 16px;
  background: #eff6ff;
  color: #2563eb;
  display: flex;
  justify-content: center;
  align-items: center;
}

.stat-icon i {
  font-size: 22px;
}

.quick-actions {
  background: white;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.quick-actions h3 {
  margin-top: 0;
  margin-bottom: 18px;
  font-size: 20px;
  color: #111827;
}

.quick-actions-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
  align-items: stretch;
}

.quick-action-card {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 14px;
  min-height: 96px;
  height: 100%;
  padding: 18px;
  border-radius: 14px;
  background: #f8fafc;
  border: 1px solid #e5e7eb;
  text-decoration: none;
  color: #111827;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.quick-action-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.10);
}

.quick-action-icon {
  width: 48px;
  height: 48px;
  min-width: 48px;
  border-radius: 14px;
  background: #eff6ff;
  color: #2563eb;
  display: flex;
  justify-content: center;
  align-items: center;
}

.quick-action-icon i {
  font-size: 21px;
}

.quick-action-card > div:last-child {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.quick-action-card strong {
  display: block;
  color: #2563eb;
  font-size: 16px;
  line-height: 1.3;
}

.quick-action-card span {
  display: block;
  color: #64748b;
  font-size: 14px;
  line-height: 1.4;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 24px;
}

.info-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.info-card h3 {
  margin-top: 0;
  margin-bottom: 18px;
}

.info-card p {
  margin: 10px 0;
  color: #374151;
}

.list-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 0;
  border-bottom: 1px solid #e5e7eb;
}

.list-item:last-child {
  border-bottom: none;
}

.list-item span {
  color: #2563eb;
  font-weight: 600;
}

.list-item small {
  color: #6b7280;
}

ul {
  padding-left: 20px;
  margin: 0;
}

li {
  margin-bottom: 10px;
  color: #374151;
}

.documents-title {
  margin-top: 24px;
}

.profile-card,
.stat-card,
.info-card,
.quick-actions {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.profile-card:hover,
.stat-card:hover,
.info-card:hover,
.quick-actions:hover {
  transform: translateY(-3px);
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.12);
}

.state-page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background:
      radial-gradient(circle at top left, rgba(37, 99, 235, 0.22), transparent 35%),
      linear-gradient(135deg, #0f172a, #111827);
  padding: 24px;
}

.state-card {
  width: 100%;
  max-width: 520px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 24px;
  padding: 36px 28px;
  text-align: center;
  color: #111827;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.22);
  animation: cardAppear 0.35s ease;
}

.state-card h3 {
  margin: 18px 0 10px;
  font-size: 24px;
  font-weight: 800;
  color: #111827;
}

.state-card p {
  margin: 0;
  color: #64748b;
  font-size: 15px;
  line-height: 1.6;
}

.loading-dots {
  margin-top: 20px;
  display: flex;
  justify-content: center;
  gap: 8px;
}

.loading-dots span {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #2563eb;
  animation: bounceDots 1.2s infinite ease-in-out;
}

.loading-dots span:nth-child(2) {
  animation-delay: 0.2s;
}

.loading-dots span:nth-child(3) {
  animation-delay: 0.4s;
}

.error-card {
  border: 1px solid #fecaca;
  background: linear-gradient(180deg, #ffffff 0%, #fff7f7 100%);
}

.error-icon {
  width: 64px;
  height: 64px;
  margin: 0 auto 16px;
  border-radius: 50%;
  background: #ef4444;
  color: white;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 32px;
  font-weight: 800;
  box-shadow: 0 12px 24px rgba(239, 68, 68, 0.2);
}

:deep(.error-card .p-button) {
  margin-top: 20px;
  background: #2563eb;
  border: none;
  border-radius: 12px;
  padding: 12px 22px;
  font-weight: 700;
}

:deep(.error-card .p-button:hover) {
  background: #1d4ed8;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes cardAppear {
  from {
    opacity: 0;
    transform: translateY(14px) scale(0.97);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes bounceDots {
  0%,
  80%,
  100% {
    transform: scale(0.7);
    opacity: 0.5;
  }

  40% {
    transform: scale(1);
    opacity: 1;
  }
}

@media (max-width: 900px) {
  .dashboard-header {
    padding: 24px;
  }

  .stats-grid,
  .info-grid,
  .quick-actions-grid {
    grid-template-columns: 1fr;
  }

  .dashboard-content {
    padding: 24px;
  }
}
</style>
