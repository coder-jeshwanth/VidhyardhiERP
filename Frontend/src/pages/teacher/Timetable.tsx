import { useState, useEffect } from 'react'
import { 
  Clock, 
  MapPin, 
  Crown, 
  Filter, 
  BookOpen, 
  Layers,
  UserCheck,
  CalendarDays
} from 'lucide-react'

import { getTeacherAcademicYears } from '../../utils/classesAndSubjects'
import '../../styles/admin/ManageUsers.css'
import '../../styles/teacher/Timetable.css'

export interface PeriodSlot {
  id: string
  time: string
  name: string
  isBreak?: boolean
}

export interface SessionData {
  class_name: string
  subject: string
  room: string
  teacher_name?: string
  isClassTeacher?: boolean
}

const periods: PeriodSlot[] = [
  { id: 'p1', time: '09:15 - 09:55 AM', name: 'Period 1' },
  { id: 'p2', time: '09:55 - 10:35 AM', name: 'Period 2' },
  { id: 'break1', time: '10:35 - 10:45 AM', name: 'Morning Break', isBreak: true },
  { id: 'p3', time: '10:45 - 11:25 AM', name: 'Period 3' },
  { id: 'p4', time: '11:25 - 12:05 PM', name: 'Period 4' },
  { id: 'lunch', time: '12:05 - 12:45 PM', name: 'Lunch Break', isBreak: true },
  { id: 'p5', time: '12:45 - 01:25 PM', name: 'Period 5' },
  { id: 'p6', time: '01:25 - 02:05 PM', name: 'Period 6' },
  { id: 'p7', time: '02:05 - 02:45 PM', name: 'Period 7' }
]

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

// Class color mapping for clean aesthetic themes
const classThemeMap: Record<string, string> = {
  'Money Heist 1': 'theme-mh1',
  'Money Heist 2': 'theme-mh2',
  'Class 6': 'theme-c6',
  'Class 7': 'theme-c7'
}

// 1. Teacher's Own Schedule (Going to different classes throughout the week)
const teacherScheduleData: Record<string, Record<string, SessionData | null>> = {
  'Monday': {
    'p1': { class_name: 'Money Heist 2', subject: 'Kannada', room: 'Room 201', isClassTeacher: true },
    'p2': { class_name: 'Money Heist 1', subject: 'Mathematics', room: 'Room 101' },
    'p3': { class_name: 'Class 6', subject: 'Mathematics', room: 'Room 102' },
    'p4': null,
    'p5': { class_name: 'Class 7', subject: 'Science', room: 'Room 103' },
    'p6': null,
    'p7': null
  },
  'Tuesday': {
    'p1': { class_name: 'Class 6', subject: 'Mathematics', room: 'Room 102' },
    'p2': { class_name: 'Money Heist 2', subject: 'Kannada', room: 'Room 201', isClassTeacher: true },
    'p3': { class_name: 'Money Heist 1', subject: 'Mathematics', room: 'Room 101' },
    'p4': null,
    'p5': { class_name: 'Class 7', subject: 'Science', room: 'Room 103' },
    'p6': null,
    'p7': null
  },
  'Wednesday': {
    'p1': null,
    'p2': { class_name: 'Money Heist 1', subject: 'Mathematics', room: 'Room 101' },
    'p3': { class_name: 'Money Heist 2', subject: 'Kannada', room: 'Room 201', isClassTeacher: true },
    'p4': null,
    'p5': { class_name: 'Class 6', subject: 'Mathematics', room: 'Room 102' },
    'p6': { class_name: 'Class 7', subject: 'Science', room: 'Room 103' },
    'p7': null
  },
  'Thursday': {
    'p1': { class_name: 'Class 7', subject: 'Science', room: 'Room 103' },
    'p2': null,
    'p3': { class_name: 'Money Heist 1', subject: 'Mathematics', room: 'Room 101' },
    'p4': { class_name: 'Money Heist 2', subject: 'Kannada', room: 'Room 201', isClassTeacher: true },
    'p5': null,
    'p6': { class_name: 'Class 6', subject: 'Mathematics', room: 'Room 102' },
    'p7': null
  },
  'Friday': {
    'p1': { class_name: 'Money Heist 2', subject: 'Kannada', room: 'Room 201', isClassTeacher: true },
    'p2': { class_name: 'Money Heist 1', subject: 'Mathematics', room: 'Room 101' },
    'p3': null,
    'p4': null,
    'p5': { class_name: 'Class 6', subject: 'Mathematics', room: 'Room 102' },
    'p6': { class_name: 'Class 7', subject: 'Science', room: 'Room 103' },
    'p7': null
  },
  'Saturday': {
    'p1': { class_name: 'Money Heist 1', subject: 'Mathematics', room: 'Room 101' },
    'p2': { class_name: 'Money Heist 2', subject: 'Kannada', room: 'Room 201', isClassTeacher: true },
    'p3': null,
    'p4': null,
    'p5': null,
    'p6': null,
    'p7': null
  }
}

