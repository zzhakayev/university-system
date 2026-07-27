type User = {
    name?: string
    login: string
    password: string
}

const TOKEN_KEY = 'token'
const CURRENT_USER_KEY = 'currentUser'
const REGISTERED_USER_KEY = 'registeredUser'

function createFakeToken(login: string) {
    return `fake-jwt-token-${login}-${Date.now()}`
}

export function loginUser(login: string, password: string): boolean {
    const savedUser = localStorage.getItem(REGISTERED_USER_KEY)

    if (savedUser) {
        const user: User = JSON.parse(savedUser)

        if (login === user.login && password === user.password) {
            localStorage.setItem(TOKEN_KEY, createFakeToken(user.login))
            localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
            return true
        }
    }

    if (login === 'admin' && password === '1234') {
        const adminUser: User = {
            name: 'Admin',
            login: 'admin',
            password: '1234'
        }

        localStorage.setItem(TOKEN_KEY, createFakeToken(adminUser.login))
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(adminUser))
        return true
    }

    return false
}

export function isAuthenticated(): boolean {
    return !!localStorage.getItem(TOKEN_KEY)
}

export function logoutUser() {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(CURRENT_USER_KEY)
}

export function getCurrentUser(): User | null {
    const user = localStorage.getItem(CURRENT_USER_KEY)

    if (!user) {
        return null
    }

    return JSON.parse(user)
}