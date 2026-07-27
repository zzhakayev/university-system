<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Select from 'primevue/select'
import ProgressSpinner from 'primevue/progressspinner'
import AppNavbar from '@/components/AppNavbar.vue'
import { useToast } from 'primevue/usetoast'
import ConfirmDialog from 'primevue/confirmdialog'
import { useConfirm } from 'primevue/useconfirm'
import {
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
  type Subject
} from '@/services/subjectService'

const subjects = ref<Subject[]>([])
const loading = ref(false)
const apiError = ref('')
const loadError = ref('')
const saving = ref(false)

const toast = useToast()
const confirm = useConfirm()

const searchQuery = ref('')
const groupFilter = ref<string | null>(null)
const currentPage = ref(1)
const itemsPerPage = 5

const form = ref({
  name: '',
  teacher: '',
  credits: null as number | null,
  group: ''
})

const errors = ref({
  name: '',
  teacher: '',
  credits: '',
  group: ''
})

const editingId = ref<number | null>(null)

const groups = computed(() => {
  const allGroups = subjects.value.map((subject) => subject.group)
  return [...new Set(allGroups)]
})

const filteredSubjects = computed(() => {
  return subjects.value.filter((subject) => {
    const searchText = searchQuery.value.toLowerCase()

    const matchesSearch =
        subject.name.toLowerCase().includes(searchText) ||
        subject.teacher.toLowerCase().includes(searchText) ||
        subject.group.toLowerCase().includes(searchText)

    const matchesGroup =
        !groupFilter.value || subject.group === groupFilter.value

    return matchesSearch && matchesGroup
  })
})

const totalPages = computed(() => {
  return Math.ceil(filteredSubjects.value.length / itemsPerPage) || 1
})

const paginatedSubjects = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage

  return filteredSubjects.value.slice(start, end)
})

const totalSubjects = computed(() => subjects.value.length)
const totalGroups = computed(() => groups.value.length)

const totalCredits = computed(() => {
  return subjects.value.reduce((sum, subject) => sum + subject.credits, 0)
})

const totalTeachers = computed(() => {
  const teachers = subjects.value.map((subject) => subject.teacher)
  return new Set(teachers).size
})

async function loadSubjects() {
  try {
    loading.value = true
    loadError.value = ''
    subjects.value = await getSubjects()
  } catch {
    loadError.value = 'Не удалось загрузить список предметов. Проверьте, запущен ли backend-сервер.'
  } finally {
    loading.value = false
  }
}

function validateForm() {
  let isValid = true

  errors.value = {
    name: '',
    teacher: '',
    credits: '',
    group: ''
  }

  if (!form.value.name.trim()) {
    errors.value.name = 'Введите название предмета'
    isValid = false
  }

  if (!form.value.teacher.trim()) {
    errors.value.teacher = 'Введите имя преподавателя'
    isValid = false
  }

  if (!form.value.credits || form.value.credits <= 0) {
    errors.value.credits = 'Количество кредитов должно быть больше 0'
    isValid = false
  }

  if (!form.value.group.trim()) {
    errors.value.group = 'Введите группу'
    isValid = false
  }

  const duplicate = subjects.value.some((subject) =>
      subject.name.toLowerCase() === form.value.name.trim().toLowerCase() &&
      subject.group.toLowerCase() === form.value.group.trim().toLowerCase() &&
      subject.id !== editingId.value
  )

  if (duplicate) {
    errors.value.name = 'Этот предмет уже есть у данной группы'
    isValid = false
  }

  return isValid
}

async function saveSubject() {
  if (!validateForm()) {
    return
  }

  try {
    saving.value = true
    apiError.value = ''

    const subjectData = {
      name: form.value.name,
      teacher: form.value.teacher,
      credits: Number(form.value.credits),
      group: form.value.group
    }

    if (editingId.value) {
      await updateSubject(editingId.value, subjectData)

      toast.add({
        severity: 'success',
        summary: 'Успешно',
        detail: 'Предмет успешно изменён',
        life: 3000
      })
    } else {
      await createSubject(subjectData)

      toast.add({
        severity: 'success',
        summary: 'Успешно',
        detail: 'Предмет успешно добавлен',
        life: 3000
      })
    }

    resetForm()
    currentPage.value = 1
    await loadSubjects()
  } catch {
    apiError.value = 'Не удалось сохранить предмет. Проверьте подключение к backend.'
  } finally {
    saving.value = false
  }
}

