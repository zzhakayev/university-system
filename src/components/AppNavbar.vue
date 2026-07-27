<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import Button from 'primevue/button'
import { logoutUser, getCurrentUser } from '@/services/authService'

const router = useRouter()

const currentUser = computed(() => {
  return getCurrentUser()
})

const isAdmin = computed(() => {
  return currentUser.value?.login === 'admin'
})

function logout() {
  logoutUser()
  router.replace('/')
}
</script>

<template>
  <header class="navbar">
    <div class="navbar-left">
      <div class="logo-box">
        US
      </div>

      <div>
        <h2>University System</h2>
        <p>Academic management panel</p>
      </div>
    </div>

    <nav class="navbar-links">
      <RouterLink
          v-if="!isAdmin"
          to="/home"
      >
        <i class="pi pi-user"></i>
        <span>Student</span>
      </RouterLink>

      <RouterLink
          v-if="isAdmin"
          to="/profile"
      >
        <i class="pi pi-briefcase"></i>
        <span>Teacher</span>
      </RouterLink>

      <RouterLink
          v-if="isAdmin"
          to="/subjects"
      >
        <i class="pi pi-book"></i>
        <span>Subjects</span>
      </RouterLink>
    </nav>

    <Button
        label="Выйти"
        class="logout-button"
        @click="logout"
    />
  </header>
</template>

<style scoped>
.navbar {
  background: linear-gradient(135deg, #0f172a, #111827);
  color: white;
  padding: 18px 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 28px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.22);
}

.navbar-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.logo-box {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  background: #2563eb;
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: 800;
  font-size: 18px;
  box-shadow: 0 10px 24px rgba(37, 99, 235, 0.35);
}

.navbar-left h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
}

.navbar-left p {
  margin: 4px 0 0;
  color: #94a3b8;
  font-size: 13px;
}

.navbar-links {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 14px;
}

.navbar-links a {
  color: #cbd5e1;
  text-decoration: none;
  font-weight: 600;
  font-size: 14px;
  padding: 10px 14px;
  border-radius: 10px;
  transition: 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;
}

.navbar-links a:hover {
  color: white;
  background: rgba(255, 255, 255, 0.08);
}

.navbar-links a.router-link-active {
  color: white;
  background: #2563eb;
  box-shadow: 0 8px 18px rgba(37, 99, 235, 0.28);
}

.navbar-links i {
  font-size: 14px;
}

.logout-button {
  min-width: 96px;
}

:deep(.logout-button) {
  background: #ef4444;
  border: none;
  border-radius: 12px;
  font-weight: 700;
}

:deep(.logout-button:hover) {
  background: #dc2626;
}

@media (max-width: 900px) {
  .navbar {
    flex-direction: column;
    align-items: stretch;
    padding: 20px;
  }

  .navbar-left {
    justify-content: center;
    text-align: center;
  }

  .navbar-links {
    justify-content: center;
    flex-wrap: wrap;
  }

  :deep(.logout-button) {
    width: 100%;
  }
}

@media (max-width: 520px) {
  .navbar-left {
    flex-direction: column;
  }

  .navbar-links {
    flex-direction: column;
  }

  .navbar-links a {
    width: 100%;
    justify-content: center;
    text-align: center;
  }
}
</style>