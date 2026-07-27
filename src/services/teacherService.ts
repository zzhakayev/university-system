import api from './api'

export async function getTeacherData() {
    const response = await api.get('/teacher')
    return response.data
}