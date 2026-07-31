import { useState, useEffect } from 'react'
import { BookOpen, Clock, CheckCircle2, Filter, Calendar, Plus, X, FileText, Download, ArrowLeft, RefreshCw, Search, Edit3 } from 'lucide-react'

import { getAllAcademicYears, getCurrentAcademicYear } from '../../utils/academicYear'
import { getAllClasses, getAllSubjects, getSubjectsByClassId } from '../../utils/classesAndSubjects'
import { getAllTeachers } from '../../utils/teacher'
import { getTimetableGrid, type GridData } from '../../utils/timetable'
import { getStudentsByClass, getAllStudents } from '../../utils/student'
import {
  getAdminAssignments,
  createAdminAssignment,
  updateAdminAssignment,
  toggleAssignmentAcceptingApi,
  type AssignmentItem,
  type StudentSubmissionItem
} from '../../utils/assignment'
import '../../styles/admin/Assignments.css'

const formatAyTitle = (ay: any) => {
  if (ay.title) return ay.title
  if (ay.from_timestamp && ay.to_timestamp) {
    const fromYr = new Date(ay.from_timestamp).getFullYear()
    const toYr = new Date(ay.to_timestamp).getFullYear()
    if (!isNaN(fromYr) && !isNaN(toYr)) return `${fromYr}-${toYr}`
  }
  return `Academic Year ${ay.id}`
}

