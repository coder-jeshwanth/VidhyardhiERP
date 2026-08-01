import React, { useState, useRef } from 'react'
import { Calendar, Clock, ChevronLeft, ChevronRight, ChevronDown, X, User, BookOpen, MessageSquare, CheckCircle, BarChart2, } from 'lucide-react'
import '../styles/Attendance.css'


interface WeekCellData {
  subject: string
  time: string
  teacher: string
  status: 'present' | 'absent' | 'not-marked' | 'not-conducted' | 'empty'
}

interface MonthSubject {
  name: string
  percentage: number
  status: 'present' | 'absent' | 'not-marked' | 'not-conducted'
}

interface MonthDataDetail {
  name: string
  percentage: number
  totalLectures: number
  present: number
  absent: number
  subjects: MonthSubject[]
}

interface StandardDetails {
  label: string
  academicYear: string
  overall: {
    totalClasses: number
    present: number
    absent: number
    percentage: number
  }
  months: MonthDataDetail[]
}

const standardsData: Record<string, StandardDetails> = {
  '5': {
    label: '5th Standard',
    academicYear: '2026-27',
    overall: { totalClasses: 298, present: 250, absent: 48, percentage: 83.89 },
    months: [
      {
        name: 'June 2026', percentage: 98.28, totalLectures: 58, present: 57, absent: 1, subjects: [
          { name: 'Mathematics', percentage: 100, status: 'present' },
          { name: 'English', percentage: 98, status: 'present' },
          { name: 'Science', percentage: 100, status: 'present' },
          { name: 'Hindi', percentage: 95, status: 'present' },
          { name: 'Social Studies', percentage: 98, status: 'present' }
        ]
      },
      {
        name: 'July 2026', percentage: 59.83, totalLectures: 117, present: 70, absent: 47, subjects: [
          { name: 'Mathematics', percentage: 60, status: 'present' },
          { name: 'English', percentage: 57, status: 'present' },
          { name: 'Science', percentage: 56, status: 'present' },
          { name: 'Hindi', percentage: 69, status: 'present' },
          { name: 'Social Studies', percentage: 58, status: 'present' }
        ]
      },
      {
        name: 'August 2026', percentage: 100, totalLectures: 113, present: 113, absent: 0, subjects: [
          { name: 'Mathematics', percentage: 100, status: 'present' },
          { name: 'English', percentage: 100, status: 'present' },
          { name: 'Science', percentage: 100, status: 'present' },
          { name: 'Hindi', percentage: 100, status: 'present' },
          { name: 'Social Studies', percentage: 100, status: 'present' }
        ]
      },
      {
        name: 'September 2026', percentage: 100, totalLectures: 10, present: 10, absent: 0, subjects: [
          { name: 'Mathematics', percentage: 100, status: 'present' },
          { name: 'English', percentage: 100, status: 'present' },
          { name: 'Science', percentage: 100, status: 'present' },
          { name: 'Hindi', percentage: 100, status: 'present' },
          { name: 'Social Studies', percentage: 100, status: 'present' }
        ]
      }
    ]
  },
  '4': {
    label: '4th Standard',
    academicYear: '2025-26',
    overall: { totalClasses: 950, present: 894, absent: 56, percentage: 94.1 },
    months: [
      {
        name: 'June 2025', percentage: 95.5, totalLectures: 90, present: 86, absent: 4, subjects: [
          { name: 'Mathematics', percentage: 96, status: 'present' },
          { name: 'English', percentage: 94, status: 'present' },
          { name: 'Science', percentage: 95, status: 'present' },
          { name: 'Hindi', percentage: 97, status: 'present' },
          { name: 'EVS', percentage: 95, status: 'present' }
        ]
      },
      {
        name: 'July 2025', percentage: 92.8, totalLectures: 95, present: 88, absent: 7, subjects: [
          { name: 'Mathematics', percentage: 93, status: 'present' },
          { name: 'English', percentage: 91, status: 'present' },
          { name: 'Science', percentage: 94, status: 'present' },
          { name: 'Hindi', percentage: 93, status: 'present' },
          { name: 'EVS', percentage: 92, status: 'present' }
        ]
      },
      {
        name: 'August 2025', percentage: 96.0, totalLectures: 100, present: 96, absent: 4, subjects: [
          { name: 'Mathematics', percentage: 98, status: 'present' },
          { name: 'English', percentage: 95, status: 'present' },
          { name: 'Science', percentage: 96, status: 'present' },
          { name: 'Hindi', percentage: 95, status: 'present' },
          { name: 'EVS', percentage: 96, status: 'present' }
        ]
      },
      {
        name: 'September 2025', percentage: 93.3, totalLectures: 90, present: 84, absent: 6, subjects: [
          { name: 'Mathematics', percentage: 92, status: 'present' },
          { name: 'English', percentage: 95, status: 'present' },
          { name: 'Science', percentage: 93, status: 'present' },
          { name: 'Hindi', percentage: 93, status: 'present' },
          { name: 'EVS', percentage: 94, status: 'present' }
        ]
      }
    ]
  },
  '3': {
    label: '3rd Standard',
    academicYear: '2024-25',
    overall: { totalClasses: 920, present: 839, absent: 81, percentage: 91.2 },
    months: [
      {
        name: 'June 2024', percentage: 90.0, totalLectures: 80, present: 72, absent: 8, subjects: [
          { name: 'Mathematics', percentage: 91, status: 'present' },
          { name: 'English', percentage: 89, status: 'present' },
          { name: 'EVS', percentage: 90, status: 'present' },
          { name: 'Hindi', percentage: 90, status: 'present' }
        ]
      },
      {
        name: 'July 2024', percentage: 92.5, totalLectures: 88, present: 81, absent: 7, subjects: [
          { name: 'Mathematics', percentage: 93, status: 'present' },
          { name: 'English', percentage: 90, status: 'present' },
          { name: 'EVS', percentage: 94, status: 'present' },
          { name: 'Hindi', percentage: 93, status: 'present' }
        ]
      }
    ]
  },
  '2': {
    label: '2nd Standard',
    academicYear: '2023-24',
    overall: { totalClasses: 900, present: 798, absent: 102, percentage: 88.7 },
    months: [
      {
        name: 'June 2023', percentage: 88.0, totalLectures: 85, present: 75, absent: 10, subjects: [
          { name: 'Mathematics', percentage: 89, status: 'present' },
          { name: 'English', percentage: 87, status: 'present' },
          { name: 'EVS', percentage: 88, status: 'present' },
          { name: 'Hindi', percentage: 88, status: 'present' }
        ]
      }
    ]
  },
  '1': {
    label: '1st Standard',
    academicYear: '2022-23',
    overall: { totalClasses: 880, present: 813, absent: 67, percentage: 92.4 },
    months: [
      {
        name: 'June 2022', percentage: 92.0, totalLectures: 85, present: 78, absent: 7, subjects: [
          { name: 'Mathematics', percentage: 93, status: 'present' },
          { name: 'English', percentage: 91, status: 'present' },
          { name: 'EVS', percentage: 92, status: 'present' },
          { name: 'Hindi', percentage: 92, status: 'present' }
        ]
      }
    ]
  }
}

