import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import Login from '@/components/Login.vue'
import Home from '@/components/Home.vue'
import Register from '@/components/Register.vue'
import Profile from '@/components/Profile.vue'
import Subjects from '@/components/Subjects.vue'
import { isAuthenticated, getCurrentUser } from '@/services/authService'

const routes: RouteRecordRaw[] = [
    {
        path: '/',
        component: Login,
        meta: { guestOnly: true }
    },
    {
        path: '/register',
        component: Register,
        meta: { guestOnly: true }
    },
    {
        path: '/home',
        component: Home,
        meta: {
            requiresAuth: true,
            roles: ['student']
        }
    },
    {
        path: '/profile',
        component: Profile,
        meta: {
            requiresAuth: true,
            roles: ['admin']
        }
    },
    {
        path: '/subjects',
        component: Subjects,
        meta: {
            requiresAuth: true,
            roles: ['admin']
        }
    },
    {
        path: '/:pathMatch(.*)*',
        redirect: () => {
            const currentUser = getCurrentUser()

            if (!isAuthenticated()) {
                return '/'
            }

            if (currentUser?.login === 'admin') {
                return '/profile'
            }

            return '/home'
        }
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

router.beforeEach((to) => {
    const loggedIn = isAuthenticated()
    const currentUser = getCurrentUser()

    const isAdmin = currentUser?.login === 'admin'
    const userRole = isAdmin ? 'admin' : 'student'

    if (to.meta.requiresAuth && !loggedIn) {
        return '/'
    }

    if (to.meta.guestOnly && loggedIn) {
        return isAdmin ? '/profile' : '/home'
    }

    const allowedRoles = to.meta.roles as string[] | undefined

    if (allowedRoles && !allowedRoles.includes(userRole)) {
        return isAdmin ? '/profile' : '/home'
    }

    return true
})

export default router