// 2. Class Teacher Timetable for Money Heist 2 (All subject teachers assigned to Money Heist 2 throughout the week)
const classTeacherTimetableData: Record<string, Record<string, SessionData | null>> = {
  'Monday': {
    'p1': { class_name: 'Money Heist 2', subject: 'Kannada', teacher_name: 'Nikil R (You)', room: 'Room 201', isClassTeacher: true },
    'p2': { class_name: 'Money Heist 2', subject: 'Mathematics', teacher_name: 'Mr. Rajesh Sharma', room: 'Room 201' },
    'p3': { class_name: 'Money Heist 2', subject: 'English', teacher_name: 'Ms. Priya Kapoor', room: 'Room 201' },
    'p4': { class_name: 'Money Heist 2', subject: 'Science', teacher_name: 'Dr. Ananya Verma', room: 'Room 201' },
    'p5': { class_name: 'Money Heist 2', subject: 'Social Studies', teacher_name: 'Mr. Vikram Singh', room: 'Room 201' },
    'p6': { class_name: 'Money Heist 2', subject: 'Hindi', teacher_name: 'Mrs. Sunita Patel', room: 'Room 201' },
    'p7': { class_name: 'Money Heist 2', subject: 'Physical Ed.', teacher_name: 'Mr. Rakesh Kumar', room: 'Ground' }
  },
  'Tuesday': {
    'p1': { class_name: 'Money Heist 2', subject: 'Mathematics', teacher_name: 'Mr. Rajesh Sharma', room: 'Room 201' },
    'p2': { class_name: 'Money Heist 2', subject: 'Kannada', teacher_name: 'Nikil R (You)', room: 'Room 201', isClassTeacher: true },
    'p3': { class_name: 'Money Heist 2', subject: 'Science', teacher_name: 'Dr. Ananya Verma', room: 'Room 201' },
    'p4': { class_name: 'Money Heist 2', subject: 'English', teacher_name: 'Ms. Priya Kapoor', room: 'Room 201' },
    'p5': { class_name: 'Money Heist 2', subject: 'Social Studies', teacher_name: 'Mr. Vikram Singh', room: 'Room 201' },
    'p6': { class_name: 'Money Heist 2', subject: 'Computer Sci.', teacher_name: 'Mrs. Kavita Roy', room: 'Lab 2' },
    'p7': null
  },
  'Wednesday': {
    'p1': { class_name: 'Money Heist 2', subject: 'English', teacher_name: 'Ms. Priya Kapoor', room: 'Room 201' },
    'p2': { class_name: 'Money Heist 2', subject: 'Science', teacher_name: 'Dr. Ananya Verma', room: 'Room 201' },
    'p3': { class_name: 'Money Heist 2', subject: 'Kannada', teacher_name: 'Nikil R (You)', room: 'Room 201', isClassTeacher: true },
    'p4': { class_name: 'Money Heist 2', subject: 'Mathematics', teacher_name: 'Mr. Rajesh Sharma', room: 'Room 201' },
    'p5': { class_name: 'Money Heist 2', subject: 'Social Studies', teacher_name: 'Mr. Vikram Singh', room: 'Room 201' },
    'p6': { class_name: 'Money Heist 2', subject: 'Hindi', teacher_name: 'Mrs. Sunita Patel', room: 'Room 201' },
    'p7': null
  },
  'Thursday': {
    'p1': { class_name: 'Money Heist 2', subject: 'Science', teacher_name: 'Dr. Ananya Verma', room: 'Room 201' },
    'p2': { class_name: 'Money Heist 2', subject: 'Mathematics', teacher_name: 'Mr. Rajesh Sharma', room: 'Room 201' },
    'p3': { class_name: 'Money Heist 2', subject: 'English', teacher_name: 'Ms. Priya Kapoor', room: 'Room 201' },
    'p4': { class_name: 'Money Heist 2', subject: 'Kannada', teacher_name: 'Nikil R (You)', room: 'Room 201', isClassTeacher: true },
    'p5': { class_name: 'Money Heist 2', subject: 'Computer Sci.', teacher_name: 'Mrs. Kavita Roy', room: 'Lab 2' },
    'p6': { class_name: 'Money Heist 2', subject: 'Social Studies', teacher_name: 'Mr. Vikram Singh', room: 'Room 201' },
    'p7': null
  },
  'Friday': {
    'p1': { class_name: 'Money Heist 2', subject: 'Kannada', teacher_name: 'Nikil R (You)', room: 'Room 201', isClassTeacher: true },
    'p2': { class_name: 'Money Heist 2', subject: 'English', teacher_name: 'Ms. Priya Kapoor', room: 'Room 201' },
    'p3': { class_name: 'Money Heist 2', subject: 'Mathematics', teacher_name: 'Mr. Rajesh Sharma', room: 'Room 201' },
    'p4': { class_name: 'Money Heist 2', subject: 'Science', teacher_name: 'Dr. Ananya Verma', room: 'Room 201' },
    'p5': { class_name: 'Money Heist 2', subject: 'Hindi', teacher_name: 'Mrs. Sunita Patel', room: 'Room 201' },
    'p6': { class_name: 'Money Heist 2', subject: 'Art & Craft', teacher_name: 'Ms. Deepa Mehta', room: 'Art Room' },
    'p7': null
  },
  'Saturday': {
    'p1': { class_name: 'Money Heist 2', subject: 'Mathematics', teacher_name: 'Mr. Rajesh Sharma', room: 'Room 201' },
    'p2': { class_name: 'Money Heist 2', subject: 'Kannada', teacher_name: 'Nikil R (You)', room: 'Room 201', isClassTeacher: true },
    'p3': { class_name: 'Money Heist 2', subject: 'English', teacher_name: 'Ms. Priya Kapoor', room: 'Room 201' },
    'p4': null,
    'p5': null,
    'p6': null,
    'p7': null
  }
}