const getDailyAttendance = (monthName: string, subjectName: string) => {
  if (monthName.includes('January 2026') && subjectName === 'all') {
    return [
      { date: '20-01-2026', periods: ['L', 'L', 'L', 'L', 'NA', 'NA', 'NA', 'NA'], present: 4, absent: 0 },
      { date: '21-01-2026', periods: ['✓', '✓', '✓', '✓', 'NA', '✓', '✓', 'NA'], present: 6, absent: 0 },
      { date: '22-01-2026', periods: ['✓', '✓', '✓', '✓', 'NA', 'NA', 'NA', 'NA'], present: 4, absent: 0 },
      { date: '23-01-2026', periods: ['✓', '✓', '✗', '✓', 'NA', '✓', '✓', 'NA'], present: 5, absent: 1 },
      { date: '24-01-2026', periods: ['✓', '✓', '✗', '✗', 'NA', 'NA', 'NA', 'NA'], present: 2, absent: 2 },
      { date: '27-01-2026', periods: ['✗', '✗', '✗', '✗', 'NA', '✗', '✗', '✗'], present: 0, absent: 7 },
      { date: '28-01-2026', periods: ['✓', '✓', 'L', '✓', 'NA', '✓', '✓', 'NA'], present: 6, absent: 0 }
    ]
  }

  if (monthName.includes('December 2025') && subjectName === 'SDA') {
    return [
      { date: '08-12-2025', periods: ['✓', 'NA', '✓', 'NA', 'NA', '✓'], present: 3, absent: 0 },
      { date: '09-12-2025', periods: ['NA', '✓', 'NA', '✓', 'NA', 'NA'], present: 2, absent: 0 },
      { date: '10-12-2025', periods: ['✓', 'NA', 'NA', '✓', 'NA', '✓'], present: 3, absent: 0 },
      { date: '11-12-2025', periods: ['NA', 'L', 'NA', 'NA', 'NA', 'NA'], present: 1, absent: 0 },
      { date: '12-12-2025', periods: ['NA', '✓', 'NA', '✓', 'NA', '✓'], present: 3, absent: 0 },
      { date: '13-12-2025', periods: ['NA', '✓', 'NA', 'NA', 'NA', 'NA'], present: 1, absent: 0 },
      { date: '16-12-2025', periods: ['NA', '✓', 'NA', '✓', 'NA', 'NA'], present: 2, absent: 0 }
    ]
  }

  // Default generator
  const daysCount = 10
  const list = []
  const periodLength = subjectName === 'all' ? 8 : 6
  for (let i = 1; i <= daysCount; i++) {
    const dayStr = i < 10 ? `0${i}` : `${i}`
    const isAbsent = i % 7 === 0
    const isLate = i % 5 === 0
    const periods = Array.from({ length: periodLength }).map((_, pIdx) => {
      if (pIdx % 3 === 2) return 'NA'
      if (isAbsent) return '✗'
      if (isLate) return 'L'
      return '✓'
    })
    const pCount = periods.filter(x => x === '✓' || x === 'L').length
    const aCount = periods.filter(x => x === '✗').length
    list.push({
      date: `${dayStr}-01-2026`,
      periods,
      present: pCount,
      absent: aCount
    })
  }
  return list
}

const subjectFullNames: Record<string, string> = {
  'Mathematics': 'Mathematics',
  'English': 'English Language',
  'Science': 'General Science',
  'Hindi': 'Hindi Language',
  'EVS': 'Environmental Studies',
  'Social Studies': 'Social Studies',
  'Computer Science': 'Computer Science',
  'Biology': 'Biology',
  'Physics': 'Physics',
  'Chemistry': 'Chemistry'
}

const periods = [
  { id: 'p1', time: '08:00 AM - 08:45 AM', name: 'Period 1' },
  { id: 'p2', time: '08:45 AM - 09:30 AM', name: 'Period 2' },
  { id: 'break1', time: '09:30 AM - 09:45 AM', name: 'Break', isBreak: true },
  { id: 'p3', time: '09:45 AM - 10:30 AM', name: 'Period 3' },
  { id: 'p4', time: '10:30 AM - 11:15 AM', name: 'Period 4' },
  { id: 'lunch', time: '11:15 AM - 12:00 PM', name: 'Lunch', isBreak: true },
  { id: 'p5', time: '12:00 PM - 12:45 PM', name: 'Period 5' },
  { id: 'p6', time: '12:45 PM - 01:30 PM', name: 'Period 6' }
]

const schedules: Record<string, Record<string, Record<string, { subject: string; teacher: string; theme: string } | null>>> = {
  '5': {
    'Monday': {
      'p1': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p2': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p3': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p4': { subject: 'Social Studies', teacher: 'MR. RAJESH PILLAI', theme: 'theme-social' },
      'p5': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' },
      'p6': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' }
    },
    'Tuesday': {
      'p1': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' },
      'p2': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p3': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p4': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p5': { subject: 'Social Studies', teacher: 'MR. RAJESH PILLAI', theme: 'theme-social' },
      'p6': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' }
    },
    'Wednesday': {
      'p1': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p2': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p3': { subject: 'Social Studies', teacher: 'MR. RAJESH PILLAI', theme: 'theme-social' },
      'p4': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p5': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' },
      'p6': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' }
    },
    'Thursday': {
      'p1': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p2': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p3': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p4': { subject: 'Social Studies', teacher: 'MR. RAJESH PILLAI', theme: 'theme-social' },
      'p5': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' },
      'p6': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' }
    },
    'Friday': {
      'p1': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' },
      'p2': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p3': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p4': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p5': { subject: 'Social Studies', teacher: 'MR. RAJESH PILLAI', theme: 'theme-social' },
      'p6': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' }
    },
    'Saturday': {
      'p1': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p2': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p3': { subject: 'Social Studies', teacher: 'MR. RAJESH PILLAI', theme: 'theme-social' },
      'p4': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p5': null,
      'p6': null
    }
  },
  '4': {
    'Monday': {
      'p1': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' },
      'p2': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p3': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p4': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p5': { subject: 'EVS', teacher: 'MRS. ANITA RAO', theme: 'theme-science' },
      'p6': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' }
    },
    'Tuesday': {
      'p1': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p2': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p3': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p4': { subject: 'EVS', teacher: 'MRS. ANITA RAO', theme: 'theme-science' },
      'p5': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' },
      'p6': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' }
    },
    'Wednesday': {
      'p1': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' },
      'p2': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p3': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p4': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p5': { subject: 'EVS', teacher: 'MRS. ANITA RAO', theme: 'theme-science' },
      'p6': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' }
    },
    'Thursday': {
      'p1': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p2': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p3': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p4': { subject: 'EVS', teacher: 'MRS. ANITA RAO', theme: 'theme-science' },
      'p5': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' },
      'p6': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' }
    },
    'Friday': {
      'p1': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' },
      'p2': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p3': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p4': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p5': { subject: 'EVS', teacher: 'MRS. ANITA RAO', theme: 'theme-science' },
      'p6': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' }
    },
    'Saturday': {
      'p1': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p2': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p3': { subject: 'EVS', teacher: 'MRS. ANITA RAO', theme: 'theme-science' },
      'p4': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p5': null,
      'p6': null
    }
  }
}



