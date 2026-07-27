import api from './api'

export type Subject = {
    id: number
    name: string
    teacher: string
    credits: number
    group: string
}

export async function getSubjects() {
    const response = await api.get('/subjects')
    return response.data
}

export async function createSubject(subject: Omit<Subject, 'id'>) {
    const response = await api.post('/subjects', subject)
    return response.data
}

export async function updateSubject(id: number, subject: Omit<Subject, 'id'>) {
    const response = await api.put(`/subjects/${id}`, subject)
    return response.data
}

export async function deleteSubject(id: number) {
    const response = await api.delete(`/subjects/${id}`)
    return response.data
}