import React, { useState, useRef, useEffect } from 'react'
import { Calendar, Clock, ChevronLeft, ChevronRight, X, User, BookOpen, MessageSquare, CheckCircle, BarChart2, Users, UserCheck, UserX } from 'lucide-react'
import '../styles/Attendance.css'
import {
  getParentAttendanceDay,
  getParentAttendanceWeek,
  getParentAttendanceMonth,
  getParentAttendanceSubjectWise,
  type ParentAttendanceDayData,
  type ParentAttendanceWeekData,
  type ParentAttendanceMonthData,
  type ParentAttendanceSubjectWiseData
} from '../../utils/student'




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
      'p1': { subject: 'English', teacher: 'Edward Will', theme: 'theme-english' },
      'p2': { subject: 'Science', teacher: 'Suresh Kumar', theme: 'theme-science' },
      'p3': { subject: 'Hindi', teacher: 'Kavitha Nair', theme: 'theme-hindi' },
      'p4': { subject: 'Social Studies', teacher: 'Rajesh Pillai', theme: 'theme-social' },
      'p5': { subject: 'Mathematics', teacher: 'Priya Sharma', theme: 'theme-math' },
      'p6': { subject: 'Science', teacher: 'Suresh Kumar', theme: 'theme-science' }
    },
    'Tuesday': {
      'p1': { subject: 'Mathematics', teacher: 'Priya Sharma', theme: 'theme-math' },
      'p2': { subject: 'English', teacher: 'Edward Will', theme: 'theme-english' },
      'p3': { subject: 'Science', teacher: 'Suresh Kumar', theme: 'theme-science' },
      'p4': { subject: 'Hindi', teacher: 'Kavitha Nair', theme: 'theme-hindi' },
      'p5': { subject: 'Social Studies', teacher: 'Rajesh Pillai', theme: 'theme-social' },
      'p6': { subject: 'Mathematics', teacher: 'Priya Sharma', theme: 'theme-math' }
    },
    'Wednesday': {
      'p1': { subject: 'Science', teacher: 'Suresh Kumar', theme: 'theme-science' },
      'p2': { subject: 'Hindi', teacher: 'Kavitha Nair', theme: 'theme-hindi' },
      'p3': { subject: 'Social Studies', teacher: 'Rajesh Pillai', theme: 'theme-social' },
      'p4': { subject: 'English', teacher: 'Edward Will', theme: 'theme-english' },
      'p5': { subject: 'Mathematics', teacher: 'Priya Sharma', theme: 'theme-math' },
      'p6': { subject: 'Science', teacher: 'Suresh Kumar', theme: 'theme-science' }
    },
    'Thursday': {
      'p1': { subject: 'English', teacher: 'Edward Will', theme: 'theme-english' },
      'p2': { subject: 'Science', teacher: 'Suresh Kumar', theme: 'theme-science' },
      'p3': { subject: 'Hindi', teacher: 'Kavitha Nair', theme: 'theme-hindi' },
      'p4': { subject: 'Social Studies', teacher: 'Rajesh Pillai', theme: 'theme-social' },
      'p5': { subject: 'Mathematics', teacher: 'Priya Sharma', theme: 'theme-math' },
      'p6': { subject: 'Science', teacher: 'Suresh Kumar', theme: 'theme-science' }
    },
    'Friday': {
      'p1': { subject: 'Mathematics', teacher: 'Priya Sharma', theme: 'theme-math' },
      'p2': { subject: 'English', teacher: 'Edward Will', theme: 'theme-english' },
      'p3': { subject: 'Science', teacher: 'Suresh Kumar', theme: 'theme-science' },
      'p4': { subject: 'Hindi', teacher: 'Kavitha Nair', theme: 'theme-hindi' },
      'p5': { subject: 'Social Studies', teacher: 'Rajesh Pillai', theme: 'theme-social' },
      'p6': { subject: 'Mathematics', teacher: 'Priya Sharma', theme: 'theme-math' }
    },
    'Saturday': {
      'p1': { subject: 'Science', teacher: 'Suresh Kumar', theme: 'theme-science' },
      'p2': { subject: 'Hindi', teacher: 'Kavitha Nair', theme: 'theme-hindi' },
      'p3': { subject: 'Social Studies', teacher: 'Rajesh Pillai', theme: 'theme-social' },
      'p4': { subject: 'English', teacher: 'Edward Will', theme: 'theme-english' },
      'p5': null,
      'p6': null
    }
  },
  '4': {
    'Monday': {
      'p1': { subject: 'Mathematics', teacher: 'Priya Sharma', theme: 'theme-math' },
      'p2': { subject: 'English', teacher: 'Edward Will', theme: 'theme-english' },
      'p3': { subject: 'Science', teacher: 'Suresh Kumar', theme: 'theme-science' },
      'p4': { subject: 'Hindi', teacher: 'Kavitha Nair', theme: 'theme-hindi' },
      'p5': { subject: 'EVS', teacher: 'Edward Will', theme: 'theme-science' },
      'p6': { subject: 'Mathematics', teacher: 'Priya Sharma', theme: 'theme-math' }
    },
    'Tuesday': {
      'p1': { subject: 'English', teacher: 'Edward Will', theme: 'theme-english' },
      'p2': { subject: 'Science', teacher: 'Suresh Kumar', theme: 'theme-science' },
      'p3': { subject: 'Hindi', teacher: 'Kavitha Nair', theme: 'theme-hindi' },
      'p4': { subject: 'EVS', teacher: 'Edward Will', theme: 'theme-science' },
      'p5': { subject: 'Mathematics', teacher: 'Priya Sharma', theme: 'theme-math' },
      'p6': { subject: 'Science', teacher: 'Suresh Kumar', theme: 'theme-science' }
    },
    'Wednesday': {
      'p1': { subject: 'Mathematics', teacher: 'Priya Sharma', theme: 'theme-math' },
      'p2': { subject: 'English', teacher: 'Edward Will', theme: 'theme-english' },
      'p3': { subject: 'Science', teacher: 'Suresh Kumar', theme: 'theme-science' },
      'p4': { subject: 'Hindi', teacher: 'Kavitha Nair', theme: 'theme-hindi' },
      'p5': { subject: 'EVS', teacher: 'Edward Will', theme: 'theme-science' },
      'p6': { subject: 'Mathematics', teacher: 'Priya Sharma', theme: 'theme-math' }
    },
    'Thursday': {
      'p1': { subject: 'English', teacher: 'Edward Will', theme: 'theme-english' },
      'p2': { subject: 'Science', teacher: 'Suresh Kumar', theme: 'theme-science' },
      'p3': { subject: 'Hindi', teacher: 'Kavitha Nair', theme: 'theme-hindi' },
      'p4': { subject: 'EVS', teacher: 'Edward Will', theme: 'theme-science' },
      'p5': { subject: 'Mathematics', teacher: 'Priya Sharma', theme: 'theme-math' },
      'p6': { subject: 'Science', teacher: 'Suresh Kumar', theme: 'theme-science' }
    },
    'Friday': {
      'p1': { subject: 'Mathematics', teacher: 'Priya Sharma', theme: 'theme-math' },
      'p2': { subject: 'English', teacher: 'Edward Will', theme: 'theme-english' },
      'p3': { subject: 'Science', teacher: 'Suresh Kumar', theme: 'theme-science' },
      'p4': { subject: 'Hindi', teacher: 'Kavitha Nair', theme: 'theme-hindi' },
      'p5': { subject: 'EVS', teacher: 'Edward Will', theme: 'theme-science' },
      'p6': { subject: 'Mathematics', teacher: 'Priya Sharma', theme: 'theme-math' }
    },
    'Saturday': {
      'p1': { subject: 'Science', teacher: 'Suresh Kumar', theme: 'theme-science' },
      'p2': { subject: 'Hindi', teacher: 'Kavitha Nair', theme: 'theme-hindi' },
      'p3': { subject: 'EVS', teacher: 'Edward Will', theme: 'theme-science' },
      'p4': { subject: 'English', teacher: 'Edward Will', theme: 'theme-english' },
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

  // Retrieve active student info
  const savedStudent = localStorage.getItem('activeStudent')
  const activeStudent = savedStudent ? JSON.parse(savedStudent) : null
  const studentId = activeStudent?.id || activeStudent?.studentId || 2

  // Live API States
  const [dayApiData, setDayApiData] = useState<ParentAttendanceDayData | null>(null)
  const [weekApiData, setWeekApiData] = useState<ParentAttendanceWeekData | null>(null)
  const [monthApiData, setMonthApiData] = useState<ParentAttendanceMonthData | null>(null)
  const [subjectWiseApiData, setSubjectWiseApiData] = useState<ParentAttendanceSubjectWiseData | null>(null)
  const [allMonthsApiData, setAllMonthsApiData] = useState<ParentAttendanceMonthData[]>([])

  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  // Week navigation states
  const [weekStartDate, setWeekStartDate] = useState<Date>(() => {
    const anchor = new Date('2026-07-03T00:00:00')
    const day = anchor.getDay()
    const sun = new Date(anchor)
    sun.setDate(anchor.getDate() - day)
    return sun
  })

  // Date navigation states
  const [currentDate, setCurrentDate] = useState(() => '2026-08-01')
  const [isLoadingDate, setIsLoadingDate] = useState(false)
  const datePickerRef = useRef<HTMLInputElement>(null)

  // Load API Data based on Active Tab & initial summary metrics
  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      // Always load subject-wise summary to power real top-level KPI metrics
      if (!subjectWiseApiData) {
        const subData = await getParentAttendanceSubjectWise(studentId).catch(() => null)
        if (subData) setSubjectWiseApiData(subData)
      }

      if (activeTab === 'period') {
        const data = await getParentAttendanceDay(studentId, currentDate)
        setDayApiData(data)
      } else if (activeTab === 'week') {
        const startStr = `${weekStartDate.getFullYear()}-${String(weekStartDate.getMonth() + 1).padStart(2, '0')}-${String(weekStartDate.getDate()).padStart(2, '0')}`
        const endDateObj = new Date(weekStartDate)
        endDateObj.setDate(weekStartDate.getDate() + 5)
        const endStr = `${endDateObj.getFullYear()}-${String(endDateObj.getMonth() + 1).padStart(2, '0')}-${String(endDateObj.getDate()).padStart(2, '0')}`
        const data = await getParentAttendanceWeek(studentId, startStr, endStr)
        setWeekApiData(data)
      } else if (activeTab === 'month') {
        const now = new Date()
        const monthsToFetch = [
          { month: '06', year: String(now.getFullYear()) },
          { month: '07', year: String(now.getFullYear()) },
          { month: String(now.getMonth() + 1).padStart(2, '0'), year: String(now.getFullYear()) }
        ]

        const monthResults = await Promise.all(
          monthsToFetch.map(async m => {
            try {
              return await getParentAttendanceMonth(studentId, m.month, m.year)
            } catch {
              return null
            }
          })
        )

        const validMonths = monthResults.filter((m): m is ParentAttendanceMonthData => m !== null)
        setAllMonthsApiData(validMonths)
        if (validMonths.length > 0) {
          setMonthApiData(validMonths[validMonths.length - 1])
        }
      } else if (activeTab === 'subject') {
        const data = await getParentAttendanceSubjectWise(studentId)
        setSubjectWiseApiData(data)
      }
    } catch (err: any) {
      console.error('Error fetching parent attendance API:', err)
      setError(err.message || 'Failed to load attendance records')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [studentId, activeTab, currentDate, weekStartDate])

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







  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!correctionMessage.trim()) return
    setIsSendingMessage(true)
    setTimeout(() => {
      setIsSendingMessage(false)
      setMessageSentSuccess(true)
    }, 1500)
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

  // Dynamically compute overall statistics from live API data
  const overallStats = (() => {
    // 1. Primary: Aggregate real subject-wise API totals
    if (subjectWiseApiData && Array.isArray(subjectWiseApiData.subjects) && subjectWiseApiData.subjects.length > 0) {
      const totalClasses = subjectWiseApiData.subjects.reduce((sum, s) => sum + (s.total_lectures || 0), 0)
      const present = subjectWiseApiData.subjects.reduce((sum, s) => sum + (s.present_count || 0), 0)
      const absent = subjectWiseApiData.subjects.reduce((sum, s) => sum + (s.absent_count || 0), 0)
      const percentage = totalClasses > 0 ? Math.round((present / totalClasses) * 1000) / 10 : 0
      return { totalClasses, present, absent, percentage }
    }

    // 2. Secondary: Aggregate real month-wise API totals
    if (monthApiData) {
      const totalClasses = monthApiData.total_lectures || 0
      const present = monthApiData.present_count || 0
      const absent = monthApiData.absent_count || 0
      const percentage = monthApiData.overall_percentage || (totalClasses > 0 ? Math.round((present / totalClasses) * 100) : 0)
      return { totalClasses, present, absent, percentage }
    }

    // 3. Fallback to standard overall dataset
    return standardsData[selectedStandard]?.overall || { totalClasses: 0, present: 0, absent: 0, percentage: 0 }
  })()



  // Get performance color
  const getPerformanceColor = (percentage: number) => {
    if (percentage >= 85) return '#7c3aed'
    if (percentage >= 75) return '#f97316'
    return '#ef4444'
  }



  return (
    <>
      <div className="attendance-container">

        {/* Standardized Admin/Teacher KPI Cards Grid */}
        <div className="overview-stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '24px' }}>
          <div className="stat-card primary" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '24px', backgroundColor: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)' }}>
            <div className="stat-icon-wrapper" style={{ width: '54px', height: '54px', borderRadius: '50%', backgroundColor: '#f3e8ff', color: '#7e22ce', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Users size={24} />
            </div>
            <div className="stat-info" style={{ display: 'flex', flexDirection: 'column' }}>
              <span className="stat-label" style={{ fontSize: '13px', color: '#64748b', fontWeight: 600 }}>Total Classes</span>
              <span className="stat-value" style={{ fontSize: '24px', fontWeight: 800, color: '#0f172a', lineHeight: '1.2' }}>{overallStats.totalClasses}</span>
              <span className="stat-subtext" style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px', fontWeight: 500 }}>Academic Year Record</span>
            </div>
          </div>

          <div className="stat-card success" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '24px', backgroundColor: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)' }}>
            <div className="stat-icon-wrapper" style={{ width: '54px', height: '54px', borderRadius: '50%', backgroundColor: '#dcfce7', color: '#15803d', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <UserCheck size={24} />
            </div>
            <div className="stat-info" style={{ display: 'flex', flexDirection: 'column' }}>
              <span className="stat-label" style={{ fontSize: '13px', color: '#64748b', fontWeight: 600 }}>Present</span>
              <span className="stat-value" style={{ fontSize: '24px', fontWeight: 800, color: '#15803d', lineHeight: '1.2' }}>{overallStats.present}</span>
              <span className="stat-subtext" style={{ fontSize: '11.5px', color: '#16a34a', marginTop: '2px', fontWeight: 600 }}>{overallStats.percentage}% Attendance Rate</span>
            </div>
          </div>

          <div className="stat-card danger" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '24px', backgroundColor: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)' }}>
            <div className="stat-icon-wrapper" style={{ width: '54px', height: '54px', borderRadius: '50%', backgroundColor: '#fee2e2', color: '#b91c1c', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <UserX size={24} />
            </div>
            <div className="stat-info" style={{ display: 'flex', flexDirection: 'column' }}>
              <span className="stat-label" style={{ fontSize: '13px', color: '#64748b', fontWeight: 600 }}>Absent</span>
              <span className="stat-value" style={{ fontSize: '24px', fontWeight: 800, color: '#b91c1c', lineHeight: '1.2' }}>{overallStats.absent}</span>
              <span className="stat-subtext" style={{ fontSize: '11.5px', color: overallStats.absent > 0 ? '#dc2626' : '#16a34a', marginTop: '2px', fontWeight: 600 }}>
                {overallStats.absent > 0 ? 'Absences Recorded' : 'Perfect Attendance'}
              </span>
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
        </div>

        {/* Day-wise View */}
        {activeTab === 'period' && (
          <div className="period-view">
            {loading || isLoadingDate ? (
              <div className="att-loading-shimmer">
                <div className="att-shimmer-line w-full"></div>
                <div className="att-shimmer-line w-3-4"></div>
                <div className="att-shimmer-line w-half"></div>
              </div>
            ) : error ? (
              <div style={{ padding: '40px', textAlign: 'center', color: '#ef4444', fontWeight: 600 }}>
                {error}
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
                          <span className="chip-count">{dayApiData ? dayApiData.present_count : dayPresentCount}</span>
                          <span className="chip-label">Present</span>
                        </div>
                        <div className="day-stat-chip chip-absent">
                          <span className="chip-count">{dayApiData ? dayApiData.absent_count : dayAbsentCount}</span>
                          <span className="chip-label">Absent</span>
                        </div>
                        <div className="day-stat-chip chip-total">
                          <span className="chip-count">{dayApiData ? dayApiData.total_count : dayAttendance.length}</span>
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
                      {(() => {
                        let records = dayApiData?.records ? [...dayApiData.records] : []
                        
                        // Parse period timing string (e.g. "09:15 AM - 09:55 AM") to start minutes for sorting
                        const parseStartTimeMinutes = (timingStr: string) => {
                          if (!timingStr) return 0
                          const startPart = timingStr.split('-')[0]?.trim() || ''
                          const match = startPart.match(/(\d+):(\d+)\s*(AM|PM)/i)
                          if (!match) return 0
                          let hours = parseInt(match[1], 10)
                          const minutes = parseInt(match[2], 10)
                          const ampm = match[3].toUpperCase()
                          if (ampm === 'PM' && hours < 12) hours += 12
                          if (ampm === 'AM' && hours === 12) hours = 0
                          return hours * 60 + minutes
                        }

                        const parseEndTimeMinutes = (timingStr: string) => {
                          if (!timingStr) return 0
                          const endPart = timingStr.split('-')[1]?.trim() || ''
                          const match = endPart.match(/(\d+):(\d+)\s*(AM|PM)/i)
                          if (!match) return 0
                          let hours = parseInt(match[1], 10)
                          const minutes = parseInt(match[2], 10)
                          const ampm = match[3].toUpperCase()
                          if (ampm === 'PM' && hours < 12) hours += 12
                          if (ampm === 'AM' && hours === 12) hours = 0
                          return hours * 60 + minutes
                        }

                        // Chronological sorting by start time
                        records.sort((a, b) => parseStartTimeMinutes(a.timing) - parseStartTimeMinutes(b.timing))

                        const now = new Date()
                        const currentMinutes = now.getHours() * 60 + now.getMinutes()
                        const isDateToday = currentDate === todayStr

                        if (records.length === 0 && dayAttendance.length === 0) {
                          return <tr><td colSpan={4} style={{ textAlign: 'center', padding: '40px 16px', color: '#9ca3af' }}>No classes on {currentDayName}</td></tr>
                        }

                        const listToRender = records.length > 0 ? records : dayAttendance.map(p => ({
                          period_name: `Period ${p.period}`,
                          timing: p.time,
                          subject_name: p.subject,
                          status: p.status === 'present' ? 'Present' : p.status === 'absent' ? 'Absent' : p.status === 'not-marked' ? 'Not Marked' : 'not-conducted'
                        }))

                        return listToRender.map((rec, idx) => {
                          const endMins = parseEndTimeMinutes(rec.timing)
                          const startMins = parseStartTimeMinutes(rec.timing)

                          let computedStatus = rec.status
                          // Dynamic real-time IST status check according to exact user directives:
                          // If time is past endMins or prior periods:
                          // - If backend status is already 'Present' or 'Absent', keep it exactly as marked by teacher.
                          // - If not marked by teacher, show 'Not Marked'.
                          // - If upcoming period (currentMinutes < startMins), show 'Not Conducted' (or 'Upcoming').
                          // - If current ongoing period, show 'Ongoing'.
                          if (isDateToday) {
                            const rawLower = (rec.status || '').toLowerCase()
                            if (rawLower === 'present' || rawLower === 'absent') {
                              computedStatus = rec.status
                            } else if (currentMinutes < startMins) {
                              computedStatus = 'Not Started'
                            } else if (currentMinutes >= startMins && currentMinutes < endMins) {
                              computedStatus = 'Ongoing'
                            } else {
                              computedStatus = 'Not Marked'
                            }
                          } else {
                            // Historical dates: if not present/absent, show Not Marked
                            const rawLower = (rec.status || '').toLowerCase()
                            if (rawLower !== 'present' && rawLower !== 'absent') {
                              computedStatus = 'Not Marked'
                            }
                          }

                          const isPresent = computedStatus.toLowerCase() === 'present'
                          const isAbsent = computedStatus.toLowerCase() === 'absent'
                          const isOngoing = computedStatus.toLowerCase() === 'ongoing'
                          const isNotMarked = computedStatus.toLowerCase().includes('not') && computedStatus.toLowerCase().includes('mark')

                          return (
                            <tr key={idx}>
                              <td><span className="period-badge">{rec.period_name}</span></td>
                              <td>{rec.timing}</td>
                              <td><span className="subject-name" style={{ color: '#5F3568' }}>{rec.subject_name}</span></td>
                              <td>
                                {isPresent && <span className="status-badge present">✓ Present</span>}
                                {isAbsent && <span className="status-badge absent">✕ Absent</span>}
                                {isOngoing && <span className="status-badge" style={{ background: '#E0F2FE', color: '#0369A1', fontWeight: 800 }}>⚡ Ongoing</span>}
                                {isNotMarked && <span className="status-badge" style={{ background: '#fef3c7', color: '#d97706' }}>! Not Marked</span>}
                                {!isPresent && !isAbsent && !isOngoing && !isNotMarked && <span className="status-badge" style={{ background: '#f3f4f6', color: '#6b7280' }}>— {computedStatus}</span>}
                              </td>
                            </tr>
                          )
                        })
                      })()}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* Week-wise View */}
        {activeTab === 'week' && (
          <div className="week-view-container" style={{ padding: '16px', backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0' }}>
            
            {/* Top Toolbar: Date Navigation & Legend */}
            <div style={{ marginBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              
              {/* Date Range Navigation Control */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  className="date-nav-btn"
                  onClick={() => {
                    const prev = new Date(weekStartDate)
                    prev.setDate(prev.getDate() - 7)
                    setWeekStartDate(prev)
                  }}
                  style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <ChevronLeft size={16} />
                </button>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    padding: '4px 10px',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#0F172A'
                  }}
                >
                  <Calendar size={14} style={{ color: '#5F3568' }} />
                  <span>{weekRangeStr}</span>
                </div>

                <button
                  className="date-nav-btn"
                  onClick={() => {
                    const next = new Date(weekStartDate)
                    next.setDate(next.getDate() + 7)
                    setWeekStartDate(next)
                  }}
                  style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>

              {/* Status Legend Pills */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
                  <div style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#E2E8F0', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8px', fontWeight: 800 }}>🚫</div>
                  Class Not Conducted
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
                  <div style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#F59E0B', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px', fontWeight: 800 }}>!</div>
                  Attendance Not Marked
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
                  <div style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#10B981', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8px', fontWeight: 800 }}>P</div>
                  Present
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
                  <div style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#EF4444', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8px', fontWeight: 800 }}>A</div>
                  Absent
                </div>
              </div>

            </div>

            {loading ? (
              <div className="att-loading-shimmer">
                <div className="att-shimmer-line w-full"></div>
                <div className="att-shimmer-line w-3-4"></div>
              </div>
            ) : (
              <div style={{ overflowX: 'hidden', border: '1px solid #E2E8F0', borderRadius: '12px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#FFFFFF', tableLayout: 'fixed' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                      <th style={{ padding: '10px 8px', textAlign: 'left', fontSize: '11.5px', fontWeight: 800, color: '#0F172A', width: '90px' }}>
                        DAY / DATE
                      </th>
                      {periods.map((periodHeader) => (
                        <th key={periodHeader.id} style={{ padding: '10px 4px', textAlign: 'center', fontSize: '11.5px', fontWeight: 800, color: '#0F172A', borderLeft: '1px solid #F1F5F9' }}>
                          {periodHeader.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {weekDays.map((dayRow) => (
                      <tr key={dayRow.key} style={{ borderBottom: '1px solid #E2E8F0' }}>
                        <td style={{ padding: '10px 8px', fontSize: '12px', fontWeight: 800, color: '#5F3568', backgroundColor: '#FFFFFF', verticalAlign: 'top', width: '90px' }}>
                          {dayRow.dateNum} {dayRow.dayLabel}
                        </td>

                        {periods.map((periodCol) => {
                          if (periodCol.isBreak) {
                            return (
                              <td key={periodCol.id} style={{ padding: '4px', borderLeft: '1px solid #F1F5F9', backgroundColor: '#F8FAFC', verticalAlign: 'middle', textAlign: 'center' }}>
                                <span style={{ fontSize: '9px', fontWeight: 800, color: '#94A3B8', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                                  {periodCol.name}
                                </span>
                              </td>
                            )
                          }

                          let record: { subject_name: string; timing: string; teacher_name?: string; status: string } | null = null

                          if (weekApiData && weekApiData.days) {
                            const apiDayKey = Object.keys(weekApiData.days).find(k => k.startsWith(dayRow.dateNum) || k.toLowerCase().includes(dayRow.dayLabel.toLowerCase()))
                            if (apiDayKey && weekApiData.days[apiDayKey]) {
                              const matched = weekApiData.days[apiDayKey].find(rec =>
                                rec.period_name.toLowerCase() === periodCol.name.toLowerCase() ||
                                rec.period_name.toLowerCase() === periodCol.id.toLowerCase() ||
                                rec.period_name.toLowerCase().includes(periodCol.name.toLowerCase())
                              )
                              if (matched) {
                                record = {
                                  subject_name: matched.subject_name,
                                  timing: matched.timing,
                                  teacher_name: matched.teacher_name,
                                  status: matched.status
                                }
                              }
                            }
                          }

                          if (!record || record.subject_name === 'Free Period' || !record.subject_name) {
                            return (
                              <td key={periodCol.id} style={{ padding: '4px', borderLeft: '1px solid #F1F5F9', backgroundColor: '#FAF9FC', verticalAlign: 'top' }}>
                                <div style={{ padding: '6px', borderRadius: '6px', backgroundColor: '#F1F5F9', border: '1px solid #E2E8F0', height: '100%', minHeight: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                  <span style={{ fontSize: '10px', color: '#94A3B8', fontWeight: 600 }}>—</span>
                                </div>
                              </td>
                            )
                          }

                          const st = record.status.toLowerCase()
                          const isPresent = st === 'present'
                          const isAbsent = st === 'absent'
                          const isNotMarked = st.includes('not') && st.includes('mark')
                          const isNotConducted = st.includes('conducted') || st === 'not-conducted'

                          const badgeBg = isPresent ? '#10B981' : isAbsent ? '#EF4444' : isNotMarked ? '#F59E0B' : isNotConducted ? '#CBD5E1' : '#CBD5E1'
                          const badgeIcon = isPresent ? 'P' : isAbsent ? 'A' : isNotMarked ? '!' : '🚫'

                          return (
                            <td key={periodCol.id} style={{ padding: '3px', borderLeft: '1px solid #F1F5F9', verticalAlign: 'top' }}>
                              <div
                                style={{
                                  padding: '6px 6px',
                                  borderRadius: '6px',
                                  backgroundColor: '#F8FAFC',
                                  border: '1px solid #E2E8F0',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  justifyContent: 'space-between',
                                  minHeight: '60px'
                                }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '2px' }}>
                                  <span style={{ fontSize: '10.5px', fontWeight: 800, color: '#0F172A', lineHeight: '1.1', wordBreak: 'break-word' }}>
                                    {record.subject_name}
                                  </span>
                                  <div
                                    style={{
                                      width: '14px',
                                      height: '14px',
                                      borderRadius: '50%',
                                      backgroundColor: badgeBg,
                                      color: '#FFFFFF',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      fontSize: '8px',
                                      fontWeight: 800,
                                      flexShrink: 0
                                    }}
                                  >
                                    {badgeIcon}
                                  </div>
                                </div>

                                <div style={{ marginTop: '3px' }}>
                                  <span style={{ fontSize: '9px', color: '#64748B', fontWeight: 600, display: 'block', whiteSpace: 'nowrap' }}>
                                    {record.timing}
                                  </span>
                                  {record.teacher_name && (
                                    <span style={{ fontSize: '8.5px', color: '#64748b', fontWeight: 700, marginTop: '1px', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                      {record.teacher_name.replace(/^(MRS\.|MR\.|MS\.|DR\.)\s*/i, '')}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Month-wise View */}
        {activeTab === 'month' && (
          <div className="month-view-container">
            {loading ? (
              <div className="att-loading-shimmer">
                <div className="att-shimmer-line w-full"></div>
                <div className="att-shimmer-line w-3-4"></div>
              </div>
            ) : (
              <div className="month-cards-grid-figma">
                {(allMonthsApiData.length > 0 ? allMonthsApiData : (monthApiData ? [monthApiData] : [])).map((mRecord, index) => {
                  const pct = mRecord.overall_percentage || 0
                  const totalLectures = mRecord.total_lectures || 0
                  const presentCount = mRecord.present_count || 0
                  const absentCount = mRecord.absent_count || 0

                  const strokeColor = pct >= 85 ? '#22c55e' : pct >= 75 ? '#f97316' : '#ef4444'
                  const circumference = 2 * Math.PI * 50
                  const dashArray = `${(pct / 100) * circumference} ${circumference}`

                  return (
                    <div key={index} className="month-attendance-card-figma">
                      <div className="month-card-header-pill" style={{ background: strokeColor }}>
                        <span>{mRecord.month_name}</span>
                      </div>
                      <div className="month-card-body-columns">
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
                              ></circle>
                            </svg>
                            <div className="month-circle-text">
                              <span className="month-percentage">{pct}%</span>
                              <span className="month-label">Present</span>
                            </div>
                          </div>

                          <div className="month-card-stat-table">
                            <div className="month-card-stat-row">
                              <span className="stat-row-label">Total Lectures</span>
                              <span className="stat-row-val">{totalLectures}</span>
                            </div>
                            <div className="month-card-stat-row">
                              <span className="stat-row-label">Present</span>
                              <span className="stat-row-val present">{presentCount}</span>
                            </div>
                            <div className="month-card-stat-row">
                              <span className="stat-row-label">Absent</span>
                              <span className="stat-row-val absent">{absentCount}</span>
                            </div>
                          </div>
                        </div>

                        <div className="month-card-col-right">
                          <h4 className="subjects-heading">
                            Subjects ({mRecord.subjects ? mRecord.subjects.length : 0})
                          </h4>
                          <div className="month-subjects-list">
                            {(mRecord.subjects || []).map((sub: any, sIdx: number) => (
                              <div key={sIdx} className="month-subject-row-item">
                                <span className="subject-row-name">{sub.subject_name || sub.name}</span>
                                <div className="subject-row-right">
                                  <span className="subject-row-pct">{sub.overall_percentage ?? sub.percentage ?? 0}%</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* Subject-wise View */}
        {activeTab === 'subject' && (() => {
          const palette = ['#a855f7', '#3b82f6', '#22c55e', '#06b6d4', '#f97316', '#eab308']

          if (subjectWiseApiData && subjectWiseApiData.subjects) {
            return (
              <div className="subject-wise-view">
                <div className="subject-wise-header">
                  <div className="subject-wise-title-block">
                    <h3 className="subject-wise-title">Subject-wise Attendance</h3>
                    <p className="subject-wise-subtitle">{subjectWiseApiData.class_name} · Academic Year {subjectWiseApiData.academic_year}</p>
                  </div>
                </div>

                <div className="subject-wise-grid">
                  {subjectWiseApiData.subjects.map((subj, idx) => {
                    const pct = subj.overall_percentage ?? subj.percentage ?? 0
                    const color = palette[idx % palette.length]
                    const circ = 2 * Math.PI * 46
                    const dash = `${(pct / 100) * circ} ${circ}`
                    return (
                      <div key={idx} className="sw-subject-card">
                        <h4 className="sw-card-title">{subj.subject_name}</h4>
                        <div className="sw-card-body">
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
                              <span className="sw-donut-pct" style={{ color }}>{pct}%</span>
                              <span className="sw-donut-label">Present</span>
                            </div>
                          </div>

                          <div className="sw-card-right">
                            <div className="sw-stats-table">
                              <div className="sw-stat-row">
                                <span className="sw-stat-label">Total Lectures</span>
                                <span className="sw-stat-val">{subj.total_lectures}</span>
                              </div>
                              <div className="sw-stat-row">
                                <span className="sw-stat-label">Present</span>
                                <span className="sw-stat-val present">{subj.present_count}</span>
                              </div>
                              <div className="sw-stat-row">
                                <span className="sw-stat-label">Absent</span>
                                <span className="sw-stat-val absent">{subj.absent_count}</span>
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
          }

          // Subject-wise fallback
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
                  { name: 'Lecture', percentage: 91, status: 'good' }
                ]
              }
            ]
          }

          const subjects = subjectWiseData[selectedStandard] || subjectWiseData['5']

          return (
            <div className="subject-wise-view">
              <div className="subject-wise-header">
                <div className="subject-wise-title-block">
                  <h3 className="subject-wise-title">Subject-wise Attendance</h3>
                  <p className="subject-wise-subtitle">{standardsData[selectedStandard].label} · Academic Year {standardsData[selectedStandard].academicYear}</p>
                </div>
              </div>

              <div className="subject-wise-grid">
                {subjects.map((subj, idx) => (
                  <div key={idx} className="sw-subject-card">
                    <h4 className="sw-card-title">{subj.name}</h4>
                    <div className="sw-card-body">
                      <div className="sw-card-right">
                        <div className="sw-stats-table">
                          <div className="sw-stat-row">
                            <span className="sw-stat-label">Total Lectures</span>
                            <span className="sw-stat-val">{subj.totalLectures}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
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