export default function ParentAttendance() {
  const [activeTab, setActiveTab] = useState<'period' | 'week' | 'month' | 'year' | 'subject'>('period')
  const [selectedStandard, setSelectedStandard] = useState<'1' | '2' | '3' | '4' | '5'>(() => {
    const saved = localStorage.getItem('selectedStandard')
    if (saved && ['1', '2', '3', '4', '5'].includes(saved)) {
      return saved as '1' | '2' | '3' | '4' | '5'
    }
    return '5'
  })
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  // Week navigation states
  const [weekStartDate, setWeekStartDate] = useState<Date>(() => {
    const anchor = new Date('2026-02-11T00:00:00')
    const day = anchor.getDay()
    const sun = new Date(anchor)
    sun.setDate(anchor.getDate() - day)
    return sun
  })

  // Date navigation states
  const [currentDate, setCurrentDate] = useState(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  })
  const [isLoadingDate, setIsLoadingDate] = useState(false)
  const datePickerRef = useRef<HTMLInputElement>(null)

  // Custom calendar dropdown state

  // Help Center state

  // Modal states for Month-wise detailed view
  const [selectedMonthModal, setSelectedMonthModal] = useState<string | null>(null)
  const [modalTab, setModalTab] = useState<string>('all')
  const [selectedSubjectMonth, setSelectedSubjectMonth] = useState<string>('January 2026')

  // Selected Period Modal states
  const [selectedPeriod, setSelectedPeriod] = useState<{
    subject: string
    time: string
    teacher: string
    status: 'present' | 'absent' | 'not-marked' | 'not-conducted' | 'empty'
    dateStr: string
    periodNum: number
  } | null>(null)
  const [correctionMessage, setCorrectionMessage] = useState('')
  const [isSendingMessage, setIsSendingMessage] = useState(false)
  const [messageSentSuccess, setMessageSentSuccess] = useState(false)

  // ── Date Navigation Helpers ──
  const todayStr = (() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  })()

  const isToday = currentDate === todayStr

  const parsedDate = new Date(currentDate + 'T00:00:00')
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  const currentDayName = dayNames[parsedDate.getDay()]
  const currentDateFormatted = `${parsedDate.getDate()} ${monthNames[parsedDate.getMonth()]} ${parsedDate.getFullYear()}`
  const currentDateFull = `${currentDayName}, ${currentDateFormatted}`

  const navigateDate = (direction: 'prev' | 'next') => {
    const d = new Date(currentDate + 'T00:00:00')
    d.setDate(d.getDate() + (direction === 'prev' ? -1 : 1))
    const newDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    if (newDate > todayStr) return
    setIsLoadingDate(true)
    setTimeout(() => {
      setCurrentDate(newDate)
      setIsLoadingDate(false)
    }, 300)
  }

  const handlePickDate = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    if (!val || val > todayStr) return
    setIsLoadingDate(true)
    setTimeout(() => {
      setCurrentDate(val)
      setIsLoadingDate(false)
    }, 300)
  }

  // Generate day-wise attendance data for any date matching standard schedule
  const getDayAttendanceForDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00')
    const seed = d.getDate() + d.getMonth() * 31
    const dayOfWeek = d.getDay()
    if (dayOfWeek === 0) return [] // Sunday - no classes

    const dayName = dayNames[dayOfWeek]
    const standardSchedule = schedules[selectedStandard] || schedules['5']
    const daySchedule = standardSchedule[dayName] || {}

    const result: Array<{ period: number; time: string; subject: string; color: string; teacher: string; status: 'present' | 'absent' | 'not-marked' | 'not-conducted' }> = []

    const subjectColors: Record<string, string> = {
      'English': '#eab308',
      'Mathematics': '#a855f7',
      'Science': '#22c55e',
      'EVS': '#22c55e',
      'Hindi': '#06b6d4',
      'Social Studies': '#f97316',
      'Computer Science': '#f97316'
    }

    const activePeriods = periods.filter(p => !p.isBreak)

    activePeriods.forEach((p, idx) => {
      const session = daySchedule[p.id]
      if (session) {
        let status: 'present' | 'absent' | 'not-marked' | 'not-conducted' = 'present'
        if ((seed + idx) % 7 === 3) status = 'absent'
        if (dateStr === todayStr && idx >= 4) status = 'not-marked' // Today's afternoon not marked yet

        result.push({
          period: idx + 1,
          time: p.time,
          subject: session.subject,
          color: subjectColors[session.subject] || '#3b82f6',
          teacher: session.teacher,
          status
        })
      }
    })

    return result
  }

  const dayAttendance = getDayAttendanceForDate(currentDate)
  const dayPresentCount = dayAttendance.filter(p => p.status === 'present').length
  const dayAbsentCount = dayAttendance.filter(p => p.status === 'absent').length

  const getFullDateString = (dayKey: string) => {
    const foundDay = weekDays.find(d => d.key === dayKey)
    if (foundDay) {
      const d = new Date(foundDay.formattedDate + 'T00:00:00')
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
      const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
      return `${dayNames[d.getDay()]}, ${d.getDate()} ${monthNames[d.getMonth()]} ${d.getFullYear()}`
    }
    return dayKey
  }

  const getCardTooltip = (cellData: WeekCellData) => {
    const fullName = subjectFullNames[cellData.subject] || cellData.subject
    const activity = cellData.subject === 'SDA' ? 'Workshop' : 'Lecture'
    const statusFormatted = cellData.status === 'not-marked' ? 'Not Marked' :
      cellData.status === 'not-conducted' ? 'Not Conducted' :
        cellData.status.charAt(0).toUpperCase() + cellData.status.slice(1)
    return `${fullName}\nActivities : ${activity}\nTime : ${cellData.time}\nFaculty : ${cellData.teacher}\nAttendance : ${statusFormatted}`
  }



  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!correctionMessage.trim()) return
    setIsSendingMessage(true)
    setTimeout(() => {
      setIsSendingMessage(false)
      setMessageSentSuccess(true)
    }, 1500)
  }

  // Dynamic Weekly Schedule Generator
  const getWeekScheduleDataForDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00')
    const dayOfWeek = d.getDay()

    if (dayOfWeek === 0) { // Sunday - empty
      return Array.from({ length: 8 }).map(() => ({
        subject: '',
        time: '',
        teacher: '',
        status: 'empty' as const
      }))
    }

    const dayName = dayNames[dayOfWeek]
    const standardSchedule = schedules[selectedStandard] || schedules['5']
    const daySchedule = standardSchedule[dayName] || {}

    const seed = d.getDate() + d.getMonth() * 31 + dayOfWeek

    return periods.map((p, idx) => {
      if (p.isBreak) {
        return {
          subject: '',
          time: '',
          teacher: '',
          status: 'empty' as const
        }
      }

      const session = daySchedule[p.id]
      if (!session) {
        return {
          subject: '',
          time: '',
          teacher: '',
          status: 'empty' as const
        }
      }

      let status: WeekCellData['status'] = 'present'
      if ((seed + idx) % 7 === 3) status = 'absent'
      else if ((seed + idx) % 9 === 0) status = 'not-marked'
      else if ((seed + idx) % 11 === 0) status = 'not-conducted'

      return {
        subject: session.subject,
        time: p.time,
        teacher: session.teacher,
        status
      }
    })
  }

  // Dynamic Week Range and Days (Mon-Sat, Sunday completely omitted)
  const weekEndDate = new Date(weekStartDate)
  weekEndDate.setDate(weekStartDate.getDate() + 6)

  const formatDateForRange = (d: Date) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`
  }

  const weekRangeStr = `${formatDateForRange(weekStartDate)} - ${formatDateForRange(weekEndDate)}`

  const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const weekDays = Array.from({ length: 6 }).map((_, i) => {
    const d = new Date(weekStartDate)
    // Start from Monday (i + 1)
    d.setDate(weekStartDate.getDate() + i + 1)
    const dateNum = String(d.getDate()).padStart(2, '0')
    const dayLabel = dayLabels[i]
    const formattedDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const isToday = formattedDate === todayStr

    return {
      key: `${dayLabel.toLowerCase()}${d.getDate()}`,
      dateNum,
      dayLabel,
      isToday,
      formattedDate
    }
  })

  const weekScheduleData: Record<string, WeekCellData[]> = {}
  weekDays.forEach((day) => {
    weekScheduleData[day.key] = getWeekScheduleDataForDate(day.formattedDate)
  })

  const renderStatusBadge = (status: WeekCellData['status']) => {
    switch (status) {
      case 'present':
        return <span className="week-status-badge badge-present">P</span>
      case 'absent':
        return <span className="week-status-badge badge-absent">A</span>
      case 'not-marked':
        return <span className="week-status-badge badge-not-marked">!</span>
      case 'not-conducted':
        return (
          <span className="week-status-badge badge-not-conducted" title="Class Not Conducted">
            <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
            </svg>
          </span>
        )
      default:
        return null
    }
  }

  // Overall Statistics
  const overallStats = standardsData[selectedStandard].overall



  // Get performance color
  const getPerformanceColor = (percentage: number) => {
    if (percentage >= 85) return '#7c3aed'
    if (percentage >= 75) return '#f97316'
    return '#ef4444'
  }



  return (
    <>
      <div className="attendance-container">

        {/* Overall Attendance Section */}
        <div className="overall-attendance-section">

          <div className="overall-stats-row">
            <div className="overall-stat-item">
              <span className="stat-label">Total Classes</span>
              <span className="stat-number">{overallStats.totalClasses}</span>
            </div>
            <div className="overall-stat-item">
              <span className="stat-label">Present</span>
              <span className="stat-number present">{overallStats.present}</span>
            </div>
            <div className="overall-stat-item">
              <span className="stat-label">Absent</span>
              <span className="stat-number absent">{overallStats.absent}</span>
            </div>
          </div>

          <div className="progress-bar-container">
            <div className="progress-bar-wrapper">
              <div className="progress-bar">
                <div
                  className="progress-fill present"
                  style={{ width: `${(overallStats.present / overallStats.totalClasses) * 100}%` }}
                ></div>
                <div
                  className="progress-fill absent"
                  style={{ width: `${(overallStats.absent / overallStats.totalClasses) * 100}%` }}
                ></div>
              </div>
            </div>
            <div className="progress-legend">
              <span className="legend-percentage">{overallStats.percentage}%</span>
            </div>
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="tabs-navigation">
          <div className="tabs-buttons-group">
            <button
              className={`tab-btn ${activeTab === 'period' ? 'active' : ''}`}
              onClick={() => setActiveTab('period')}
            >
              Day-wise
            </button>
            <button
              className={`tab-btn ${activeTab === 'week' ? 'active' : ''}`}
              onClick={() => setActiveTab('week')}
            >
              Week-wise
            </button>
            <button
              className={`tab-btn ${activeTab === 'month' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('month')
                setSelectedMonthModal(null)
              }}
            >
              Month-wise
            </button>
            <button
              className={`tab-btn ${activeTab === 'subject' ? 'active' : ''}`}
              onClick={() => setActiveTab('subject')}
            >
              Subject-wise
            </button>
          </div>

          <div className="tabs-right-controls">
            <div className="standard-select-container">
              <button
                className="standard-select-btn"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                <span>{standardsData[selectedStandard].label} ({standardsData[selectedStandard].academicYear})</span>
                <ChevronDown size={16} className={`dropdown-chevron ${isDropdownOpen ? 'open' : ''}`} />
              </button>

              {isDropdownOpen && (
                <div className="standard-dropdown-menu">
                  {Object.keys(standardsData).sort((a, b) => Number(b) - Number(a)).map((key) => (
                    <button
                      key={key}
                      className={`dropdown-menu-item ${selectedStandard === key ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedStandard(key as any)
                        localStorage.setItem('selectedStandard', key)
                        setIsDropdownOpen(false)
                      }}
                    >
                      {standardsData[key].label} ({standardsData[key].academicYear}) {key === '5' ? ' - Current' : ''}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Day-wise View */}
        {activeTab === 'period' && (
          <div className="period-view">
            {isLoadingDate ? (
              <div className="att-loading-shimmer">
                <div className="att-shimmer-line w-full"></div>
                <div className="att-shimmer-line w-3-4"></div>
                <div className="att-shimmer-line w-half"></div>
              </div>
            ) : (
              <>

                <div className="period-table-section">
                  <div className="period-table-header">
                    <div className="date-controls-group">
                      <button className="date-nav-btn" onClick={() => navigateDate('prev')}><ChevronLeft size={18} /></button>
                      <div className="date-display-label">
                        <span>{currentDateFormatted}</span>
                        <span>{currentDayName}</span>
                        {isToday && <span className="today-badge">Today</span>}
                      </div>
                      <button className="date-nav-btn" onClick={() => navigateDate('next')}><ChevronRight size={18} /></button>
                    </div>
                    
                    <div className="attendance-metrics-group">
                      <div className="metrics-badges-row">
                        <div className="day-stat-chip chip-present">
                          <span className="chip-count">{dayPresentCount}</span>
                          <span className="chip-label">Present</span>
                        </div>
                        <div className="day-stat-chip chip-absent">
                          <span className="chip-count">{dayAbsentCount}</span>
                          <span className="chip-label">Absent</span>
                        </div>
                        <div className="day-stat-chip chip-total">
                          <span className="chip-count">{dayAttendance.length}</span>
                          <span className="chip-label">Total</span>
                        </div>
                      </div>
                      <div className="pick-date-wrapper">
                        <button className="pick-date-btn-new" onClick={() => datePickerRef.current?.showPicker()}><Calendar size={16} /> Pick Date</button>
                        <input type="date" ref={datePickerRef} onChange={handlePickDate} className="hidden-date-input" />
                      </div>
                    </div>
                  </div>
                  <table className="period-table">
                    <thead>
                      <tr>
                        <th>PERIOD</th>
                        <th>TIMING</th>
                        <th>SUBJECT</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dayAttendance.length === 0 ? (
                        <tr><td colSpan={4} style={{ textAlign: 'center', padding: '40px 16px', color: '#9ca3af' }}>No classes on {currentDayName}</td></tr>
                      ) : (
                        dayAttendance.map((p) => (
                          <tr key={p.period}>
                            <td><span className="period-badge">P{p.period}</span></td>
                            <td>{p.time}</td>
                            <td><span className="subject-name" style={{ color: p.color }}>{p.subject}</span></td>
                            <td>
                              {p.status === 'present' && <span className="status-badge present">✓ Present</span>}
                              {p.status === 'absent' && <span className="status-badge absent">✕ Absent</span>}
                              {p.status === 'not-marked' && <span className="status-badge" style={{ background: '#fef3c7', color: '#d97706' }}>! Not Marked</span>}
                              {p.status === 'not-conducted' && <span className="status-badge" style={{ background: '#f3f4f6', color: '#6b7280' }}>— Not Conducted</span>}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* Month-wise View */}
        {activeTab === 'month' && (
          <div className="month-view-container">
            {/* Grid of Month Cards */}
            <div className="month-cards-grid-figma">
              {standardsData[selectedStandard].months.map((month, index) => {
                const pct = month.percentage
                const strokeColor = pct >= 85 ? '#22c55e' : pct >= 75 ? '#f97316' : '#ef4444'
                const circumference = 2 * Math.PI * 50
                const dashArray = `${(pct / 100) * circumference} ${circumference}`
                return (
                <div
                  key={index}
                  className="month-attendance-card-figma"
                >
                  {/* Card Pill Header */}
                  <div className="month-card-header-pill" style={{ background: strokeColor }}>
                    <span>{month.name}</span>
                  </div>

                  {/* Card Columns */}
                  <div className="month-card-body-columns">
                    {/* Left Column: Gauge and Overall Stats */}
                    <div className="month-card-col-left">
                      <div className="month-circle-container">
                        <svg className="month-circle-svg" viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
                          <circle cx="60" cy="60" r="50" fill="none" stroke="#e5e7eb" strokeWidth="10"></circle>
                          <circle
                            cx="60"
                            cy="60"
                            r="50"
                            fill="none"
                            stroke={strokeColor}
                            strokeWidth="10"
                            strokeLinecap="round"
                            strokeDasharray={dashArray}
                            style={{ transition: 'stroke-dasharray 0.6s ease' }}
                          ></circle>
                        </svg>
                        <div className="month-circle-text">
                          <span className="month-percentage" style={{ color: strokeColor }}>{month.percentage}%</span>
                          <span className="month-label">Present</span>
                        </div>
                      </div>

                      <div className="month-card-stat-table">
                        <div className="month-card-stat-row">
                          <span className="stat-row-label">Total Lectures</span>
                          <span className="stat-row-val">{month.totalLectures}</span>
                        </div>
                        <div className="month-card-stat-row">
                          <span className="stat-row-label">Present</span>
                          <span className="stat-row-val present">{month.present}</span>
                        </div>
                        <div className="month-card-stat-row">
                          <span className="stat-row-label">Absent</span>
                          <span className="stat-row-val absent">{month.absent}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right Column: Subjects list */}
                    <div className="month-card-col-right">
                      <h4 className="subjects-heading">Subjects ({month.subjects.length})</h4>
                      <div className="month-subjects-list">
                        {month.subjects.map((sub, sIdx) => {
                          const subColor = sub.percentage >= 85 ? '#22c55e' : sub.percentage >= 75 ? '#f97316' : '#ef4444'
                          return (
                          <div key={sIdx} className="month-subject-row-item">
                            <span className="subject-row-name">{sub.name}</span>
                            <div className="subject-row-right">
                              <span className="subject-row-pct">{sub.percentage}%</span>
                              <span className="subject-row-badge" style={{ background: subColor }}>P</span>
                            </div>
                          </div>
                        )})}
                      </div>
                    </div>
                  </div>
                </div>
              )})}
            </div>
          </div>
        )}

        {/* Subject-wise View */}
        {activeTab === 'subject' && (() => {
          // Subject-wise attendance data per standard
          const subjectWiseData: Record<string, Array<{
            name: string
            shortCode: string
            percentage: number
            totalLectures: number
            present: number
            absent: number
            activities: Array<{ name: string; percentage: number; status: 'good' | 'warning' | 'danger' }>
          }>> = {
            '5': [
              {
                name: 'Mathematics', shortCode: 'MATH', percentage: 88.5,
                totalLectures: 152, present: 135, absent: 17,
                activities: [
                  { name: 'Lecture', percentage: 91, status: 'good' },
                  { name: 'Internal Test', percentage: 100, status: 'good' },
                  { name: 'Workshop', percentage: 75, status: 'warning' }
                ]
              },
              {
                name: 'English', shortCode: 'ENG', percentage: 92.3,
                totalLectures: 130, present: 120, absent: 10,
                activities: [
                  { name: 'Lecture', percentage: 93, status: 'good' },
                  { name: 'Internal Test', percentage: 100, status: 'good' },
                  { name: 'Guest Lecture', percentage: 75, status: 'warning' }
                ]
              },
              {
                name: 'Science', shortCode: 'SCI', percentage: 80.4,
                totalLectures: 140, present: 113, absent: 27,
                activities: [
                  { name: 'Lecture', percentage: 80, status: 'warning' },
                  { name: 'Internal Test', percentage: 100, status: 'good' },
                  { name: 'Lab Session', percentage: 68, status: 'danger' }
                ]
              },
              {
                name: 'Hindi', shortCode: 'HIN', percentage: 95.1,
                totalLectures: 115, present: 109, absent: 6,
                activities: [
                  { name: 'Lecture', percentage: 96, status: 'good' },
                  { name: 'Internal Test', percentage: 100, status: 'good' }
                ]
              },
              {
                name: 'Social Studies', shortCode: 'SST', percentage: 87.2,
                totalLectures: 120, present: 105, absent: 15,
                activities: [
                  { name: 'Lecture', percentage: 88, status: 'good' },
                  { name: 'Internal Test', percentage: 100, status: 'good' },
                  { name: 'Project Work', percentage: 80, status: 'warning' }
                ]
              }
            ],
            '4': [
              {
                name: 'Mathematics', shortCode: 'MATH', percentage: 94.5,
                totalLectures: 180, present: 170, absent: 10,
                activities: [
                  { name: 'Lecture', percentage: 95, status: 'good' },
                  { name: 'Internal Test', percentage: 100, status: 'good' }
                ]
              },
              {
                name: 'English', shortCode: 'ENG', percentage: 93.2,
                totalLectures: 160, present: 149, absent: 11,
                activities: [
                  { name: 'Lecture', percentage: 94, status: 'good' },
                  { name: 'Internal Test', percentage: 100, status: 'good' }
                ]
              },
              {
                name: 'Science', shortCode: 'SCI', percentage: 91.8,
                totalLectures: 155, present: 142, absent: 13,
                activities: [
                  { name: 'Lecture', percentage: 92, status: 'good' },
                  { name: 'Lab Session', percentage: 100, status: 'good' }
                ]
              },
              {
                name: 'Hindi', shortCode: 'HIN', percentage: 96.7,
                totalLectures: 140, present: 135, absent: 5,
                activities: [
                  { name: 'Lecture', percentage: 97, status: 'good' },
                  { name: 'Internal Test', percentage: 100, status: 'good' }
                ]
              },
              {
                name: 'EVS', shortCode: 'EVS', percentage: 95.0,
                totalLectures: 130, present: 123, absent: 7,
                activities: [
                  { name: 'Lecture', percentage: 95, status: 'good' },
                  { name: 'Field Trip', percentage: 100, status: 'good' }
                ]
              }
            ],
            '3': [
              {
                name: 'Mathematics', shortCode: 'MATH', percentage: 91.2,
                totalLectures: 150, present: 137, absent: 13,
                activities: [
                  { name: 'Lecture', percentage: 92, status: 'good' },
                  { name: 'Internal Test', percentage: 100, status: 'good' }
                ]
              },
              {
                name: 'English', shortCode: 'ENG', percentage: 89.5,
                totalLectures: 140, present: 125, absent: 15,
                activities: [
                  { name: 'Lecture', percentage: 90, status: 'good' },
                  { name: 'Internal Test', percentage: 100, status: 'good' }
                ]
              },
              {
                name: 'EVS', shortCode: 'EVS', percentage: 92.0,
                totalLectures: 130, present: 120, absent: 10,
                activities: [
                  { name: 'Lecture', percentage: 93, status: 'good' },
                  { name: 'Project Work', percentage: 88, status: 'good' }
                ]
              },
              {
                name: 'Hindi', shortCode: 'HIN', percentage: 93.3,
                totalLectures: 120, present: 112, absent: 8,
                activities: [
                  { name: 'Lecture', percentage: 94, status: 'good' },
                  { name: 'Internal Test', percentage: 100, status: 'good' }
                ]
              }
            ],
            '2': [
              {
                name: 'Mathematics', shortCode: 'MATH', percentage: 89.2,
                totalLectures: 130, present: 116, absent: 14,
                activities: [
                  { name: 'Lecture', percentage: 90, status: 'good' },
                  { name: 'Internal Test', percentage: 100, status: 'good' }
                ]
              },
              {
                name: 'English', shortCode: 'ENG', percentage: 87.5,
                totalLectures: 120, present: 105, absent: 15,
                activities: [
                  { name: 'Lecture', percentage: 88, status: 'good' },
                  { name: 'Internal Test', percentage: 100, status: 'good' }
                ]
              },
              {
                name: 'EVS', shortCode: 'EVS', percentage: 88.0,
                totalLectures: 115, present: 101, absent: 14,
                activities: [
                  { name: 'Lecture', percentage: 89, status: 'good' }
                ]
              },
              {
                name: 'Hindi', shortCode: 'HIN', percentage: 90.1,
                totalLectures: 110, present: 99, absent: 11,
                activities: [
                  { name: 'Lecture', percentage: 91, status: 'good' }
                ]
              }
            ],
            '1': [
              {
                name: 'Mathematics', shortCode: 'MATH', percentage: 92.5,
                totalLectures: 120, present: 111, absent: 9,
                activities: [
                  { name: 'Lecture', percentage: 93, status: 'good' },
                  { name: 'Internal Test', percentage: 100, status: 'good' }
                ]
              },
              {
                name: 'English', shortCode: 'ENG', percentage: 91.8,
                totalLectures: 115, present: 106, absent: 9,
                activities: [
                  { name: 'Lecture', percentage: 92, status: 'good' },
                  { name: 'Internal Test', percentage: 100, status: 'good' }
                ]
              },
              {
                name: 'EVS', shortCode: 'EVS', percentage: 93.0,
                totalLectures: 110, present: 102, absent: 8,
                activities: [
                  { name: 'Lecture', percentage: 94, status: 'good' }
                ]
              },
              {
                name: 'Hindi', shortCode: 'HIN', percentage: 92.1,
                totalLectures: 105, present: 97, absent: 8,
                activities: [
                  { name: 'Lecture', percentage: 93, status: 'good' }
                ]
              }
            ]
          }

          const subjects = subjectWiseData[selectedStandard] || subjectWiseData['5']

          const getSubjectCircleColor = (pct: number) => {
            if (pct >= 85) return '#22c55e'
            if (pct >= 75) return '#f97316'
            return '#ef4444'
          }


          return (
            <div className="subject-wise-view">
              <div className="subject-wise-header">
                <div className="subject-wise-title-block">
                  <h3 className="subject-wise-title">Subject-wise Attendance</h3>
                  <p className="subject-wise-subtitle">{standardsData[selectedStandard].label} · Academic Year {standardsData[selectedStandard].academicYear}</p>
                </div>
                <div className="subject-wise-legend">
                  <span className="sw-legend-item"><span className="sw-legend-dot" style={{ background: '#22c55e' }}></span>≥ 85% Good</span>
                  <span className="sw-legend-item"><span className="sw-legend-dot" style={{ background: '#f97316' }}></span>75–84% Warning</span>
                  <span className="sw-legend-item"><span className="sw-legend-dot" style={{ background: '#ef4444' }}></span>&lt; 75% Critical</span>
                </div>
              </div>

              <div className="subject-wise-grid">
                {subjects.map((subj, idx) => {
                  const color = getSubjectCircleColor(subj.percentage)
                  const circ = 2 * Math.PI * 46
                  const dash = `${(subj.percentage / 100) * circ} ${circ}`
                  return (
                    <div key={idx} className="sw-subject-card">
                      {/* Card title */}
                      <h4 className="sw-card-title">{subj.name}</h4>

                      {/* Card body: donut + stats only */}
                      <div className="sw-card-body">
                        {/* Left: Donut chart */}
                        <div className="sw-donut-wrapper">
                          <svg className="sw-donut-svg" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="46" fill="none" stroke="#e5e7eb" strokeWidth="8"></circle>
                            <circle
                              cx="50" cy="50" r="46"
                              fill="none"
                              stroke={color}
                              strokeWidth="8"
                              strokeLinecap="round"
                              strokeDasharray={dash}
                              style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%', transition: 'stroke-dasharray 0.6s ease' }}
                            ></circle>
                          </svg>
                          <div className="sw-donut-center">
                            <span className="sw-donut-pct" style={{ color }}>{subj.percentage}%</span>
                            <span className="sw-donut-label">Present</span>
                          </div>
                        </div>

                        {/* Right: Stats only */}
                        <div className="sw-card-right">
                          <div className="sw-stats-table">
                            <div className="sw-stat-row">
                              <span className="sw-stat-label">Total Lectures</span>
                              <span className="sw-stat-val">{subj.totalLectures}</span>
                            </div>
                            <div className="sw-stat-row">
                              <span className="sw-stat-label">Present</span>
                              <span className="sw-stat-val" style={{ color: '#22c55e' }}>{subj.present}</span>
                            </div>
                            <div className="sw-stat-row">
                              <span className="sw-stat-label">Absent</span>
                              <span className="sw-stat-val" style={{ color: '#ef4444' }}>{subj.absent}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })()}

        {/* Year-wise View */}
        {activeTab === 'year' && (
          <div className="year-view-container">
            <div className="year-header-title-section">
              <h3 className="year-title">Academic History</h3>
              <p className="year-subtitle">Select a standard below to view detailed attendance history</p>
            </div>

            <div className="year-cards-grid">
              {Object.keys(standardsData).sort((a, b) => Number(b) - Number(a)).map((key) => {
                const std = standardsData[key]
                const isCurrent = key === '5'
                return (
                  <div
                    key={key}
                    className={`year-attendance-card ${selectedStandard === key ? 'active-standard-card' : ''}`}
                    onClick={() => {
                      setSelectedStandard(key as any)
                      setActiveTab('month') // Go back to month tab
                    }}
                  >
                    <div className="year-card-header">
                      <h4 className="year-card-label">{std.label}</h4>
                      <span className={`year-card-badge ${isCurrent ? 'current' : 'previous'}`}>
                        {isCurrent ? 'Current Year' : std.academicYear}
                      </span>
                    </div>

                    <div className="year-card-body">
                      <div className="year-circle-container">
                        <svg className="year-circle-svg" viewBox="0 0 100 100">
                          <circle cx="50" cy="50" r="44" className="circle-bg"></circle>
                          <circle
                            cx="50"
                            cy="50"
                            r="44"
                            className="circle-progress"
                            style={{
                              stroke: getPerformanceColor(std.overall.percentage),
                              strokeDasharray: `${(std.overall.percentage / 100) * 276.46} 276.46`
                            }}
                          ></circle>
                        </svg>
                        <div className="year-circle-text">
                          <span className="year-pct">{std.overall.percentage}%</span>
                        </div>
                      </div>

                      <div className="year-stats-list">
                        <div className="year-stat-row">
                          <span className="year-stat-label">Total Classes</span>
                          <span className="year-stat-val">{std.overall.totalClasses}</span>
                        </div>
                        <div className="year-stat-row">
                          <span className="year-stat-label">Present</span>
                          <span className="year-stat-val present">{std.overall.present}</span>
                        </div>
                        <div className="year-stat-row">
                          <span className="year-stat-label">Absent</span>
                          <span className="year-stat-val absent">{std.overall.absent}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Week View */}
        {activeTab === 'week' && (
          <div className="week-view">
            <div className="week-header">
              <div className="week-nav-section">
                <button className="week-nav-btn" onClick={() => {
                  const prev = new Date(weekStartDate)
                  prev.setDate(weekStartDate.getDate() - 7)
                  setWeekStartDate(prev)
                }}><ChevronLeft size={16} /></button>
                <Calendar size={18} className="week-calendar-icon" />
                <div className="week-date-range">
                  <span>{weekRangeStr}</span>
                </div>
                <button className="week-nav-btn" onClick={() => {
                  const next = new Date(weekStartDate)
                  next.setDate(weekStartDate.getDate() + 7)
                  setWeekStartDate(next)
                }}><ChevronRight size={16} /></button>
                <button className="this-week-btn" onClick={() => {
                  const anchor = new Date()
                  const day = anchor.getDay()
                  const sun = new Date(anchor)
                  sun.setDate(anchor.getDate() - day)
                  setWeekStartDate(sun)
                }}>This Week</button>
              </div>

              <div className="week-legend">
                <span className="legend-item">
                  <span className="legend-icon icon-not-conducted">
                    <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"></circle>
                      <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
                    </svg>
                  </span>
                  Class Not Conducted
                </span>
                <span className="legend-item">
                  <span className="legend-icon icon-not-marked">!</span>
                  Attendance Not Marked
                </span>
                <span className="legend-item">
                  <span className="legend-icon icon-present">P</span>
                  Present
                </span>
                <span className="legend-item">
                  <span className="legend-icon icon-absent">A</span>
                  Absent
                </span>
              </div>
            </div>

            <div className="week-schedule-wrapper">
              <table className="week-schedule">
                <thead>
                  <tr>
                    <th className="corner-header-cell">
                      <div className="corner-item day-item">
                        <Calendar size={14} className="corner-icon" />
                        <span>Day</span>
                      </div>
                    </th>
                    {weekDays.map((day) => (
                      <th
                        key={day.key}
                        className={`day-header-cell ${day.isToday ? 'today-header' : ''}`}
                      >
                        <div className="day-header-content">
                          {day.isToday && <Calendar size={14} className="today-header-icon" />}
                          <span className="day-header-label">{day.dateNum} {day.dayLabel}</span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {periods.map((period, periodIdx) => (
                    <tr key={period.id || periodIdx}>
                      <td className="period-row-header">
                        <span className="period-label">{period.isBreak ? period.name : `Period ${period.name.split(' ')[1]}`}</span>
                      </td>
                      {period.isBreak ? (
                        <td colSpan={weekDays.length} className="schedule-cell cell-empty" style={{ textAlign: 'center', background: '#f8fafc', verticalAlign: 'middle', padding: '12px' }}>
                          <span style={{ fontSize: '12px', fontWeight: 700, color: '#94a3b8', letterSpacing: '2px', textTransform: 'uppercase' }}>
                            {period.name}
                          </span>
                        </td>
                      ) : (
                        weekDays.map((day) => {
                          const cellData = weekScheduleData[day.key]?.[periodIdx]
                          const isEmpty = !cellData || cellData.status === 'empty'
                          const isNotConducted = cellData?.status === 'not-conducted'

                          return (
                            <td
                              key={day.key}
                              className={`schedule-cell ${isEmpty ? 'cell-empty' : ''} ${isNotConducted ? 'cell-not-conducted' : ''}`}
                            >
                              {!isEmpty && (
                                <div
                                  className="class-card"
                                  title={getCardTooltip(cellData)}
                                >
                                  <div className="class-subject">{cellData.subject}</div>
                                  <div className="class-time">{cellData.time}</div>
                                  <div className="class-teacher">{cellData.teacher}</div>
                                  <div className="class-status-container">
                                    {renderStatusBadge(cellData.status)}
                                  </div>
                                </div>
                              )}
                            </td>
                          )
                        })
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {selectedMonthModal && (() => {
        const currentMonthData = standardsData[selectedStandard].months.find(m => m.name === selectedSubjectMonth) || standardsData[selectedStandard].months[0]
        const modalMonthTitle = selectedMonthModal
        const activeSubject = modalTab
        const isAllSubjects = activeSubject === 'all'

        // Get stats
        let totalLectures = 0
        let presentCount = 0
        let absentCount = 0

        if (isAllSubjects) {
          const monthStats = standardsData[selectedStandard].months.find(m => m.name === selectedMonthModal) || currentMonthData
          totalLectures = monthStats.totalLectures
          presentCount = monthStats.present
          absentCount = monthStats.absent
        } else {
          // Subject stats
          const subData = currentMonthData.subjects.find(s => s.name === activeSubject)
          if (subData) {
            totalLectures = Math.round(currentMonthData.totalLectures * (subData.percentage / 100))
            presentCount = Math.round(currentMonthData.present * (subData.percentage / 100))
            absentCount = Math.round(currentMonthData.absent * (subData.percentage / 100))
            if (presentCount + absentCount === 0) {
              totalLectures = 28
              presentCount = 28
              absentCount = 0
            } else {
              totalLectures = presentCount + absentCount
            }
          }
        }

        const dailyRows = getDailyAttendance(selectedSubjectMonth, activeSubject)

        return (
          <div className="timetable-modal-overlay" onClick={() => setSelectedMonthModal(null)}>
            <div className="timetable-modal month-detail-modal" onClick={(e) => e.stopPropagation()}>

              {/* Modal Header */}
              <div className="timetable-header month-modal-header">
                <div className="timetable-title-section">
                  {isAllSubjects ? (
                    <h2 className="timetable-title">{modalMonthTitle} Detailed Attendance</h2>
                  ) : (
                    <div className="subject-modal-title-row">
                      <h2 className="timetable-title">{subjectFullNames[activeSubject] || activeSubject}</h2>
                      <span className="subject-title-badge">{activeSubject}</span>
                    </div>
                  )}
                  <p className="timetable-subtitle">{standardsData[selectedStandard].label} - Detailed Log</p>
                </div>
                <button
                  className="timetable-close"
                  onClick={() => setSelectedMonthModal(null)}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Content */}
              <div className="month-modal-body">
                {/* Modal Sub-Tabs */}
                <div className="modal-subtabs-wrapper">
                  <button className="subtab-arrow-btn"><ChevronLeft size={16} /></button>
                  <div className="modal-subtabs-scroll">
                    {isAllSubjects ? (
                      <>
                        <button
                          className={`modal-subtab-btn ${activeSubject === 'all' ? 'active' : ''}`}
                          onClick={() => setModalTab('all')}
                        >
                          All
                        </button>
                        {standardsData[selectedStandard].months[0].subjects.map((sub, idx) => (
                          <button
                            key={idx}
                            className={`modal-subtab-btn ${activeSubject === sub.name ? 'active' : ''}`}
                            onClick={() => {
                              setModalTab(sub.name)
                              setSelectedSubjectMonth(selectedMonthModal)
                            }}
                          >
                            {sub.name}
                          </button>
                        ))}
                      </>
                    ) : (
                      <>
                        <button
                          className="modal-subtab-btn back-btn"
                          onClick={() => setModalTab('all')}
                        >
                          ← Back
                        </button>
                        {standardsData[selectedStandard].months.map((m, idx) => (
                          <button
                            key={idx}
                            className={`modal-subtab-btn ${selectedSubjectMonth === m.name ? 'active' : ''}`}
                            onClick={() => setSelectedSubjectMonth(m.name)}
                          >
                            {m.name} ({m.percentage}%)
                          </button>
                        ))}
                      </>
                    )}
                  </div>
                  <button className="subtab-arrow-btn"><ChevronRight size={16} /></button>
                </div>

                {/* Stats row inside modal */}
                <div className="modal-stats-bar">
                  <div className="modal-stat-pill">
                    <span className="pill-icon text-purple"><BarChart2 size={16} strokeWidth={2.5} /></span>
                    <span className="pill-text">Total Lectures: <strong>{totalLectures}</strong></span>
                  </div>
                  <div className="modal-stat-pill">
                    <span className="pill-icon text-green"><CheckCircle size={16} strokeWidth={2.5} /></span>
                    <span className="pill-text">Present: <strong>{presentCount}</strong></span>
                  </div>
                  <div className="modal-stat-pill">
                    <span className="pill-icon text-red"><X size={16} strokeWidth={2.5} /></span>
                    <span className="pill-text">Absent: <strong>{absentCount}</strong></span>
                  </div>
                </div>

                {/* Detailed Table */}
                <div className="modal-table-wrapper">
                  <table className="modal-detail-table">
                    <thead>
                      <tr>
                        <th>DATE</th>
                        {isAllSubjects ? (
                          <>
                            <th>Period 1</th>
                            <th>Period 2</th>
                            <th>Period 3</th>
                            <th>Period 4</th>
                            <th>Period 5</th>
                            <th>Period 6</th>
                            <th>Period 7</th>
                            <th>Period 8</th>
                          </>
                        ) : (
                          <>
                            <th>Period 1</th>
                            <th>Period 2</th>
                            <th>Period 3</th>
                            <th>Period 4</th>
                            <th>Period 5</th>
                            <th>Period 6</th>
                          </>
                        )}
                        <th>Present</th>
                        <th>Absent</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dailyRows.map((row, idx) => (
                        <tr key={idx}>
                          <td className="date-cell">{row.date}</td>
                          {row.periods.map((symbol, sIdx) => {
                            const periodNum = sIdx + 1
                            const subjectName = activeSubject === 'all' ? (
                              periodNum === 1 ? 'SDA' :
                                periodNum === 2 ? 'Agile and DevOp' :
                                  periodNum === 3 ? 'Quantum Computi' :
                                    periodNum === 4 ? 'Project Managem' :
                                      periodNum === 5 ? 'SDA' :
                                        periodNum === 6 ? 'Agile and DevOp' :
                                          periodNum === 7 ? 'Quantum Computi' : 'Project Managem'
                            ) : activeSubject

                            const teacherName =
                              subjectName === 'SDA' ? 'ARATI MOHAPATRO' :
                                subjectName === 'Agile and DevOp' ? 'ARATI MOHAPATRO' :
                                  subjectName === 'Quantum Computi' ? 'JIBIN JACOB MANI' :
                                    subjectName === 'Project Managem' ? 'THOMAS ROBINSON L' : 'Teacher'

                            const statusText =
                              symbol === '✓' ? 'Present' :
                                symbol === '✗' ? 'Absent' :
                                  symbol === 'L' ? 'Late' :
                                    symbol === 'NA' ? 'Not Applicable' : 'Unknown'

                            const tooltipText = `${subjectFullNames[subjectName] || subjectName}\nActivities : ${subjectName === 'SDA' ? 'Workshop' : 'Lecture'}\nTime : ${periodNum === 1 ? '09:00-09:50' :
                                periodNum === 2 ? '10:00-10:50' :
                                  periodNum === 3 ? '11:00-11:50' :
                                    periodNum === 4 ? '12:00-12:50' :
                                      periodNum === 5 ? '12:50-13:40' :
                                        periodNum === 6 ? '13:40-14:30' :
                                          periodNum === 7 ? '14:40-15:30' : '15:40-16:30'
                              }\nFaculty : ${teacherName}\nAttendance : ${statusText}${symbol === 'L' ? '\nLeave Type : LV_Medical Leave' : ''}`

                            return (
                              <td key={sIdx} className={`period-symbol-cell symbol-${symbol}`} title={tooltipText}>
                                <span className="period-symbol-inner">{symbol}</span>
                              </td>
                            )
                          })}
                          <td className="count-cell present-count">{row.present}</td>
                          <td className="count-cell absent-count">{row.absent}</td>
                        </tr>
                      ))}
                      {/* Totals Row */}
                      <tr className="totals-row">
                        <td>Total</td>
                        {isAllSubjects ? (
                          <td colSpan={8}></td>
                        ) : (
                          <td colSpan={6}></td>
                        )}
                        <td className="totals-present">{presentCount}</td>
                        <td className="totals-absent">{absentCount}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Modal Footer Close button */}
                <div className="modal-actions-footer">
                  <button
                    className="modal-close-action-btn"
                    onClick={() => setSelectedMonthModal(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )
      })()}

      {/* Period Detailed Modal */}
      {selectedPeriod && (
        <div className="timetable-modal-overlay" onClick={() => setSelectedPeriod(null)}>
          <div className="timetable-modal period-detail-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="timetable-header period-modal-header">
              <div className="timetable-title-section">
                <div className="period-modal-subject-row">
                  <h2 className="timetable-title" style={{ color: '#ffffff' }}>
                    {subjectFullNames[selectedPeriod.subject] || selectedPeriod.subject}
                  </h2>
                  {selectedPeriod.subject && (
                    <span className="period-modal-badge">{selectedPeriod.subject}</span>
                  )}
                </div>
                <p className="timetable-subtitle" style={{ color: '#888888' }}>Period {selectedPeriod.periodNum} Details</p>
              </div>
              <button className="timetable-close" onClick={() => setSelectedPeriod(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="period-modal-body">
              {/* Metadata Grid */}
              <div className="period-meta-grid">
                <div className="meta-card">
                  <Calendar size={20} className="meta-card-lucide-icon" style={{ color: '#888888', flexShrink: 0 }} />
                  <div className="meta-card-info">
                    <span className="meta-label">Date</span>
                    <span className="meta-val">{selectedPeriod.dateStr}</span>
                  </div>
                </div>
                <div className="meta-card">
                  <Clock size={20} className="meta-card-lucide-icon" style={{ color: '#888888', flexShrink: 0 }} />
                  <div className="meta-card-info">
                    <span className="meta-label">Time & Period</span>
                    <span className="meta-val">{selectedPeriod.time} (Period {selectedPeriod.periodNum})</span>
                  </div>
                </div>
                <div className="meta-card">
                  <User size={20} className="meta-card-lucide-icon" style={{ color: '#888888', flexShrink: 0 }} />
                  <div className="meta-card-info">
                    <span className="meta-label">Faculty</span>
                    <span className="meta-val">{selectedPeriod.teacher || 'N/A'}</span>
                  </div>
                </div>
                <div className="meta-card">
                  <BookOpen size={20} className="meta-card-lucide-icon" style={{ color: '#888888', flexShrink: 0 }} />
                  <div className="meta-card-info">
                    <span className="meta-label">Activity Type</span>
                    <span className="meta-val">
                      {selectedPeriod.subject === 'SDA' ? 'Workshop & Activity' : 'Regular Lecture'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status Section */}
              <div className="period-status-section">
                <span className="status-label-heading">Attendance Status:</span>
                <span className={`premium-status-badge status-${selectedPeriod.status}`}>
                  {selectedPeriod.status === 'present' && <><CheckCircle size={14} /> Present</>}
                  {selectedPeriod.status === 'absent' && <><X size={14} /> Absent</>}
                  {selectedPeriod.status === 'not-marked' && <>Not Marked Yet</>}
                  {selectedPeriod.status === 'not-conducted' && <>Not Conducted</>}
                </span>
              </div>

              {/* Discrepancy Correction Section */}
              {selectedPeriod.status === 'absent' && (
                <div className="discrepancy-card">
                  <div className="discrepancy-header">
                    <span className="discrepancy-icon" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                      <MessageSquare size={20} style={{ color: '#fa5252' }} />
                    </span>
                    <div className="discrepancy-title-block">
                      <h4 className="discrepancy-title">Request Attendance Correction</h4>
                      <p className="discrepancy-desc">
                        Think there is a mistake? Send a direct message to <strong>{selectedPeriod.teacher}</strong> to check.
                      </p>
                    </div>
                  </div>

                  {!messageSentSuccess ? (
                    <form onSubmit={handleSendMessage} className="discrepancy-form">
                      <textarea
                        className="discrepancy-textarea"
                        value={correctionMessage}
                        onChange={(e) => setCorrectionMessage(e.target.value)}
                        placeholder="Write your message here..."
                        disabled={isSendingMessage}
                        required
                      />
                      <div className="discrepancy-actions">
                        <button
                          type="button"
                          className="cancel-action-btn"
                          onClick={() => setSelectedPeriod(null)}
                          disabled={isSendingMessage}
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="send-action-btn"
                          disabled={isSendingMessage}
                        >
                          {isSendingMessage ? (
                            <>
                              <span className="spinner"></span> Sending...
                            </>
                          ) : (
                            'Send Message'
                          )}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="success-banner-container">
                      <div className="success-banner">
                        <div className="success-checkmark" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginRight: '4px' }}>
                          <CheckCircle size={32} style={{ color: '#22c55e' }} />
                        </div>
                        <div className="success-text-block">
                          <span className="success-title">Message Sent Successfully!</span>
                          <p className="success-desc">
                            Your correction request has been sent to <strong>{selectedPeriod.teacher}</strong>. They will verify and correct any discrepancies.
                          </p>
                        </div>
                      </div>
                      <button className="done-action-btn" onClick={() => setSelectedPeriod(null)}>
                        Done
                      </button>
                    </div>
                  )}
                </div>
              )}

              {selectedPeriod.status !== 'absent' && (
                <div className="modal-actions-footer" style={{ marginTop: '24px' }}>
                  <button className="modal-close-action-btn" onClick={() => setSelectedPeriod(null)}>
                    Close Details
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </>
  )
}
