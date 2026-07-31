import { useState, useEffect } from 'react'
import { Users, UserCheck, UserX, Search, RefreshCw, Edit3, Check, X, Calendar, Clock } from 'lucide-react'
import {
  getAttendanceOverview,
  getAttendanceHistory,
  createAttendance,
  updateAttendance,
  type AttendanceOverviewData,
  type ClassOverviewItem,
  type AttendanceHistoryItem,
  type StudentAttendanceRecord
} from '../../utils/attendance'
import { getAllClasses, getSubjectsByClassId } from '../../utils/classesAndSubjects'
import { getStudentsByClass } from '../../utils/student'
import { getAllAcademicYears, getCurrentAcademicYear } from '../../utils/academicYear'
import { getTimetableGrid, type GridData } from '../../utils/timetable'
import '../../styles/admin/Attendance.css'

const formatAyTitle = (ay: any) => {
  if (ay.title) return ay.title
  if (ay.from_timestamp && ay.to_timestamp) {
    const fromYr = new Date(ay.from_timestamp).getFullYear()
    const toYr = new Date(ay.to_timestamp).getFullYear()
    if (!isNaN(fromYr) && !isNaN(toYr)) return `${fromYr}-${toYr}`
  }
  return `Academic Year ${ay.id}`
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

export default function ManageAttendance() {
  const [activeTab, setActiveTab] = useState<'overview' | 'record'>('overview')
  const [selectedDate, setSelectedDate] = useState('')

  // Academic Years state
  const [academicYearsList, setAcademicYearsList] = useState<{ id: number; title: string }[]>([])
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState<number | string>('')

  // Classes state
  const [allRawClasses, setAllRawClasses] = useState<any[]>([])
  const [classesList, setClassesList] = useState<{ id: number; name: string }[]>([])
  const [selectedClassId, setSelectedClassId] = useState<number>(0)

  // Subjects state
  const [subjectsList, setSubjectsList] = useState<{ id: number; name: string }[]>([])
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | string>('')

  // Periods state
  const [periodsList, setPeriodsList] = useState<{ id: number; name: string }[]>(defaultPeriods)
  const [selectedPeriodId, setSelectedPeriodId] = useState<number>(1)
  // Cache the full timetable grid so we can re-filter on date/subject change
  const [cachedGrid, setCachedGrid] = useState<GridData | null>(null)

  // Search state
  const [searchQuery, setSearchQuery] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')

  // Data Loading States
  const [loading, setLoading] = useState<boolean>(false)
  const [historyLoading, setHistoryLoading] = useState<boolean>(false)
  const [hasLoadedOverview, setHasLoadedOverview] = useState<boolean>(false)
  const [hasLoadedRecord, setHasLoadedRecord] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  const [overviewData, setOverviewData] = useState<AttendanceOverviewData | null>(null)
  const [historyData, setHistoryData] = useState<AttendanceHistoryItem[]>([])
  // Merged list: all students of the class with attendance status overlaid
  const [allStudentsList, setAllStudentsList] = useState<StudentAttendanceRecord[]>([])

  // Row-level Inline Edit State
  const [editingStudentId, setEditingStudentId] = useState<number | null>(null)
  const [editRowStatus, setEditRowStatus] = useState<'Present' | 'Absent'>('Present')
  const [editRowRemarks, setEditRowRemarks] = useState<string>('')
  const [savingRowId, setSavingRowId] = useState<number | null>(null)

  // Initial Options Loading from Database APIs
  useEffect(() => {
    async function initOptions() {
      // 1. Load Academic Years
      try {
        const ayRes = await getAllAcademicYears()
        const ayData = ayRes.data || ayRes.message || (Array.isArray(ayRes) ? ayRes : [])
        if (Array.isArray(ayData) && ayData.length > 0) {
          const mapped = ayData.map((ay: any, idx: number) => ({
            id: Number(ay.academic_year_id || ay.id || (idx + 1)),
            title: formatAyTitle(ay)
          }))
          setAcademicYearsList(mapped)
          const currentAy = getCurrentAcademicYear(ayData)
          const currentAyId = currentAy ? Number(currentAy.academic_year_id || currentAy.id) : 0
          if (currentAyId) {
            setSelectedAcademicYearId(currentAyId)
          } else if (mapped.length > 0) {
            setSelectedAcademicYearId(mapped[0].id)
          }
        }
      } catch (e) {
        console.warn('Could not fetch academic years:', e)
      }

      // 2. Load All Classes
      try {
        const clsRes = await getAllClasses()
        const clsData = clsRes.data || clsRes.message || clsRes
        if (Array.isArray(clsData)) {
          setAllRawClasses(clsData)
        }
      } catch (e) {
        console.warn('Could not fetch classes:', e)
      }

    }

    initOptions()
  }, [])

  // Dynamic Class Filtering by selected Academic Year
  useEffect(() => {
    if (!selectedAcademicYearId || allRawClasses.length === 0) {
      setClassesList([])
      setSelectedClassId(0)
      return
    }

    const selAyObj = academicYearsList.find(a => String(a.id) === String(selectedAcademicYearId))
    const selAyTitle = selAyObj?.title || ''

    const filtered = allRawClasses.filter((c: any) => {
      const cAyId = c.academic_year_id || c.academicYearId || (c.academicYear && c.academicYear.id) || (c.academic_year && typeof c.academic_year === 'object' && c.academic_year.id)
      if (cAyId && String(cAyId) === String(selectedAcademicYearId)) return true

      const cAyTitle = c.academic_year_title || c.academic_year_name || (c.academicYear && c.academicYear.title) || (typeof c.academic_year === 'string' ? c.academic_year : '')
      if (selAyTitle && cAyTitle && cAyTitle === selAyTitle) return true

      return false
    })

    // Only show classes that belong to the selected academic year — no fallback to all classes
    const mapped = filtered.map((c: any) => ({
      id: Number(c.id),
      name: c.class_name || c.name || `Class ${c.id}`
    }))
    setClassesList(mapped)
    // Do NOT auto-select first class — user must explicitly choose
    setSelectedClassId(0)
  }, [selectedAcademicYearId, allRawClasses])

  // Load Subjects for selected Class dynamically
  useEffect(() => {
    async function loadSubjectsForClass() {
      if (!selectedClassId || selectedClassId === 0) {
        setSubjectsList([])
        setSelectedSubjectId('')
        return
      }
      try {
        const res = await getSubjectsByClassId(selectedClassId)
        const data = res.data || res.message || res
        if (Array.isArray(data) && data.length > 0) {
          const mapped = data.map((s: any) => ({
            id: Number(s.id),
            name: s.name || s.subject_name || `Subject ${s.id}`
          }))
          setSubjectsList(mapped)
          // Do NOT auto-select first subject — user must explicitly choose
          setSelectedSubjectId('')
          return
        }
      } catch (e) {
        console.warn('Could not fetch subjects for class:', e)
      }
      setSubjectsList([])
      setSelectedSubjectId('')
    }

    loadSubjectsForClass()
  }, [selectedClassId])

  // Load and cache the full Timetable Grid when Class changes
  useEffect(() => {
    async function loadGridForClass() {
      if (!selectedClassId || selectedClassId === 0) {
        setCachedGrid(null)
        setPeriodsList(defaultPeriods)
        setSelectedPeriodId(defaultPeriods[0]?.id ?? 1)
        return
      }
      try {
        const grid = await getTimetableGrid(selectedClassId)
        setCachedGrid(grid)
      } catch (e) {
        console.warn('Could not load timetable grid:', e)
        setCachedGrid(null)
        setPeriodsList(defaultPeriods)
        setSelectedPeriodId(defaultPeriods[0]?.id ?? 1)
      }
    }
    loadGridForClass()
  }, [selectedClassId])

  // Re-compute the Time Period dropdown whenever grid, date, or subject changes.
  // Logic: derive day-of-week from date, then filter timetable periods to only
  // those where the selected subject is scheduled on that day.
  useEffect(() => {
    const DAY_NAMES = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY']
    const dayOfWeek = selectedDate ? DAY_NAMES[new Date(selectedDate).getDay()] : null

    if (!cachedGrid || !cachedGrid.periods || cachedGrid.periods.length === 0) {
      // No timetable configured for this class yet — show all default periods
      setPeriodsList(defaultPeriods)
      setSelectedPeriodId(defaultPeriods[0]?.id ?? 1)
      return
    }

    const nonBreakPeriods = cachedGrid.periods.filter(p => !p.is_break)

    // If we have a day AND a subject selected, strictly filter to matching slots only
    if (dayOfWeek && selectedSubjectId) {
      const subId = Number(selectedSubjectId)
      const filtered = nonBreakPeriods.filter(p => {
        const slot = p.days?.[dayOfWeek]
        return slot && Number(slot.subject_id) === subId
      })

      // Strictly return only matching periods — empty list if subject not scheduled that day
      const mapped = filtered.map(p => ({
        id: p.period_id,
        name: `${p.period_name} (${p.start_time ? p.start_time.substring(0, 5) : ''} - ${p.end_time ? p.end_time.substring(0, 5) : ''})`
      }))
      setPeriodsList(mapped)
      if (mapped.length > 0) setSelectedPeriodId(mapped[0].id)
      return
    }

    // No subject selected yet — show all non-break periods as placeholder
    const allMapped = nonBreakPeriods.map(p => ({
      id: p.period_id,
      name: `${p.period_name} (${p.start_time ? p.start_time.substring(0, 5) : ''} - ${p.end_time ? p.end_time.substring(0, 5) : ''})`
    }))
    if (allMapped.length > 0) {
      setPeriodsList(allMapped)
      setSelectedPeriodId(allMapped[0].id)
    } else {
      setPeriodsList([])
    }
  }, [cachedGrid, selectedDate, selectedSubjectId])

  // Load School Overview Data
  const loadOverview = async (dateStr: string) => {
    setLoading(true)
    setError(null)
    setHasLoadedOverview(true)
    try {
      const data = await getAttendanceOverview(dateStr, selectedAcademicYearId)
      setOverviewData(data)
    } catch (err: any) {
      console.warn('Could not fetch attendance overview:', err)
      setError(err.message || 'Failed to fetch attendance overview')
    } finally {
      setLoading(false)
    }
  }

  // Load Detailed History for Class, Date & Time Period
  // Fetches ALL students of the class, then overlays existing attendance records for the specific period.
  // Students without attendance entries show as 'Not Marked' and are fully editable.
  const loadHistory = async (classId: number, dateStr: string, periodIdParam?: number) => {
    if (!classId || classId === 0) {
      alert('Please select a valid class first.')
      return
    }
    if (!selectedSubjectId) {
      alert('Please select a subject first.')
      return
    }
    if (periodsList.length === 0) {
      setAllStudentsList([])
      setHistoryLoading(false)
      setHasLoadedRecord(true)
      return
    }
    const targetPeriodId = periodIdParam !== undefined ? periodIdParam : selectedPeriodId

    setHistoryLoading(true)
    setHasLoadedRecord(true)
    try {
      // 1. Fetch all students enrolled in the class
      const studentsRaw = await getStudentsByClass(classId)
      const students: any[] = Array.isArray(studentsRaw) ? studentsRaw : []

      // 2. Fetch existing attendance records for this class + date
      let attendanceRecords: StudentAttendanceRecord[] = []
      try {
        const history = await getAttendanceHistory(classId, dateStr)
        setHistoryData(history)

        // Find the history item specifically matching the target Time Period ID
        const periodHistory = history.find(h => Number(h.time_period_id) === Number(targetPeriodId))
        if (periodHistory && periodHistory.records) {
          attendanceRecords = periodHistory.records
        }
      } catch {
        setHistoryData([])
      }

      // 3. Build a lookup map: student_id → attendance record
      const attendanceMap = new Map<number, StudentAttendanceRecord>()
      attendanceRecords.forEach(r => attendanceMap.set(r.student_id, r))

      // 4. Merge: every student gets a row; overlay attendance if it exists
      const merged: StudentAttendanceRecord[] = students.map((s: any) => {
        const sid = Number(s.id || s.student_id || s.user_id)
        const existing = attendanceMap.get(sid)
        const fullName = [s.first_name, s.last_name].filter(Boolean).join(' ')
          || s.student_name || s.name || `Student ${sid}`
        
        let statusVal = 'Not Marked'
        if (existing && existing.status !== undefined && existing.status !== null) {
          if (typeof existing.status === 'boolean') {
            statusVal = existing.status ? 'Present' : 'Absent'
          } else if (String(existing.status).toLowerCase() === 'true' || existing.status === 'Present') {
            statusVal = 'Present'
          } else if (String(existing.status).toLowerCase() === 'false' || existing.status === 'Absent') {
            statusVal = 'Absent'
          }
        }

        return {
          student_id: sid,
          student_attendance_id: existing?.student_attendance_id,
          roll_no: s.roll_no || s.rollNo || s.roll_number || String(sid),
          student_name: fullName,
          status: statusVal,
          remarks: existing?.remarks ?? null
        }
      })

      setAllStudentsList(merged)
    } catch (err: any) {
      console.warn('Could not fetch attendance data:', err)
      setAllStudentsList([])
    } finally {
      setHistoryLoading(false)
    }
  }

  // Extract class overview breakdown — use API response classes, but filter them
  // to only the classes belonging to the selected academic year (classesList).
  // If the API returns class data, intersect with classesList IDs for the chosen year.
  const classBreakdown: ClassOverviewItem[] = (() => {
    const apiClasses = overviewData?.classes && overviewData.classes.length > 0 ? overviewData.classes : null
    if (apiClasses) {
      // Filter API classes to only show those in the current academic year
      const classIdSet = new Set(classesList.map(c => c.id))
      const filtered = apiClasses.filter(c => classIdSet.has(c.class_id))
      // If filtering removed all (e.g. mismatched IDs), show unfiltered API data
      return filtered.length > 0 ? filtered : apiClasses
    }
    // No API data yet — show placeholder rows for classes in this academic year only
    return classesList.map(c => ({
      class_id: c.id,
      class_name: c.name,
      total_students: 0,
      present_count: 0,
      absent_count: 0,
      attendance_percentage: 0
    }))
  })()

  const selectedClassName = classesList.find(c => c.id === selectedClassId)?.name || 'Class'

  // Calculate dynamic KPI Stats
  const totalSchoolStudents = overviewData?.total_students ?? classBreakdown.reduce((acc, c) => acc + c.total_students, 0)
  const totalSchoolPresent = overviewData?.present_today ?? classBreakdown.reduce((acc, c) => acc + c.present_count, 0)
  const totalSchoolAbsent = overviewData?.absent_today ?? (totalSchoolStudents - totalSchoolPresent)
  const schoolPercentage = totalSchoolStudents > 0 ? Math.round((totalSchoolPresent / totalSchoolStudents) * 100) : 0

  // Use the merged full-roster list (all students + attendance status overlay)
  const currentStudentsList: StudentAttendanceRecord[] = allStudentsList

  const currentClassTotal = currentStudentsList.length
  const currentClassPresent = currentStudentsList.filter(s => s.status === 'Present').length
  const currentClassAbsent = currentClassTotal - currentClassPresent

  const isNoPeriodScheduled = activeTab === 'record' && periodsList.length === 0 && !!selectedSubjectId && !!selectedDate

  const kpiTotal = isNoPeriodScheduled ? 0 : (activeTab === 'overview' ? totalSchoolStudents : currentClassTotal)
  const kpiPresent = isNoPeriodScheduled ? 0 : (activeTab === 'overview' ? totalSchoolPresent : currentClassPresent)
  const kpiAbsent = isNoPeriodScheduled ? 0 : (activeTab === 'overview' ? totalSchoolAbsent : currentClassAbsent)
  const kpiPercentage = isNoPeriodScheduled ? 0 : (activeTab === 'overview'
    ? schoolPercentage
    : (currentClassTotal > 0 ? Math.round((currentClassPresent / currentClassTotal) * 100) : 0))

  const kpiSubtext = isNoPeriodScheduled ? 'No Scheduled Period' : (activeTab === 'overview' ? 'All Standards Combined' : `${selectedClassName} Record`)

  // Handle clicking a class row in School Overview
  const handleRowClick = (classId: number) => {
    setSelectedClassId(classId)
    setSelectedSubjectId('')
    setActiveTab('record')
    setHasLoadedRecord(false)
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setAppliedSearch(searchQuery.trim())
  }

  const filteredStudents = currentStudentsList.filter(s => {
    if (!appliedSearch) return true
    const searchLower = appliedSearch.toLowerCase()
    const nameMatch = s.student_name ? s.student_name.toLowerCase().includes(searchLower) : false
    const rollMatch = s.roll_no ? String(s.roll_no).toLowerCase().includes(searchLower) : false
    return nameMatch || rollMatch
  })

  // Single Row Inline Edit State
  const handleStartEditRow = (student: StudentAttendanceRecord) => {
    setEditingStudentId(student.student_id)
    setEditRowStatus(student.status === 'Absent' ? 'Absent' : 'Present')
    setEditRowRemarks(student.remarks || '')
  }

  const handleToggleRowStatus = (newStatus: 'Present' | 'Absent') => {
    setEditRowStatus(newStatus)
    if (newStatus === 'Present') {
      setEditRowRemarks('')
    }
  }

  // Edit All Batch State & Handlers
  const [isEditingAll, setIsEditingAll] = useState<boolean>(false)
  const [allRowsEditMap, setAllRowsEditMap] = useState<Record<number, { status: 'Present' | 'Absent'; remarks: string }>>({})
  const [isSavingAll, setIsSavingAll] = useState<boolean>(false)

  const handleStartEditAll = () => {
    const initialMap: Record<number, { status: 'Present' | 'Absent'; remarks: string }> = {}
    allStudentsList.forEach(s => {
      initialMap[s.student_id] = {
        status: s.status === 'Absent' ? 'Absent' : 'Present',
        remarks: s.remarks || ''
      }
    })
    setAllRowsEditMap(initialMap)
    setIsEditingAll(true)
  }

  const handleToggleAllRowStatus = (studentId: number, status: 'Present' | 'Absent') => {
    setAllRowsEditMap(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        status,
        remarks: status === 'Present' ? '' : (prev[studentId]?.remarks || '')
      }
    }))
  }

  const handleAllRowRemarksChange = (studentId: number, remarks: string) => {
    setAllRowsEditMap(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        remarks
      }
    }))
  }

  const handleSaveAllEdits = async () => {
    setIsSavingAll(true)
    try {
      const existingHistory = historyData.find(h => Number(h.time_period_id) === Number(selectedPeriodId))
      const selectedCssId = selectedSubjectId ? Number(selectedSubjectId) : undefined

      const payloadRecords = allStudentsList.map(s => {
        const rowState = allRowsEditMap[s.student_id] || {
          status: s.status === 'Absent' ? 'Absent' : 'Present',
          remarks: s.remarks || ''
        }
        return {
          student_id: s.student_id,
          status: rowState.status === 'Present', // Boolean: true = Present, false = Absent
          remarks: rowState.remarks || ''
        }
      })

      if (existingHistory) {
        await updateAttendance(existingHistory.id, { records: payloadRecords as any })
      } else {
        await createAttendance({
          date: selectedDate,
          school_class_id: selectedClassId,
          time_period_id: selectedPeriodId,
          class_section_subject_id: selectedCssId,
          records: payloadRecords as any
        })
      }

      setIsEditingAll(false)
      await loadHistory(selectedClassId, selectedDate, selectedPeriodId)
      await loadOverview(selectedDate)
    } catch (err: any) {
      alert(err.message || 'Failed to save attendance for all students')
    } finally {
      setIsSavingAll(false)
    }
  }

  const handleSaveRowEdit = async (studentId: number) => {
    setSavingRowId(studentId)
    try {
      const existingHistory = historyData.find(h => Number(h.time_period_id) === Number(selectedPeriodId))
      const selectedCssId = selectedSubjectId ? Number(selectedSubjectId) : undefined
      const isPresentBool = editRowStatus === 'Present'

      const payloadRecords = allStudentsList.map(s => {
        const isCurrent = s.student_id === studentId
        return {
          student_id: s.student_id,
          status: isCurrent ? isPresentBool : (s.status === 'Present'), // Boolean!
          remarks: isCurrent ? editRowRemarks : (s.remarks || '')
        }
      })

      if (existingHistory) {
        await updateAttendance(existingHistory.id, { records: payloadRecords as any })
      } else {
        await createAttendance({
          date: selectedDate,
          school_class_id: selectedClassId,
          time_period_id: selectedPeriodId,
          class_section_subject_id: selectedCssId,
          records: payloadRecords as any
        })
      }

      setEditingStudentId(null)
      await loadHistory(selectedClassId, selectedDate, selectedPeriodId)
      await loadOverview(selectedDate)
    } catch (err: any) {
      alert(err.message || 'Failed to save student attendance status')
    } finally {
      setSavingRowId(null)
    }
  }

  return (
    <div className="manage-attendance-container">
      {/* ===== TOP KPI CARDS ===== */}
      <div className="overview-stats-grid">
        <div className="stat-card primary">
          <div className="stat-icon-wrapper"><Users size={24} /></div>
          <div className="stat-info">
            <span className="stat-label">Total Students</span>
            <span className="stat-value">{kpiTotal}</span>
            <span className="stat-subtext" style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>{kpiSubtext}</span>
          </div>
        </div>
        <div className="stat-card success">
          <div className="stat-icon-wrapper"><UserCheck size={24} /></div>
          <div className="stat-info">
            <span className="stat-label">Present</span>
            <span className="stat-value">{kpiPresent}</span>
            <span className="stat-subtext" style={{ fontSize: '11.5px', color: isNoPeriodScheduled ? '#64748b' : '#16a34a', marginTop: '2px' }}>
              {isNoPeriodScheduled ? 'No Periods Scheduled' : `${kpiPercentage}% Attendance`}
            </span>
          </div>
        </div>
        <div className="stat-card danger">
          <div className="stat-icon-wrapper"><UserX size={24} /></div>
          <div className="stat-info">
            <span className="stat-label">Absent</span>
            <span className="stat-value">{kpiAbsent}</span>
            <span className="stat-subtext" style={{ fontSize: '11.5px', color: isNoPeriodScheduled ? '#64748b' : '#dc2626', marginTop: '2px' }}>
              {isNoPeriodScheduled ? 'No Attendance Recorded' : (kpiAbsent > 0 ? 'Requires Attention' : 'All Present')}
            </span>
          </div>
        </div>
      </div>

      {/* ===== TABS FOR SCHOOL OVERVIEW & DETAILED RECORD ===== */}
      <div className="attendance-tabs">
        <button 
          className={`attendance-tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          School Overview
        </button>
        <button 
          className={`attendance-tab ${activeTab === 'record' ? 'active' : ''}`}
          onClick={() => setActiveTab('record')}
        >
          Detailed Record
        </button>
      </div>

      {activeTab === 'overview' ? (
        /* SCHOOL OVERVIEW TAB */
        <>
          {/* Top Filter Section Bar: Academic Year, Date & Load Data ONLY */}
          <div className="filters-bar" style={{ display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '16px' }}>
            {academicYearsList.length > 0 && (
              <div className="filter-group">
                <span className="filter-label">Academic Year</span>
                <select 
                  className="filter-select"
                  value={selectedAcademicYearId}
                  onChange={e => setSelectedAcademicYearId(e.target.value ? Number(e.target.value) : '')}
                >
                  <option value="">Select Academic Year</option>
                  {academicYearsList.map(ay => <option key={ay.id} value={ay.id}>{ay.title}</option>)}
                </select>
              </div>
            )}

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
              onClick={() => loadOverview(selectedDate)}
              style={{ background: '#5F3568', borderColor: '#5F3568', color: '#ffffff', fontWeight: 700 }}
            >
              Load Data
            </button>
          </div>

          {!hasLoadedOverview ? (
            <div style={{ textAlign: 'center', padding: '56px 24px', background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <Calendar size={36} style={{ color: '#5F3568', marginBottom: '12px', opacity: 0.8 }} />
              <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#1e293b' }}>Attendance Overview Records</h3>
              <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b' }}>
                Select Academic Year and Date, then click <strong>"Load Data"</strong> to view school breakdown.
              </p>
            </div>
          ) : loading ? (
            <div style={{ textAlign: 'center', padding: '48px', background: '#fff', borderRadius: '12px' }}>
              <RefreshCw size={28} className="animate-spin" style={{ color: 'var(--primary-color)', marginBottom: '12px' }} />
              <p>Loading attendance overview from API...</p>
            </div>
          ) : error ? (
            <div style={{ padding: '24px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', textAlign: 'center' }}>
              <p style={{ color: '#dc2626', margin: 0 }}>{error}</p>
              <button className="load-btn" onClick={() => loadOverview(selectedDate)} style={{ marginTop: '12px' }}>Retry</button>
            </div>
          ) : (
            <div className="attendance-table-wrapper">
              <table className="attendance-table">
                <thead>
                  <tr>
                    <th>Class / Standard</th>
                    <th>Total Students</th>
                    <th>Present</th>
                    <th>Absent</th>
                    <th>Attendance %</th>
                  </tr>
                </thead>
                <tbody>
                  {classBreakdown.map(cls => {
                    const absent = cls.absent_count ?? (cls.total_students - cls.present_count)
                    const percentage = cls.attendance_percentage ?? (cls.total_students > 0 ? Math.round((cls.present_count / cls.total_students) * 100) : 0)
                    let barClass = ''
                    if (percentage < 85) barClass = 'danger'
                    else if (percentage < 95) barClass = 'warning'

                    return (
                      <tr 
                        key={cls.class_id} 
                        className="clickable-class-row"
                        onClick={() => handleRowClick(cls.class_id)}
                        title="Click to view detailed student attendance"
                      >
                        <td className="class-name-cell">{cls.class_name}</td>
                        <td>{cls.total_students}</td>
                        <td style={{ color: '#16a34a', fontWeight: 600 }}>{cls.present_count}</td>
                        <td style={{ color: '#dc2626', fontWeight: 600 }}>{absent}</td>
                        <td style={{ width: '28%' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                            <span style={{ fontWeight: 600 }}>{percentage}%</span>
                          </div>
                          <div className="progress-bar-container">
                            <div className={`progress-bar-fill ${barClass}`} style={{ width: `${percentage}%` }}></div>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        /* DETAILED RECORD TAB */
        <>
          {/* Top Filter Section Bar */}
          <div className="filters-bar" style={{ display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '16px' }}>
            {academicYearsList.length > 0 && (
              <div className="filter-group">
                <span className="filter-label">Academic Year</span>
                <select 
                  className="filter-select"
                  value={selectedAcademicYearId}
                  onChange={e => setSelectedAcademicYearId(e.target.value ? Number(e.target.value) : '')}
                >
                  <option value="">Select Academic Year</option>
                  {academicYearsList.map(ay => <option key={ay.id} value={ay.id}>{ay.title}</option>)}
                </select>
              </div>
            )}

            <div className="filter-group">
              <span className="filter-label">Class</span>
              <select 
                className="filter-select"
                value={selectedClassId}
                onChange={e => setSelectedClassId(Number(e.target.value))}
              >
                <option value={0}>Select Class</option>
                {classesList.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            {subjectsList.length > 0 && (
              <div className="filter-group">
                <span className="filter-label">Subject</span>
                <select 
                  className="filter-select"
                  value={selectedSubjectId}
                  onChange={e => setSelectedSubjectId(e.target.value ? Number(e.target.value) : '')}
                >
                  <option value="">Select Subject</option>
                  {subjectsList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            )}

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
              onClick={() => loadHistory(selectedClassId, selectedDate)}
              disabled={periodsList.length === 0 && !!selectedSubjectId && !!selectedDate}
              style={{
                background: (periodsList.length === 0 && !!selectedSubjectId && !!selectedDate) ? '#94a3b8' : '#5F3568',
                borderColor: (periodsList.length === 0 && !!selectedSubjectId && !!selectedDate) ? '#94a3b8' : '#5F3568',
                color: '#ffffff',
                fontWeight: 700,
                cursor: (periodsList.length === 0 && !!selectedSubjectId && !!selectedDate) ? 'not-allowed' : 'pointer'
              }}
            >
              Load Data
            </button>
          </div>

          {/* Warning & Empty state: subject not scheduled on selected day */}
          {periodsList.length === 0 && !!selectedSubjectId && !!selectedDate ? (
            <>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '12px 18px', marginBottom: '16px',
                background: '#fff7ed', border: '1px solid #fed7aa',
                borderRadius: '10px', color: '#c2410c', fontSize: '13.5px', fontWeight: 500
              }}>
                <span style={{ fontSize: '18px' }}>⚠️</span>
                No periods scheduled for the selected subject on this day. Please check the timetable or select a different date.
              </div>

              <div style={{ textAlign: 'center', padding: '56px 24px', background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <Clock size={36} style={{ color: '#c2410c', marginBottom: '12px', opacity: 0.8 }} />
                <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#1e293b' }}>No Attendance Information Available</h3>
                <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b' }}>
                  No timetable periods are scheduled for this subject on <strong>{selectedDate}</strong>.
                </p>
              </div>
            </>
          ) : !hasLoadedRecord ? (
            <div style={{ textAlign: 'center', padding: '56px 24px', background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <Clock size={36} style={{ color: '#5F3568', marginBottom: '12px', opacity: 0.8 }} />
              <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#1e293b' }}>Detailed Student Attendance Record</h3>
              <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b' }}>
                Select Academic Year, Class, Subject, Date and click <strong>"Load Data"</strong> to view or edit student attendance.
              </p>
            </div>
          ) : historyLoading ? (
            <div style={{ textAlign: 'center', padding: '48px', background: '#fff', borderRadius: '12px' }}>
              <RefreshCw size={28} className="animate-spin" style={{ color: 'var(--primary-color)', marginBottom: '12px' }} />
              <p>Loading student attendance records from API...</p>
            </div>
          ) : (
            <div className="attendance-table-wrapper">
              {/* Single Row Layout: Title on Left, Controls (Search + Period + Edit All) on Right */}
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-dark)' }}>
                  {selectedClassName}{subjectsList.find(s => String(s.id) === String(selectedSubjectId))?.name ? ` - ${subjectsList.find(s => String(s.id) === String(selectedSubjectId))?.name}` : ''} Student Attendance ({selectedDate})
                </h3>

                {/* Right Container: Search Input, Search Button, Time Period Dropdown & Edit All Button in one single row */}
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                  <form onSubmit={handleSearchSubmit} className="search-form-group" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <div className="search-wrapper" style={{ position: 'relative', width: '280px' }}>
                      <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                      <input 
                        type="text" 
                        placeholder="Search student by name or roll no..." 
                        value={searchQuery}
                        onChange={e => {
                          setSearchQuery(e.target.value)
                          setAppliedSearch(e.target.value)
                        }}
                        style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13.5px' }}
                      />
                    </div>
                    <button type="submit" className="search-submit-btn" style={{ padding: '8.5px 16px', borderRadius: '8px', background: '#5F3568', color: '#fff', border: 'none', fontWeight: 600, fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Search size={14} /> Search
                    </button>
                  </form>

                  {/* Time Period Dropdown */}
                  <div className="filter-group" style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    <span className="filter-label" style={{ fontSize: '11px', color: '#64748b', fontWeight: 600, textTransform: 'none', letterSpacing: 'normal' }}>Time Period</span>
                    <select 
                      className="filter-select" 
                      value={selectedPeriodId}
                      onChange={e => {
                        const newPeriodId = Number(e.target.value)
                        setSelectedPeriodId(newPeriodId)
                        if (hasLoadedRecord && selectedClassId && selectedDate) {
                          loadHistory(selectedClassId, selectedDate, newPeriodId)
                        }
                      }}
                      style={{ background: '#f8fafc', borderColor: '#cbd5e1', fontWeight: 600, padding: '7.5px 12px', fontSize: '13px', borderRadius: '8px' }}
                    >
                      {periodsList.map(p => (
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
                        disabled={isSavingAll}
                        style={{
                          padding: '7.5px 16px',
                          borderRadius: '8px',
                          background: '#16a34a',
                          color: '#ffffff',
                          border: 'none',
                          fontWeight: 700,
                          fontSize: '13px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                      >
                        {isSavingAll ? <RefreshCw size={14} className="animate-spin" /> : <Check size={14} />} Save All
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditingAll(false)}
                        disabled={isSavingAll}
                        style={{
                          padding: '7.5px 14px',
                          borderRadius: '8px',
                          background: '#e2e8f0',
                          color: '#475569',
                          border: 'none',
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
                      disabled={allStudentsList.length === 0}
                      style={{
                        padding: '7.5px 16px',
                        borderRadius: '8px',
                        background: '#5F3568',
                        color: '#ffffff',
                        border: 'none',
                        fontWeight: 700,
                        fontSize: '13px',
                        cursor: allStudentsList.length === 0 ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        opacity: allStudentsList.length === 0 ? 0.6 : 1
                      }}
                    >
                      <Edit3 size={14} /> Edit All
                    </button>
                  )}
                </div>
              </div>

              <table className="attendance-table">
                <thead>
                  <tr>
                    <th style={{ width: '100px' }}>Roll No</th>
                    <th>Student Name</th>
                    <th style={{ width: '200px' }}>Status</th>
                    <th>Remarks</th>
                    <th style={{ width: '110px', textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.length > 0 ? (
                    filteredStudents.map(student => {
                      const isSingleEditing = editingStudentId === student.student_id
                      const isRowEditing = isEditingAll || isSingleEditing
                      const isSaving = savingRowId === student.student_id

                      const rowStatus = isEditingAll
                        ? (allRowsEditMap[student.student_id]?.status || 'Present')
                        : editRowStatus

                      const rowRemarks = isEditingAll
                        ? (allRowsEditMap[student.student_id]?.remarks || '')
                        : editRowRemarks

                      return (
                        <tr key={student.student_attendance_id || student.student_id}>
                          <td style={{ fontWeight: 600 }}>{student.roll_no ? String(student.roll_no).padStart(3, '0') : '—'}</td>
                          <td style={{ fontWeight: 600, color: '#1e293b' }}>{student.student_name}</td>
                          <td>
                            {isRowEditing ? (
                              <div style={{ display: 'flex', gap: '6px' }}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (isEditingAll) {
                                      handleToggleAllRowStatus(student.student_id, 'Present')
                                    } else {
                                      handleToggleRowStatus('Present')
                                    }
                                  }}
                                  style={{
                                    padding: '4px 10px',
                                    borderRadius: '6px',
                                    fontSize: '12px',
                                    fontWeight: 700,
                                    border: rowStatus === 'Present' ? 'none' : '1px solid #cbd5e1',
                                    background: rowStatus === 'Present' ? '#16a34a' : '#f8fafc',
                                    color: rowStatus === 'Present' ? '#ffffff' : '#64748b',
                                    cursor: 'pointer'
                                  }}
                                >
                                  Present
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (isEditingAll) {
                                      handleToggleAllRowStatus(student.student_id, 'Absent')
                                    } else {
                                      handleToggleRowStatus('Absent')
                                    }
                                  }}
                                  style={{
                                    padding: '4px 10px',
                                    borderRadius: '6px',
                                    fontSize: '12px',
                                    fontWeight: 700,
                                    border: rowStatus === 'Absent' ? 'none' : '1px solid #cbd5e1',
                                    background: rowStatus === 'Absent' ? '#dc2626' : '#f8fafc',
                                    color: rowStatus === 'Absent' ? '#ffffff' : '#64748b',
                                    cursor: 'pointer'
                                  }}
                                >
                                  Absent
                                </button>
                              </div>
                            ) : (
                              <span className={`status-pill ${
                                student.status === 'Present' ? 'present'
                                : student.status === 'Absent' ? 'absent'
                                : 'not-marked'
                              }`}>
                                {student.status || 'Present'}
                              </span>
                            )}
                          </td>
                          <td>
                            {isRowEditing ? (
                              <input 
                                type="text"
                                className="remarks-input"
                                placeholder={rowStatus === 'Absent' ? 'Reason for absence...' : 'Optional notes...'}
                                value={rowRemarks}
                                onChange={e => {
                                  if (isEditingAll) {
                                    handleAllRowRemarksChange(student.student_id, e.target.value)
                                  } else {
                                    setEditRowRemarks(e.target.value)
                                  }
                                }}
                                style={{ width: '100%', padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                              />
                            ) : (
                              <span className="remarks-text">{student.remarks || '—'}</span>
                            )}
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            {isEditingAll ? (
                              <span style={{ fontSize: '12px', color: '#64748b', fontStyle: 'italic' }}>Batch Edit</span>
                            ) : isSingleEditing ? (
                              <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                                <button 
                                  className="action-btn save" 
                                  onClick={() => handleSaveRowEdit(student.student_id)}
                                  disabled={isSaving}
                                  title="Save Status"
                                  style={{ padding: '6px 10px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                >
                                  {isSaving ? <RefreshCw size={14} className="animate-spin" /> : <Check size={14} />}
                                </button>
                                <button 
                                  className="action-btn cancel" 
                                  onClick={() => setEditingStudentId(null)}
                                  disabled={isSaving}
                                  title="Cancel Edit"
                                  style={{ padding: '6px 10px', background: '#e2e8f0', color: '#475569', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            ) : (
                              <button 
                                className="action-btn edit" 
                                onClick={() => handleStartEditRow(student)}
                                title="Edit Status & Remarks"
                                style={{ padding: '6px 12px', background: '#f1f5f9', color: '#5F3568', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                              >
                                <Edit3 size={13} /> Edit
                              </button>
                            )}
                          </td>
                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                        No student attendance records found. Click <strong>"Load Data"</strong> to fetch student records.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  )
}
