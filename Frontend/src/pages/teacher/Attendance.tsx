import React, { useState } from 'react'
import { 
  Users, 
  UserCheck, 
  UserX, 
  Search, 
  Edit3, 
  Check, 
  X,
  Clock
} from 'lucide-react'

import '../../styles/admin/Attendance.css'

export interface ClassOverviewItem {
  class_id: number
  class_name: string
  total_students: number
  present_count: number
  absent_count: number
  attendance_percentage: number
}

export interface TeacherStudentAttendanceRecord {
  student_id: number
  roll_no: string
  student_name: string
  gender: 'Male' | 'Female'
  status: 'Present' | 'Absent'
  remarks?: string
}

const defaultPeriods = [
  { id: 1, name: 'Period 1 (09:15 - 09:55)' },
  { id: 2, name: 'Period 2 (09:55 - 10:35)' },
  { id: 4, name: 'Period 3 (10:35 - 11:15)' },
  { id: 5, name: 'Period 4 (11:25 - 12:05)' },
  { id: 6, name: 'Period 5 (12:05 - 12:45)' },
  { id: 8, name: 'Period 6 (13:15 - 13:55)' },
  { id: 9, name: 'Period 7 (13:55 - 14:35)' },
  { id: 10, name: 'Period 8 (14:35 - 15:15)' }
]

const MOCK_ACADEMIC_YEARS = [
  { id: 1, title: '2025 - 2026' },
  { id: 2, title: '2026 - 2027' }
]

const MOCK_CLASSES = [
  { id: 1, name: 'Class 6', academic_year_id: 1 },
  { id: 2, name: 'Class 7', academic_year_id: 1 },
  { id: 3, name: 'Class 8', academic_year_id: 1 },
  { id: 4, name: 'Class 9', academic_year_id: 2 }
]

const MOCK_SUBJECTS = [
  { id: 101, name: 'Mathematics' },
  { id: 102, name: 'Science' },
  { id: 103, name: 'English' },
  { id: 104, name: 'Kannada' }
]

const MOCK_CLASS_OVERVIEW: ClassOverviewItem[] = [
  { class_id: 1, class_name: 'Class 6', total_students: 32, present_count: 29, absent_count: 3, attendance_percentage: 91 },
  { class_id: 2, class_name: 'Class 7', total_students: 30, present_count: 28, absent_count: 2, attendance_percentage: 93 },
  { class_id: 3, class_name: 'Class 8', total_students: 34, present_count: 34, absent_count: 0, attendance_percentage: 100 },
  { class_id: 4, class_name: 'Class 9', total_students: 28, present_count: 25, absent_count: 3, attendance_percentage: 89 }
]

const MOCK_INITIAL_STUDENTS: TeacherStudentAttendanceRecord[] = [
  { student_id: 101, roll_no: 'STD-601', student_name: 'Aarav Patel', gender: 'Male', status: 'Present', remarks: 'On time' },
  { student_id: 102, roll_no: 'STD-602', student_name: 'Ananya Sharma', gender: 'Female', status: 'Present', remarks: '' },
  { student_id: 103, roll_no: 'STD-603', student_name: 'Arjun Singh', gender: 'Male', status: 'Absent', remarks: 'Sick leave' },
  { student_id: 104, roll_no: 'STD-604', student_name: 'Bhavya Reddy', gender: 'Female', status: 'Present', remarks: '' },
  { student_id: 105, roll_no: 'STD-605', student_name: 'Chetan Kumar', gender: 'Male', status: 'Present', remarks: '' },
  { student_id: 106, roll_no: 'STD-606', student_name: 'Deepika Nair', gender: 'Female', status: 'Present', remarks: '' },
  { student_id: 107, roll_no: 'STD-607', student_name: 'Eshan Verma', gender: 'Male', status: 'Absent', remarks: 'Uninformed' },
  { student_id: 108, roll_no: 'STD-608', student_name: 'Gauri Joshi', gender: 'Female', status: 'Present', remarks: '' }
]