export default function Timetable() {
  // Mode Selector: 'teacher' (My Teacher Schedule) vs 'class_teacher' (Money Heist 2 Class Timetable)
  const [scheduleType, setScheduleType] = useState<'teacher' | 'class_teacher'>('teacher')
  const [activeTab, setActiveTab] = useState<'weekly' | 'daily'>('weekly')

  const [academicYears, setAcademicYears] = useState<{ id: string | number; title: string }[]>([
    { id: '1', title: '2025 - 2026' }
  ])
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState<string | number>('1')

  const currentDay = new Date().toLocaleDateString('en-US', { weekday: 'long' })
  const validDay = days.includes(currentDay) ? currentDay : 'Wednesday'

  const activeScheduleData = scheduleType === 'teacher' ? teacherScheduleData : classTeacherTimetableData
  const todaySchedule = activeScheduleData[validDay] || {}

  useEffect(() => {
    const fetchAYs = async () => {
      try {
        const ayRes = await getTeacherAcademicYears()
        const ayList = Array.isArray(ayRes) ? ayRes : (ayRes.data || [])
        if (Array.isArray(ayList) && ayList.length > 0) {
          setAcademicYears(ayList.map((ay: any) => ({
            id: ay.id,
            title: ay.academic_year || ay.title || ay.name || `Year ${ay.id}`
          })))
        }
      } catch (e) {
        console.warn('Could not fetch academic years for timetable:', e)
      }
    }
    fetchAYs()
  }, [])

  // Calculate summary metrics
  const totalWeeklyClasses = Object.values(activeScheduleData).reduce((acc, daySched) => {
    return acc + Object.values(daySched).filter(Boolean).length
  }, 0)

  const todayClassesCount = Object.values(todaySchedule).filter(Boolean).length

  return (
    <div className="manage-users-container teacher-timetable-page">
      {/* SECTION SELECTOR MODE TABS: My Teacher Timetable vs Class Timetable */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
        <button
          onClick={() => setScheduleType('teacher')}
          style={{
            padding: '9px 18px',
            borderRadius: '10px',
            border: scheduleType === 'teacher' ? 'none' : '1px solid #cbd5e1',
            background: scheduleType === 'teacher' ? '#5F3568' : '#ffffff',
            color: scheduleType === 'teacher' ? '#ffffff' : '#475569',
            fontWeight: 700,
            fontSize: '13.5px',
            cursor: 'pointer',
            boxShadow: scheduleType === 'teacher' ? '0 4px 12px rgba(95, 53, 104, 0.2)' : 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s ease'
          }}
        >
          <UserCheck size={17} />
          <span>My Teacher Timetable</span>
        </button>

        <button
          onClick={() => setScheduleType('class_teacher')}
          style={{
            padding: '9px 18px',
            borderRadius: '10px',
            border: scheduleType === 'class_teacher' ? 'none' : '1px solid #cbd5e1',
            background: scheduleType === 'class_teacher' ? '#5F3568' : '#ffffff',
            color: scheduleType === 'class_teacher' ? '#ffffff' : '#475569',
            fontWeight: 700,
            fontSize: '13.5px',
            cursor: 'pointer',
            boxShadow: scheduleType === 'class_teacher' ? '0 4px 12px rgba(95, 53, 104, 0.2)' : 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s ease'
          }}
        >
          <Crown size={17} />
          <span>Money Heist 2 Timetable (My Class)</span>
        </button>
      </div>

      {/* 3 TOP KPI SUMMARY CARDS */}
      <div className="stats-cards-container" style={{ marginBottom: '12px' }}>
        <div className="stat-card" style={{ background: '#ffffff', padding: '18px 22px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(95, 53, 104, 0.1)', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Layers size={22} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, lineHeight: 1.2 }}>
              {scheduleType === 'teacher' ? 'Weekly Workload' : 'Weekly Class Periods'}
            </span>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#1e293b', lineHeight: 1.1 }}>
              {totalWeeklyClasses} Periods
            </span>
          </div>
        </div>

        <div className="stat-card" style={{ background: '#ffffff', padding: '18px 22px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <BookOpen size={22} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, lineHeight: 1.2 }}>
              Scheduled Today ({validDay})
            </span>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#10b981', lineHeight: 1.1 }}>
              {todayClassesCount} Periods
            </span>
          </div>
        </div>

        <div className="stat-card" style={{ background: '#ffffff', padding: '18px 22px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Crown size={22} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, lineHeight: 1.2 }}>
              Class Teacher Role
            </span>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#5F3568', lineHeight: 1.1 }}>
              Money Heist 2
            </span>
          </div>
        </div>
      </div>

      {/* SINGLE ROW TOOLBAR & CONTROLS */}
      <div className="manage-users-header" style={{ margin: '0 0 14px' }}>
        {scheduleType === 'teacher' ? (
          /* Teacher Timetable Toolbar: View Tabs on left | Academic Year on right */
          <div className="manage-users-actions" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', flexWrap: 'nowrap', gap: '16px' }}>
            <div className="modern-tabs-bg" style={{ background: '#f1f5f9', padding: '4px', borderRadius: '10px', display: 'flex', gap: '4px' }}>
              <button 
                className={`modern-tab ${activeTab === 'weekly' ? 'active' : ''}`}
                onClick={() => setActiveTab('weekly')}
                style={{
                  padding: '8px 18px',
                  borderRadius: '8px',
                  border: 'none',
                  background: activeTab === 'weekly' ? '#5F3568' : 'transparent',
                  color: activeTab === 'weekly' ? '#ffffff' : '#64748b',
                  fontWeight: 600,
                  fontSize: '13.5px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                Weekly Schedule View
              </button>
              <button 
                className={`modern-tab ${activeTab === 'daily' ? 'active' : ''}`}
                onClick={() => setActiveTab('daily')}
                style={{
                  padding: '8px 18px',
                  borderRadius: '8px',
                  border: 'none',
                  background: activeTab === 'daily' ? '#5F3568' : 'transparent',
                  color: activeTab === 'daily' ? '#ffffff' : '#64748b',
                  fontWeight: 600,
                  fontSize: '13.5px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                Daily Timeline View
              </button>
            </div>

            <div className="academic-filter-wrapper" style={{ marginLeft: 'auto' }}>
              <Filter size={16} className="filter-icon" />
              <select 
                value={selectedAcademicYearId}
                onChange={(e) => setSelectedAcademicYearId(e.target.value)}
                className="academic-filter-select"
              >
                {academicYears.map(ay => (
                  <option key={ay.id} value={ay.id}>{ay.title}</option>
                ))}
              </select>
            </div>
          </div>
        ) : (
          /* Class Timetable Header (No View Tabs): Class Header on Left | Academic Year on Right */
          <div className="manage-users-actions" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', flexWrap: 'nowrap', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(95,53,104,0.1)', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CalendarDays size={18} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>
                  Money Heist 2 Weekly Timetable
                </h3>
                <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 500 }}>
                  Class Teacher: Nikil R (You)
                </span>
              </div>
            </div>

            <div className="academic-filter-wrapper" style={{ marginLeft: 'auto' }}>
              <Filter size={16} className="filter-icon" />
              <select 
                value={selectedAcademicYearId}
                onChange={(e) => setSelectedAcademicYearId(e.target.value)}
                className="academic-filter-select"
              >
                {academicYears.map(ay => (
                  <option key={ay.id} value={ay.id}>{ay.title}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* RENDER VIEW: Weekly Table Grid vs Daily Timeline */}
      {(scheduleType === 'class_teacher' || activeTab === 'weekly') ? (
        <div className="timetable-wrapper" style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflowX: 'auto', marginTop: '0px' }}>
          <table className="image-table" style={{ width: '100%', minWidth: '950px', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#5F3568', color: '#ffffff' }}>
                <th className="th-time" style={{ textAlign: 'left', padding: '14px 18px', fontSize: '13.5px', fontWeight: 700 }}>
                  Period / Time
                </th>
                {days.map(day => {
                  const shortDay = day.substring(0, 3)
                  const isActive = day === validDay
                  return (
                    <th key={day} style={{ padding: '14px 12px', textAlign: 'center', fontSize: '13.5px', fontWeight: isActive ? 700 : 600, background: isActive ? 'rgba(255,255,255,0.15)' : 'transparent' }}>
                      {shortDay} {isActive && <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#f472b6', display: 'inline-block', marginLeft: '4px' }} />}
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {periods.map(period => (
                <tr key={period.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td className="time-col" style={{ padding: '12px 18px', textAlign: 'left', background: '#f8fafc', borderRight: '1px solid #e2e8f0' }}>
                    <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '13.5px' }}>{period.name}</div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{period.time}</div>
                  </td>

                  {period.isBreak ? (
                    days.map(d => (
                      <td key={`${d}-break`} style={{ padding: '8px', background: '#f5f3ff', textAlign: 'center', borderRight: '1px solid #e2e8f0' }}>
                        <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#8c6a9e', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                          {period.name}
                        </span>
                      </td>
                    ))
                  ) : (
                    days.map(day => {
                      const session = activeScheduleData[day] ? activeScheduleData[day][period.id] : null
                      if (!session) {
                        return <td key={`${day}-${period.id}`} style={{ padding: '8px', textAlign: 'center', color: '#cbd5e1', borderRight: '1px solid #f1f5f9', fontSize: '13px' }}>—</td>
                      }

                      const themeClass = classThemeMap[session.class_name] || 'theme-mh1'
                      const isTaughtByMe = session.teacher_name?.includes('You') || session.isClassTeacher

                      return (
                        <td key={`${day}-${period.id}`} style={{ padding: '6px', borderRight: '1px solid #f1f5f9', verticalAlign: 'middle' }}>
                          <div className={`session-block ${themeClass}`} style={{
                            padding: '10px 8px',
                            borderRadius: '8px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '4px',
                            minHeight: '60px',
                            position: 'relative'
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 700, fontSize: '13px' }}>
                              {scheduleType === 'teacher' ? session.class_name : session.subject}
                              {isTaughtByMe && (
                                <span title="Taught By You (Class Teacher)" style={{ background: '#5F3568', color: '#fff', padding: '1px 5px', borderRadius: '6px', fontSize: '10px', display: 'inline-flex', alignItems: 'center' }}>
                                  <Crown size={10} />
                                </span>
                              )}
                            </div>
                            <div style={{ fontSize: '11.5px', fontWeight: 500, opacity: 0.9 }}>
                              {scheduleType === 'teacher' ? session.subject : (session.teacher_name || session.subject)}
                            </div>
                          </div>
                        </td>
                      )
                    })
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* TAB 2: DAILY TIMELINE VIEW (Teacher Timetable mode only) */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '0px' }}>
          {/* Banner */}
          <div className="daily-overview-banner" style={{ background: 'linear-gradient(135deg, #5F3568, #3b1b42)', borderRadius: '16px', padding: '24px 32px', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h2 style={{ margin: '0 0 4px', fontSize: '20px', fontWeight: 700, color: '#ffffff' }}>
                Your Daily Schedule ({validDay})
              </h2>
              <p style={{ margin: 0, fontSize: '13.5px', opacity: 0.85, color: '#ffffff' }}>
                You have {todayClassesCount} classes assigned for today in 2025 - 2026 Academic Year.
              </p>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.15)', padding: '10px 18px', borderRadius: '12px', textAlign: 'center' }}>
              <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700 }}>Today</span>
              <div style={{ fontSize: '22px', fontWeight: 800 }}>{validDay.substring(0, 3)}</div>
            </div>
          </div>

          {/* Timeline Events */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {periods.map(period => {
              if (period.isBreak) {
                return (
                  <div key={period.id} style={{ display: 'flex', alignItems: 'center', gap: '16px', background: '#f5f3ff', padding: '12px 18px', borderRadius: '10px', border: '1px dashed #d8b4fe' }}>
                    <Clock size={16} style={{ color: '#8c6a9e' }} />
                    <span style={{ fontWeight: 700, color: '#8c6a9e', fontSize: '13.5px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      {period.name} ({period.time})
                    </span>
                  </div>
                )
              }

              const session = todaySchedule[period.id]
              const themeClass = session ? (classThemeMap[session.class_name] || 'theme-mh1') : 'theme-free'
              const isTaughtByMe = session ? (session.teacher_name?.includes('You') || session.isClassTeacher) : false

              return (
                <div key={period.id} style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  {/* Time Block */}
                  <div style={{ width: '140px', background: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #e2e8f0', textAlign: 'center', flexShrink: 0 }}>
                    <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '13.5px' }}>{period.name}</div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{period.time}</div>
                  </div>

                  {/* Card Block */}
                  <div style={{ flex: 1 }}>
                    {session ? (
                      <div className={`timeline-class-card ${themeClass}`} style={{
                        padding: '14px 20px',
                        borderRadius: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        border: isTaughtByMe ? '2px solid #5F3568' : '1px solid #e2e8f0'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                          <span style={{ fontWeight: 700, fontSize: '14.5px' }}>{session.class_name}</span>
                          {isTaughtByMe && (
                            <span style={{ background: '#5F3568', color: '#fff', fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '10px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              <Crown size={12} /> Class Teacher
                            </span>
                          )}
                          <span style={{ fontSize: '14px', fontWeight: 600, color: '#334155' }}>
                            — {session.subject} {session.teacher_name ? `(${session.teacher_name})` : ''}
                          </span>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '13px', color: '#475569' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <MapPin size={14} style={{ color: '#5F3568' }} /> {session.room}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div style={{ padding: '14px 20px', background: '#f8fafc', borderRadius: '10px', border: '1px dashed #cbd5e1', color: '#94a3b8', fontSize: '13px', fontWeight: 500 }}>
                        Free Period — No class scheduled
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
