import React, { useState, useEffect } from 'react'
import { 
  Users, 
  UserCheck, 
  UserX, 
  Search, 
  Edit3, 
  Check, 
  X,
  Loader2,
  Calendar,
  Save,
  CheckCircle2,
  AlertCircle,
  Lock
} from 'lucide-react'

import { 
  getTeacherAcademicYears, 
  getTeacherClasses, 
  getTeacherClassSubjects 
} from '../../utils/classesAndSubjects'

import { 
  getAttendanceOverview, 
  getAttendanceHistory, 
  createAttendance, 
  updateAttendance,
  updateStudentAttendanceStatus,
  type AttendanceOverviewData,
  type AttendanceHistoryItem
} from '../../utils/attendance'

import { getTeacherClassRoster } from '../../utils/student'
import { getTeacherConsoleTimetable } from '../../utils/timetable'
import { getUserName } from '../../utils/apiService'

import '../../styles/admin/Attendance.css'

export interface TeacherStudentAttendanceRecord {
  student_id: number
  attendance_id?: number
  roll_no: string
  student_name: string
  gender?: string
  status: 'Present' | 'Absent' | 'Pending'
  remarks?: string
}

export interface AcademicYearOption {
  id: string | number
  title: string
}

export interface ClassOption {
  id: number
  name: string
  academic_year_id?: number
}

export interface SubjectOption {
  id: number
  name: string
}