function editSubject(subject: Subject) {
  editingId.value = subject.id

  form.value = {
    name: subject.name,
    teacher: subject.teacher,
    credits: subject.credits,
    group: subject.group
  }

  errors.value = {
    name: '',
    teacher: '',
    credits: '',
    group: ''
  }

  apiError.value = ''
}

function removeSubject(id: number) {
  confirm.require({
    message: 'Вы уверены, что хотите удалить этот предмет?',
    header: 'Подтверждение удаления',
    rejectLabel: 'Отмена',
    acceptLabel: 'Удалить',
    rejectClass: 'p-button-secondary',
    acceptClass: 'p-button-danger',

    accept: async () => {
      try {
        await deleteSubject(id)

        toast.add({
          severity: 'success',
          summary: 'Удалено',
          detail: 'Предмет успешно удалён',
          life: 3000
        })

        await loadSubjects()
      } catch {
        apiError.value = 'Не удалось удалить предмет. Проверьте подключение к backend.'
      }
    }
  })
}

function resetForm() {
  editingId.value = null

  form.value = {
    name: '',
    teacher: '',
    credits: null,
    group: ''
  }

  errors.value = {
    name: '',
    teacher: '',
    credits: '',
    group: ''
  }

  apiError.value = ''
}

function nextPage() {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
  }
}

function previousPage() {
  if (currentPage.value > 1) {
    currentPage.value--
  }
}

function resetFilters() {
  searchQuery.value = ''
  groupFilter.value = null
  currentPage.value = 1
}

onMounted(() => {
  loadSubjects()
})
</script>

