import api from './api'

export async function getStudentData() {
    const response = await api.get('/student')
    return response.data
}