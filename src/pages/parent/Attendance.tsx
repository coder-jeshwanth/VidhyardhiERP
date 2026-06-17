import React, { useState, useRef, useEffect } from 'react'
import { Calendar, Clock, ChevronLeft, ChevronRight, ChevronDown, X, User, BookOpen, MessageSquare, CheckCircle, BarChart2, HelpCircle } from 'lucide-react'
import '../styles/Attendance.css'
import HelpCenter from '../../components/HelpCenter'

interface Subject {
  id: number
  name: string
  tag: string
  percentage: number
  activities: Array<{ name: string; percentage: number }>
  totalLectures: number
  present: number
  absent: number
}

interface MonthData {
  id: number
  name: string
  percentage: number
  totalLectures: number
  present: number
  absent: number
  subjects: Array<{ name: string; percentage: number }>
}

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
  for (let i = 1; i <= daysCount; i++) {
    const dayStr = i < 10 ? `0${i}` : `${i}`
    const isAbsent = i % 7 === 0
    const isLate = i % 5 === 0
    const periods = Array.from({ length: 6 }).map((_, pIdx) => {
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

const getDaysInMonthGrid = (month: number, year: number) => {
  const firstDayOfMonth = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const daysInPrevMonth = new Date(year, month, 0).getDate()

  const grid = []

  // Fill previous month days
  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    grid.push({
      day: daysInPrevMonth - i,
      month: month === 0 ? 11 : month - 1,
      year: month === 0 ? year - 1 : year,
      isCurrentMonth: false,
    })
  }

  // Fill current month days
  for (let i = 1; i <= daysInMonth; i++) {
    grid.push({
      day: i,
      month,
      year,
      isCurrentMonth: true,
    })
  }

  // Fill next month days to complete grid of 42 cells
  const remainingCells = 42 - grid.length
  for (let i = 1; i <= remainingCells; i++) {
    grid.push({
      day: i,
      month: month === 11 ? 0 : month + 1,
      year: month === 11 ? year + 1 : year,
      isCurrentMonth: false,
    })
  }

  return grid
}

export default function ParentAttendance() {
  const [activeTab, setActiveTab] = useState<'period' | 'week' | 'month' | 'year'>('period')
  const [selectedMonth, setSelectedMonth] = useState('March')
  const [selectedYear, setSelectedYear] = useState('2026')
  const [showTimetable, setShowTimetable] = useState(false)
  const [selectedStandard, setSelectedStandard] = useState<'1' | '2' | '3' | '4' | '5'>(() => {
    const saved = localStorage.getItem('selectedStandard')
    if (saved && ['1', '2', '3', '4', '5'].includes(saved)) {
      return saved as '1' | '2' | '3' | '4' | '5'
    }
    return '5'
  })
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  // Date navigation states
  const [currentDate, setCurrentDate] = useState(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  })
  const [isLoadingDate, setIsLoadingDate] = useState(false)
  const datePickerRef = useRef<HTMLInputElement>(null)

  // Custom calendar dropdown state
  const [showCalendarDropdown, setShowCalendarDropdown] = useState(false)
  const [calendarViewMonth, setCalendarViewMonth] = useState(() => new Date().getMonth())
  const [calendarViewYear, setCalendarViewYear] = useState(() => new Date().getFullYear())
  const calendarDropdownRef = useRef<HTMLDivElement>(null)

  // Keep calendar month/year in sync with currentDate when it changes externally
  useEffect(() => {
    if (currentDate) {
      const d = new Date(currentDate + 'T00:00:00')
      setCalendarViewMonth(d.getMonth())
      setCalendarViewYear(d.getFullYear())
    }
  }, [currentDate])

  // Handle click outside of calendar dropdown to close it
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (calendarDropdownRef.current && !calendarDropdownRef.current.contains(event.target as Node)) {
        setShowCalendarDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  // Help Center state
  const [showHelpCenter, setShowHelpCenter] = useState(false)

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
  const isFutureBlocked = currentDate >= todayStr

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

  // Generate day-wise attendance data for any date
  const getDayAttendanceForDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00')
    const seed = d.getDate() + d.getMonth() * 31
    const dayOfWeek = d.getDay()
    if (dayOfWeek === 0) return [] // Sunday - no classes

    const subjects = [
      { name: 'English', color: '#eab308', teacher: 'THOMAS ROBINSON L' },
      { name: 'Mathematics', color: '#a855f7', teacher: 'SHANKAR R' },
      { name: 'Physics', color: '#3b82f6', teacher: 'JIBIN JACOB MANI' },
      { name: 'Chemistry', color: '#22c55e', teacher: 'ARATI MOHAPATRO' },
      { name: 'Hindi', color: '#06b6d4', teacher: 'ANGELINE PRASANNA G' },
      { name: 'Computer Science', color: '#f97316', teacher: 'VELMURUGAN R' },
    ]
    const times = ['8:00-8:45', '8:45-9:30', '9:45-10:30', '10:30-11:15', '11:30-12:15', '12:15-1:00']

    // Saturday = half day (4 periods)
    const periodCount = dayOfWeek === 6 ? 4 : 6
    const result: Array<{ period: number; time: string; subject: string; color: string; teacher: string; status: 'present' | 'absent' | 'not-marked' | 'not-conducted' }> = []

    for (let i = 0; i < periodCount; i++) {
      const subIdx = (seed + i) % subjects.length
      const sub = subjects[subIdx]
      // Deterministic status: most periods are present, ~1 absent per day based on seed
      let status: 'present' | 'absent' | 'not-marked' | 'not-conducted' = 'present'
      if ((seed + i) % 7 === 3) status = 'absent'
      if (dateStr === todayStr && i >= 4) status = 'not-marked' // Today's afternoon not marked yet
      result.push({ period: i + 1, time: times[i], subject: sub.name, color: sub.color, teacher: sub.teacher, status })
    }
    return result
  }

  const dayAttendance = getDayAttendanceForDate(currentDate)
  const dayPresentCount = dayAttendance.filter(p => p.status === 'present').length
  const dayAbsentCount = dayAttendance.filter(p => p.status === 'absent').length

  const getFullDateString = (dayKey: string) => {
    const dayNameMap: Record<string, string> = {
      wed11: 'Wednesday, 11 Feb 2026',
      thu12: 'Thursday, 12 Feb 2026',
      fri13: 'Friday, 13 Feb 2026',
      sat14: 'Saturday, 14 Feb 2026',
      sun15: 'Sunday, 15 Feb 2026',
      mon16: 'Monday, 16 Feb 2026',
      tue17: 'Tuesday, 17 Feb 2026'
    }
    return dayNameMap[dayKey] || dayKey
  }

  const getCardTooltip = (cellData: WeekCellData) => {
    const fullName = subjectFullNames[cellData.subject] || cellData.subject
    const activity = cellData.subject === 'SDA' ? 'Workshop' : 'Lecture'
    const statusFormatted = cellData.status === 'not-marked' ? 'Not Marked' :
      cellData.status === 'not-conducted' ? 'Not Conducted' :
        cellData.status.charAt(0).toUpperCase() + cellData.status.slice(1)
    return `${fullName}\nActivities : ${activity}\nTime : ${cellData.time}\nFaculty : ${cellData.teacher}\nAttendance : ${statusFormatted}`
  }

  const handleWeekWisePeriodClick = (
    cellData: WeekCellData,
    day: { key: string; dateNum: string; dayLabel: string },
    periodIdx: number
  ) => {
    const fullDate = getFullDateString(day.key)
    const periodNum = periodIdx + 1
    setSelectedPeriod({
      subject: cellData.subject,
      time: cellData.time,
      teacher: cellData.teacher,
      status: cellData.status,
      dateStr: fullDate,
      periodNum
    })
    setCorrectionMessage(
      `Dear Teacher, my child was marked absent for the ${cellData.subject} period on ${fullDate}, but I believe they were present in class. Could you please double-check this? Thank you!`
    )
    setMessageSentSuccess(false)
    setIsSendingMessage(false)
  }

  const handleDayWisePeriodClick = (
    periodNum: number,
    time: string,
    subject: string,
    status: 'present' | 'absent' | 'not-marked' | 'not-conducted',
    teacher: string
  ) => {
    setSelectedPeriod({
      subject,
      time,
      teacher,
      status,
      dateStr: currentDateFull,
      periodNum
    })
    setCorrectionMessage(
      `Dear Teacher, my child was marked absent for the ${subject} period on ${currentDateFull}, but I believe they were present in class. Could you please double-check this? Thank you!`
    )
    setMessageSentSuccess(false)
    setIsSendingMessage(false)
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

  // Detailed Weekly Schedule Data
  const weekDays = [
    { key: 'wed11', dateNum: '11', dayLabel: 'Wed', isToday: true },
    { key: 'thu12', dateNum: '12', dayLabel: 'Thu' },
    { key: 'fri13', dateNum: '13', dayLabel: 'Fri' },
    { key: 'sat14', dateNum: '14', dayLabel: 'Sat' },
    { key: 'sun15', dateNum: '15', dayLabel: 'Sun' },
    { key: 'mon16', dateNum: '16', dayLabel: 'Mon' },
    { key: 'tue17', dateNum: '17', dayLabel: 'Tue' },
  ]

  const weekScheduleData: Record<string, WeekCellData[]> = {
    wed11: [
      { subject: 'Mathematics', time: '08:00-08:45', teacher: 'Mrs. Priya Sharma', status: 'present' },
      { subject: 'English', time: '08:45-09:30', teacher: 'Mrs. Anita Rao', status: 'present' },
      { subject: 'Science', time: '09:45-10:30', teacher: 'Mr. Suresh Kumar', status: 'present' },
      { subject: 'Hindi', time: '10:30-11:15', teacher: 'Mrs. Kavitha Nair', status: 'present' },
      { subject: '', time: '', teacher: '', status: 'empty' },
      { subject: 'Social Studies', time: '12:15-13:00', teacher: 'Mr. Rajesh Pillai', status: 'present' },
      { subject: 'Computer Science', time: '13:00-13:45', teacher: 'Mr. Arun Thomas', status: 'present' },
      { subject: 'Mathematics', time: '13:45-14:30', teacher: 'Mrs. Priya Sharma', status: 'present' },
    ],
    thu12: [
      { subject: 'English', time: '08:00-08:45', teacher: 'Mrs. Anita Rao', status: 'present' },
      { subject: 'Mathematics', time: '08:45-09:30', teacher: 'Mrs. Priya Sharma', status: 'absent' },
      { subject: 'Social Studies', time: '09:45-10:30', teacher: 'Mr. Rajesh Pillai', status: 'present' },
      { subject: 'Science', time: '10:30-11:15', teacher: 'Mr. Suresh Kumar', status: 'present' },
      { subject: '', time: '', teacher: '', status: 'empty' },
      { subject: 'Hindi', time: '12:15-13:00', teacher: 'Mrs. Kavitha Nair', status: 'not-marked' },
      { subject: 'English', time: '13:00-13:45', teacher: 'Mrs. Anita Rao', status: 'not-marked' },
      { subject: 'Mathematics', time: '13:45-14:30', teacher: 'Mrs. Priya Sharma', status: 'not-marked' },
    ],
    fri13: [
      { subject: 'Science', time: '08:00-08:45', teacher: 'Mr. Suresh Kumar', status: 'present' },
      { subject: 'Hindi', time: '08:45-09:30', teacher: 'Mrs. Kavitha Nair', status: 'present' },
      { subject: 'Mathematics', time: '09:45-10:30', teacher: 'Mrs. Priya Sharma', status: 'present' },
      { subject: 'English', time: '10:30-11:15', teacher: 'Mrs. Anita Rao', status: 'present' },
      { subject: '', time: '', teacher: '', status: 'empty' },
      { subject: 'Computer Science', time: '12:15-13:00', teacher: 'Mr. Arun Thomas', status: 'present' },
      { subject: 'Social Studies', time: '13:00-13:45', teacher: 'Mr. Rajesh Pillai', status: 'present' },
      { subject: 'Science', time: '13:45-14:30', teacher: 'Mr. Suresh Kumar', status: 'present' },
    ],
    sat14: [
      { subject: '', time: '', teacher: '', status: 'empty' },
      { subject: '', time: '', teacher: '', status: 'empty' },
      { subject: '', time: '', teacher: '', status: 'empty' },
      { subject: '', time: '', teacher: '', status: 'empty' },
      { subject: '', time: '', teacher: '', status: 'empty' },
      { subject: '', time: '', teacher: '', status: 'empty' },
      { subject: '', time: '', teacher: '', status: 'empty' },
      { subject: '', time: '', teacher: '', status: 'empty' },
    ],
    sun15: [
      { subject: '', time: '', teacher: '', status: 'empty' },
      { subject: '', time: '', teacher: '', status: 'empty' },
      { subject: '', time: '', teacher: '', status: 'empty' },
      { subject: '', time: '', teacher: '', status: 'empty' },
      { subject: '', time: '', teacher: '', status: 'empty' },
      { subject: '', time: '', teacher: '', status: 'empty' },
      { subject: '', time: '', teacher: '', status: 'empty' },
      { subject: '', time: '', teacher: '', status: 'empty' },
    ],
    mon16: [
      { subject: 'Hindi', time: '08:00-08:45', teacher: 'Mrs. Kavitha Nair', status: 'not-marked' },
      { subject: 'Science', time: '08:45-09:30', teacher: 'Mr. Suresh Kumar', status: 'absent' },
      { subject: 'English', time: '09:45-10:30', teacher: 'Mrs. Anita Rao', status: 'not-conducted' },
      { subject: 'Social Studies', time: '10:30-11:15', teacher: 'Mr. Rajesh Pillai', status: 'not-marked' },
      { subject: '', time: '', teacher: '', status: 'empty' },
      { subject: 'Mathematics', time: '12:15-13:00', teacher: 'Mrs. Priya Sharma', status: 'not-marked' },
      { subject: 'Computer Science', time: '13:00-13:45', teacher: 'Mr. Arun Thomas', status: 'not-conducted' },
      { subject: 'Hindi', time: '13:45-14:30', teacher: 'Mrs. Kavitha Nair', status: 'not-marked' },
    ],
    tue17: [
      { subject: 'Social Studies', time: '08:00-08:45', teacher: 'Mr. Rajesh Pillai', status: 'not-marked' },
      { subject: 'Mathematics', time: '08:45-09:30', teacher: 'Mrs. Priya Sharma', status: 'not-marked' },
      { subject: 'Science', time: '09:45-10:30', teacher: 'Mr. Suresh Kumar', status: 'not-marked' },
      { subject: 'English', time: '10:30-11:15', teacher: 'Mrs. Anita Rao', status: 'not-conducted' },
      { subject: '', time: '', teacher: '', status: 'empty' },
      { subject: 'Hindi', time: '12:15-13:00', teacher: 'Mrs. Kavitha Nair', status: 'not-marked' },
      { subject: 'Computer Science', time: '13:00-13:45', teacher: 'Mr. Arun Thomas', status: 'not-marked' },
      { subject: 'Mathematics', time: '13:45-14:30', teacher: 'Mrs. Priya Sharma', status: 'not-marked' },
    ]
  }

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

  // Subject Data
  const semesterSubjects: Subject[] = [
    {
      id: 1,
      name: 'Mathematics',
      tag: 'Math',
      percentage: 90,
      totalLectures: 20,
      present: 18,
      absent: 2,
      activities: [
        { name: 'Lectures', percentage: 90 },
        { name: 'Assignments', percentage: 85 }
      ]
    },
    {
      id: 2,
      name: 'Physics',
      tag: 'Physics',
      percentage: 80,
      totalLectures: 20,
      present: 16,
      absent: 4,
      activities: [
        { name: 'Lectures', percentage: 80 },
        { name: 'Lab', percentage: 75 }
      ]
    },
    {
      id: 3,
      name: 'Chemistry',
      tag: 'Chemistry',
      percentage: 85,
      totalLectures: 20,
      present: 17,
      absent: 3,
      activities: [
        { name: 'Lectures', percentage: 85 },
        { name: 'Practicals', percentage: 80 }
      ]
    },
    {
      id: 4,
      name: 'English',
      tag: 'English',
      percentage: 100,
      totalLectures: 20,
      present: 20,
      absent: 0,
      activities: [
        { name: 'Lectures', percentage: 100 }
      ]
    },
    {
      id: 5,
      name: 'Biology',
      tag: 'Biology',
      percentage: 75,
      totalLectures: 20,
      present: 15,
      absent: 5,
      activities: [
        { name: 'Lectures', percentage: 75 }
      ]
    },
    {
      id: 6,
      name: 'Computer Science',
      tag: 'CS',
      percentage: 95,
      totalLectures: 20,
      present: 19,
      absent: 1,
      activities: [
        { name: 'Lectures', percentage: 95 },
        { name: 'Labs', percentage: 100 }
      ]
    },
    {
      id: 7,
      name: 'Hindi',
      tag: 'Hindi',
      percentage: 90,
      totalLectures: 20,
      present: 18,
      absent: 2,
      activities: [
        { name: 'Lectures', percentage: 90 }
      ]
    }
  ]

  // Get performance status
  const getPerformanceStatus = (percentage: number) => {
    if (percentage >= 85) return 'Good Standing'
    if (percentage >= 75) return 'Average'
    return 'Low'
  }

  // Get performance color
  const getPerformanceColor = (percentage: number) => {
    if (percentage >= 85) return '#7c3aed'
    if (percentage >= 75) return '#f97316'
    return '#ef4444'
  }

  const timetableData = [
    {
      day: 'Monday',
      periods: [
        { subject: 'Mathematics', color: '#ddd6fe' },
        { subject: 'Physics', color: '#bfdbfe' },
        { subject: 'Chemistry', color: '#bbf7d0' },
        { subject: 'English', color: '#fef08a' },
        { subject: 'Biology', color: '#fbcfe8' },
        { subject: 'Computer Science', color: '#fed7aa' }
      ]
    },
    {
      day: 'Tuesday',
      periods: [
        { subject: 'Physics', color: '#bfdbfe' },
        { subject: 'Mathematics', color: '#ddd6fe' },
        { subject: 'Hindi', color: '#a5f3fc' },
        { subject: 'Chemistry', color: '#bbf7d0' },
        { subject: 'English', color: '#fef08a' },
        { subject: 'Biology', color: '#fbcfe8' }
      ]
    },
    {
      day: 'Wednesday',
      periods: [
        { subject: 'English', color: '#fef08a' },
        { subject: 'Mathematics', color: '#ddd6fe' },
        { subject: 'Physics', color: '#bfdbfe' },
        { subject: 'Chemistry', color: '#bbf7d0' },
        { subject: 'Hindi', color: '#a5f3fc' },
        { subject: 'Computer Science', color: '#fed7aa' }
      ]
    },
    {
      day: 'Thursday',
      periods: [
        { subject: 'Biology', color: '#fbcfe8' },
        { subject: 'Computer Science', color: '#fed7aa' },
        { subject: 'Mathematics', color: '#ddd6fe' },
        { subject: 'Physics', color: '#bfdbfe' },
        { subject: 'Chemistry', color: '#bbf7d0' },
        { subject: 'English', color: '#fef08a' }
      ]
    },
    {
      day: 'Friday',
      periods: [
        { subject: 'Chemistry', color: '#bbf7d0' },
        { subject: 'English', color: '#fef08a' },
        { subject: 'Biology', color: '#fbcfe8' },
        { subject: 'Mathematics', color: '#ddd6fe' },
        { subject: 'Physics', color: '#bfdbfe' },
        { subject: 'Hindi', color: '#a5f3fc' }
      ]
    }
  ]

  const timePeriods = [
    { period: 'P1', time: '8:00-8:45' },
    { period: 'P2', time: '8:45-9:30' },
    { period: 'P3', time: '9:45-10:30' },
    { period: 'P4', time: '10:30-11:15' },
    { period: 'P5', time: '11:30-12:15' },
    { period: 'P6', time: '12:15-1:00' }
  ]

  return (
    <>
      <div className="attendance-container">
        {/* Top-Right Page Controls: View Timetable, Standard Selector, Help Button */}
        <div className="attendance-page-top-row">
          <div className="top-right-controls">
            <button className="view-timetable-btn" onClick={() => setShowTimetable(true)}>
              View Time Table
            </button>

            {/* Standard Dropdown Selector */}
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

            <button className="att-help-btn" onClick={() => setShowHelpCenter(true)}>
              <HelpCircle size={17} style={{ strokeWidth: 2.5 }} />
              Help & Queries
            </button>
          </div>
        </div>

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
                <div className="date-section">
                  <button
                    className="date-nav-btn"
                    onClick={() => navigateDate('prev')}
                    title="Previous Day"
                  >
                    &lt;
                  </button>
                  <div className="date-info">
                    <h3 className="date-display">{currentDateFormatted}</h3>
                    <span className="date-day">{currentDayName}</span>
                    {isToday && <span className="date-today">Today</span>}
                  </div>
                  <button
                    className={`date-nav-btn ${isFutureBlocked ? 'disabled' : ''}`}
                    onClick={() => navigateDate('next')}
                    disabled={isFutureBlocked}
                    title="Next Day"
                  >
                    &gt;
                  </button>
                  
                  <div className="attendance-summary">
                    <span className="summary-item present">
                      <CheckCircle size={14} style={{ display: 'inline', marginRight: 4 }} /> 
                      {dayPresentCount} Present
                    </span>
                    <span className="summary-item absent">
                      <X size={14} style={{ display: 'inline', marginRight: 4 }} /> 
                      {dayAbsentCount} Absent
                    </span>
                  </div>
                  
                  <div className="pick-date-container" ref={calendarDropdownRef}>
                    <button
                      className="pick-date-btn"
                      onClick={() => setShowCalendarDropdown(!showCalendarDropdown)}
                    >
                      <Calendar size={15} style={{ marginRight: 6, display: 'inline' }} />
                      Pick Date
                    </button>
                    {showCalendarDropdown && (
                      <div className="custom-calendar-dropdown">
                        <div className="calendar-dropdown-header">
                          <div className="calendar-month-year-selects">
                            <select
                              className="calendar-select month-select"
                              value={calendarViewMonth}
                              onChange={(e) => setCalendarViewMonth(Number(e.target.value))}
                            >
                              {monthNames.map((m, idx) => (
                                <option key={idx} value={idx}>{m}</option>
                              ))}
                            </select>
                            <select
                              className="calendar-select year-select"
                              value={calendarViewYear}
                              onChange={(e) => setCalendarViewYear(Number(e.target.value))}
                            >
                              {Array.from({ length: 11 }, (_, i) => 2020 + i).map((yr) => (
                                <option key={yr} value={yr}>{yr}</option>
                              ))}
                            </select>
                          </div>
                          <div className="calendar-nav-arrows">
                            <button
                              className="calendar-nav-arrow-btn"
                              onClick={() => {
                                if (calendarViewMonth === 0) {
                                  setCalendarViewMonth(11)
                                  setCalendarViewYear(prev => prev - 1)
                                } else {
                                  setCalendarViewMonth(prev => prev - 1)
                                }
                              }}
                              title="Previous Month"
                            >
                              ▲
                            </button>
                            <button
                              className="calendar-nav-arrow-btn"
                              onClick={() => {
                                if (calendarViewMonth === 11) {
                                  setCalendarViewMonth(0)
                                  setCalendarViewYear(prev => prev + 1)
                                } else {
                                  setCalendarViewMonth(prev => prev + 1)
                                }
                              }}
                              title="Next Month"
                            >
                              ▼
                            </button>
                          </div>
                        </div>
                        
                        <div className="calendar-weekdays-grid">
                          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((wd, i) => (
                            <div key={i} className="calendar-weekday-label">{wd}</div>
                          ))}
                        </div>
                        
                        <div className="calendar-days-grid">
                          {getDaysInMonthGrid(calendarViewMonth, calendarViewYear).map((cell, idx) => {
                            const cellDateStr = `${cell.year}-${String(cell.month + 1).padStart(2, '0')}-${String(cell.day).padStart(2, '0')}`
                            const isCellSelected = cellDateStr === currentDate
                            const isCellToday = cellDateStr === todayStr
                            const isCellFuture = cellDateStr > todayStr
                            
                            return (
                              <button
                                key={idx}
                                className={`calendar-day-cell ${cell.isCurrentMonth ? 'current-month' : 'other-month'} ${isCellSelected ? 'selected' : ''} ${isCellToday ? 'today' : ''}`}
                                disabled={isCellFuture}
                                onClick={() => {
                                  if (!isCellFuture) {
                                    setIsLoadingDate(true)
                                    setTimeout(() => {
                                      setCurrentDate(cellDateStr)
                                      setIsLoadingDate(false)
                                    }, 300)
                                    setShowCalendarDropdown(false)
                                  }
                                }}
                              >
                                {cell.day}
                              </button>
                            )
                          })}
                        </div>
                        
                        <div className="calendar-dropdown-footer">
                          <button
                            className="calendar-footer-btn clear-btn"
                            onClick={() => {
                              setIsLoadingDate(true)
                              setTimeout(() => {
                                setCurrentDate(todayStr)
                                setCalendarViewMonth(new Date().getMonth())
                                setCalendarViewYear(new Date().getFullYear())
                                setIsLoadingDate(false)
                              }, 300)
                              setShowCalendarDropdown(false)
                            }}
                          >
                            Clear
                          </button>
                          <button
                            className="calendar-footer-btn today-btn"
                            onClick={() => {
                              setIsLoadingDate(true)
                              setTimeout(() => {
                                setCurrentDate(todayStr)
                                setCalendarViewMonth(new Date().getMonth())
                                setCalendarViewYear(new Date().getFullYear())
                                setIsLoadingDate(false)
                              }, 300)
                              setShowCalendarDropdown(false)
                            }}
                          >
                            Today
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="period-table-section">
                  <div className="period-table-header">
                    <h3 className="period-table-title">{currentDayName}'s Day-wise Attendance</h3>
                    <span className="period-table-date">{currentDateFormatted}</span>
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
                          <tr key={p.period} style={{ cursor: 'pointer' }} onClick={() => handleDayWisePeriodClick(p.period, p.time, p.subject, p.status, p.teacher)}>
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
              {standardsData[selectedStandard].months.map((month, index) => (
                <div
                  key={index}
                  className="month-attendance-card-figma"
                  onClick={() => {
                    setSelectedMonthModal(month.name)
                    setModalTab('all')
                    setSelectedSubjectMonth(month.name)
                  }}
                >
                  {/* Card Pill Header */}
                  <div className="month-card-header-pill">
                    <span>{month.name}</span>
                  </div>

                  {/* Card Columns */}
                  <div className="month-card-body-columns">
                    {/* Left Column: Gauge and Overall Stats */}
                    <div className="month-card-col-left">
                      <div className="month-circle-container">
                        <svg className="month-circle-svg" viewBox="0 0 120 120">
                          <circle cx="60" cy="60" r="54" className="circle-bg"></circle>
                          <circle
                            cx="60"
                            cy="60"
                            r="54"
                            className="circle-progress"
                            style={{
                              stroke: getPerformanceColor(month.percentage),
                              strokeDasharray: `${(month.percentage / 100) * 339.29} 339.29`
                            }}
                          ></circle>
                        </svg>
                        <div className="month-circle-text">
                          <span className="month-percentage">{month.percentage}%</span>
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
                        {month.subjects.map((sub, sIdx) => (
                          <div key={sIdx} className="month-subject-row-item">
                            <span className="subject-row-name">{sub.name}</span>
                            <div className="subject-row-right">
                              <span className="subject-row-pct">{sub.percentage}%</span>
                              <span className="subject-row-badge present">P</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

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
                <button className="week-nav-btn"><ChevronLeft size={16} /></button>
                <Calendar size={18} className="week-calendar-icon" />
                <div className="week-date-range">
                  <span>11 Feb 2026 - 17 Feb 2026</span>
                </div>
                <button className="week-nav-btn"><ChevronRight size={16} /></button>
                <button className="this-week-btn">This Week</button>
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
                      <div className="corner-item time-item">
                        <Clock size={14} className="corner-icon" />
                        <span>Time</span>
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
                  {Array.from({ length: 8 }).map((_, periodIdx) => (
                    <tr key={periodIdx}>
                      <td className="period-row-header">
                        <span className="period-label">Period {periodIdx + 1}</span>
                      </td>
                      {weekDays.map((day) => {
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
                                style={{ cursor: 'pointer' }}
                                onClick={() => handleWeekWisePeriodClick(cellData, day, periodIdx)}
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
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Timetable Modal */}
      {showTimetable && (
        <div className="timetable-modal-overlay" onClick={() => setShowTimetable(false)}>
          <div className="timetable-modal" onClick={(e) => e.stopPropagation()}>
            <div className="timetable-header">
              <div className="timetable-title-section">
                <h2 className="timetable-title">Weekly Timetable</h2>
                <p className="timetable-subtitle">Class 10-A - 6 Periods/Day</p>
              </div>
              <button
                className="timetable-close"
                onClick={() => setShowTimetable(false)}
              >
                ✕
              </button>
            </div>

            <div className="timetable-container">
              <table className="timetable">
                <thead>
                  <tr>
                    <th className="timetable-th">Day</th>
                    {timePeriods.map((period, idx) => (
                      <th key={idx} className="timetable-th">
                        <div className="period-name">{period.period}</div>
                        <div className="period-time">{period.time}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {timetableData.map((dayData, dayIdx) => (
                    <tr key={dayIdx}>
                      <td className="timetable-day">{dayData.day}</td>
                      {dayData.periods.map((period, periodIdx) => (
                        <td key={periodIdx} className="timetable-cell">
                          <span
                            className="subject-badge"
                            style={{ backgroundColor: period.color }}
                          >
                            {period.subject}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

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

      {/* Help Center Drawer */}
      <HelpCenter isOpen={showHelpCenter} onClose={() => setShowHelpCenter(false)} />
    </>
  )
}