<template>
  <div class="subjects-page">
    <ConfirmDialog />
    <AppNavbar />

    <div class="subjects-header">
      <div>
        <h1>CRUD Subjects</h1>
        <p>Управление списком предметов</p>
      </div>
    </div>

    <div class="content">
      <section class="overview-grid">
        <div class="overview-card">
          <div class="overview-icon">
            <i class="pi pi-book"></i>
          </div>

          <div>
            <span class="overview-label">Всего предметов</span>
            <h3>{{ totalSubjects }}</h3>
            <p>Количество дисциплин в системе</p>
          </div>
        </div>

        <div class="overview-card">
          <div class="overview-icon">
            <i class="pi pi-users"></i>
          </div>

          <div>
            <span class="overview-label">Группы</span>
            <h3>{{ totalGroups }}</h3>
            <p>Учебные группы в списке</p>
          </div>
        </div>

        <div class="overview-card">
          <div class="overview-icon">
            <i class="pi pi-star"></i>
          </div>

          <div>
            <span class="overview-label">Кредиты</span>
            <h3>{{ totalCredits }}</h3>
            <p>Общее количество кредитов</p>
          </div>
        </div>

        <div class="overview-card">
          <div class="overview-icon">
            <i class="pi pi-briefcase"></i>
          </div>

          <div>
            <span class="overview-label">Преподаватели</span>
            <h3>{{ totalTeachers }}</h3>
            <p>Уникальные преподаватели</p>
          </div>
        </div>
      </section>

      <section class="form-card">
        <h2>{{ editingId ? 'Изменить предмет' : 'Добавить предмет' }}</h2>

        <div class="form-grid">
          <div class="field">
            <label>Название предмета</label>
            <InputText
                v-model="form.name"
                placeholder="Например: Web Development"
            />
            <small v-if="errors.name" class="field-error">
              {{ errors.name }}
            </small>
          </div>

          <div class="field">
            <label>Преподаватель</label>
            <InputText
                v-model="form.teacher"
                placeholder="ФИО преподавателя"
            />
            <small v-if="errors.teacher" class="field-error">
              {{ errors.teacher }}
            </small>
          </div>

          <div class="field">
            <label>Кредиты</label>
            <InputNumber
                v-model="form.credits"
                :min="0"
                placeholder="Например: 5"
            />
            <small v-if="errors.credits" class="field-error">
              {{ errors.credits }}
            </small>
          </div>

          <div class="field">
            <label>Группа</label>
            <InputText
                v-model="form.group"
                placeholder="Например: IT-23-1"
            />
            <small v-if="errors.group" class="field-error">
              {{ errors.group }}
            </small>
          </div>
        </div>

        <p v-if="apiError" class="error">{{ apiError }}</p>

        <div class="actions">
          <Button
              :label="editingId ? 'Сохранить изменения' : 'Добавить предмет'"
              :loading="saving"
              :disabled="saving"
              @click="saveSubject()"
          />

          <Button
              v-if="editingId"
              label="Отмена"
              severity="secondary"
              :disabled="saving"
              @click="resetForm()"
          />
        </div>
      </section>

      <section class="table-card">
        <h2>Список предметов</h2>

        <div class="table-controls">
          <InputText
              v-model="searchQuery"
              placeholder="Поиск по предмету, преподавателю или группе"
              @input="currentPage = 1"
          />

          <Select
              v-model="groupFilter"
              :options="groups"
              placeholder="Все группы"
              showClear
              class="group-select"
              @update:modelValue="currentPage = 1"
          />

          <Button
              label="Сбросить"
              severity="secondary"
              @click="resetFilters()"
          />
        </div>

        <div v-if="loading" class="loading-state">
          <div class="loading-card">
            <ProgressSpinner
                style="width: 70px; height: 70px"
                strokeWidth="4"
                animationDuration=".9s"
            />

            <h3>Загрузка предметов</h3>
            <p>Подготавливаю данные и обновляю список дисциплин...</p>

            <div class="loading-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>

        <div v-else-if="loadError" class="loading-state">
          <div class="error-card">
            <div class="error-icon">!</div>

            <h3>Не удалось загрузить данные</h3>
            <p>{{ loadError }}</p>

            <Button
                label="Повторить"
                icon="pi pi-refresh"
                severity="secondary"
                @click="loadSubjects()"
            />
          </div>
        </div>

        <div v-else class="table-wrapper">
          <table>
            <thead>
            <tr>
              <th>ID</th>
              <th>Предмет</th>
              <th>Преподаватель</th>
              <th>Кредиты</th>
              <th>Группа</th>
              <th>Действия</th>
            </tr>
            </thead>

            <tbody>
            <tr v-for="subject in paginatedSubjects" :key="subject.id">
              <td>{{ subject.id }}</td>
              <td>{{ subject.name }}</td>
              <td>{{ subject.teacher }}</td>
              <td>{{ subject.credits }}</td>
              <td>{{ subject.group }}</td>

              <td class="table-actions">
                <Button
                    label="Изменить"
                    size="small"
                    @click="editSubject(subject)"
                />

                <Button
                    label="Удалить"
                    size="small"
                    severity="danger"
                    @click="removeSubject(subject.id)"
                />
              </td>
            </tr>

            <tr v-if="paginatedSubjects.length === 0">
              <td colspan="6" class="empty-text">
                Ничего не найдено
              </td>
            </tr>
            </tbody>
          </table>

          <div class="pagination">
            <Button
                label="Назад"
                severity="secondary"
                :disabled="currentPage === 1"
                @click="previousPage()"
            />

            <span>
              Страница {{ currentPage }} из {{ totalPages }}
            </span>

            <Button
                label="Вперёд"
                severity="secondary"
                :disabled="currentPage === totalPages"
                @click="nextPage()"
            />
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.subjects-page {
  min-height: 100vh;
  background: #f3f4f6;
  color: #111827;
  animation: fadeIn 0.25s ease;
}

.subjects-header {
  background:
      radial-gradient(circle at top left, rgba(37, 99, 235, 0.22), transparent 35%),
      linear-gradient(135deg, #0f172a, #111827);
  color: white;
  padding: 32px 40px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.subjects-header h1 {
  margin: 0;
  font-size: 28px;
}

.subjects-header p {
  margin: 6px 0 0;
  color: #cbd5e1;
}

.content {
  padding: 32px 40px;
}

.overview-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.overview-card {
  background: white;
  border-radius: 18px;
  padding: 22px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  border: 1px solid #eef2f7;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  display: flex;
  align-items: center;
  gap: 18px;
}

.overview-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.12);
}