export default function Attendance() {
  const [activeTab, setActiveTab] = useState<'overview' | 'record'>('overview')
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0])

  // Academic Years, Classes, Subjects Options
  const [academicYears, setAcademicYears] = useState<AcademicYearOption[]>([{ id: 'All', title: 'All Academic Years' }])
  const [classList, setClassList] = useState<ClassOption[]>([])
  const [subjectList, setSubjectList] = useState<SubjectOption[]>([])

  // Filters state
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState<number | string>('All')
  const [selectedClassId, setSelectedClassId] = useState<number | string>('')
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | string>('')
  const [selectedPeriodId, setSelectedPeriodId] = useState<number>(0)
  const [periodList, setPeriodList] = useState<SubjectOption[]>([])
  const [hasLoadedData, setHasLoadedData] = useState<boolean>(false)

  // Dynamic Period options based ONLY on real database timetable for selected class, subject & date
  useEffect(() => {
    const fetchTimetablePeriods = async () => {
      if (!selectedClassId || selectedClassId === 'All') {
        setPeriodList([])
        setSelectedPeriodId(0)
        return
      }

      const targetAyId = (selectedAcademicYearId && selectedAcademicYearId !== 'All') ? selectedAcademicYearId : '1'

      // Find selected class name to match against cell.class_name
      const selectedClsObj = classList.find(c => String(c.id) === String(selectedClassId))
      const selectedClsName = selectedClsObj ? selectedClsObj.name.toLowerCase().trim() : ''

      // Find selected subject name to match against cell.subject_name
      const selectedSubObj = subjectList.find(s => String(s.id) === String(selectedSubjectId))
      const selectedSubName = selectedSubObj ? selectedSubObj.name.toLowerCase().trim() : ''

      try {
        // Fetch timetable for teacher or class mode
        const timetableRes = await getTeacherConsoleTimetable(targetAyId, 'teacher')
        const rawPeriods = timetableRes?.periods || []

        if (Array.isArray(rawPeriods) && rawPeriods.length > 0) {
          // Calculate day key for selectedDate (e.g. "Mon", "Tue", "Wed", "Thu", "Fri", "Sat")
          const dateParts = selectedDate.split('-')
          let dayKey = 'Fri'
          if (dateParts.length === 3) {
            const dateObj = new Date(Number(dateParts[0]), Number(dateParts[1]) - 1, Number(dateParts[2]))
            if (!isNaN(dateObj.getTime())) {
              dayKey = dateObj.toLocaleDateString('en-US', { weekday: 'short' })
            }
          }

          const mappedPeriods: SubjectOption[] = []

          rawPeriods.forEach((p, idx) => {
            const isBreak = Boolean(p.is_break || p.isBreak)
            if (isBreak) return // Skip break periods

            const dayCell = p.days ? p.days[dayKey] : null
            if (!dayCell) return // No session scheduled on this day

            const cellClsName = (dayCell.class_name || dayCell.className || '').toLowerCase().trim()
            const subName = dayCell.subject_name || dayCell.subjectName
            const cellSubName = subName ? subName.toLowerCase().trim() : ''

            // Verify period has a valid subject scheduled
            if (!subName || subName === 'N/A' || subName === 'Unassigned') {
              return
            }

            // Verify cell belongs to the selected class (if selectedClsName is present)
            if (selectedClsName && cellClsName && !cellClsName.includes(selectedClsName) && !selectedClsName.includes(cellClsName)) {
              return
            }

            // Verify cell belongs to the selected subject (if selectedSubName is present)
            if (selectedSubName && cellSubName && !cellSubName.includes(selectedSubName) && !selectedSubName.includes(cellSubName)) {
              return
            }

            const pId = Number(p.period_id || p.periodId || idx + 1)
            const pName = p.period_name || p.periodName || `Period ${idx + 1}`
            const pTime = p.time_label || p.timeLabel || ''

            let label = pTime ? `${pName} (${pTime})` : pName

            mappedPeriods.push({
              id: pId,
              name: label
            })
          })

          setPeriodList(mappedPeriods)
          if (mappedPeriods.length > 0) {
            // Auto-fill/select the period if 1 or more periods exist
            setSelectedPeriodId(mappedPeriods[0].id)
          } else {
            setSelectedPeriodId(0)
          }
          return
        }
      } catch (err) {
        console.warn('Error fetching timetable periods for attendance:', err)
      }

      setPeriodList([])
      setSelectedPeriodId(0)
    }

    fetchTimetablePeriods()
  }, [selectedAcademicYearId, selectedClassId, selectedSubjectId, selectedDate, classList, subjectList])

  // Overview Data from GET /api/v1/teacher/console/attendance/overview
  const [overviewData, setOverviewData] = useState<AttendanceOverviewData | null>(null)
  const [overviewLoading, setOverviewLoading] = useState<boolean>(true)

  // Roster & Record State
  const [allStudentsList, setAllStudentsList] = useState<TeacherStudentAttendanceRecord[]>([])
  const [rosterLoading, setRosterLoading] = useState<boolean>(false)
  const [savingAttendance, setSavingAttendance] = useState<boolean>(false)
  const [currentHeaderId, setCurrentHeaderId] = useState<number | null>(null)
  const [isSubjectTeacherForSelected, setIsSubjectTeacherForSelected] = useState<boolean>(true)

  // Search state
  const [searchQuery, setSearchQuery] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')

  // Toast / Status Message
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Inline Row & Batch Edit State
  const [editingStudentId, setEditingStudentId] = useState<number | null>(null)
  const [editRowStatus, setEditRowStatus] = useState<'Present' | 'Absent'>('Present')
  const [editRowRemarks, setEditRowRemarks] = useState<string>('')
  const [isEditingAll, setIsEditingAll] = useState<boolean>(false)
  const [batchEdits, setBatchEdits] = useState<{ [key: number]: { status: 'Present' | 'Absent'; remarks: string } }>({})

  // 1. Initial Load: Academic Years & Classes
  useEffect(() => {
    const initData = async () => {
      try {
        const ayRes = await getTeacherAcademicYears()
        const ayList = Array.isArray(ayRes) ? ayRes : (ayRes.data || [])
        if (Array.isArray(ayList) && ayList.length > 0) {
          const mappedAy: AcademicYearOption[] = ayList.map((ay: any) => ({
            id: ay.id,
            title: ay.academic_year || ay.title || ay.name || `Year ${ay.id}`
          }))
          setAcademicYears(mappedAy)
          // Default to the working academic year (latest or active year)
          const activeAy = mappedAy[mappedAy.length - 1] || mappedAy[0]
          setSelectedAcademicYearId(activeAy.id)
        }
      } catch (e) {
        console.warn('Error loading academic years:', e)
      }

      try {
        const clsRes = await getTeacherClasses()
        const payload = clsRes.data || clsRes
        const cList = Array.isArray(payload) ? payload : (payload.classes || payload.classDtos || [])
        if (Array.isArray(cList) && cList.length > 0) {
          const mappedCls: ClassOption[] = cList.map((c: any) => ({
            id: Number(c.id || c.class_id || c.classId),
            name: c.class_name || c.name || c.className || `Class ${c.id}`,
            academic_year_id: c.academic_year_id || c.academicYearId
          }))
          setClassList(mappedCls)
          if (mappedCls.length > 0) {
            setSelectedClassId(mappedCls[0].id)
          }
        }
      } catch (e) {
        console.warn('Error loading teacher classes:', e)
      }
    }
    initData()
  }, [])

  // 2. Fetch Classes when Academic Year filter changes
  useEffect(() => {
    const fetchClassesForAY = async () => {
      if (!selectedAcademicYearId || selectedAcademicYearId === 'All') return
      try {
        const clsRes = await getTeacherClasses(selectedAcademicYearId)
        const payload = clsRes.data || clsRes
        const cList = Array.isArray(payload) ? payload : (payload.classes || payload.classDtos || [])
        if (Array.isArray(cList)) {
          const mappedCls: ClassOption[] = cList.map((c: any) => ({
            id: Number(c.id || c.class_id || c.classId),
            name: c.class_name || c.name || c.className || `Class ${c.id}`,
            academic_year_id: c.academic_year_id || c.academicYearId
          }))
          setClassList(mappedCls)
          if (mappedCls.length > 0 && !mappedCls.some(c => String(c.id) === String(selectedClassId))) {
            setSelectedClassId(mappedCls[0].id)
          }
        }
      } catch (e) {
        console.warn('Error re-fetching classes for selected academic year:', e)
      }
    }
    fetchClassesForAY()
  }, [selectedAcademicYearId])

  // 3. Fetch Subjects when Class selection changes (strictly filter to subjects handled by current teacher in selected AY & class)
  useEffect(() => {
    const fetchSubjectsForClass = async () => {
      if (!selectedClassId || selectedClassId === 'All') {
        setSubjectList([])
        setSelectedSubjectId('')
        setIsSubjectTeacherForSelected(false)
        return
      }

      const targetAyId = (selectedAcademicYearId && selectedAcademicYearId !== 'All') ? selectedAcademicYearId : ''

      try {
        const subRes = await getTeacherClassSubjects(Number(selectedClassId))
        const payload = subRes.data || subRes
        const subList = Array.isArray(payload) ? payload : (payload.subjects || payload.subjectDtos || [])
        if (Array.isArray(subList) && subList.length > 0) {
          const currentTeacherName = (getUserName() || '').toLowerCase().trim()

          // Fetch teacher timetable for selected academic year to check active teaching assignments
          let timetableSubjects: string[] = []
          if (targetAyId) {
            try {
              const ttRes = await getTeacherConsoleTimetable(targetAyId, 'teacher')
              const periods = ttRes?.periods || []
              if (Array.isArray(periods)) {
                periods.forEach((p: any) => {
                  if (p.days) {
                    Object.values(p.days).forEach((cell: any) => {
                      const sName = (cell?.subject_name || cell?.subjectName || '').toLowerCase().trim()
                      if (sName && sName !== 'n/a' && sName !== 'unassigned' && !timetableSubjects.includes(sName)) {
                        timetableSubjects.push(sName)
                      }
                    })
                  }
                })
              }
            } catch {
              // Ignore timetable fetch error
            }
          }

          // Filter subList to include ONLY subjects where current teacher is explicitly assigned or in timetable
          const teacherHandledSubjects = subList.filter((s: any) => {
            const teachersArr = s.assignedTeachers || s.assigned_teachers || s.teachers || []
            const subName = (s.subject_name || s.name || s.subjectName || '').toLowerCase().trim()

            // 1. Check if assigned in assignedTeachers array
            const isAssignedToTeacher = Array.isArray(teachersArr) && teachersArr.some((t: any) => {
              const tName = (t.teacherName || t.teacher_name || t.name || '').toLowerCase().trim()
              return currentTeacherName && tName && (tName.includes(currentTeacherName) || currentTeacherName.includes(tName))
            })

            // 2. Check if present in teacher's timetable for this academic year
            const isInTimetable = timetableSubjects.length > 0 && timetableSubjects.some(ts => ts.includes(subName) || subName.includes(ts))

            return isAssignedToTeacher || isInTimetable
          })

          const listToMap = teacherHandledSubjects.length > 0 ? teacherHandledSubjects : subList

          const mappedSubjects: SubjectOption[] = listToMap.map((s: any) => {
            const teachersArr = s.assignedTeachers || s.assigned_teachers || s.teachers || []
            let cssId = s.class_section_subject_id || s.classSectionSubjectId || s.css_id || s.cssId
            
            if (Array.isArray(teachersArr) && teachersArr.length > 0) {
              const matchedTeacher = teachersArr.find((t: any) => {
                const tName = (t.teacherName || t.teacher_name || t.name || '').toLowerCase().trim()
                return currentTeacherName && tName && (tName.includes(currentTeacherName) || currentTeacherName.includes(tName))
              }) || teachersArr[0]

              if (matchedTeacher) {
                cssId = matchedTeacher.classSectionSubjectId || matchedTeacher.class_section_subject_id || matchedTeacher.cssId || matchedTeacher.css_id || cssId
              }
            }

            return {
              id: Number(cssId || s.id || s.subject_id || s.subjectId),
              subject_id: Number(s.id || s.subject_id || s.subjectId),
              name: s.subject_name || s.name || s.subjectName || 'Subject'
            }
          })

          setSubjectList(mappedSubjects)
          if (mappedSubjects.length > 0) {
            setSelectedSubjectId(mappedSubjects[0].id)
            setIsSubjectTeacherForSelected(true)
          } else {
            setIsSubjectTeacherForSelected(false)
          }
        } else {
          setSubjectList([])
          setSelectedSubjectId('')
          setIsSubjectTeacherForSelected(false)
        }
      } catch (e) {
        console.warn(`Error loading subjects for class ${selectedClassId}:`, e)
        setIsSubjectTeacherForSelected(false)
      }
    }
    fetchSubjectsForClass()
  }, [selectedAcademicYearId, selectedClassId])

  // 4. Fetch Attendance Overview: GET /api/v1/teacher/console/attendance/overview
  const loadOverviewData = async () => {
    setOverviewLoading(true)
    try {
      const res = await getAttendanceOverview(selectedDate, selectedAcademicYearId, selectedClassId)
      if (res) {
        setOverviewData(res)
      }
    } catch (err: any) {
      console.warn('Error fetching attendance overview:', err)
    } finally {
      setOverviewLoading(false)
    }
  }

  useEffect(() => {
    if (activeTab === 'overview') {
      loadOverviewData()
    }
  }, [activeTab, selectedDate, selectedAcademicYearId, selectedClassId])

  // 5. Fetch Roster & Recorded Attendance when Record Tab is active or filters applied
  const loadRosterAndAttendance = async () => {
    if (!selectedClassId || selectedClassId === 'All') return

    setRosterLoading(true)
    setStatusMessage(null)
    setEditingStudentId(null)
    setIsEditingAll(false)

    if (periodList.length === 0) {
      setAllStudentsList([])
      setRosterLoading(false)
      return
    }

    try {
      // 1. Fetch recorded history for class and date: GET /api/v1/teacher/console/attendance/history?classId={id}&date={date}
      const historyItems = await getAttendanceHistory(selectedClassId, selectedDate)

      let matchedRecord: AttendanceHistoryItem | undefined = undefined
      if (historyItems && historyItems.length > 0) {
        if (selectedPeriodId && selectedPeriodId !== 0) {
          matchedRecord = historyItems.find(h => Number(h.time_period_id) === Number(selectedPeriodId))
        }
        if (!matchedRecord && selectedSubjectId) {
          matchedRecord = historyItems.find(h => Number(h.class_section_subject_id) === Number(selectedSubjectId))
        }
      }

      if (matchedRecord && matchedRecord.records && matchedRecord.records.length > 0) {
        setCurrentHeaderId(matchedRecord.id)
        const mappedFromHistory: TeacherStudentAttendanceRecord[] = matchedRecord.records.map((r: any) => ({
          student_id: Number(r.student_id || r.studentId),
          attendance_id: matchedRecord?.id,
          roll_no: r.roll_no || r.rollNo || `STD-${r.student_id}`,
          student_name: r.student_name || r.studentName || `Student ${r.student_id}`,
          status: String(r.status).toLowerCase() === 'present' || r.status === true || String(r.status) === '1' ? 'Present' : 'Absent',
          remarks: r.remarks || ''
        }))
        setAllStudentsList(mappedFromHistory)
        setRosterLoading(false)
        return
      }

      // 3. Fallback to Class Roster from Teacher Console: GET /api/v1/teacher/console/students/class/{classId}/roster
      const rosterRes = await getTeacherClassRoster(Number(selectedClassId))
      const payload = rosterRes.data || rosterRes
      const rosterList = Array.isArray(payload) ? payload : (payload.students || payload.roster || payload.studentList || [])

      if (Array.isArray(rosterList)) {
        setCurrentHeaderId(null)
        const mappedRoster: TeacherStudentAttendanceRecord[] = rosterList.map((s: any, idx: number) => ({
          student_id: Number(s.studentId || s.id || s.student_id || idx + 1),
          roll_no: s.rollNo || s.roll_no || `STD-${selectedClassId}0${idx + 1}`,
          student_name: s.studentName || s.student_name || s.fullName || s.name || `Student ${idx + 1}`,
          gender: s.gender || 'Male',
          status: 'Pending',
          remarks: ''
        }))
        setAllStudentsList(mappedRoster)
      }
    } catch (err: any) {
      console.error('Error fetching roster/attendance:', err)
      setStatusMessage({ type: 'error', text: err.message || 'Failed to load student roster' })
    } finally {
      setRosterLoading(false)
    }
  }

  const handleLoadData = async () => {
    setHasLoadedData(true)
    await loadRosterAndAttendance()
  }

  // Sequential filter selection handlers
  const handleAcademicYearSelect = (ayId: string | number) => {
    setSelectedAcademicYearId(ayId)
    setSelectedClassId('')
    setSelectedSubjectId('')
    setHasLoadedData(false)
    setAllStudentsList([])
  }

  const handleClassSelect = (classId: string | number) => {
    setSelectedClassId(classId)
    setSelectedSubjectId('')
    setHasLoadedData(false)
    setAllStudentsList([])
  }

  const handleSubjectSelect = (subjectId: string | number) => {
    setSelectedSubjectId(subjectId)
    setHasLoadedData(false)
    setAllStudentsList([])
  }

  const handleDateSelect = (dateVal: string) => {
    setSelectedDate(dateVal)
    setHasLoadedData(false)
    setAllStudentsList([])
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setAppliedSearch(searchQuery)
  }

  // Row Inline Edit Handlers
  const startEditingRow = (student: TeacherStudentAttendanceRecord) => {
    if (!isSubjectTeacherForSelected) return
    setEditingStudentId(student.student_id)
    setEditRowStatus(student.status === 'Absent' ? 'Absent' : 'Present')
    setEditRowRemarks(student.remarks || '')
  }

  const saveEditingRow = async (studentId: number) => {
    if (!isSubjectTeacherForSelected) return

    setSavingAttendance(true)
    try {
      if (currentHeaderId) {
        try {
          await updateStudentAttendanceStatus({
            student_id: studentId,
            attendance_id: currentHeaderId,
            status: editRowStatus === 'Present',
            remarks: editRowRemarks
          })
          setStatusMessage({ type: 'success', text: 'Student status updated successfully!' })
        } catch (statusErr: any) {
          // If status endpoint returns 403 or fails, fall back to updateAttendance header update
          const recordsPayload = allStudentsList.map(s => {
            const isTarget = s.student_id === studentId
            const finalStatus = isTarget ? editRowStatus : (s.status === 'Absent' ? 'Absent' : 'Present')
            const finalRemarks = isTarget ? editRowRemarks : (s.remarks || '')
            return {
              student_id: s.student_id,
              status: finalStatus === 'Present',
              remarks: finalRemarks
            }
          })
          await updateAttendance(currentHeaderId, { records: recordsPayload })
          setStatusMessage({ type: 'success', text: 'Student status updated successfully!' })
        }
      } else {
        // If no attendance header exists yet, create the full attendance record with this student updated
        const recordsPayload = allStudentsList.map(s => {
          const isTarget = s.student_id === studentId
          const finalStatus = isTarget ? editRowStatus : (s.status === 'Absent' ? 'Absent' : 'Present')
          const finalRemarks = isTarget ? editRowRemarks : (s.remarks || '')
          return {
            student_id: s.student_id,
            status: finalStatus === 'Present',
            remarks: finalRemarks
          }
        })

        const newRes = await createAttendance({
          date: selectedDate,
          school_class_id: Number(selectedClassId),
          time_period_id: Number(selectedPeriodId),
          class_section_subject_id: selectedSubjectId ? Number(selectedSubjectId) : undefined,
          records: recordsPayload
        })

        if (newRes && (newRes.id || newRes.attendance_id)) {
          setCurrentHeaderId(newRes.id || newRes.attendance_id)
        }
        setStatusMessage({ type: 'success', text: 'Attendance record created and saved!' })
      }

      setAllStudentsList(prev => prev.map(s => {
        if (s.student_id === studentId) {
          return { ...s, status: editRowStatus, remarks: editRowRemarks }
        }
        return s
      }))
    } catch (err: any) {
      console.error('Error saving single student attendance:', err)
      setStatusMessage({ type: 'error', text: err.message || 'Failed to save student attendance' })
    } finally {
      setEditingStudentId(null)
      setSavingAttendance(false)
    }
  }

  const cancelEditingRow = () => {
    setEditingStudentId(null)
  }

  // Batch Edit Handlers
  const handleStartEditAll = () => {
    if (!isSubjectTeacherForSelected) return
    const initial: { [key: number]: { status: 'Present' | 'Absent'; remarks: string } } = {}
    allStudentsList.forEach(s => {
      initial[s.student_id] = { status: s.status === 'Absent' ? 'Absent' : 'Present', remarks: s.remarks || '' }
    })
    setBatchEdits(initial)
    setIsEditingAll(true)
  }

  // Save All Attendance Records (Handles create vs update cleanly)
  const handleSaveAllEdits = async () => {
    if (!selectedClassId || selectedClassId === 'All' || !isSubjectTeacherForSelected) return

    setSavingAttendance(true)
    setStatusMessage(null)

    const recordsPayload = allStudentsList.map(s => {
      const edit = batchEdits[s.student_id]
      const finalStatus = edit ? edit.status : (s.status === 'Absent' ? 'Absent' : 'Present')
      const finalRemarks = edit ? edit.remarks : (s.remarks || '')
      return {
        student_id: s.student_id,
        status: finalStatus === 'Present',
        remarks: finalRemarks
      }
    })

    try {
      if (currentHeaderId) {
        // If header ID exists, call update endpoint
        await updateAttendance(currentHeaderId, { records: recordsPayload })
      } else {
        // Otherwise, call record endpoint POST /api/v1/teacher/console/attendance/new
        try {
          const newRes = await createAttendance({
            date: selectedDate,
            school_class_id: Number(selectedClassId),
            time_period_id: Number(selectedPeriodId),
            class_section_subject_id: selectedSubjectId ? Number(selectedSubjectId) : undefined,
            records: recordsPayload
          })
          if (newRes && (newRes.id || newRes.attendance_id)) {
            setCurrentHeaderId(newRes.id || newRes.attendance_id)
          }
        } catch (createErr: any) {
          const errMsg = createErr.message || ''
          // Handle 'already recorded' scenario by looking up history item
          if (errMsg.toLowerCase().includes('already recorded')) {
            const history = await getAttendanceHistory(selectedClassId, selectedDate)
            if (history && history.length > 0) {
              const matched = history.find(h => Number(h.time_period_id) === Number(selectedPeriodId))
              if (matched && matched.id) {
                setCurrentHeaderId(matched.id)
                await updateAttendance(matched.id, { records: recordsPayload })
              } else {
                throw createErr
              }
            } else {
              throw createErr
            }
          } else {
            throw createErr
          }
        }
      }

      // Update local component list to reflect saved status
      setAllStudentsList(prev => prev.map(s => {
        const edit = batchEdits[s.student_id]
        if (edit) {
          return {
            ...s,
            status: edit.status,
            remarks: edit.remarks
          }
        }
        return {
          ...s,
          status: s.status === 'Pending' ? 'Present' : s.status
        }
      }))

      setIsEditingAll(false)
      setStatusMessage({ type: 'success', text: 'Attendance saved successfully to database!' })
      loadOverviewData()
    } catch (err: any) {
      console.error('Error saving attendance:', err)
      setStatusMessage({ type: 'error', text: err.message || 'Failed to save attendance' })
    } finally {
      setSavingAttendance(false)
    }
  }

  const handleCancelAllEdits = () => {
    setIsEditingAll(false)
    setBatchEdits({})
  }

  const markAllStatus = (status: 'Present' | 'Absent') => {
    if (!isSubjectTeacherForSelected) return
    setBatchEdits(prev => {
      const updated = { ...prev }
      allStudentsList.forEach(s => {
        updated[s.student_id] = { status, remarks: updated[s.student_id]?.remarks || s.remarks || '' }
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
  const absentCount = allStudentsList.filter(s => (isEditingAll ? batchEdits[s.student_id]?.status : s.status) === 'Absent').length
  const attendancePercentage = totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 0

  const selectedClassName = classList.find(c => c.id === Number(selectedClassId))?.name || 'Selected Class'

  return (
    <div className="manage-attendance-container">
      {/* 1. TOP KPI METRIC CARDS */}
      {activeTab === 'overview' ? (
        <div className="attendance-stats-cards" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' }}>
          <div className="stat-card" style={{ background: '#ffffff', padding: '20px 24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(95, 53, 104, 0.1)', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Users size={22} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, lineHeight: 1.2 }}>Total Classes</span>
              <span style={{ fontSize: '24px', fontWeight: 700, color: '#1e293b', lineHeight: 1.1 }}>
                {overviewData ? (overviewData.classes?.length || classList.length) : classList.length}
              </span>
            </div>
          </div>

          <div className="stat-card" style={{ background: '#ffffff', padding: '20px 24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <UserCheck size={22} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, lineHeight: 1.2 }}>Average Attendance</span>
              <span style={{ fontSize: '24px', fontWeight: 700, color: '#10b981', lineHeight: 1.1 }}>
                {overviewData ? `${Math.round(overviewData.attendance_percentage || 0)}%` : '0%'}
              </span>
            </div>
          </div>

          <div className="stat-card" style={{ background: '#ffffff', padding: '20px 24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <UserX size={22} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, lineHeight: 1.2 }}>Total Absentees Today</span>
              <span style={{ fontSize: '24px', fontWeight: 700, color: '#ef4444', lineHeight: 1.1 }}>
                {overviewData ? (overviewData.absent_today || 0) : 0}
              </span>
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

      {/* 2. NAVIGATION TABS */}
      <div className="attendance-nav-tabs" style={{ display: 'flex', gap: '12px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '20px' }}>
        <button 
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
          style={{
            padding: '10px 20px',
            borderRadius: '8px',
            border: activeTab === 'overview' ? 'none' : '1px solid #e2e8f0',
            background: activeTab === 'overview' ? '#5F3568' : '#ffffff',
            color: activeTab === 'overview' ? '#ffffff' : '#64748b',
            fontWeight: 600,
            fontSize: '14px',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          Daily Overview Summary
        </button>

        <button 
          className={`tab-btn ${activeTab === 'record' ? 'active' : ''}`}
          onClick={() => setActiveTab('record')}
          style={{
            padding: '10px 20px',
            borderRadius: '8px',
            border: activeTab === 'record' ? 'none' : '1px solid #e2e8f0',
            background: activeTab === 'record' ? '#5F3568' : '#ffffff',
            color: activeTab === 'record' ? '#ffffff' : '#64748b',
            fontWeight: 600,
            fontSize: '14px',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          Mark / Update Class Attendance
        </button>
      </div>

      {/* 3. FILTERS & CONTROLS TOOLBAR (SINGLE ROW LAYOUT) */}
      <div className="attendance-toolbar" style={{ background: '#ffffff', padding: '18px 24px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '24px' }}>
        {activeTab === 'overview' ? (
          /* Overview Tab Order: Academic Year -> Class -> Date -> Load Data (Single Row) */
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '16px', flexWrap: 'nowrap', width: '100%', overflowX: 'auto' }}>
            {/* 1. Academic Year */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '160px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Academic Year</label>
              <select 
                value={selectedAcademicYearId}
                onChange={(e) => setSelectedAcademicYearId(e.target.value)}
                style={{ padding: '8.5px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px', color: '#1e293b', background: '#fff', width: '100%' }}
              >
                {academicYears.map(ay => (
                  <option key={ay.id} value={ay.id}>{ay.title}</option>
                ))}
              </select>
            </div>

            {/* 2. Class */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '160px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Class</label>
              <select 
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                style={{ padding: '8.5px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px', color: '#1e293b', background: '#fff', width: '100%' }}
              >
                <option value="All">All Classes</option>
                {classList.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* 3. Subject */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '160px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Subject</label>
              <select 
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                style={{ padding: '8.5px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px', color: '#1e293b', background: '#fff', width: '100%' }}
              >
                {subjectList.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            {/* 4. Date */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '160px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Select Date</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input 
                  type="date" 
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  style={{ padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px', color: '#1e293b', fontWeight: 500, width: '100%' }}
                />
                <Calendar size={16} style={{ position: 'absolute', left: '12px', color: '#5F3568' }} />
              </div>
            </div>

            {/* 4. Load Data Button */}
            <div style={{ display: 'flex', alignItems: 'flex-end', marginLeft: 'auto' }}>
              <button 
                onClick={loadOverviewData}
                disabled={overviewLoading}
                style={{
                  padding: '9px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  background: '#5F3568',
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: '13.5px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  whiteSpace: 'nowrap'
                }}
              >
                {overviewLoading ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : null}
                <span>Load Data</span>
              </button>
            </div>
          </div>
        ) : (
          /* Mark/Update Tab Order: Academic Year -> Class -> Subject -> Date -> Load Data (Sequential Selection Flow) */
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '14px', flexWrap: 'nowrap', width: '100%', overflowX: 'auto' }}>
            {/* 1. Academic Year */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '150px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>Academic Year</label>
              <select 
                value={selectedAcademicYearId}
                onChange={(e) => handleAcademicYearSelect(e.target.value)}
                style={{ padding: '8.5px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', color: '#1e293b', background: '#fff', width: '100%' }}
              >
                {academicYears.map(ay => (
                  <option key={ay.id} value={ay.id}>{ay.title}</option>
                ))}
              </select>
            </div>

            {/* 2. Class (Disabled until Academic Year is selected) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '140px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: !selectedAcademicYearId ? '#94a3b8' : '#475569' }}>Class</label>
              <select 
                value={selectedClassId}
                disabled={!selectedAcademicYearId}
                onChange={(e) => handleClassSelect(e.target.value)}
                style={{ 
                  padding: '8.5px 10px', 
                  borderRadius: '8px', 
                  border: '1px solid #cbd5e1', 
                  fontSize: '13px', 
                  color: !selectedClassId ? '#94a3b8' : '#1e293b', 
                  background: !selectedAcademicYearId ? '#f8fafc' : '#fff', 
                  cursor: !selectedAcademicYearId ? 'not-allowed' : 'pointer', 
                  width: '100%' 
                }}
              >
                <option value="">Select Class</option>
                {classList.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* 3. Subject (Disabled until Class is selected) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '150px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: (!selectedClassId || selectedClassId === 'All') ? '#94a3b8' : '#475569' }}>Subject</label>
              <select 
                value={selectedSubjectId}
                disabled={!selectedClassId || selectedClassId === 'All'}
                onChange={(e) => handleSubjectSelect(e.target.value)}
                style={{ 
                  padding: '8.5px 10px', 
                  borderRadius: '8px', 
                  border: '1px solid #cbd5e1', 
                  fontSize: '13px', 
                  color: !selectedSubjectId ? '#94a3b8' : '#1e293b', 
                  background: (!selectedClassId || selectedClassId === 'All') ? '#f8fafc' : '#fff', 
                  cursor: (!selectedClassId || selectedClassId === 'All') ? 'not-allowed' : 'pointer', 
                  width: '100%' 
                }}
              >
                <option value="">Select Subject</option>
                {subjectList.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            {/* 4. Date (Disabled until Subject is selected) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '150px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: (!selectedSubjectId || selectedSubjectId === 'All') ? '#94a3b8' : '#475569' }}>Select Date</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input 
                  type="date" 
                  value={selectedDate}
                  disabled={!selectedSubjectId || selectedSubjectId === 'All'}
                  onChange={(e) => handleDateSelect(e.target.value)}
                  style={{ 
                    padding: '8px 10px 8px 32px', 
                    borderRadius: '8px', 
                    border: '1px solid #cbd5e1', 
                    fontSize: '13px', 
                    color: (!selectedSubjectId || selectedSubjectId === 'All') ? '#94a3b8' : '#1e293b', 
                    fontWeight: 500, 
                    background: (!selectedSubjectId || selectedSubjectId === 'All') ? '#f8fafc' : '#fff', 
                    cursor: (!selectedSubjectId || selectedSubjectId === 'All') ? 'not-allowed' : 'pointer', 
                    width: '100%' 
                  }}
                />
                <Calendar size={15} style={{ position: 'absolute', left: '10px', color: (!selectedSubjectId || selectedSubjectId === 'All') ? '#94a3b8' : '#5F3568' }} />
              </div>
            </div>

            {/* 5. Load Data Button with Buffering Feedback */}
            <div style={{ display: 'flex', alignItems: 'flex-end', marginLeft: 'auto' }}>
              <button 
                onClick={handleLoadData}
                disabled={rosterLoading || !selectedAcademicYearId || !selectedClassId || selectedClassId === 'All' || !selectedSubjectId || selectedSubjectId === 'All' || !selectedDate}
                style={{
                  padding: '9px 22px',
                  borderRadius: '8px',
                  border: 'none',
                  background: (rosterLoading || !selectedAcademicYearId || !selectedClassId || selectedClassId === 'All' || !selectedSubjectId || selectedSubjectId === 'All' || !selectedDate) ? '#cbd5e1' : '#5F3568',
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: '13.5px',
                  cursor: (rosterLoading || !selectedAcademicYearId || !selectedClassId || selectedClassId === 'All' || !selectedSubjectId || selectedSubjectId === 'All' || !selectedDate) ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  whiteSpace: 'nowrap',
                  boxShadow: rosterLoading ? 'none' : '0 2px 6px rgba(95, 53, 104, 0.2)',
                  transition: 'all 0.2s ease'
                }}
              >
                {rosterLoading ? (
                  <>
                    <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} />
                    <span>Loading Data...</span>
                  </>
                ) : (
                  <span>Load Data</span>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 4. TAB CONTENTS */}
      {activeTab === 'overview' ? (
        /* TAB 1: DAILY OVERVIEW SUMMARY TABLE (Clickable Row) */
        <div className="users-table-wrapper">
          {overviewLoading ? (
            <div style={{ textAlign: 'center', padding: '48px', color: '#64748b' }}>
              <Loader2 size={32} style={{ animation: 'spin 1s linear infinite', color: '#5F3568', marginBottom: '12px' }} />
              <p>Fetching attendance overview...</p>
            </div>
          ) : (
            <table className="users-table">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>Class Name</th>
                  <th style={{ textAlign: 'center' }}>Total Students</th>
                  <th style={{ textAlign: 'center' }}>Present Today</th>
                  <th style={{ textAlign: 'center' }}>Absent Today</th>
                  <th style={{ textAlign: 'center' }}>Attendance Rate</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {overviewData && overviewData.classes && overviewData.classes.length > 0 ? (
                  overviewData.classes.map(c => (
                    <tr 
                      key={c.class_id}
                      className="clickable-class-row"
                      onClick={() => {
                        setSelectedClassId(c.class_id)
                        setHasLoadedData(false)
                        setAllStudentsList([])
                        setActiveTab('record')
                      }}
                      title="Click anywhere on row to view/mark attendance for this class"
                      style={{ cursor: 'pointer' }}
                    >
                      <td style={{ textAlign: 'left', fontWeight: 600, color: '#5F3568' }}>
                        {c.class_name}
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 600, color: '#475569' }}>
                        {c.total_students}
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 600, color: '#10b981' }}>
                        {c.present_count}
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 600, color: '#ef4444' }}>
                        {c.absent_count}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                          <div style={{ width: '80px', height: '8px', background: '#f1f5f9', borderRadius: '4px', overflow: 'hidden' }}>
                            <div style={{ width: `${c.attendance_percentage}%`, height: '100%', background: c.attendance_percentage >= 90 ? '#10b981' : (c.attendance_percentage >= 75 ? '#f59e0b' : '#ef4444') }} />
                          </div>
                          <span style={{ fontSize: '13px', fontWeight: 600, color: c.attendance_percentage >= 90 ? '#10b981' : (c.attendance_percentage >= 75 ? '#f59e0b' : '#ef4444') }}>
                            {c.attendance_percentage}%
                          </span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedClassId(c.class_id)
                            setHasLoadedData(false)
                            setAllStudentsList([])
                            setActiveTab('record')
                          }}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '6px',
                            border: '1px solid #5F3568',
                            background: 'rgba(95,53,104,0.06)',
                            color: '#5F3568',
                            fontWeight: 600,
                            fontSize: '12.5px',
                            cursor: 'pointer'
                          }}
                        >
                          Mark / View
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                      No class attendance records available for {selectedDate}.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        /* TAB 2: MARK / UPDATE CLASS ATTENDANCE TABLE */
        <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px' }}>
          {/* Permission Notice Banner if not assigned Subject Teacher */}
          {!isSubjectTeacherForSelected && (
            <div style={{ padding: '10px 14px', borderRadius: '8px', background: '#fffbe6', border: '1px solid #ffe58f', color: '#d48806', fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <Lock size={16} />
              <span>Read Only View: You can view attendance for this subject/period, but only the assigned Subject Teacher can mark or update records.</span>
            </div>
          )}

          {/* Table Header Controls */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
            <form onSubmit={handleSearchSubmit} style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, maxWidth: '640px' }}>
              <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
                <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input 
                  type="text" 
                  placeholder="Search student by name or roll no..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />
              </div>
              <button type="submit" style={{ padding: '8px 14px', borderRadius: '8px', border: 'none', background: '#5F3568', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                Search
              </button>

              {/* Period Dropdown next to Search field and Search button */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: '220px' }}>
                <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#475569', whiteSpace: 'nowrap' }}>Period:</span>
                <select 
                  value={selectedPeriodId}
                  onChange={(e) => setSelectedPeriodId(Number(e.target.value))}
                  style={{ padding: '7.5px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', color: '#1e293b', background: '#fff', width: '100%' }}
                >
                  {periodList.length === 0 ? (
                    <option value={0}>No Period Scheduled</option>
                  ) : (
                    periodList.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))
                  )}
                </select>
              </div>
            </form>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {isEditingAll ? (
                <>
                  <button 
                    onClick={() => markAllStatus('Present')}
                    disabled={!isSubjectTeacherForSelected}
                    style={{ padding: '7px 12px', borderRadius: '6px', border: '1px solid #10b981', background: 'rgba(16,185,129,0.1)', color: '#10b981', fontWeight: 600, fontSize: '12.5px', cursor: isSubjectTeacherForSelected ? 'pointer' : 'not-allowed' }}
                  >
                    Mark All Present
                  </button>
                  <button 
                    onClick={() => markAllStatus('Absent')}
                    disabled={!isSubjectTeacherForSelected}
                    style={{ padding: '7px 12px', borderRadius: '6px', border: '1px solid #ef4444', background: 'rgba(239,68,68,0.1)', color: '#ef4444', fontWeight: 600, fontSize: '12.5px', cursor: isSubjectTeacherForSelected ? 'pointer' : 'not-allowed' }}
                  >
                    Mark All Absent
                  </button>
                  <button 
                    onClick={handleSaveAllEdits}
                    disabled={savingAttendance || !isSubjectTeacherForSelected}
                    style={{ padding: '7px 14px', borderRadius: '6px', border: 'none', background: isSubjectTeacherForSelected ? '#10b981' : '#cbd5e1', color: '#fff', fontWeight: 600, fontSize: '12.5px', cursor: isSubjectTeacherForSelected ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    {savingAttendance ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Save size={14} />}
                    <span>Save All</span>
                  </button>
                  <button 
                    onClick={handleCancelAllEdits}
                    style={{ padding: '7px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#f8fafc', color: '#64748b', fontWeight: 600, fontSize: '12.5px', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button 
                  onClick={handleStartEditAll}
                  disabled={!isSubjectTeacherForSelected}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: isSubjectTeacherForSelected ? '1px solid #5F3568' : '1px solid #cbd5e1',
                    background: isSubjectTeacherForSelected ? 'rgba(95,53,104,0.06)' : '#f8fafc',
                    color: isSubjectTeacherForSelected ? '#5F3568' : '#94a3b8',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor: isSubjectTeacherForSelected ? 'pointer' : 'not-allowed',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                  title={isSubjectTeacherForSelected ? 'Batch edit student attendance' : 'Only assigned subject teacher can edit attendance'}
                >
                  <Edit3 size={15} />
                  <span>Batch Edit / Mark Attendance</span>
                </button>
              )}
            </div>
          </div>

          {/* STATUS TOAST / ALERT MESSAGE (Placed directly below buttons row & above student table) */}
          {statusMessage && (
            <div style={{
              padding: '12px 18px',
              borderRadius: '8px',
              marginTop: '12px',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '13.5px',
              fontWeight: 600,
              background: statusMessage.type === 'success' ? '#dcfce7' : '#fee2e2',
              color: statusMessage.type === 'success' ? '#15803d' : '#b91c1c',
              border: `1px solid ${statusMessage.type === 'success' ? '#bbf7d0' : '#fca5a5'}`
            }}>
              {statusMessage.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {/* NO PERIOD SCHEDULED WARNING BANNER (Placed below Search Controls & Period Dropdown) */}
          {periodList.length === 0 && selectedClassId && selectedClassId !== 'All' && selectedSubjectId ? (
            <div style={{
              padding: '16px 20px',
              borderRadius: '10px',
              marginTop: '10px',
              marginBottom: '10px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              fontSize: '14px',
              fontWeight: 600,
              background: '#fffbe6',
              color: '#d48806',
              border: '1px solid #ffe58f'
            }}>
              <AlertCircle size={20} style={{ flexShrink: 0 }} />
              <span>No period scheduled for this subject on this day. Please check the timetable or choose a different date.</span>
            </div>
          ) : (
            /* Student Attendance List Table */
            <div className="users-table-wrapper">
            {rosterLoading ? (
              <div style={{ textAlign: 'center', padding: '64px 24px', background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <Loader2 size={36} style={{ animation: 'spin 1s linear infinite', color: '#5F3568', marginBottom: '14px' }} />
                <h4 style={{ margin: '0 0 6px 0', fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>
                  Loading Class Attendance Session...
                </h4>
                <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b' }}>
                  Fetching student roster and attendance session records from database...
                </p>
              </div>
            ) : !hasLoadedData ? (
              <div style={{ textAlign: 'center', padding: '56px 24px', background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <Calendar size={36} style={{ color: '#5F3568', marginBottom: '12px', opacity: 0.8 }} />
                <h4 style={{ margin: '0 0 6px 0', fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>
                  Ready to Load Attendance Session
                </h4>
                <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b' }}>
                  Please select your Academic Year, Class, Subject, and Date above, then click <strong>"Load Data"</strong> to view or update attendance.
                </p>
              </div>
            ) : (
              <table className="users-table">
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left' }}>Student Name</th>
                    <th style={{ textAlign: 'left' }}>Roll / ID No</th>
                    <th style={{ textAlign: 'center' }}>Attendance Status</th>
                    <th style={{ textAlign: 'left' }}>Remarks</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.length > 0 ? (
                    filteredStudents.map(student => {
                      const isEditing = editingStudentId === student.student_id
                      const currentStatus = isEditingAll 
                        ? (batchEdits[student.student_id]?.status || (student.status === 'Absent' ? 'Absent' : 'Present')) 
                        : (isEditing ? editRowStatus : student.status)

                      const currentRemarks = isEditingAll
                        ? (batchEdits[student.student_id]?.remarks ?? student.remarks ?? '')
                        : (isEditing ? editRowRemarks : (student.remarks || ''))

                      return (
                        <tr key={student.student_id}>
                          <td style={{ textAlign: 'left' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#5F3568', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '13px' }}>
                                {student.student_name ? student.student_name.charAt(0) : 'S'}
                              </div>
                              <span style={{ fontWeight: 600, color: '#1e293b', fontSize: '13.5px' }}>
                                {student.student_name}
                              </span>
                            </div>
                          </td>
                          <td style={{ textAlign: 'left', fontWeight: 600, color: '#64748b', fontSize: '13px' }}>
                            {student.roll_no}
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            {isEditingAll || isEditing ? (
                              <div style={{ display: 'inline-flex', gap: '6px', background: '#f1f5f9', padding: '3px', borderRadius: '8px' }}>
                                <button
                                  type="button"
                                  disabled={!isSubjectTeacherForSelected}
                                  onClick={() => {
                                    if (isEditingAll) {
                                      setBatchEdits(prev => ({
                                        ...prev,
                                        [student.student_id]: { status: 'Present', remarks: currentRemarks }
                                      }))
                                    } else {
                                      setEditRowStatus('Present')
                                    }
                                  }}
                                  style={{
                                    padding: '4px 12px',
                                    borderRadius: '6px',
                                    border: 'none',
                                    background: currentStatus === 'Present' ? '#10b981' : 'transparent',
                                    color: currentStatus === 'Present' ? '#ffffff' : '#64748b',
                                    fontWeight: 600,
                                    fontSize: '12px',
                                    cursor: isSubjectTeacherForSelected ? 'pointer' : 'not-allowed'
                                  }}
                                >
                                  Present
                                </button>
                                <button
                                  type="button"
                                  disabled={!isSubjectTeacherForSelected}
                                  onClick={() => {
                                    if (isEditingAll) {
                                      setBatchEdits(prev => ({
                                        ...prev,
                                        [student.student_id]: { status: 'Absent', remarks: currentRemarks }
                                      }))
                                    } else {
                                      setEditRowStatus('Absent')
                                    }
                                  }}
                                  style={{
                                    padding: '4px 12px',
                                    borderRadius: '6px',
                                    border: 'none',
                                    background: currentStatus === 'Absent' ? '#ef4444' : 'transparent',
                                    color: currentStatus === 'Absent' ? '#ffffff' : '#64748b',
                                    fontWeight: 600,
                                    fontSize: '12px',
                                    cursor: isSubjectTeacherForSelected ? 'pointer' : 'not-allowed'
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
                                background: currentStatus === 'Present' ? 'rgba(16, 185, 129, 0.1)' : (currentStatus === 'Absent' ? 'rgba(239, 68, 68, 0.1)' : '#fef3c7'),
                                color: currentStatus === 'Present' ? '#10b981' : (currentStatus === 'Absent' ? '#ef4444' : '#b45309')
                              }}>
                                {currentStatus}
                              </span>
                            )}
                          </td>
                          <td style={{ textAlign: 'left' }}>
                            {isEditingAll ? (
                              <input 
                                type="text"
                                value={currentRemarks}
                                disabled={!isSubjectTeacherForSelected}
                                onChange={(e) => {
                                  const val = e.target.value
                                  setBatchEdits(prev => ({
                                    ...prev,
                                    [student.student_id]: { status: currentStatus as 'Present' | 'Absent', remarks: val }
                                  }))
                                }}
                                placeholder="Add remarks..."
                                style={{ width: '90%', padding: '4px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12.5px' }}
                              />
                            ) : isEditing ? (
                              <input 
                                type="text"
                                value={editRowRemarks}
                                disabled={!isSubjectTeacherForSelected}
                                onChange={(e) => setEditRowRemarks(e.target.value)}
                                placeholder="Add remarks..."
                                style={{ width: '90%', padding: '4px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12.5px' }}
                              />
                            ) : (
                              <span style={{ fontSize: '13px', color: currentRemarks ? '#334155' : '#94a3b8', fontStyle: currentRemarks ? 'normal' : 'italic' }}>
                                {currentRemarks || 'No remarks'}
                              </span>
                            )}
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            {!isEditingAll && (
                              isEditing ? (
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px' }}>
                                  <button onClick={() => saveEditingRow(student.student_id)} style={{ background: '#10b981', color: '#fff', border: 'none', borderRadius: '4px', padding: '4px 8px', cursor: 'pointer' }}>
                                    <Check size={14} />
                                  </button>
                                  <button onClick={cancelEditingRow} style={{ background: '#cbd5e1', color: '#334155', border: 'none', borderRadius: '4px', padding: '4px 8px', cursor: 'pointer' }}>
                                    <X size={14} />
                                  </button>
                                </div>
                              ) : (
                                isSubjectTeacherForSelected ? (
                                  <button onClick={() => startEditingRow(student)} style={{ background: 'none', border: 'none', color: '#5F3568', cursor: 'pointer', padding: '4px' }} title="Edit Student Attendance">
                                    <Edit3 size={15} />
                                  </button>
                                ) : (
                                  <span style={{ fontSize: '12px', color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: '4px' }} title="Only assigned subject teacher can edit">
                                    <Lock size={13} /> View Only
                                  </span>
                                )
                              )
                            )}
                          </td>
                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                        No students found for {selectedClassName}.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
          )}
        </div>
      )}
    </div>
  )
}