export default function Attendance() {
  const [activeTab, setActiveTab] = useState<'overview' | 'record'>('overview')
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0])

  // Filters state
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState<number | string>(1)
  const [selectedClassId, setSelectedClassId] = useState<number>(1)
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | string>(101)
  const [selectedPeriodId, setSelectedPeriodId] = useState<number>(1)

  // Search state
  const [searchQuery, setSearchQuery] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')

  // Load Data Trigger State
  const [hasLoadedData, setHasLoadedData] = useState<boolean>(true)

  // Roster State
  const [allStudentsList, setAllStudentsList] = useState<TeacherStudentAttendanceRecord[]>(MOCK_INITIAL_STUDENTS)

  // Inline Row & Batch Edit State
  const [editingStudentId, setEditingStudentId] = useState<number | null>(null)
  const [editRowStatus, setEditRowStatus] = useState<'Present' | 'Absent'>('Present')
  const [editRowRemarks, setEditRowRemarks] = useState<string>('')
  const [isEditingAll, setIsEditingAll] = useState<boolean>(false)
  const [batchEdits, setBatchEdits] = useState<{ [key: number]: { status: 'Present' | 'Absent'; remarks: string } }>({})

  // Handle Load Data button click
  const handleLoadData = () => {
    // TODO: Replace with Teacher-specific backend API calls when backend endpoint is ready
    setHasLoadedData(true)
    setEditingStudentId(null)
    setIsEditingAll(false)
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setAppliedSearch(searchQuery)
  }

  // Row Inline Edit Handlers
  const startEditingRow = (student: TeacherStudentAttendanceRecord) => {
    setEditingStudentId(student.student_id)
    setEditRowStatus(student.status)
    setEditRowRemarks(student.remarks || '')
  }

  const saveEditingRow = (studentId: number) => {
    setAllStudentsList(prev => prev.map(s => {
      if (s.student_id === studentId) {
        return { ...s, status: editRowStatus, remarks: editRowRemarks }
      }
      return s
    }))
    setEditingStudentId(null)
  }

  const cancelEditingRow = () => {
    setEditingStudentId(null)
  }

  // Batch Edit Handlers
  const handleStartEditAll = () => {
    const initial: { [key: number]: { status: 'Present' | 'Absent'; remarks: string } } = {}
    allStudentsList.forEach(s => {
      initial[s.student_id] = { status: s.status, remarks: s.remarks || '' }
    })
    setBatchEdits(initial)
    setIsEditingAll(true)
  }

  const handleSaveAllEdits = () => {
    setAllStudentsList(prev => prev.map(s => {
      if (batchEdits[s.student_id]) {
        return {
          ...s,
          status: batchEdits[s.student_id].status,
          remarks: batchEdits[s.student_id].remarks
        }
      }
      return s
    }))
    setIsEditingAll(false)
  }

  const handleCancelAllEdits = () => {
    setIsEditingAll(false)
    setBatchEdits({})
  }

  const markAllStatus = (status: 'Present' | 'Absent') => {
    setBatchEdits(prev => {
      const updated = { ...prev }
      allStudentsList.forEach(s => {
        if (!updated[s.student_id]) {
          updated[s.student_id] = { status, remarks: s.remarks || '' }
        } else {
          updated[s.student_id].status = status
        }
      })
      return updated
    })
  }

  // Filtered Students List
  const filteredStudents = allStudentsList.filter(s => {
    const q = appliedSearch.toLowerCase().trim()
    if (!q) return true
    return s.student_name.toLowerCase().includes(q) || s.roll_no.toLowerCase().includes(q)
  })

  // Dynamic Statistics
  const totalStudents = allStudentsList.length
  const presentCount = allStudentsList.filter(s => (isEditingAll ? batchEdits[s.student_id]?.status : s.status) === 'Present').length
  const absentCount = totalStudents - presentCount
  const attendancePercentage = totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 0

  const selectedClassName = MOCK_CLASSES.find(c => c.id === selectedClassId)?.name || 'Class 6'

  return (
    <div className="manage-attendance-container">
      {/* 1. TOP KPI METRIC CARDS (Always at the Very Top with Pristine Spacing) */}
      {activeTab === 'overview' ? (
        <div className="attendance-stats-cards" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' }}>
          <div className="stat-card" style={{ background: '#ffffff', padding: '20px 24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(95, 53, 104, 0.1)', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Users size={22} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, lineHeight: 1.2 }}>Total Classes</span>
              <span style={{ fontSize: '24px', fontWeight: 700, color: '#1e293b', lineHeight: 1.1 }}>{MOCK_CLASS_OVERVIEW.length}</span>
            </div>
          </div>

          <div className="stat-card" style={{ background: '#ffffff', padding: '20px 24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <UserCheck size={22} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, lineHeight: 1.2 }}>Average Attendance</span>
              <span style={{ fontSize: '24px', fontWeight: 700, color: '#10b981', lineHeight: 1.1 }}>93%</span>
            </div>
          </div>

          <div className="stat-card" style={{ background: '#ffffff', padding: '20px 24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <UserX size={22} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, lineHeight: 1.2 }}>Total Absentees Today</span>
              <span style={{ fontSize: '24px', fontWeight: 700, color: '#ef4444', lineHeight: 1.1 }}>8</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="attendance-stats-cards" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' }}>
          <div className="stat-card" style={{ background: '#ffffff', padding: '20px 24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(95, 53, 104, 0.1)', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Users size={22} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, lineHeight: 1.2 }}>Total Enrolled</span>
              <span style={{ fontSize: '24px', fontWeight: 700, color: '#1e293b', lineHeight: 1.1 }}>{totalStudents}</span>
            </div>
          </div>

          <div className="stat-card" style={{ background: '#ffffff', padding: '20px 24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <UserCheck size={22} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, lineHeight: 1.2 }}>Present Students</span>
              <span style={{ fontSize: '24px', fontWeight: 700, color: '#10b981', lineHeight: 1.1 }}>{presentCount} ({attendancePercentage}%)</span>
            </div>
          </div>

          <div className="stat-card" style={{ background: '#ffffff', padding: '20px 24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <UserX size={22} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, lineHeight: 1.2 }}>Absent Students</span>
              <span style={{ fontSize: '24px', fontWeight: 700, color: '#ef4444', lineHeight: 1.1 }}>{absentCount}</span>
            </div>
          </div>
        </div>
      )}

      {/* 2. TAB OPTIONS (Placed BELOW the KPI Cards) */}
      <div className="attendance-tabs-container" style={{ display: 'flex', gap: '12px', borderBottom: '2px solid #e2e8f0', marginBottom: '20px' }}>
        <button 
          className={`attendance-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
          style={{
            padding: '10px 20px',
            fontSize: '14px',
            fontWeight: 600,
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            color: activeTab === 'overview' ? '#5F3568' : '#64748b',
            borderBottom: activeTab === 'overview' ? '3px solid #5F3568' : '3px solid transparent',
            transition: 'all 0.2s ease'
          }}
        >
          Classes Attendance Overview
        </button>

        <button 
          className={`attendance-tab-btn ${activeTab === 'record' ? 'active' : ''}`}
          onClick={() => setActiveTab('record')}
          style={{
            padding: '10px 20px',
            fontSize: '14px',
            fontWeight: 600,
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            color: activeTab === 'record' ? '#5F3568' : '#64748b',
            borderBottom: activeTab === 'record' ? '3px solid #5F3568' : '3px solid transparent',
            transition: 'all 0.2s ease'
          }}
        >
          Detailed Student Attendance
        </button>
      </div>

      {/* 3. TOP FILTER SECTION BAR (Below Tabs: Academic Year -> Class -> Subject -> Date -> Load Data) */}
      <div className="filters-bar" style={{ display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '20px' }}>
        <div className="filter-group">
          <span className="filter-label">Academic Year</span>
          <select 
            className="filter-select"
            value={selectedAcademicYearId}
            onChange={e => setSelectedAcademicYearId(e.target.value ? Number(e.target.value) : '')}
          >
            {MOCK_ACADEMIC_YEARS.map(ay => <option key={ay.id} value={ay.id}>{ay.title}</option>)}
          </select>
        </div>

        <div className="filter-group">
          <span className="filter-label">Class</span>
          <select 
            className="filter-select"
            value={selectedClassId}
            onChange={e => setSelectedClassId(Number(e.target.value))}
          >
            {MOCK_CLASSES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div className="filter-group">
          <span className="filter-label">Subject</span>
          <select 
            className="filter-select"
            value={selectedSubjectId}
            onChange={e => setSelectedSubjectId(e.target.value ? Number(e.target.value) : '')}
          >
            {MOCK_SUBJECTS.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>

        <div className="filter-group">
          <span className="filter-label">Date</span>
          <input 
            type="date" 
            className="filter-input" 
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
          />
        </div>

        <button 
          className="load-btn" 
          onClick={handleLoadData}
          style={{
            background: '#5F3568',
            borderColor: '#5F3568',
            color: '#ffffff',
            fontWeight: 700,
            cursor: 'pointer',
            padding: '9px 18px',
            borderRadius: '8px'
          }}
        >
          Load Data
        </button>
      </div>

      {/* 4. MAIN DATA DISPLAY (Triggered on Load Data) */}
      {!hasLoadedData ? (
        <div style={{ textAlign: 'center', padding: '56px 24px', background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <Clock size={36} style={{ color: '#5F3568', marginBottom: '12px', opacity: 0.8 }} />
          <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#1e293b' }}>Attendance Record Selection</h3>
          <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b' }}>
            Select Academic Year, Class, Subject, Date and click <strong>"Load Data"</strong> to view attendance.
          </p>
        </div>
      ) : activeTab === 'overview' ? (
        /* TAB 1: CLASSES ATTENDANCE OVERVIEW TABLE */
        <div className="attendance-table-wrapper">
          <table className="attendance-table">
            <thead>
              <tr>
                <th style={{ textAlign: 'left' }}>Class Name</th>
                <th style={{ textAlign: 'center' }}>Total Students</th>
                <th style={{ textAlign: 'center' }}>Present</th>
                <th style={{ textAlign: 'center' }}>Absent</th>
                <th style={{ textAlign: 'left', width: '28%' }}>Attendance %</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_CLASS_OVERVIEW.map(cls => (
                <tr 
                  key={cls.class_id} 
                  className="clickable-class-row" 
                  onClick={() => { setSelectedClassId(cls.class_id); setActiveTab('record'); }}
                  title="Click to view detailed student attendance"
                >
                  <td style={{ textAlign: 'left', fontWeight: 600, color: '#5F3568' }}>{cls.class_name}</td>
                  <td style={{ textAlign: 'center', fontWeight: 600 }}>{cls.total_students}</td>
                  <td style={{ textAlign: 'center', color: '#16a34a', fontWeight: 600 }}>{cls.present_count}</td>
                  <td style={{ textAlign: 'center', color: '#dc2626', fontWeight: 600 }}>{cls.absent_count}</td>
                  <td style={{ textAlign: 'left' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '12.5px', fontWeight: 600 }}>
                      <span>{cls.attendance_percentage}%</span>
                    </div>
                    <div className="progress-bar-container" style={{ width: '100%', height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                      <div 
                        className="progress-bar-fill" 
                        style={{ 
                          width: `${cls.attendance_percentage}%`, 
                          height: '100%', 
                          background: cls.attendance_percentage < 85 ? '#ef4444' : cls.attendance_percentage < 95 ? '#f59e0b' : '#10b981',
                          borderRadius: '4px' 
                        }}
                      ></div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* TAB 2: DETAILED STUDENT ATTENDANCE TABLE */
        <div className="attendance-table-wrapper">
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-dark)' }}>
              {selectedClassName} Student Attendance ({selectedDate})
            </h3>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <form onSubmit={handleSearchSubmit} className="search-form-group" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <div className="search-wrapper" style={{ position: 'relative', width: '260px' }}>
                  <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input 
                    type="text" 
                    placeholder="Search student..." 
                    value={searchQuery}
                    onChange={e => {
                      setSearchQuery(e.target.value)
                      setAppliedSearch(e.target.value)
                    }}
                    style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13.5px' }}
                  />
                </div>
              </form>

              {/* Time Period Selector */}
              <div className="filter-group" style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: '3px' }}>
                <span className="filter-label" style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>Time Period</span>
                <select 
                  className="filter-select" 
                  value={selectedPeriodId}
                  onChange={e => setSelectedPeriodId(Number(e.target.value))}
                  style={{ background: '#f8fafc', borderColor: '#cbd5e1', fontWeight: 600, padding: '7.5px 12px', fontSize: '13px', borderRadius: '8px' }}
                >
                  {defaultPeriods.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              {/* Edit All / Save All Controls */}
              {isEditingAll ? (
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={handleSaveAllEdits}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '8px',
                      background: '#16a34a',
                      color: '#fff',
                      border: 'none',
                      fontWeight: 600,
                      fontSize: '13px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <Check size={14} /> Save All
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelAllEdits}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '8px',
                      background: '#f1f5f9',
                      color: '#475569',
                      border: '1px solid #cbd5e1',
                      fontWeight: 600,
                      fontSize: '13px',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleStartEditAll}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    background: 'rgba(95, 53, 104, 0.1)',
                    color: '#5F3568',
                    border: '1px solid rgba(95, 53, 104, 0.3)',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Edit3 size={14} /> Edit All
                </button>
              )}
            </div>
          </div>

          {/* Quick Mark Toolbar during Edit All mode */}
          {isEditingAll && (
            <div style={{ padding: '10px 20px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#475569' }}>Quick Mark All Students:</span>
              <button
                type="button"
                onClick={() => markAllStatus('Present')}
                style={{ padding: '4px 12px', borderRadius: '6px', background: '#dcfce7', color: '#15803d', border: '1px solid #86efac', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}
              >
                Mark All Present
              </button>
              <button
                type="button"
                onClick={() => markAllStatus('Absent')}
                style={{ padding: '4px 12px', borderRadius: '6px', background: '#fee2e2', color: '#b91c1c', border: '1px solid #fca5a5', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}
              >
                Mark All Absent
              </button>
            </div>
          )}

          <table className="attendance-table">
            <thead>
              <tr>
                <th style={{ textAlign: 'left', width: '120px' }}>Roll No</th>
                <th style={{ textAlign: 'left' }}>Student Name</th>
                <th style={{ textAlign: 'center', width: '180px' }}>Attendance Status</th>
                <th style={{ textAlign: 'left' }}>Remarks</th>
                <th style={{ textAlign: 'center', width: '120px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map(student => {
                  const isRowEditing = editingStudentId === student.student_id
                  const currentStatus = isEditingAll 
                    ? (batchEdits[student.student_id]?.status || student.status) 
                    : (isRowEditing ? editRowStatus : student.status)
                  const currentRemarks = isEditingAll 
                    ? (batchEdits[student.student_id]?.remarks ?? student.remarks ?? '') 
                    : (isRowEditing ? editRowRemarks : (student.remarks || ''))

                  return (
                    <tr key={student.student_id}>
                      <td style={{ textAlign: 'left', fontWeight: 600, color: '#475569' }}>{student.roll_no}</td>
                      <td style={{ textAlign: 'left', fontWeight: 600, color: '#1e293b' }}>{student.student_name}</td>
                      <td style={{ textAlign: 'center' }}>
                        {isEditingAll || isRowEditing ? (
                          <div style={{ display: 'inline-flex', gap: '6px' }}>
                            <button
                              type="button"
                              onClick={() => {
                                if (isEditingAll) {
                                  setBatchEdits(prev => ({
                                    ...prev,
                                    [student.student_id]: { ...prev[student.student_id], status: 'Present' }
                                  }))
                                } else {
                                  setEditRowStatus('Present')
                                }
                              }}
                              style={{
                                padding: '4px 12px',
                                borderRadius: '6px',
                                fontSize: '12px',
                                fontWeight: 600,
                                border: 'none',
                                cursor: 'pointer',
                                background: currentStatus === 'Present' ? '#16a34a' : '#e2e8f0',
                                color: currentStatus === 'Present' ? '#fff' : '#475569'
                              }}
                            >
                              Present
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (isEditingAll) {
                                  setBatchEdits(prev => ({
                                    ...prev,
                                    [student.student_id]: { ...prev[student.student_id], status: 'Absent' }
                                  }))
                                } else {
                                  setEditRowStatus('Absent')
                                }
                              }}
                              style={{
                                padding: '4px 12px',
                                borderRadius: '6px',
                                fontSize: '12px',
                                fontWeight: 600,
                                border: 'none',
                                cursor: 'pointer',
                                background: currentStatus === 'Absent' ? '#dc2626' : '#e2e8f0',
                                color: currentStatus === 'Absent' ? '#fff' : '#475569'
                              }}
                            >
                              Absent
                            </button>
                          </div>
                        ) : (
                          <span style={{
                            padding: '4px 12px',
                            borderRadius: '12px',
                            fontSize: '12px',
                            fontWeight: 600,
                            background: student.status === 'Present' ? '#dcfce7' : '#fee2e2',
                            color: student.status === 'Present' ? '#15803d' : '#b91c1c'
                          }}>
                            {student.status}
                          </span>
                        )}
                      </td>
                      <td style={{ textAlign: 'left' }}>
                        {isEditingAll ? (
                          <input 
                            type="text" 
                            value={currentRemarks} 
                            onChange={e => {
                              const val = e.target.value
                              setBatchEdits(prev => ({
                                ...prev,
                                [student.student_id]: { ...prev[student.student_id], remarks: val }
                              }))
                            }}
                            placeholder="Remarks..."
                            style={{ width: '90%', padding: '4px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                          />
                        ) : isRowEditing ? (
                          <input 
                            type="text" 
                            value={editRowRemarks} 
                            onChange={e => setEditRowRemarks(e.target.value)}
                            placeholder="Remarks..."
                            style={{ width: '90%', padding: '4px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                          />
                        ) : (
                          <span style={{ color: student.remarks ? '#334155' : '#94a3b8', fontStyle: student.remarks ? 'normal' : 'italic', fontSize: '13px' }}>
                            {student.remarks || 'No remarks'}
                          </span>
                        )}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {!isEditingAll && (
                          isRowEditing ? (
                            <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                              <button
                                type="button"
                                onClick={() => saveEditingRow(student.student_id)}
                                style={{ padding: '4px 8px', borderRadius: '6px', background: '#16a34a', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '12px' }}
                              >
                                <Check size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={cancelEditingRow}
                                style={{ padding: '4px 8px', borderRadius: '6px', background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', cursor: 'pointer', fontSize: '12px' }}
                              >
                                <X size={14} />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startEditingRow(student)}
                              style={{ padding: '4px 10px', borderRadius: '6px', background: 'rgba(95, 53, 104, 0.1)', color: '#5F3568', border: 'none', fontWeight: 600, cursor: 'pointer', fontSize: '12px' }}
                            >
                              Edit
                            </button>
                          )
                        )}
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                    No student attendance records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