.overview-icon {
  width: 54px;
  height: 54px;
  min-width: 54px;
  border-radius: 16px;
  background: #eff6ff;
  color: #2563eb;
  display: flex;
  justify-content: center;
  align-items: center;
}

.overview-icon i {
  font-size: 22px;
}

.overview-card > div:last-child {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.overview-label {
  display: inline-block;
  width: fit-content;
  color: #2563eb;
  background: #eff6ff;
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 14px;
}

.overview-card h3 {
  margin: 0;
  font-size: 32px;
  color: #0f172a;
}

.overview-card p {
  margin: 8px 0 0;
  color: #64748b;
  font-size: 14px;
}

.form-card,
.table-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.form-card:hover,
.table-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.12);
}

.form-card h2,
.table-card h2 {
  margin-top: 0;
  margin-bottom: 20px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field label {
  font-weight: 600;
  color: #374151;
}

:deep(.p-inputtext),
:deep(.p-inputnumber),
:deep(.p-inputnumber-input) {
  width: 100%;
  height: 44px;
}

.actions {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}

.field-error,
.error {
  color: #dc2626;
  font-weight: 600;
}

.field-error {
  font-size: 13px;
  margin-top: 4px;
}

.error {
  margin-top: 16px;
}

.table-controls {
  display: grid;
  grid-template-columns: 2fr 1fr auto;
  gap: 12px;
  margin-bottom: 20px;
  align-items: center;
}

:deep(.group-select) {
  width: 100%;
  min-height: 44px;
}

:deep(.p-select) {
  min-height: 44px;
  border-radius: 10px;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
}

:deep(.p-select:hover) {
  border-color: #2563eb;
  transform: translateY(-1px);
}

:deep(.p-select.p-focus) {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
}

:deep(.group-select .p-select-label) {
  display: flex;
  align-items: center;
}

.loading-state {
  min-height: 320px;
  border: 1px dashed #cbd5e1;
  border-radius: 18px;
  background:
      radial-gradient(circle at top, rgba(37, 99, 235, 0.08), transparent 38%),
      #f8fafc;
  color: #475569;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 28px;
}

.loading-card,
.error-card {
  width: 100%;
  max-width: 520px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 24px;
  padding: 36px 28px;
  text-align: center;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.08);
  animation: cardAppear 0.35s ease;
}

.loading-card h3,
.error-card h3 {
  margin: 18px 0 10px;
  font-size: 24px;
  font-weight: 700;
  color: #111827;
}

.loading-card p,
.error-card p {
  margin: 0;
  color: #6b7280;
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
  font-weight: 700;
  box-shadow: 0 12px 24px rgba(239, 68, 68, 0.2);
}

:deep(.error-card .p-button) {
  margin-top: 20px;
  background: #2563eb;
  border: none;
  border-radius: 12px;
  padding: 12px 22px;
  font-weight: 600;
}

:deep(.error-card .p-button:hover) {
  background: #1d4ed8;
}

.table-wrapper {
  width: 100%;
  overflow-x: auto;
}

.table-wrapper table {
  min-width: 850px;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 14px;
  border-bottom: 1px solid #e5e7eb;
  text-align: left;
}

th {
  background: #f8fafc;
  color: #334155;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

tbody tr {
  transition: background 0.2s ease;
}

tbody tr:hover {
  background: #f8fafc;
}

.table-actions {
  display: flex;
  gap: 8px;
}

.table-actions :deep(.p-button) {
  padding: 8px 12px;
  border-radius: 8px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
}

.pagination span {
  font-weight: 600;
  color: #374151;
}

.empty-text {
  text-align: center;
  color: #6b7280;
  padding: 20px;
}

:deep(.p-button) {
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
}

:deep(.p-button:hover) {
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(37, 99, 235, 0.18);
}

:deep(.p-button:active) {
  transform: scale(0.98);
}

:deep(.p-button-danger:hover) {
  box-shadow: 0 8px 18px rgba(220, 38, 38, 0.2);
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
  .form-grid,
  .table-controls {
    grid-template-columns: 1fr;
  }

  .overview-grid {
    grid-template-columns: 1fr 1fr;
  }

  .content {
    padding: 24px;
  }

  table {
    font-size: 14px;
  }
}

@media (max-width: 520px) {
  .overview-grid {
    grid-template-columns: 1fr;
  }
}
</style>