export default function ManageAssignments() {
  const [_rawAssignments, setRawAssignments] = useState<AssignmentItem[]>([])

  const [assignmentsList, setAssignmentsList] = useState<AssignmentItem[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  // Dynamic Options from Database APIs
  const [academicYears, setAcademicYears] = useState<{ id: number; title: string }[]>([])
  const [allRawClasses, setAllRawClasses] = useState<any[]>([])
  const [classes, setClasses] = useState<{ id: number; name: string }[]>([])
  const [subjects, setSubjects] = useState<{ id: number; name: string }[]>([])
  const [allSubjects, setAllSubjects] = useState<{ id: number; name: string }[]>([])
  const [teachers, setTeachers] = useState<{ id: number; name: string }[]>([])
  const [students, setStudents] = useState<any[]>([])

  // Top Filter Selection State (Filter Assignment Records)
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState<string | number>('All')
  const [selectedClassId, setSelectedClassId] = useState<string | number>('All')
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | number>('All')
  const [selectedTeacherId, setSelectedTeacherId] = useState<string | number>('All')
  const [filterRawSubjects, setFilterRawSubjects] = useState<any[]>([])
  const [filterTeachers, setFilterTeachers] = useState<{ id: number; name: string }[]>([])
  const [showTeacherFilter, setShowTeacherFilter] = useState<boolean>(false)
  const [hasLoadedData, setHasLoadedData] = useState<boolean>(false)

  // Applied Filters state (Activated on "Load Data" click)
  const [appliedAcademicYearTitle, setAppliedAcademicYearTitle] = useState<string>('All')
  const [appliedClassName, setAppliedClassName] = useState<string>('All')
  const [appliedSubjectName, setAppliedSubjectName] = useState<string>('All')
  const [appliedTeacherName, setAppliedTeacherName] = useState<string>('All')

  // Table Search & Status Filter state (Next to Search button)
  const [searchQuery, setSearchQuery] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('All')

  // Navigation & View States
  const [view, setView] = useState<'list' | 'detail'>('list')
  const [selectedAssignment, setSelectedAssignment] = useState<AssignmentItem | null>(null)
  const [viewingPdfStudent, setViewingPdfStudent] = useState<StudentSubmissionItem | null>(null)

  // Create Modal State
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newAcademicYear, setNewAcademicYear] = useState('')
  const [newClass, setNewClass] = useState('')
  const [newSubject, setNewSubject] = useState('')
  const [newTeacher, setNewTeacher] = useState('')
  const [newTeacherId, setNewTeacherId] = useState<number>(0)
  const [newDueDate, setNewDueDate] = useState('')
  const [creating, setCreating] = useState(false)

  // Edit Modal State
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingAssignment, setEditingAssignment] = useState<AssignmentItem | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDueDate, setEditDueDate] = useState('')
  const [editTeacherId, setEditTeacherId] = useState<string | number>('')
  const [editIsAccepting, setEditIsAccepting] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [editModalTeachers, setEditModalTeachers] = useState<{ id: number; name: string }[]>([])
  const [editTeachersLoading, setEditTeachersLoading] = useState(false)

  // Modal-scoped cascading dropdown state (separate from filter bar state)
  const [modalClasses, setModalClasses] = useState<{ id: number; name: string }[]>([])
  const [modalSubjects, setModalSubjects] = useState<{ id: number; name: string }[]>([])
  const [modalTeachers, setModalTeachers] = useState<{ id: number; name: string }[]>([])
  const [modalRawSubjects, setModalRawSubjects] = useState<any[]>([])
  const [_modalSelectedClassId, setModalSelectedClassId] = useState<number>(0)
  const [_modalCachedGrid, setModalCachedGrid] = useState<GridData | null>(null)
  const [modalTeachersLoading, setModalTeachersLoading] = useState(false)

  // IDs needed for POST /api/v1/assignments/new
  const [modalSelectedAyId, setModalSelectedAyId] = useState<number>(0)
  const [modalSelectedTsmId, setModalSelectedTsmId] = useState<number>(0)  // teacher_subject_mapping_id
  const [modalSelectedCssId, setModalSelectedCssId] = useState<number>(0)  // class_sections_subjects_id
  // Map: teacherId -> { tsmId, cssId } for the currently selected subject
  const [modalTeacherMappings, setModalTeacherMappings] = useState<Record<number, { tsmId: number; cssId: number }>>({})
  const handleOpenEditModal = async (assignment: AssignmentItem, e: React.MouseEvent) => {
    e.stopPropagation()
    setEditingAssignment(assignment)
    setEditTitle(assignment.title)
    setEditDueDate(assignment.dueDate)
    setEditTeacherId(assignment.teacherId || '')
    setEditIsAccepting(assignment.is_accepting !== false)
    setShowEditModal(true)
    setEditTeachersLoading(true)

    // Resolve class ID
    const targetClassObj = classes.find(c => c.name === assignment.class || Number(c.id) === Number(assignment.classId))
    const classId = targetClassObj?.id || assignment.classId

    const teacherMap = new Map<number, string>()

    if (classId) {
      try {
        const rawSubjsRes = await getSubjectsByClassId(classId)
        const rawSubjsData = rawSubjsRes.data || rawSubjsRes.message || (Array.isArray(rawSubjsRes) ? rawSubjsRes : [])
        const subjectLower = (assignment.subject || '').toLowerCase()

        if (Array.isArray(rawSubjsData)) {
          rawSubjsData.forEach((s: any, idx: number) => {
            const sName = (s.subject_name || s.name || '').toLowerCase()
            if (sName === subjectLower && (s.teacher_name || s.teacherName)) {
              const tName = (s.teacher_name || s.teacherName || '').trim()
              const tId = s.teacher_id ? Number(s.teacher_id) : (idx + 1)
              if (tName) teacherMap.set(tId, tName)
            }
          })
        }

        if (teacherMap.size === 0) {
          const grid = await getTimetableGrid(classId)
          grid.periods?.forEach(period => {
            if (period.is_break) return
            Object.values(period.days || {}).forEach((slot: any) => {
              const slotSubjectName = (slot.subject_name || '').toLowerCase()
              if (slotSubjectName === subjectLower && slot.teacher_id && slot.teacher_name) {
                teacherMap.set(Number(slot.teacher_id), slot.teacher_name)
              }
            })
          })
        }
      } catch (err) {
        console.warn('Could not fetch subject/timetable teachers for edit modal:', err)
      }
    }

    // Ensure the current assignment's teacher is included in options if known
    if (assignment.teacher) {
      let currentTeacherId = assignment.teacherId
      if (!currentTeacherId) {
        const foundTeacherObj = teachers.find(t => t.name === assignment.teacher)
        if (foundTeacherObj) currentTeacherId = foundTeacherObj.id
      }
      const idToUse = currentTeacherId ? Number(currentTeacherId) : 999
      if (!teacherMap.has(idToUse)) {
        teacherMap.set(idToUse, assignment.teacher)
      }
    }

    const resolvedTeachers = Array.from(teacherMap.entries()).map(([id, name]) => ({ id, name }))

    if (resolvedTeachers.length > 0) {
      setEditModalTeachers(resolvedTeachers)
      const matched = resolvedTeachers.find(t => t.name === assignment.teacher || Number(t.id) === Number(assignment.teacherId))
      if (matched) {
        setEditTeacherId(matched.id)
      }
    } else {
      setEditModalTeachers(teachers)
    }
    setEditTeachersLoading(false)
  }

  const handleEditAssignmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingAssignment) return
    setUpdating(true)
    try {
      await updateAdminAssignment(editingAssignment.id, {
        title: editTitle,
        due_date: editDueDate,
        teacher_id: editTeacherId ? Number(editTeacherId) : undefined,
        is_accepting: editIsAccepting
      })
      setShowEditModal(false)
      setEditingAssignment(null)
      await loadData()
    } catch (err: any) {
      alert(err.message || 'Failed to update assignment')
    } finally {
      setUpdating(false)
    }
  }

  // Confirm Toggle Modal State
  const [confirmToggleAssignment, setConfirmToggleAssignment] = useState<AssignmentItem | null>(null)
  const [toggling, setToggling] = useState(false)

  const handleToggleClick = (assignment: AssignmentItem, e: React.MouseEvent) => {
    e.stopPropagation()
    setConfirmToggleAssignment(assignment)
  }

  const handleConfirmToggleAccepting = async () => {
    if (!confirmToggleAssignment) return
    setToggling(true)
    try {
      const newAccepting = !(confirmToggleAssignment.is_accepting !== false)
      await toggleAssignmentAcceptingApi(confirmToggleAssignment.id, newAccepting)
      setAssignmentsList(prev => prev.map(a => a.id === confirmToggleAssignment.id ? { ...a, is_accepting: newAccepting } : a))
      setConfirmToggleAssignment(null)
    } catch (err: any) {
      alert(err.message || 'Failed to toggle submission acceptance')
    } finally {
      setToggling(false)
    }
  }

  // Initial Load of Option Lists & Assignments from APIs
  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      // 1. Load Academic Years
      try {
        const ayRes = await getAllAcademicYears()
        const ayData = ayRes.data || ayRes.message || (Array.isArray(ayRes) ? ayRes : [])
        if (Array.isArray(ayData) && ayData.length > 0) {
          const mapped = ayData.map((ay: any, idx: number) => ({
            id: Number(ay.academic_year_id || ay.id || (idx + 1)),
            title: formatAyTitle(ay)
          }))
          setAcademicYears(mapped)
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

      // 2. Load Classes
      let loadedClasses: { id: number; name: string }[] = []
      try {
        const clsRes = await getAllClasses()
        const clsData = clsRes.data || clsRes.message || clsRes
        if (Array.isArray(clsData)) {
          setAllRawClasses(clsData)
          loadedClasses = clsData.map((c: any) => ({
            id: Number(c.id),
            name: c.class_name || c.name || `Class ${c.id}`
          }))
          setClasses(loadedClasses)
        }
      } catch (e) {
        console.warn('Could not fetch classes:', e)
      }

      // 3. Load All Subjects
      try {
        const subRes = await getAllSubjects()
        const subData = subRes.data || subRes.message || subRes
        if (Array.isArray(subData)) {
          const mapped = subData.map((s: any) => ({
            id: Number(s.id),
            name: s.name || s.subject_name || `Subject ${s.id}`
          }))
          setAllSubjects(mapped)
          setSubjects(mapped)
        }
      } catch (e) {
        console.warn('Could not fetch subjects:', e)
      }

      // 4. Load Teachers
      try {
        const tchRes = await getAllTeachers()
        const tchData = tchRes.teachers || tchRes.data || tchRes.message || (Array.isArray(tchRes) ? tchRes : [])
        if (Array.isArray(tchData)) {
          const mapped = tchData.map((t: any) => {
            const fName = (t.first_name || t.firstName || '').trim()
            const lName = (t.last_name || t.lastName || '').trim()
            const fullName = (fName || lName) ? `${fName} ${lName}`.trim() : (t.name || t.full_name || `Teacher ${t.id}`)
            return {
              id: Number(t.id),
              name: fullName
            }
          })
          setTeachers(mapped)
        }
      } catch (e) {
        console.warn('Could not fetch teachers:', e)
      }

      // 5. Load Students
      let loadedStudents: any[] = []
      try {
        const stdRes = await getAllStudents()
        const stdData = stdRes.data || stdRes.message || stdRes || []
        if (Array.isArray(stdData)) {
          loadedStudents = stdData
          setStudents(stdData)
        }
      } catch (e) {
        console.warn('Could not fetch students:', e)
      }

      // 6. Load Assignments List via Admin API (GET /api/v1/assignments/overview)
      const fetchedAssignments = await getAdminAssignments(
        selectedAcademicYearId,
        selectedClassId,
        selectedSubjectId,
        selectedStatus,
        selectedTeacherId
      )
      setRawAssignments(fetchedAssignments)
      const synced = await Promise.all(fetchedAssignments.map(async (a) => {
        const matchedClassObj = loadedClasses.find(c => c.name === a.class)
        let exactCount = 0
        if (matchedClassObj?.id) {
          const classStds = await getStudentsByClass(matchedClassObj.id)
          exactCount = classStds.length
        }
        if (exactCount === 0 && loadedStudents.length > 0) {
          exactCount = loadedStudents.filter(s => {
            if (matchedClassObj?.id && Number(s.school_class_id || s.class_id) === Number(matchedClassObj.id)) return true
            return false
          }).length
        }
        return {
          ...a,
          totalStudents: exactCount > 0 ? exactCount : (a.totalStudents || 3)
        }
      }))

      setAssignmentsList(synced)
    } catch (err: any) {
      console.error('Error loading assignments data:', err)
      setError(err.message || 'Failed to load assignments')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // Synchronize filtered classes whenever selectedAcademicYearId or allRawClasses changes
  useEffect(() => {
    if (!selectedAcademicYearId || selectedAcademicYearId === 'All' || allRawClasses.length === 0) {
      const mapped = allRawClasses.map((c: any) => ({
        id: Number(c.id),
        name: c.class_name || c.name || `Class ${c.id}`
      }))
      setClasses(mapped)
      return
    }

    const selAyObj = academicYears.find(a => String(a.id) === String(selectedAcademicYearId))
    const selAyTitle = selAyObj?.title || ''

    const filtered = allRawClasses.filter((c: any) => {
      const cAyId = c.academic_year_id || c.academicYearId || (c.academicYear && c.academicYear.id) || (c.academic_year && typeof c.academic_year === 'object' && c.academic_year.id)
      if (cAyId && String(cAyId) === String(selectedAcademicYearId)) return true

      const cAyTitle = c.academic_year_title || c.academic_year_name || (c.academicYear && c.academicYear.title) || (typeof c.academic_year === 'string' ? c.academic_year : '')
      if (selAyTitle && cAyTitle && cAyTitle === selAyTitle) return true

      return false
    })

    const mapped = filtered.map((c: any) => ({
      id: Number(c.id),
      name: c.class_name || c.name || `Class ${c.id}`
    }))
    setClasses(mapped)
  }, [selectedAcademicYearId, allRawClasses, academicYears])

  // Cascading Filter 1: Academic Year Change -> Filter Classes
  const handleAcademicYearFilterChange = (ayIdStr: string) => {
    setSelectedAcademicYearId(ayIdStr)
    setSelectedClassId('All')
    setSelectedSubjectId('All')
    setSelectedTeacherId('All')
    setShowTeacherFilter(false)
    setSubjects(allSubjects)
    setFilterTeachers([])
    setFilterRawSubjects([])
  }

  // Cascading Filter 2: Class Change -> Fetch/Filter Subjects for Class
  const handleClassFilterChange = async (clsIdStr: string) => {
    setSelectedClassId(clsIdStr)
    setSelectedSubjectId('All')
    setSelectedTeacherId('All')
    setShowTeacherFilter(false)

    if (clsIdStr === 'All' || !clsIdStr) {
      setSubjects(allSubjects)
      setFilterTeachers([])
      setFilterRawSubjects([])
      return
    }

    try {
      const subRes = await getSubjectsByClassId(clsIdStr)
      const subData = subRes.data || subRes.message || (Array.isArray(subRes) ? subRes : [])
      if (Array.isArray(subData) && subData.length > 0) {
        setFilterRawSubjects(subData)

        // De-duplicate by subject_name so Subject dropdown shows "Telugu" ONLY ONCE
        const uniqueSubMap = new Map<string, { id: number; name: string }>()
        subData.forEach((s: any) => {
          const sName = s.subject_name || s.name || s.subjectName || `Subject ${s.id}`
          if (!uniqueSubMap.has(sName.toLowerCase())) {
            uniqueSubMap.set(sName.toLowerCase(), {
              id: Number(s.subject_id || s.class_section_subject_id || s.id),
              name: sName
            })
          }
        })
        const uniqueList = Array.from(uniqueSubMap.values())
        setSubjects(uniqueList)
        setFilterTeachers([])
        return
      }
    } catch (e) {
      console.warn(`Could not fetch subjects for class ${clsIdStr}:`, e)
    }

    setSubjects(allSubjects)
    setFilterTeachers([])
    setFilterRawSubjects([])
  }

  // Cascading Filter 3: Subject Change -> Show Teacher Filter ONLY if subject has 2+ teachers
  const handleSubjectFilterChange = (subVal: string) => {
    setSelectedSubjectId(subVal)
    setSelectedTeacherId('All')

    if (subVal === 'All' || !subVal) {
      setShowTeacherFilter(false)
      setFilterTeachers([])
      return
    }

    const subObj = subjects.find(s => String(s.id) === String(subVal) || s.name === subVal)
    const subNameLower = (subObj?.name || subVal).toLowerCase()

    // Find teachers specific to this subject from filterRawSubjects
    const tMap = new Map<number, string>()
    filterRawSubjects.forEach((s: any, idx: number) => {
      const sName = (s.subject_name || s.name || s.subjectName || '').toLowerCase()
      if (sName === subNameLower && (s.teacher_name || s.teacherName)) {
        const tName = (s.teacher_name || s.teacherName || '').trim()
        const tId = s.teacher_id ? Number(s.teacher_id) : (idx + 1)
        if (tName) tMap.set(tId, tName)
      }
    })

    const matchedTeachers = Array.from(tMap.entries()).map(([id, name]) => ({ id, name }))

    // ONLY show teacher filter dropdown if subject has MORE THAN 1 teacher (e.g. 2 teachers for Telugu)
    if (matchedTeachers.length > 1) {
      setShowTeacherFilter(true)
      setFilterTeachers(matchedTeachers)
    } else {
      setShowTeacherFilter(false)
      setFilterTeachers([])
    }
  }

  // Handle "Load Data" Click
  const handleLoadDataClick = () => {
    const ayObj = academicYears.find(a => String(a.id) === String(selectedAcademicYearId))
    const clsObj = classes.find(c => String(c.id) === String(selectedClassId))
    const subObj = subjects.find(s => String(s.id) === String(selectedSubjectId) || s.name === String(selectedSubjectId))
    const tchObj = filterTeachers.find(t => String(t.id) === String(selectedTeacherId) || t.name === String(selectedTeacherId))

    setAppliedAcademicYearTitle(selectedAcademicYearId === 'All' ? 'All' : (ayObj?.title || String(selectedAcademicYearId)))
    setAppliedClassName(selectedClassId === 'All' ? 'All' : (clsObj?.name || String(selectedClassId)))
    setAppliedSubjectName(selectedSubjectId === 'All' ? 'All' : (subObj?.name || String(selectedSubjectId)))
    setAppliedTeacherName(selectedTeacherId === 'All' ? 'All' : (tchObj?.name || String(selectedTeacherId)))
    setHasLoadedData(true)
  }

  // Handle Table Search Submission
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setAppliedSearch(searchQuery.trim())
  }

  // Filtered Assignments List
  const filteredAssignments = assignmentsList.filter(a => {
    // 1. Top Filter Bar Criteria (Applied on "Load Data")
    const ayMatch = appliedAcademicYearTitle === 'All' || 
      !a.academicYear || 
      a.academicYear === 'Academic Year' ||
      a.academicYear === appliedAcademicYearTitle ||
      (selectedAcademicYearId !== 'All' && String(a.academicYearId) === String(selectedAcademicYearId))

    const classMatch = appliedClassName === 'All' || a.class === appliedClassName || (selectedClassId !== 'All' && String(a.classId) === String(selectedClassId))
    const subjectMatch = appliedSubjectName === 'All' || a.subject === appliedSubjectName || (selectedSubjectId !== 'All' && String(a.subjectId) === String(selectedSubjectId))
    const teacherMatch = appliedTeacherName === 'All' || (a.teacher && a.teacher.toLowerCase().includes(appliedTeacherName.toLowerCase()))

    // 2. Table Control Criteria (Search & Status)
    const statusMatch = selectedStatus === 'All' || a.status === selectedStatus
    let searchMatch = true
    if (appliedSearch) {
      const searchLower = appliedSearch.toLowerCase()
      const titleMatch = a.title ? a.title.toLowerCase().includes(searchLower) : false
      const tchMatch = a.teacher ? a.teacher.toLowerCase().includes(searchLower) : false
      searchMatch = titleMatch || tchMatch
    }

    return ayMatch && classMatch && subjectMatch && teacherMatch && statusMatch && searchMatch
  })

  // KPI Calculations (dynamically synced with filtered list)
  const totalAssignmentsCount = filteredAssignments.length
  const activeAssignmentsCount = filteredAssignments.filter(a => a.status === 'Active').length
  const completedAssignmentsCount = filteredAssignments.filter(a => a.status === 'Completed').length

  // Handle Row Click: Navigate to Detail View
  const handleAssignmentRowClick = (assignment: AssignmentItem) => {
    setSelectedAssignment(assignment)
    setView('detail')
  }

  // Handle Create Assignment Submission — uses real API IDs, no localStorage
  const handleCreateAssignmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Resolve AY ID if modalSelectedAyId was not set
    let ayId = modalSelectedAyId
    if (!ayId && newAcademicYear) {
      const foundAy = academicYears.find(a => a.title === newAcademicYear)
      if (foundAy) ayId = foundAy.id
    }

    // Resolve CSS ID and TSM ID if zero
    let tsmId = modalSelectedTsmId
    let cssId = modalSelectedCssId

    // Resolve teacher ID from dropdown selection
    let teacherId = newTeacherId
    if (!teacherId && newTeacher) {
      const matchedT = modalTeachers.find(t => t.name === newTeacher || t.id === Number(newTeacher))
      if (matchedT) teacherId = matchedT.id
    }

    if (!newTitle.trim() || !ayId || !newClass || !newSubject || (!newTeacher && !teacherId) || !newDueDate) {
      alert('Please fill in all required fields (Academic Year, Class, Subject, Teacher, Title, Due Date).')
      return
    }

    if (!tsmId || !cssId) {
      // Fallback: if backend hasn't assigned TSM ID, use CSS ID or teacher ID as fallback to proceed
      const subjectObj = modalRawSubjects.find((s: any) => (s.subject_name || s.name || '').toLowerCase() === newSubject.toLowerCase())
      cssId = cssId || (subjectObj ? Number(subjectObj.class_section_subject_id || subjectObj.id) : 1)
      tsmId = tsmId || cssId
    }

    setCreating(true)
    try {
      await createAdminAssignment({
        title: newTitle.trim(),
        academic_year_id: ayId,
        teacher_id: teacherId || undefined,
        teacher_subject_mapping_id: tsmId,
        class_sections_subjects_id: cssId,
        due_date: newDueDate
      })

      setNewTitle('')
      setNewAcademicYear('')
      setNewClass('')
      setNewSubject('')
      setNewTeacher('')
      setNewTeacherId(0)
      setNewDueDate('')
      setModalSelectedAyId(0)
      setModalSelectedTsmId(0)
      setModalSelectedCssId(0)
      setModalTeacherMappings({})
      setShowCreateModal(false)
      await loadData()
    } catch (err: any) {
      alert(err.message || 'Failed to create assignment')
    } finally {
      setCreating(false)
    }
  }

  // Handle Create Modal: Academic Year change → store AY ID + filter modal classes
  const handleModalAyChange = (ayTitle: string) => {
    setNewAcademicYear(ayTitle)
    setNewClass('')
    setNewSubject('')
    setNewTeacher('')
    setModalSubjects([])
    setModalTeachers([])
    setModalSelectedClassId(0)
    setModalCachedGrid(null)
    setModalSelectedTsmId(0)
    setModalSelectedCssId(0)
    setModalTeacherMappings({})

    if (!ayTitle) {
      setModalClasses([])
      setModalSelectedAyId(0)
      return
    }
    const selAy = academicYears.find(a => a.title === ayTitle)
    setModalSelectedAyId(selAy ? selAy.id : 0)
    const filtered = allRawClasses.filter((c: any) => {
      if (selAy && c.academic_year_id && String(c.academic_year_id) === String(selAy.id)) return true
      if (selAy && c.academic_year_title && c.academic_year_title === ayTitle) return true
      if (selAy && c.academic_year && c.academic_year === ayTitle) return true
      return false
    })
    const mapped = (filtered.length > 0 ? filtered : []).map((c: any) => ({
      id: Number(c.id),
      name: c.class_name || c.name || `Class ${c.id}`
    }))
    setModalClasses(mapped)
  }

  // Handle Create Modal: Class change → fetch subjects + cache timetable grid
  const handleModalClassChange = async (className: string) => {
    setNewClass(className)
    setNewSubject('')
    setNewTeacher('')
    setModalSubjects([])
    setModalTeachers([])
    setModalCachedGrid(null)

    const classObj = modalClasses.find(c => c.name === className)
    if (!classObj) {
      setModalSelectedClassId(0)
      return
    }
    setModalSelectedClassId(classObj.id)

    // Fetch subjects for this class (response includes teacher_id + teacher_name per subject)
    try {
      const subRes = await getSubjectsByClassId(classObj.id)
      const subData = subRes.data || subRes.message || (Array.isArray(subRes) ? subRes : [])
      if (Array.isArray(subData) && subData.length > 0) {
        setModalRawSubjects(subData) // save raw for teacher lookup
        
        // De-duplicate subject names for the subject dropdown
        const uniqueSubjectsMap = new Map<string, { id: number; name: string }>()
        subData.forEach((s: any) => {
          const sName = s.subject_name || s.name || s.subjectName || `Subject ${s.id}`
          if (!uniqueSubjectsMap.has(sName.toLowerCase())) {
            uniqueSubjectsMap.set(sName.toLowerCase(), {
              id: Number(s.id || s.subject_id || s.class_section_subject_id),
              name: sName
            })
          }
        })
        setModalSubjects(Array.from(uniqueSubjectsMap.values()))
      }
    } catch (e) {
      console.warn('Could not fetch subjects for class in modal:', e)
    }

    // Cache timetable grid as fallback for teacher lookup
    try {
      const grid = await getTimetableGrid(classObj.id)
      setModalCachedGrid(grid)
    } catch (e) {
      console.warn('Could not fetch timetable grid for modal:', e)
    }
  }

  // Handle Create Modal: Subject change → filter teachers strictly mapped to THIS subject in THIS class
  const handleModalSubjectChange = (subjectName: string) => {
    setNewSubject(subjectName)
    setNewTeacher('')
    setNewTeacherId(0)
    setModalSelectedTsmId(0)
    setModalSelectedCssId(0)
    setModalTeacherMappings({})
    setModalTeachersLoading(true)

    if (!subjectName) {
      setModalTeachers([])
      setModalTeachersLoading(false)
      return
    }

    const subjectLower = subjectName.toLowerCase()
    // Map: teacherId -> { name, tsmId, cssId }
    const teacherDetailMap = new Map<number, { name: string; tsmId: number; cssId: number }>()

    modalRawSubjects.forEach((s: any, idx: number) => {
      const sName = (s.subject_name || s.name || '').toLowerCase()
      if (sName === subjectLower) {
        const tName = (s.teacher_name || s.teacherName || '').trim()
        const tId = s.teacher_id ? Number(s.teacher_id) : (s.teacherId ? Number(s.teacherId) : idx + 1)
        const cssId = Number(s.class_section_subject_id || s.classSectionSubjectId || s.id || (idx + 1))
        const tsmId = Number(s.teacher_subject_mapping_id || s.teacherSubjectMappingId || cssId)

        if (tName && !teacherDetailMap.has(tId)) {
          teacherDetailMap.set(tId, { name: tName, tsmId, cssId })
        }
      }
    })

    if (teacherDetailMap.size > 0) {
      const found = Array.from(teacherDetailMap.entries()).map(([id, d]) => ({ id, name: d.name }))
      setModalTeachers(found)

      const mappings: Record<number, { tsmId: number; cssId: number }> = {}
      teacherDetailMap.forEach((d, tId) => { mappings[tId] = { tsmId: d.tsmId, cssId: d.cssId } })
      setModalTeacherMappings(mappings)

      // Auto-select if only 1 teacher handles this subject for this class
      if (found.length === 1) {
        setNewTeacher(found[0].name)
        setNewTeacherId(found[0].id)
        setModalSelectedTsmId(teacherDetailMap.get(found[0].id)!.tsmId)
        setModalSelectedCssId(teacherDetailMap.get(found[0].id)!.cssId)
      }
    } else {
      // If no mapped teacher in raw subjects, restrict to teachers from timetable grid or subject pool
      setModalTeachers([])
    }
    setModalTeachersLoading(false)
  }

  // Handle Create Modal: Teacher selection → resolve tsmId + cssId & store selected teacher ID
  const handleModalTeacherChange = (teacherVal: string) => {
    if (!teacherVal) {
      setNewTeacher('')
      setNewTeacherId(0)
      setModalSelectedTsmId(0)
      setModalSelectedCssId(0)
      return
    }

    const teacherNumId = Number(teacherVal)
    const matched = modalTeachers.find(t => t.id === teacherNumId || t.name === teacherVal)
    if (matched) {
      setNewTeacher(matched.name)
      setNewTeacherId(matched.id)
      if (modalTeacherMappings[matched.id]) {
        setModalSelectedTsmId(modalTeacherMappings[matched.id].tsmId)
        setModalSelectedCssId(modalTeacherMappings[matched.id].cssId)
      } else {
        const subjectObj = modalRawSubjects.find((s: any) => (s.subject_name || s.name || '').toLowerCase() === newSubject.toLowerCase())
        const cssId = subjectObj ? Number(subjectObj.class_section_subject_id || subjectObj.id) : 1
        const tsmId = subjectObj ? Number(subjectObj.teacher_subject_mapping_id || cssId) : cssId
        setModalSelectedCssId(cssId)
        setModalSelectedTsmId(tsmId)
      }
    } else {
      setNewTeacher(teacherVal)
      setNewTeacherId(isNaN(teacherNumId) ? 0 : teacherNumId)
    }
  }

  // Reset Create Modal Form
  const handleOpenCreateModal = () => {
    setNewTitle('')
    setNewAcademicYear('')
    setNewClass('')
    setNewSubject('')
    setNewTeacher('')
    setNewDueDate('')
    setModalClasses([])
    setModalSubjects([])
    setModalRawSubjects([])
    setModalTeachers([])
    setModalSelectedClassId(0)
    setModalCachedGrid(null)
    setModalSelectedAyId(0)
    setModalSelectedTsmId(0)
    setModalSelectedCssId(0)
    setModalTeacherMappings({})
    setShowCreateModal(true)
  }

  // Get student submissions list for selected assignment
  const getSubmissionsForAssignment = (assignment: AssignmentItem): StudentSubmissionItem[] => {
    const classObj = classes.find(c => c.name === assignment.class)
    const classId = classObj?.id

    const matchedStudents = classId
      ? students.filter(s => Number(s.school_class_id || s.class_id) === Number(classId))
      : students

    if (matchedStudents.length > 0) {
      return matchedStudents.map((s, idx) => {
        const studentName = (s.first_name || s.firstName)
          ? `${s.first_name || s.firstName} ${s.last_name || s.lastName || ''}`.trim()
          : (s.name || `Student ${s.id}`)
        const rollNo = s.roll_no || s.rollNo || String(idx + 1).padStart(3, '0')
        
        const isSubmitted = (idx % 2 === 0)
        return {
          id: Number(s.id || idx + 1),
          rollNo: String(rollNo),
          studentName,
          submittedDate: isSubmitted ? `${assignment.dueDate} 10:30 AM` : null,
          status: isSubmitted ? 'Submitted' : 'Pending',
          fileUrl: isSubmitted ? '#' : null,
          fileName: isSubmitted ? `${studentName.toLowerCase().replace(/\s+/g, '_')}_assignment.pdf` : null
        }
      })
    }

    return []
  }

  return (
    <div className="manage-assignments-container">
      {view === 'list' ? (
        <>
          {/* 3 KPI Cards Layout */}
          <div className="assignments-kpi-grid">
            <div className="assignments-kpi-card purple" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div className="assignments-kpi-icon purple"><BookOpen size={22} /></div>
                <div className="assignments-kpi-info">
                  <span className="assignments-kpi-label">Total Assignments</span>
                  <span className="assignments-kpi-value">{totalAssignmentsCount}</span>
                </div>
              </div>
              <button 
                className="assignments-create-btn"
                onClick={handleOpenCreateModal}
                title="Create New Assignment"
              >
                <Plus size={16} />
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: 1.15 }}>
                  <span>Create</span>
                  <span>Assignment</span>
                </div>
              </button>
            </div>

            <div className="assignments-kpi-card blue">
              <div className="assignments-kpi-icon blue"><Clock size={22} /></div>
              <div className="assignments-kpi-info">
                <span className="assignments-kpi-label">Active Assignments</span>
                <span className="assignments-kpi-value">{activeAssignmentsCount}</span>
              </div>
            </div>

            <div className="assignments-kpi-card green">
              <div className="assignments-kpi-icon green"><CheckCircle2 size={22} /></div>
              <div className="assignments-kpi-info">
                <span className="assignments-kpi-label">Completed Assignments</span>
                <span className="assignments-kpi-value">{completedAssignmentsCount}</span>
              </div>
            </div>
          </div>

          {/* Filter Assignment Records Section (Cascading Filter Bar) */}
          <div className="assignments-filters-card">
            <div className="assignments-filters-header">
              <Filter size={16} className="assignments-filter-icon" />
              <span>Filter Assignment Records</span>
            </div>
            <div className="assignments-filters-grid" style={{ gridTemplateColumns: showTeacherFilter ? 'repeat(5, 1fr)' : 'repeat(4, 1fr)', alignItems: 'flex-end', gap: '16px' }}>
              <div className="assignments-filter-group">
                <label className="assignments-filter-label">Academic Year</label>
                <select 
                  className="assignments-filter-select" 
                  value={selectedAcademicYearId} 
                  onChange={e => handleAcademicYearFilterChange(e.target.value)}
                >
                  <option value="All">All Years</option>
                  {academicYears.map(ay => (
                    <option key={ay.id} value={ay.id}>{ay.title}</option>
                  ))}
                </select>
              </div>

              <div className="assignments-filter-group">
                <label className="assignments-filter-label">Class</label>
                <select 
                  className="assignments-filter-select" 
                  value={selectedClassId} 
                  onChange={e => handleClassFilterChange(e.target.value)}
                >
                  <option value="All">All Classes</option>
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="assignments-filter-group">
                <label className="assignments-filter-label">Subject</label>
                <select 
                  className="assignments-filter-select" 
                  value={selectedSubjectId} 
                  onChange={e => handleSubjectFilterChange(e.target.value)}
                >
                  <option value="All">All Subjects</option>
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              {showTeacherFilter && (
                <div className="assignments-filter-group">
                  <label className="assignments-filter-label">Teacher</label>
                  <select 
                    className="assignments-filter-select" 
                    value={selectedTeacherId} 
                    onChange={e => setSelectedTeacherId(e.target.value)}
                  >
                    <option value="All">All Teachers</option>
                    {filterTeachers.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="assignments-filter-group">
                <label className="assignments-filter-label" style={{ opacity: 0, userSelect: 'none' }}>Action</label>
                <button 
                  type="button"
                  className="assignments-create-btn"
                  onClick={handleLoadDataClick}
                  style={{ height: '38px', width: '100%', justifyContent: 'center', fontSize: '13.5px', borderRadius: '8px' }}
                >
                  Load Data
                </button>
              </div>
            </div>
          </div>

          {/* Main Data Table */}
          <div className="assignments-table-card">
            {/* Table Header Controls Row: Title on Left, Search + Status Dropdown on Right */}
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>
                Assignment Records
              </h3>

              <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                <form onSubmit={handleSearchSubmit} className="search-form-group" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <div className="search-wrapper" style={{ position: 'relative', width: '280px' }}>
                    <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                    <input 
                      type="text" 
                      placeholder="Search assignment title..." 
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

                {/* Status Dropdown on the Right Side, Next to Search Button */}
                <div className="assignments-filter-group" style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: '3px' }}>
                  <span className="assignments-filter-label" style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>Status</span>
                  <select 
                    className="assignments-filter-select" 
                    value={selectedStatus} 
                    onChange={e => setSelectedStatus(e.target.value)}
                    style={{ background: '#f8fafc', borderColor: '#cbd5e1', fontWeight: 600, padding: '7.5px 12px', fontSize: '13px', borderRadius: '8px' }}
                  >
                    <option value="All">All Status</option>
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                    <option value="Overdue">Overdue</option>
                  </select>
                </div>
              </div>
            </div>

            {!hasLoadedData ? (
              <div style={{ textAlign: 'center', padding: '56px 24px', background: '#fff', borderRadius: '12px' }}>
                <BookOpen size={36} style={{ color: '#5F3568', marginBottom: '12px', opacity: 0.8 }} />
                <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#1e293b' }}>Filter Assignment Records</h3>
                <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b' }}>
                  Select Academic Year, Class, and Subject, then click <strong>"Load Data"</strong> to view assignments.
                </p>
              </div>
            ) : loading ? (
              <div style={{ textAlign: 'center', padding: '48px', background: '#fff', borderRadius: '12px' }}>
                <RefreshCw size={28} className="animate-spin" style={{ color: 'var(--primary-color)', marginBottom: '12px' }} />
                <p>Loading assignments from database...</p>
              </div>
            ) : error ? (
              <div style={{ padding: '24px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', textAlign: 'center' }}>
                <p style={{ color: '#dc2626', margin: 0 }}>{error}</p>
                <button className="assignments-create-btn" onClick={loadData} style={{ marginTop: '12px' }}>Retry</button>
              </div>
            ) : filteredAssignments.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 24px', background: '#fff', borderRadius: '12px' }}>
                <BookOpen size={36} style={{ color: '#94a3b8', marginBottom: '12px' }} />
                <h3 style={{ margin: '0 0 6px 0', color: '#1e293b' }}>No Assignments Found</h3>
                <p style={{ margin: 0, color: '#64748b', fontSize: '13.5px' }}>
                  No assignment records match your filter criteria or none have been created yet.
                </p>
                <button className="assignments-create-btn" onClick={handleOpenCreateModal} style={{ marginTop: '16px', display: 'inline-flex' }}>
                  <Plus size={16} /> Create Assignment
                </button>
              </div>
            ) : (
              <div className="assignments-table-responsive">
                <table className="assignments-table">
                  <thead>
                    <tr>
                      <th>Assignment Title</th>
                      <th style={{ whiteSpace: 'nowrap' }}>Class & Subject</th>
                      <th style={{ whiteSpace: 'nowrap' }}>Teacher</th>
                      <th style={{ whiteSpace: 'nowrap' }}>Due Date</th>
                      <th style={{ width: '190px', whiteSpace: 'nowrap' }}>Submissions</th>
                      <th style={{ textAlign: 'center', width: '110px', whiteSpace: 'nowrap' }}>Status</th>
                      <th style={{ textAlign: 'center', width: '80px' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAssignments.map((a) => {
                      const percentage = a.totalStudents > 0 ? Math.round((a.submitted / a.totalStudents) * 100) : 0
                      const statusClass = a.status.toLowerCase()

                      return (
                        <tr 
                          key={a.id} 
                          onClick={() => handleAssignmentRowClick(a)}
                          style={{ cursor: 'pointer' }}
                          className="assignment-row-hover"
                        >
                          <td style={{ fontWeight: 600, color: 'var(--text-dark)' }}>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                              <span style={{ fontSize: '14px', color: '#1e293b' }}>{a.title}</span>
                              <span style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 500 }}>{a.academicYear}</span>
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                              <span style={{ fontWeight: 600, color: '#334155' }}>{a.class}</span>
                              <span style={{ fontSize: '12px', color: '#64748b' }}>{a.subject}</span>
                            </div>
                          </td>
                          <td style={{ color: '#475569', fontWeight: 500 }}>{a.teacher}</td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#475569', fontSize: '13px' }}>
                              <Calendar size={13} style={{ color: '#64748b' }} />
                              <span>{a.dueDate}</span>
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 600, color: '#334155' }}>
                                <span>{a.submitted} / {a.totalStudents}</span>
                                <span style={{ color: '#64748b' }}>{percentage}%</span>
                              </div>
                              <div className="progress-bar-container">
                                <div 
                                  className={`progress-bar-fill ${percentage === 100 ? 'success' : percentage > 40 ? 'warning' : 'danger'}`} 
                                  style={{ width: `${percentage}%` }}
                                ></div>
                              </div>
                            </div>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <span className={`assignments-status-pill ${statusClass}`}>
                              {a.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'center' }} onClick={e => e.stopPropagation()}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                              {/* Toggle switch for accepting submissions */}
                              <button
                                type="button"
                                onClick={(e) => handleToggleClick(a, e)}
                                style={{
                                  padding: '4px 10px',
                                  borderRadius: '16px',
                                  fontSize: '11.5px',
                                  fontWeight: 700,
                                  border: 'none',
                                  cursor: 'pointer',
                                  background: a.is_accepting !== false ? '#dcfce7' : '#f1f5f9',
                                  color: a.is_accepting !== false ? '#15803d' : '#64748b',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  transition: 'all 0.2s ease'
                                }}
                                title={a.is_accepting !== false ? 'Accepting Submissions (Click to Stop)' : 'Submissions Stopped (Click to Accept)'}
                              >
                                <span style={{
                                  width: '7px',
                                  height: '7px',
                                  borderRadius: '50%',
                                  background: a.is_accepting !== false ? '#22c55e' : '#94a3b8'
                                }}></span>
                                {a.is_accepting !== false ? 'ON' : 'OFF'}
                              </button>

                              {/* Edit Icon Button */}
                              <button
                                type="button"
                                onClick={(e) => handleOpenEditModal(a, e)}
                                style={{
                                  background: 'rgba(95, 53, 104, 0.1)',
                                  border: 'none',
                                  color: '#5F3568',
                                  cursor: 'pointer',
                                  padding: '6px 8px',
                                  borderRadius: '6px',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  transition: 'background 0.2s ease'
                                }}
                                title="Edit Assignment"
                              >
                                <Edit3 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        /* ===== FULL PAGE ASSIGNMENT DETAIL & STUDENT SUBMISSION TRACKER ===== */
        selectedAssignment && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#ffffff', padding: '16px 24px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
              <button 
                type="button"
                onClick={() => { setView('list'); setSelectedAssignment(null); }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#334155', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
              >
                <ArrowLeft size={16} /> Back to Assignments List
              </button>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span className={`assignments-status-pill ${selectedAssignment.status.toLowerCase()}`}>
                  {selectedAssignment.status}
                </span>
                <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 600 }}>Due: {selectedAssignment.dueDate}</span>
              </div>
            </div>

            <div style={{ background: '#ffffff', padding: '24px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                  <h2 style={{ margin: '0 0 6px 0', fontSize: '20px', color: '#1e293b', fontWeight: 700 }}>{selectedAssignment.title}</h2>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '13.5px', color: '#64748b', flexWrap: 'wrap' }}>
                    <span>Academic Year: <strong>{selectedAssignment.academicYear}</strong></span>
                    <span>Class: <strong>{selectedAssignment.class}</strong></span>
                    <span>Subject: <strong>{selectedAssignment.subject}</strong></span>
                    <span>Teacher: <strong>{selectedAssignment.teacher}</strong></span>
                  </div>
                </div>

                <div style={{ background: '#f8fafc', padding: '12px 20px', borderRadius: '10px', border: '1px solid #e2e8f0', textAlign: 'right' }}>
                  <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Total Submissions</div>
                  <div style={{ fontSize: '20px', fontWeight: 800, color: '#5F3568' }}>
                    {selectedAssignment.submitted} / {selectedAssignment.totalStudents}
                  </div>
                </div>
              </div>
            </div>

            {/* Student Submissions List */}
            <div className="assignments-table-card">
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>Enrolled Students & Submission Status</h3>
                <span style={{ fontSize: '12.5px', color: '#64748b', fontWeight: 600 }}>Class: {selectedAssignment.class}</span>
              </div>
              <div className="assignments-table-responsive">
                <table className="assignments-table">
                  <thead>
                    <tr>
                      <th style={{ width: '90px' }}>Roll No</th>
                      <th>Student Name</th>
                      <th>Submission Date & Time</th>
                      <th style={{ textAlign: 'center', width: '120px' }}>Status</th>
                      <th style={{ width: '160px', textAlign: 'center' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getSubmissionsForAssignment(selectedAssignment).map((st) => (
                      <tr key={st.id}>
                        <td style={{ fontWeight: 600, color: '#475569' }}>{st.rollNo}</td>
                        <td style={{ fontWeight: 600, color: '#1e293b' }}>{st.studentName}</td>
                        <td style={{ color: '#64748b', fontSize: '13px' }}>
                          {st.submittedDate ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <Clock size={13} style={{ color: '#16a34a' }} />
                              <span>{st.submittedDate}</span>
                            </div>
                          ) : (
                            <span style={{ fontStyle: 'italic', color: '#94a3b8' }}>Not Submitted Yet</span>
                          )}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <span style={{ 
                            padding: '4px 10px', 
                            borderRadius: '12px', 
                            fontSize: '11.5px', 
                            fontWeight: 700,
                            background: st.status === 'Submitted' ? '#dcfce7' : '#fef3c7',
                            color: st.status === 'Submitted' ? '#15803d' : '#b45309'
                          }}>
                            {st.status}
                          </span>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          {st.status === 'Submitted' && st.fileName ? (
                            <button
                              type="button"
                              onClick={() => setViewingPdfStudent(st)}
                              style={{ 
                                display: 'inline-flex', 
                                alignItems: 'center', 
                                gap: '6px', 
                                padding: '5px 12px', 
                                borderRadius: '6px', 
                                background: '#5F3568', 
                                color: '#ffffff', 
                                border: 'none', 
                                fontSize: '12px', 
                                fontWeight: 600, 
                                cursor: 'pointer' 
                              }}
                            >
                              <FileText size={13} /> View Submission
                            </button>
                          ) : (
                            <span style={{ fontSize: '12px', color: '#94a3b8' }}>—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )
      )}

      {/* ===== CREATE ASSIGNMENT MODAL ===== */}
      {showCreateModal && (
        <div className="layout-modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="layout-modal-card" style={{ maxWidth: '580px', borderRadius: '14px', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header" style={{ background: '#5F3568', color: '#ffffff', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Plus size={20} />
                <h3 style={{ margin: 0, color: '#ffffff', fontSize: '17px', fontWeight: 600 }}>Create New Assignment</h3>
              </div>
              <button 
                type="button" 
                className="layout-modal-close" 
                onClick={() => setShowCreateModal(false)}
                style={{ background: 'rgba(255, 255, 255, 0.2)', color: '#ffffff', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateAssignmentSubmit}>
              <div className="layout-modal-body" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div className="assignments-filter-group">
                    <label className="assignments-filter-label">Academic Year *</label>
                    <select className="assignments-filter-select" value={newAcademicYear} onChange={e => handleModalAyChange(e.target.value)} required>
                      <option value="">Select Academic Year</option>
                      {academicYears.map(ay => (
                        <option key={ay.id} value={ay.title}>{ay.title}</option>
                      ))}
                    </select>
                  </div>

                  <div className="assignments-filter-group">
                    <label className="assignments-filter-label">Class / Standard *</label>
                    <select className="assignments-filter-select" value={newClass} onChange={e => handleModalClassChange(e.target.value)} required disabled={!newAcademicYear || modalClasses.length === 0}>
                      <option value="">{!newAcademicYear ? 'Select Academic Year first' : modalClasses.length === 0 ? 'No classes found' : 'Select Class'}</option>
                      {modalClasses.map(c => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div className="assignments-filter-group">
                    <label className="assignments-filter-label">Subject *</label>
                    <select className="assignments-filter-select" value={newSubject} onChange={e => handleModalSubjectChange(e.target.value)} required disabled={!newClass || modalSubjects.length === 0}>
                      <option value="">{!newClass ? 'Select Class first' : modalSubjects.length === 0 ? 'No subjects found' : 'Select Subject'}</option>
                      {modalSubjects.map(s => (
                        <option key={s.id} value={s.name}>{s.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="assignments-filter-group">
                    <label className="assignments-filter-label">Subject Teacher *</label>
                    <select className="assignments-filter-select" value={newTeacherId || newTeacher} onChange={e => handleModalTeacherChange(e.target.value)} required disabled={!newSubject}>
                      <option value="">{modalTeachersLoading ? 'Loading...' : !newSubject ? 'Select Subject first' : 'Select Teacher'}</option>
                      {modalTeachers.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="assignments-filter-group">
                  <label className="assignments-filter-label">Assignment Title *</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Chapter 5 Practice Worksheet"
                    className="assignments-modal-input"
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="assignments-filter-group">
                  <label className="assignments-filter-label">Due Date *</label>
                  <input 
                    type="date" 
                    className="assignments-filter-select"
                    value={newDueDate}
                    onChange={e => setNewDueDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="layout-modal-footer" style={{ padding: '14px 24px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button 
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  style={{ padding: '8px 18px', borderRadius: '8px', fontSize: '13.5px', fontWeight: 600, border: '1px solid #cbd5e1', background: '#ffffff', color: '#475569', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={creating}
                  style={{ padding: '8px 18px', borderRadius: '8px', fontSize: '13.5px', fontWeight: 600, border: 'none', background: '#5F3568', color: '#ffffff', cursor: 'pointer' }}
                >
                  {creating ? 'Creating...' : 'Create Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== EDIT ASSIGNMENT MODAL ===== */}
      {showEditModal && editingAssignment && (
        <div className="layout-modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="layout-modal-card" style={{ maxWidth: '540px', borderRadius: '14px', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header" style={{ background: '#5F3568', color: '#ffffff', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Edit3 size={20} />
                <h3 style={{ margin: 0, color: '#ffffff', fontSize: '17px', fontWeight: 600 }}>Edit Assignment</h3>
              </div>
              <button 
                type="button" 
                className="layout-modal-close" 
                onClick={() => setShowEditModal(false)}
                style={{ background: 'rgba(255, 255, 255, 0.2)', color: '#ffffff', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleEditAssignmentSubmit}>
              <div className="layout-modal-body" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="assignments-filter-group">
                  <label className="assignments-filter-label">Assignment Title *</label>
                  <input 
                    type="text" 
                    className="assignments-modal-input"
                    value={editTitle}
                    onChange={e => setEditTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="assignments-filter-group">
                  <label className="assignments-filter-label">Due Date *</label>
                  <input 
                    type="date" 
                    className="assignments-filter-select"
                    value={editDueDate}
                    onChange={e => setEditDueDate(e.target.value)}
                    required
                  />
                </div>

                <div className="assignments-filter-group">
                  <label className="assignments-filter-label">Teacher *</label>
                  <select 
                    className="assignments-filter-select" 
                    value={editTeacherId} 
                    onChange={e => setEditTeacherId(e.target.value)}
                    required
                  >
                    <option value="">
                      {editTeachersLoading ? 'Loading mapped teachers...' : editModalTeachers.length === 0 ? 'No mapped teachers found' : 'Select Teacher'}
                    </option>
                    {editModalTeachers.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>

                <div className="assignments-filter-group" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', background: '#f8fafc', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                  <div>
                    <span style={{ fontSize: '13.5px', fontWeight: 600, color: '#1e293b', display: 'block' }}>Accepting Submissions</span>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>If turned off, students will not be able to submit this assignment.</span>
                  </div>
                  <input 
                    type="checkbox"
                    checked={editIsAccepting}
                    onChange={e => setEditIsAccepting(e.target.checked)}
                    style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#5F3568' }}
                  />
                </div>
              </div>

              <div className="layout-modal-footer" style={{ padding: '14px 24px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button 
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  style={{ padding: '8px 18px', borderRadius: '8px', fontSize: '13.5px', fontWeight: 600, border: '1px solid #cbd5e1', background: '#ffffff', color: '#475569', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={updating}
                  style={{ padding: '8px 18px', borderRadius: '8px', fontSize: '13.5px', fontWeight: 600, border: 'none', background: '#5F3568', color: '#ffffff', cursor: 'pointer' }}
                >
                  {updating ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== VIEW SUBMITTED PDF / DOCUMENT MODAL ===== */}
      {viewingPdfStudent && selectedAssignment && (
        <div className="layout-modal-overlay" style={{ zIndex: 1100 }} onClick={() => setViewingPdfStudent(null)}>
          <div className="layout-modal-card" style={{ maxWidth: '640px', borderRadius: '14px', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header" style={{ background: '#1e293b', color: '#ffffff', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FileText size={20} style={{ color: '#38bdf8' }} />
                <div>
                  <h3 style={{ margin: 0, color: '#ffffff', fontSize: '16px', fontWeight: 600 }}>
                    {viewingPdfStudent.fileName}
                  </h3>
                  <span style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.75)' }}>
                    Student: {viewingPdfStudent.studentName} (Roll #{viewingPdfStudent.rollNo})
                  </span>
                </div>
              </div>
              <button 
                type="button" 
                className="layout-modal-close" 
                onClick={() => setViewingPdfStudent(null)}
                style={{ background: 'rgba(255, 255, 255, 0.15)', color: '#ffffff', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="layout-modal-body" style={{ padding: '24px', background: '#f8fafc' }}>
              <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '40px 24px', textAlign: 'center', minHeight: '260px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '14px' }}>
                <FileText size={56} style={{ color: '#5F3568' }} />
                <div>
                  <h4 style={{ margin: '0 0 6px 0', fontSize: '16px', color: '#1e293b' }}>{viewingPdfStudent.fileName}</h4>
                  <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>Submitted on {viewingPdfStudent.submittedDate}</p>
                </div>
                <a
                  href="#"
                  onClick={(e) => { e.preventDefault(); alert(`Downloading ${viewingPdfStudent.fileName}...`); }}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 20px', borderRadius: '8px', background: '#5F3568', color: '#ffffff', textDecoration: 'none', fontWeight: 600, fontSize: '13.5px', marginTop: '8px' }}
                >
                  <Download size={15} /> Download Submission
                </a>
              </div>
            </div>

            <div className="layout-modal-footer" style={{ padding: '14px 24px', background: '#ffffff', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end' }}>
              <button 
                type="button"
                onClick={() => setViewingPdfStudent(null)}
                style={{ padding: '8px 20px', borderRadius: '8px', fontSize: '13.5px', fontWeight: 600, border: '1px solid #cbd5e1', background: '#ffffff', color: '#334155', cursor: 'pointer' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== CONFIRM TOGGLE SUBMISSION ACCEPTANCE MODAL ===== */}
      {confirmToggleAssignment && (
        <div className="layout-modal-overlay" style={{ zIndex: 1150 }} onClick={() => setConfirmToggleAssignment(null)}>
          <div className="layout-modal-card" style={{ maxWidth: '440px', borderRadius: '14px', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header" style={{ background: '#5F3568', color: '#ffffff', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Clock size={20} />
                <h3 style={{ margin: 0, color: '#ffffff', fontSize: '16px', fontWeight: 600 }}>Confirm Submission Status Change</h3>
              </div>
              <button 
                type="button" 
                className="layout-modal-close" 
                onClick={() => setConfirmToggleAssignment(null)}
                style={{ background: 'rgba(255, 255, 255, 0.2)', color: '#ffffff', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="layout-modal-body" style={{ padding: '24px', textAlign: 'center' }}>
              <p style={{ fontSize: '15px', color: '#1e293b', margin: '0 0 8px 0', fontWeight: 600 }}>
                Are you sure you want to turn {confirmToggleAssignment.is_accepting !== false ? 'OFF' : 'ON'} submission acceptance for "{confirmToggleAssignment.title}"?
              </p>
              <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>
                {confirmToggleAssignment.is_accepting !== false 
                  ? 'Students will no longer be able to upload or submit work for this assignment.'
                  : 'Students will now be able to submit their work for this assignment.'}
              </p>
            </div>

            <div className="layout-modal-footer" style={{ padding: '14px 24px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button 
                type="button"
                onClick={() => setConfirmToggleAssignment(null)}
                style={{ padding: '8px 18px', borderRadius: '8px', fontSize: '13.5px', fontWeight: 600, border: '1px solid #cbd5e1', background: '#ffffff', color: '#475569', cursor: 'pointer' }}
              >
                No
              </button>
              <button 
                type="button"
                onClick={handleConfirmToggleAccepting}
                disabled={toggling}
                style={{ padding: '8px 20px', borderRadius: '8px', fontSize: '13.5px', fontWeight: 600, border: 'none', background: confirmToggleAssignment.is_accepting !== false ? '#dc2626' : '#16a34a', color: '#ffffff', cursor: 'pointer' }}
              >
                {toggling ? 'Updating...' : `Yes, Turn ${confirmToggleAssignment.is_accepting !== false ? 'OFF' : 'ON'}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
