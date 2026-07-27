const express = require('express')
const cors = require('cors')

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

const student = {
    fullName: 'Жумабек Досжан Айдынулы',
    role: 'Студент',
    studentId: 'ST-2026-001',
    group: 'IT-23-1',
    course: '3 курс',
    speciality: 'Информационные системы',
    gpa: 3.75,
    email: 'student@narxoz.kz',
    phone: '+7 777 123 45 67',
    advisor: 'Онербаева К. С.',
    status: 'Активный студент',

    stats: [
        { title: 'GPA', value: '3.75' },
        { title: 'Курс', value: '3' },
        { title: 'Предметы', value: '6' },
        { title: 'Посещаемость', value: '92%' }
    ],

    schedule: [
        {
            day: 'Понедельник',
            subject: 'Web Development',
            time: '09:00 - 10:30',
            room: '305'
        },
        {
            day: 'Вторник',
            subject: 'Database Systems',
            time: '11:00 - 12:30',
            room: '214'
        },
        {
            day: 'Среда',
            subject: 'Project Management',
            time: '14:00 - 15:30',
            room: '108'
        }
    ],

    notifications: [
        'Сдать отчёт по практике до конца недели',
        'Проверить расписание занятий',
        'Подготовить материалы для защиты'
    ],

    documents: [
        'Студенческий билет',
        'Справка об обучении',
        'Отчёт по практике'
    ]
}

const teacher = {
    fullName: 'Онербаева Камилла Сериковна',
    role: 'Преподаватель',
    teacherId: 'T-2026-015',
    department: 'Кафедра информационных систем',
    position: 'Старший преподаватель',
    email: 'teacher@narxoz.kz',
    phone: '+7 701 555 22 11',
    experience: '7 лет',
    status: 'Активный преподаватель',

    stats: [
        { title: 'Группы', value: '4' },
        { title: 'Студенты', value: '86' },
        { title: 'Предметы', value: '3' },
        { title: 'Стаж', value: '7 лет' }
    ],

    subjects: [
        {
            name: 'Web Development',
            group: 'IT-23-1',
            time: 'Понедельник, 09:00'
        },
        {
            name: 'Database Systems',
            group: 'IS-22-2',
            time: 'Вторник, 11:00'
        },
        {
            name: 'Frontend Frameworks',
            group: 'IT-21-3',
            time: 'Среда, 14:00'
        }
    ],

    tasks: [
        'Проверить отчёты студентов по практике',
        'Подготовить материалы для следующей лекции',
        'Обновить список заданий в системе'
    ],

    documents: [
        'Расписание занятий',
        'Список студентов',
        'Учебный план'
    ]
}

let subjects = [
    {
        id: 1,
        name: 'Web Development',
        teacher: 'Онербаева К. С.',
        credits: 5,
        group: 'IT-23-1'
    },
    {
        id: 2,
        name: 'Database Systems',
        teacher: 'Онербаева К. С.',
        credits: 4,
        group: 'IS-22-2'
    },
    {
        id: 3,
        name: 'Frontend Frameworks',
        teacher: 'Онербаева К. С.',
        credits: 5,
        group: 'IT-21-3'
    }
]

let nextSubjectId = subjects.length + 1

app.get('/api/student', (req, res) => {
    res.json(student)
})

app.get('/api/teacher', (req, res) => {
    res.json(teacher)
})

app.get('/api/subjects', (req, res) => {
    res.json(subjects)
})

app.post('/api/subjects', (req, res) => {
    const newSubject = {
        id: nextSubjectId++,
        name: req.body.name,
        teacher: req.body.teacher,
        credits: Number(req.body.credits),
        group: req.body.group
    }

    subjects.push(newSubject)

    res.status(201).json(newSubject)
})

app.put('/api/subjects/:id', (req, res) => {
    const subjectId = Number(req.params.id)

    subjects = subjects.map((subject) => {
        if (subject.id === subjectId) {
            return {
                ...subject,
                name: req.body.name,
                teacher: req.body.teacher,
                credits: Number(req.body.credits),
                group: req.body.group
            }
        }

        return subject
    })

    const updatedSubject = subjects.find((subject) => subject.id === subjectId)

    res.json(updatedSubject)
})

app.delete('/api/subjects/:id', (req, res) => {
    const subjectId = Number(req.params.id)

    subjects = subjects.filter((subject) => subject.id !== subjectId)

    res.json({
        message: 'Предмет удалён'
    })
})

app.listen(PORT, () => {
    console.log(`Backend server is running on http://localhost:${PORT}`)
})