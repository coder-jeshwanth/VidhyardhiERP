import React, { useState, useEffect } from 'react'
import { 
  Search, 
  Plus, 
  Edit2, 
  Trash2,
  X, 
  Users, 
  UserCheck,
  User,
  Filter,
  AlertTriangle,
  TrendingUp,
  BookOpen,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import { getAllTeachers, createTeacher, updateTeacher, deleteTeacher, promoteTeachers, type PromoteTeacherPayload } from '../../utils/teacher'
import { getAllAcademicYears, getCurrentAcademicYear } from '../../utils/academicYear'
import { getClassSummaryByAcademicYear, getSubjectsByClassId } from '../../utils/classesAndSubjects'
import '../../styles/admin/ManageUsers.css'
import '../../styles/admin/Teachers.css'

// Parse LocalDateTime from backend — handles both array [2025,6,1,0,0,0] and ISO string "2025-06-01T00:00:00"
const parseLocalDateTimeField = (val: any): string => {
  if (!val) return ''
  if (Array.isArray(val) && val.length >= 3) {
    const [year, month, day] = val
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  }
  if (typeof val === 'string') {
    return val.split('T')[0]
  }
  return String(val)
}

export interface TeachingAssignment {
  classId: string | number
  className: string
  subjectId: string | number
  subjectName: string
  availableSubjects?: { id: string | number; name: string }[]
}

export interface Teacher {
  id: string | number
  firstName: string
  lastName: string
  idNo: string
  email: string
  phone: string
  gender: string
  dateOfBirth: string
  academicYearId?: number
  academicYearFrom?: string
  academicYear: string
  assignments?: TeachingAssignment[]
  status: 'active' | 'inactive'
}

const formatGenderForBackend = (g?: string) => {
  if (!g) return 'male'
  const val = g.toLowerCase().trim()
  if (val.includes('fem')) return 'female'
  if (val.includes('oth')) return 'others'
  return 'male'
}

const formatGenderForFrontend = (g?: string) => {
  if (!g) return ''
  const val = String(g).toLowerCase().trim()
  if (val.includes('fem')) return 'Female'
  if (val.includes('male')) return 'Male'
  if (val.includes('oth')) return 'Others'
  return ''
}

export default function ManageTeachers() {
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [loading, setLoading] = useState(true)
  
  // Search state
  const [searchInputValue, setSearchInputValue] = useState('')
  const [appliedSearchQuery, setAppliedSearchQuery] = useState('')
  
  // Academic Years API state
  const [academicYearsList, setAcademicYearsList] = useState<{ id: number; title: string }[]>([])
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState<string>('All')
  const [currentPage, setCurrentPage] = useState(1)
  const teachersPerPage = 7

  // Additional dropdown lists for Teaching Assignments
  const [availableClassesList, setAvailableClassesList] = useState<{ id: string | number; name: string }[]>([])

  // Modals state
  const [viewingTeacher, setViewingTeacher] = useState<Teacher | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null)
  const [deletingTeacher, setDeletingTeacher] = useState<Teacher | null>(null)
  const [formError, setFormError] = useState('')

  // Promote Teachers Modal State
  const [showPromoteModal, setShowPromoteModal] = useState(false)
  const [selectedTeacherIdsToPromote, setSelectedTeacherIdsToPromote] = useState<(string | number)[]>([])
  const [promoteFromAcademicYearId, setPromoteFromAcademicYearId] = useState<string | number>('')
  const [promoteTargetAcademicYearId, setPromoteTargetAcademicYearId] = useState<string | number>('')
  const [promoteSearchQuery, setPromoteSearchQuery] = useState('')
  const [promoting, setPromoting] = useState(false)

  // Form State
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [gender, setGender] = useState('')
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [academicYearId, setAcademicYearId] = useState<number | ''>('')
  const [idNo, setIdNo] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [assignments, setAssignments] = useState<TeachingAssignment[]>([
    { classId: '', className: '', subjectId: '', subjectName: '', availableSubjects: [] }
  ])

  // Fetch classes for specific academic year ID via GET /api/v1/admin/class-name/summary?academicYearId=X
  const fetchClassesForAcademicYear = async (ayId: number | string): Promise<{ id: string | number; name: string }[]> => {
    if (!ayId) {
      setAvailableClassesList([])
      return []
    }
    try {
      const res = await getClassSummaryByAcademicYear(ayId)
      const list = res.data || res.message || res
      if (Array.isArray(list)) {
        const mapped = list.map((c: any) => ({
          id: c.id,
          name: c.name || `Class ${c.id}`
        }))
        setAvailableClassesList(mapped)
        return mapped
      }
    } catch (e) {
      console.error('Error fetching class summary for AY:', e)
    }
    setAvailableClassesList([])
    return []
  }

  // Handle Academic Year selection change
  const handleAcademicYearChange = (newAyId: number | '') => {
    setAcademicYearId(newAyId)
    if (newAyId) {
      fetchClassesForAcademicYear(newAyId)
    } else {
      setAvailableClassesList([])
    }
    setAssignments([{ classId: '', className: '', subjectId: '', subjectName: '', availableSubjects: [] }])
  }

  // Handle Class selection change in an assignment card
  const handleClassChangeInAssignment = async (index: number, classId: string | number) => {
    const selectedClassObj = availableClassesList.find(c => String(c.id) === String(classId))
    const className = selectedClassObj ? selectedClassObj.name : ''

    setAssignments(prev => {
      const updated = [...prev]
      updated[index] = {
        ...updated[index],
        classId: classId,
        className: className,
        subjectId: '',
        subjectName: '',
        availableSubjects: []
      }
      return updated
    })

    if (!classId) return

    // Trigger API GET /api/v1/public/subject/by-class/{classId}
    try {
      const res = await getSubjectsByClassId(classId)
      const list = res.message || res.data || res
      if (Array.isArray(list)) {
        const mappedSubs = list.map((s: any) => ({
          id: s.class_section_subject_id || s.id,
          subjectId: s.id,
          classSectionSubjectId: s.class_section_subject_id || s.id,
          name: s.subject_name || s.name || `Subject ${s.id}`
        }))
        setAssignments(prev => {
          const updated = [...prev]
          if (updated[index]) {
            updated[index] = {
              ...updated[index],
              availableSubjects: mappedSubs
            }
          }
          return updated
        })
      }
    } catch (e) {
      console.error('Error fetching subjects for class ID:', e)
    }
  }

  // Handle Subject selection change in an assignment card
  const handleSubjectChangeInAssignment = (index: number, subjectId: string | number) => {
    setAssignments(prev => {
      const updated = [...prev]
      const curr = updated[index]
      const selectedSubObj = curr.availableSubjects?.find(s => String(s.id) === String(subjectId))
      updated[index] = {
        ...curr,
        subjectId: subjectId,
        subjectName: selectedSubObj ? selectedSubObj.name : ''
      }
      return updated
    })
  }

  const handleAddAssignment = () => {
    setAssignments(prev => [...prev, { classId: '', className: '', subjectId: '', subjectName: '', availableSubjects: [] }])
  }

  const handleRemoveAssignment = (index: number) => {
    if (assignments.length > 1) {
      setAssignments(prev => prev.filter((_, i) => i !== index))
    }
  }

  // Fetch Academic Years & Teachers from Backend Database
  const fetchAcademicYearsData = async () => {
    try {
      const res = await getAllAcademicYears()
      const list = res.data || res.message || res
      if (Array.isArray(list)) {
        const mappedAy = list.map((ay: any, idx: number) => {
          const ayId = Number(ay.academic_year_id || ay.id || (idx + 1))
          const fromDate = parseLocalDateTimeField(ay.from_timestamp)
          const toDate = parseLocalDateTimeField(ay.to_timestamp)
          const startYear = fromDate ? new Date(fromDate).getFullYear() : ''
          const endYear = toDate ? new Date(toDate).getFullYear() : ''
          const title = (startYear && endYear) ? `${startYear} - ${endYear}` : `AY ${ayId}`
          return { id: ayId, title }
        })
        setAcademicYearsList(mappedAy)
        
        let initialAyId = mappedAy.length > 0 ? mappedAy[0].id : null
        let targetAyId = mappedAy.length > 1 ? mappedAy[1].id : initialAyId
        
        const currentYear = getCurrentAcademicYear(list)
        if (currentYear) {
          const mappedCurrent = mappedAy.find(m => m.id === Number(currentYear.academic_year_id || currentYear.id))
          if (mappedCurrent) {
            setSelectedAcademicYearId(String(mappedCurrent.id))
            setAcademicYearId(mappedCurrent.id)
            initialAyId = mappedCurrent.id
          }
        }
        
        if (initialAyId !== null) {
          setPromoteFromAcademicYearId(initialAyId)
          setPromoteTargetAcademicYearId(targetAyId || initialAyId)
        }
      }
    } catch (err) {
      console.error('Error fetching academic years:', err)
    }
  }

  const fetchTeachersData = async () => {
    try {
      setLoading(true)
      const res = await getAllTeachers()
      const list = res.data || res.message || res
      if (Array.isArray(list)) {
        const mapped: Teacher[] = list.map((item: any) => {
          const mappedAssignments: TeachingAssignment[] = Array.isArray(item.school_class) && item.school_class.length > 0
            ? item.school_class.map((sc: any) => ({
                classId: sc.school_class_id || sc.class_id || '',
                className: sc.class_name || `Class ${sc.school_class_id || ''}`,
                subjectId: sc.class_section_subject_id || sc.subject_id || sc.id || '',
                subjectName: sc.subject_name || '',
                availableSubjects: []
              }))
            : []

          const parsedAyId = item.academic_year_id ? Number(item.academic_year_id) : undefined

          return {
            id: item.teacher_id || item.user_id || item.id,
            userId: item.user_id || item.id,
            firstName: item.first_name || '',
            lastName: item.last_name || '',
            gender: formatGenderForFrontend(item.gender),
            dateOfBirth: item.date_of_birth ? String(item.date_of_birth) : '',
            academicYear: (() => {
              const f = parseLocalDateTimeField(item.academic_year_from)
              const t = parseLocalDateTimeField(item.academic_year_to)
              const y1 = f ? new Date(f).getFullYear() : ''
              const y2 = t ? new Date(t).getFullYear() : ''
              return (y1 && y2) ? `${y1} - ${y2}` : '2025 - 2026'
            })(),
            academicYearId: parsedAyId,
            academicYearFrom: item.academic_year_from,
            idNo: item.id_no || `TCH-${item.teacher_id || item.id}`,
            phone: item.phone_number || '',
            email: item.email || '',
            assignments: mappedAssignments,
            status: item.is_active !== false ? 'active' : 'inactive'
          }
        })
        setTeachers(mapped)
      } else {
        setTeachers([])
      }
    } catch (err) {
      console.error('Error fetching teachers from database:', err)
      setTeachers([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAcademicYearsData()
    fetchTeachersData()
  }, [])

  const handleOpenAddModal = () => {
    setEditingTeacher(null)
    setFirstName('')
    setLastName('')
    setGender('')
    setDateOfBirth('')
    setAcademicYearId('')
    setAvailableClassesList([])
    setIdNo('')
    setPhone('')
    setEmail('')
    setAssignments([{ classId: '', className: '', subjectId: '', subjectName: '', availableSubjects: [] }])
    setFormError('')
    setShowModal(true)
  }

  const handleEditClick = async (teacher: Teacher, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    setEditingTeacher(teacher)
    setFirstName(teacher.firstName)
    setLastName(teacher.lastName)
    setGender(formatGenderForFrontend(teacher.gender))
    setDateOfBirth(teacher.dateOfBirth)

    let ayId = teacher.academicYearId
    if (!ayId && teacher.academicYearFrom) {
      const f = parseLocalDateTimeField(teacher.academicYearFrom)
      const year = f ? new Date(f).getFullYear() : null
      if (year) {
        const match = academicYearsList.find(ay => ay.title.includes(String(year)))
        if (match) ayId = match.id
      }
    }
    if (!ayId) ayId = academicYearsList[0]?.id || 1

    setAcademicYearId(ayId)
    const fetchedClasses = await fetchClassesForAcademicYear(ayId)

    setIdNo(teacher.idNo)
    setPhone(teacher.phone)
    setEmail(teacher.email)

    const initialAssignments = (teacher.assignments && teacher.assignments.length > 0)
      ? teacher.assignments
      : [{ classId: '', className: '', subjectId: '', subjectName: '', availableSubjects: [] }]

    // Ensure all assigned classes for this teacher are present in availableClassesList
    const mergedClasses = [...fetchedClasses]
    initialAssignments.forEach(assign => {
      if (assign.classId && !mergedClasses.some(c => String(c.id) === String(assign.classId))) {
        mergedClasses.push({
          id: assign.classId,
          name: assign.className || `Class ${assign.classId}`
        })
      }
    })
    setAvailableClassesList(mergedClasses)

    const updatedAssignments = await Promise.all(
      initialAssignments.map(async (assign) => {
        if (assign.classId) {
          try {
            const res = await getSubjectsByClassId(assign.classId)
            const list = res.message || res.data || res
            if (Array.isArray(list)) {
              const mappedSubs = list.map((s: any) => ({
                id: s.class_section_subject_id || s.id,
                subjectId: s.id,
                classSectionSubjectId: s.class_section_subject_id || s.id,
                name: s.subject_name || s.name || `Subject ${s.id}`
              }))

              const matchingSub = mappedSubs.find(
                (s: any) =>
                  String(s.id) === String(assign.subjectId) ||
                  String(s.classSectionSubjectId) === String(assign.subjectId) ||
                  String(s.subjectId) === String(assign.subjectId) ||
                  (s.name && assign.subjectName && s.name.toLowerCase().trim() === assign.subjectName.toLowerCase().trim())
              )
              const selectedSubId = matchingSub ? String(matchingSub.id) : String(assign.subjectId || '')

              return { ...assign, subjectId: selectedSubId, availableSubjects: mappedSubs }
            }
          } catch (err) {
            console.error('Error loading subjects for edit assignment:', err)
          }
        }
        return assign
      })
    )

    setAssignments(updatedAssignments)
    setFormError('')
    setShowModal(true)
  }



  const confirmDelete = async () => {
    if (deletingTeacher) {
      try {
        await deleteTeacher(deletingTeacher.id)
        if (viewingTeacher?.id === deletingTeacher.id) {
          setViewingTeacher(null)
        }
        setDeletingTeacher(null)
        fetchTeachersData()
      } catch (err: any) {
        console.error('Error deleting teacher:', err)
        setTeachers(teachers.filter(t => t.id !== deletingTeacher.id))
        setDeletingTeacher(null)
      }
    }
  }

  const handleToggleTeacherStatus = async (teacher: Teacher, e: React.MouseEvent) => {
    e.stopPropagation()
    const nextStatus: 'active' | 'inactive' = teacher.status === 'active' ? 'inactive' : 'active'
    try {
      await updateTeacher(teacher.id, {
        first_name: teacher.firstName,
        last_name: teacher.lastName,
        gender: formatGenderForBackend(teacher.gender),
        date_of_birth: teacher.dateOfBirth || null,
        phone_number: teacher.phone,
        email: teacher.email,
        id_no: teacher.idNo,
        academic_year_id: teacher.academicYearId || 1,
        is_active: nextStatus === 'active'
      })
      fetchTeachersData()
    } catch (err) {
      console.error('Error toggling status:', err)
      setTeachers(teachers.map(t => t.id === teacher.id ? { ...t, status: nextStatus } : t))
    }
  }

  // Promote Teachers Handlers
  const handleOpenPromoteModal = () => {
    setSelectedTeacherIdsToPromote([])
    setPromoteFromAcademicYearId(academicYearsList[0]?.id || 1)
    setPromoteTargetAcademicYearId(academicYearsList[1]?.id || academicYearsList[0]?.id || 1)
    setPromoteSearchQuery('')
    setShowPromoteModal(true)
  }

  const toggleSelectTeacherForPromote = (id: string | number) => {
    setSelectedTeacherIdsToPromote(prev => {
      const exists = prev.some(tId => String(tId) === String(id))
      if (exists) {
        return prev.filter(tId => String(tId) !== String(id))
      } else {
        return [...prev, id]
      }
    })
  }

  const toggleSelectAllPromote = () => {
    if (
      filteredTeachersForPromote.length > 0 &&
      filteredTeachersForPromote.every(t =>
        selectedTeacherIdsToPromote.some(tId => String(tId) === String(t.id))
      )
    ) {
      setSelectedTeacherIdsToPromote([])
    } else {
      setSelectedTeacherIdsToPromote(filteredTeachersForPromote.map(t => t.id))
    }
  }

  const handleSavePromote = async () => {
    if (selectedTeacherIdsToPromote.length === 0) {
      alert('Please select at least one teacher to promote.')
      return
    }
    if (!promoteFromAcademicYearId || !promoteTargetAcademicYearId) {
      alert('Please select both From and Target Academic Years.')
      return
    }

    setPromoting(true)
    try {
      const numericIds = selectedTeacherIdsToPromote.map(id => Number(id))
      const payload: PromoteTeacherPayload = {
        from_academic_year_id: Number(promoteFromAcademicYearId),
        to_academic_year_id: Number(promoteTargetAcademicYearId),
        teacher_ids: numericIds
      }
      const res = await promoteTeachers(payload)
      alert(res.message || `${numericIds.length} teacher(s) promoted successfully`)
      
      // Auto-switch filter to target academic year so promoted teachers appear immediately
      setSelectedAcademicYearId(String(promoteTargetAcademicYearId))

      setShowPromoteModal(false)
      setSelectedTeacherIdsToPromote([])
      await fetchTeachersData()
    } catch (err: any) {
      alert(err.message || 'Failed to promote teacher(s)')
    } finally {
      setPromoting(false)
    }
  }

  const handleSaveTeacher = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!academicYearId) {
      setFormError('Please select an Academic Year.')
      return
    }

    if (!firstName.trim() || !lastName.trim()) {
      setFormError('Please enter First Name and Last Name.')
      return
    }

    if (!gender) {
      setFormError('Please select a Gender.')
      return
    }

    if (!email.trim()) {
      setFormError('Please enter Email Address.')
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email.trim())) {
      setFormError('Please enter a valid Email Address (e.g. teacher@gmail.com).')
      return
    }

    const cleanPhone = phone.replace(/\D/g, '')
    if (phone.trim() && cleanPhone.length !== 10) {
      setFormError('Phone number must be exactly 10 digits.')
      return
    }

    const classSectionSubjectIds = assignments
      .map(a => Number(a.subjectId))
      .filter(id => Boolean(id) && !isNaN(id))

    const payload = {
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      gender: formatGenderForBackend(gender),
      date_of_birth: dateOfBirth || null,
      phone_number: phone.trim(),
      email: email.trim(),
      id_no: idNo.trim() || undefined,
      academic_year_id: Number(academicYearId),
      class_section_subject_id: classSectionSubjectIds,
      is_active: editingTeacher ? editingTeacher.status === 'active' : true
    }

    try {
      if (editingTeacher) {
        await updateTeacher(editingTeacher.id, payload)
      } else {
        await createTeacher(payload)
      }
      setShowModal(false)
      fetchTeachersData()
    } catch (err: any) {
      console.error('Error saving teacher to database:', err)
      setFormError(err?.message || 'Failed to save teacher in database.')
    }
  }
  const handleSearchExecute = () => {
    setAppliedSearchQuery(searchInputValue.trim())
    setCurrentPage(1)
  }

  // Filtered List based on executed search & academic year dropdown
  const filteredTeachers = teachers.filter(t => {
    const q = appliedSearchQuery.toLowerCase()
    const matchesSearch = 
      !q ||
      t.firstName.toLowerCase().includes(q) ||
      t.lastName.toLowerCase().includes(q) ||
      `${t.firstName} ${t.lastName}`.toLowerCase().includes(q) ||
      t.idNo.toLowerCase().includes(q) ||
      t.email.toLowerCase().includes(q) ||
      t.phone.includes(q)

    const selectedAYObj = academicYearsList.find(a => String(a.id) === String(selectedAcademicYearId))
    const matchesAY = 
      selectedAcademicYearId === 'All' || 
      String(t.academicYearId) === String(selectedAcademicYearId) ||
      (selectedAYObj && t.academicYear && t.academicYear.trim() === selectedAYObj.title.trim())

    return matchesSearch && matchesAY
  })

  // Filtered Teachers for Promote Modal
  const filteredTeachersForPromote = teachers.filter(t => {
    const matchesAY = String(t.academicYearId) === String(promoteFromAcademicYearId)
    const q = promoteSearchQuery.toLowerCase()
    const matchesSearch = !q || 
      t.firstName.toLowerCase().includes(q) || 
      t.lastName.toLowerCase().includes(q) ||
      t.idNo.toLowerCase().includes(q)
    return matchesAY && matchesSearch
  })

  // Stats calculation based on selected Academic Year filter
  const teachersForSelectedAY = teachers.filter(t => {
    const selectedAYObj = academicYearsList.find(a => String(a.id) === String(selectedAcademicYearId))
    return (
      selectedAcademicYearId === 'All' || 
      String(t.academicYearId) === String(selectedAcademicYearId) ||
      (selectedAYObj && t.academicYear && t.academicYear.trim() === selectedAYObj.title.trim())
    )
  })

  const totalTeachers = teachersForSelectedAY.length
  const activeTeachers = teachersForSelectedAY.filter(t => t.status === 'active').length
  const inactiveTeachers = teachersForSelectedAY.filter(t => t.status === 'inactive').length

  // Pagination calculation
  const totalTeacherPages = Math.ceil(filteredTeachers.length / teachersPerPage) || 1
  const safeCurrentPage = Math.min(currentPage, totalTeacherPages)
  const indexOfLastTeacher = safeCurrentPage * teachersPerPage
  const indexOfFirstTeacher = indexOfLastTeacher - teachersPerPage
  const currentTeachers = filteredTeachers.slice(indexOfFirstTeacher, indexOfLastTeacher)

  return (
    <div className="manage-users-container">
      {/* 3 Stats Cards */}
      <div className="stats-cards-container">
        <div className="stat-card total-classes-card">
          <div className="stat-card-left" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div className="stat-card-icon-wrapper primary">
              <Users className="stat-card-icon" />
            </div>
            <div className="stat-card-content">
              <span className="stat-card-title">Total Teachers</span>
              <span className="stat-card-value">{totalTeachers}</span>
            </div>
          </div>
          <button type="button" className="add-user-btn inline-add-class-btn" onClick={handleOpenAddModal} style={{ whiteSpace: 'nowrap' }}>
            <Plus size={15} />
            <span>Add New Teacher</span>
          </button>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon-wrapper success">
            <UserCheck className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Active Teachers</span>
            <span className="stat-card-value">{activeTeachers}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon-wrapper danger">
            <AlertTriangle className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Inactive Teachers</span>
            <span className="stat-card-value">{inactiveTeachers}</span>
          </div>
        </div>
      </div>

      {/* Action / Search / Academic Year Filter Bar */}
      <div className="manage-users-header">
        <div className="manage-users-actions" style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', width: '100%' }}>
          {/* Search Box with Search Button next to it */}
          <form onSubmit={(e) => { e.preventDefault(); handleSearchExecute(); }} style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '280px' }}>
            <div className="search-box-wrapper" style={{ flex: 1, maxWidth: '100%' }}>
              <Search size={18} className="search-icon" />
              <input 
                type="text" 
                className="academic-search-input" 
                placeholder="Search teachers by name, ID, email..."
                value={searchInputValue}
                onChange={(e) => setSearchInputValue(e.target.value)}
                style={{ width: '100%' }}
              />
            </div>
            <button type="submit" className="table-search-btn" style={{ padding: '9px 18px', backgroundColor: '#5F3568', color: '#ffffff', border: 'none', fontWeight: 600, fontSize: '13.5px', cursor: 'pointer', whiteSpace: 'nowrap', borderRadius: '8px' }}>
              Search
            </button>
          </form>

          {/* Academic Year Filter Dropdown */}
          <div className="academic-filter-wrapper">
            <Filter size={16} className="filter-icon" />
            <select 
              value={selectedAcademicYearId}
              onChange={(e) => {
                setSelectedAcademicYearId(e.target.value)
                setCurrentPage(1)
              }}
              className="academic-filter-select"
            >
              <option value="All">All Academic Years</option>
              {academicYearsList.map(ay => (
                <option key={ay.id} value={ay.id}>{ay.title}</option>
              ))}
            </select>
          </div>

          {/* Promote Teachers Button */}
          <button className="promote-teachers-btn" onClick={handleOpenPromoteModal}>
            <TrendingUp size={16} />
            <span>Promote Teachers</span>
          </button>
        </div>
      </div>

      {/* Main Teachers Table */}
      <div className="users-table-wrapper">
        <table className="users-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Teacher ID</th>
              <th>Email</th>
              <th>Phone</th>
              {selectedAcademicYearId === 'All' && <th>Academic Year</th>}
              <th>Status</th>
              <th className="actions-cell">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={selectedAcademicYearId === 'All' ? 7 : 6} style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                  Loading teachers from database...
                </td>
              </tr>
            ) : currentTeachers.length > 0 ? (
              currentTeachers.map(teacher => (
                <tr 
                  key={teacher.id} 
                  className="clickable-table-row"
                  onClick={() => setViewingTeacher(teacher)}
                >
                  <td>
                    <div className="user-cell">
                      <div className="user-avatar-small teacher">
                        <User size={16} />
                      </div>
                      <span className="user-name">{teacher.firstName} {teacher.lastName}</span>
                    </div>
                  </td>
                  <td><span className="id-number-text">{teacher.idNo}</span></td>
                  <td>{teacher.email}</td>
                  <td>{teacher.phone || '-'}</td>
                  {selectedAcademicYearId === 'All' && (
                    <td>
                      <span className="academic-year-badge">{teacher.academicYear}</span>
                    </td>
                  )}
                  <td>
                    <button 
                      className={`toggle-switch-btn ${teacher.status === 'active' ? 'active' : 'inactive'}`}
                      onClick={(e) => handleToggleTeacherStatus(teacher, e)}
                      title={teacher.status === 'active' ? 'Click to deactivate' : 'Click to activate'}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        width: '40px',
                        height: '22px',
                        borderRadius: '11px',
                        backgroundColor: teacher.status === 'active' ? '#10b981' : '#cbd5e1',
                        padding: '2px',
                        border: 'none',
                        cursor: 'pointer',
                        transition: 'background-color 0.2s ease',
                        position: 'relative'
                      }}
                    >
                      <span style={{ width: '18px', height: '18px', borderRadius: '50%', backgroundColor: '#ffffff', boxShadow: '0 1px 3px rgba(0,0,0,0.2)', transform: teacher.status === 'active' ? 'translateX(18px)' : 'translateX(0px)', transition: 'transform 0.2s ease' }} />
                    </button>
                  </td>
                  <td className="actions-cell" onClick={(e) => e.stopPropagation()}>
                    <div className="user-action-buttons">
                      <button className="user-action-btn edit" title="Edit Teacher" onClick={(e) => handleEditClick(teacher, e)}>
                        <Edit2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={selectedAcademicYearId === 'All' ? 7 : 6} style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                  No teachers found matching your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Teachers Table Pagination */}
      {filteredTeachers.length > 0 && (
        <div className="users-pagination" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '20px', padding: '12px 16px', background: '#fff', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.06)' }}>
          <div style={{ fontSize: '13.5px', color: '#64748b' }}>
            Showing {indexOfFirstTeacher + 1} to {Math.min(indexOfLastTeacher, filteredTeachers.length)} of {filteredTeachers.length} teachers
          </div>

          {totalTeacherPages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button 
                disabled={safeCurrentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', background: safeCurrentPage === 1 ? '#f8fafc' : '#ffffff', cursor: safeCurrentPage === 1 ? 'not-allowed' : 'pointer', fontSize: '13px', color: '#475569' }}
              >
                <ChevronLeft size={16} />
                <span>Previous</span>
              </button>

              {Array.from({ length: totalTeacherPages }, (_, i) => i + 1).map(pageNum => (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    border: pageNum === safeCurrentPage ? '1px solid #5F3568' : '1px solid #e2e8f0',
                    background: pageNum === safeCurrentPage ? '#5F3568' : '#ffffff',
                    color: pageNum === safeCurrentPage ? '#ffffff' : '#475569',
                    fontWeight: pageNum === safeCurrentPage ? 600 : 400,
                    cursor: 'pointer',
                    fontSize: '13px'
                  }}
                >
                  {pageNum}
                </button>
              ))}

              <button 
                disabled={safeCurrentPage === totalTeacherPages}
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalTeacherPages))}
                style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', background: safeCurrentPage === totalTeacherPages ? '#f8fafc' : '#ffffff', cursor: safeCurrentPage === totalTeacherPages ? 'not-allowed' : 'pointer', fontSize: '13px', color: '#475569' }}
              >
                <span>Next</span>
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* VIEW TEACHER DETAILS MODAL (Triggers on Teacher Row Click) */}
      {viewingTeacher && (
        <div className="layout-modal-overlay" onClick={() => setViewingTeacher(null)}>
          <div className="layout-modal-card teacher-modal-card" onClick={e => e.stopPropagation()} style={{ maxWidth: '750px', borderRadius: '14px', overflow: 'hidden', background: '#ffffff', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 10px 10px -5px rgba(0, 0, 0, 0.1)' }}>
            <div className="layout-modal-header" style={{ background: '#5F3568', color: '#ffffff', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="modal-header-title" style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#ffffff' }}>
                <Users size={20} className="header-icon" style={{ color: '#ffffff' }} />
                <div>
                  <h3 style={{ margin: 0, color: '#ffffff', fontSize: '17px', fontWeight: 600 }}>Teacher Profile Details</h3>
                  <span style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.8)' }}>
                    ID: {viewingTeacher.idNo}
                  </span>
                </div>
              </div>
              <button 
                type="button" 
                className="layout-modal-close" 
                onClick={() => setViewingTeacher(null)} 
                style={{ background: 'rgba(255, 255, 255, 0.15)', color: '#ffffff', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="layout-modal-body" style={{ padding: '24px', background: '#ffffff', color: '#1e293b' }}>
              <div className="teacher-modal-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                {/* Left Column: Personal & Contact Information */}
                <div className="teacher-modal-left-col">
                  <h4 className="section-subtitle" style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px', color: '#5F3568', borderBottom: '2px solid #5F3568', paddingBottom: '8px' }}>
                    <User size={16} /> Personal & Contact Details
                  </h4>

                  <div className="view-detail-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px', background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                      <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Full Name:</span>
                      <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '14px' }}>{viewingTeacher.firstName} {viewingTeacher.lastName}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                      <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Teacher ID / ID No:</span>
                      <span style={{ fontWeight: 700, color: '#5F3568', background: 'rgba(95,53,104,0.1)', padding: '2px 8px', borderRadius: '4px', fontSize: '13px' }}>{viewingTeacher.idNo}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                      <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Gender:</span>
                      <span style={{ textTransform: 'capitalize', fontWeight: 600, color: '#334155', fontSize: '13px' }}>{viewingTeacher.gender}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                      <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Date of Birth:</span>
                      <span style={{ fontWeight: 600, color: '#334155', fontSize: '13px' }}>{viewingTeacher.dateOfBirth ? new Date(viewingTeacher.dateOfBirth).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                      <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Academic Year:</span>
                      <span style={{ fontWeight: 600, color: '#334155', fontSize: '13px' }}>{viewingTeacher.academicYear}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                      <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Email Address:</span>
                      <span style={{ fontWeight: 600, color: '#334155', fontSize: '13px' }}>{viewingTeacher.email}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                      <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Phone Number:</span>
                      <span style={{ fontWeight: 600, color: '#334155', fontSize: '13px' }}>{viewingTeacher.phone || '-'}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Account Status:</span>
                      <span className={`status-badge ${viewingTeacher.status === 'active' ? 'active' : 'inactive'}`}>
                        {viewingTeacher.status === 'active' ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Column: Assigned Classes & Teaching Allocation */}
                <div className="teacher-modal-right-col">
                  <h4 className="section-subtitle" style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px', color: '#5F3568', borderBottom: '2px solid #5F3568', paddingBottom: '8px' }}>
                    <BookOpen size={16} /> Assigned Classes & Subjects
                  </h4>

                  <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '300px', overflowY: 'auto' }}>
                    {viewingTeacher.assignments && viewingTeacher.assignments.length > 0 ? (
                      viewingTeacher.assignments.map((assignment, idx) => (
                        <div key={idx} style={{ background: '#ffffff', padding: '12px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#1e293b', display: 'block' }}>
                              {assignment.className || 'Class'}
                            </span>
                            <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 500 }}>
                              Subject: <strong style={{ color: '#5F3568' }}>{assignment.subjectName || 'Subject'}</strong>
                            </span>
                          </div>
                          <span style={{ fontSize: '11.5px', background: '#f1f5f9', color: '#475569', padding: '3px 8px', borderRadius: '4px', fontWeight: 600 }}>
                            Allocated
                          </span>
                        </div>
                      ))
                    ) : (
                      <div style={{ textAlign: 'center', padding: '24px 12px', color: '#64748b', fontSize: '13px' }}>
                        No class assignments linked yet.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="layout-modal-footer" style={{ padding: '14px 24px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button 
                type="button"
                className="modal-cancel-btn" 
                onClick={() => setViewingTeacher(null)}
                style={{ padding: '8px 18px', borderRadius: '8px', fontSize: '13.5px', fontWeight: 600, border: '1px solid #cbd5e1', background: '#ffffff', color: '#475569', cursor: 'pointer' }}
              >
                Close
              </button>
              <button 
                type="button"
                className="modal-submit-btn" 
                onClick={() => { const t = viewingTeacher; setViewingTeacher(null); handleEditClick(t); }}
                style={{ padding: '8px 18px', borderRadius: '8px', fontSize: '13.5px', fontWeight: 600, border: 'none', background: '#5F3568', color: '#ffffff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <Edit2 size={15} /> Edit Teacher
              </button>
            </div>
          </div>
        </div>
      )}


      {/* ADD / EDIT TEACHER MODAL */}
      {showModal && (
        <div className="layout-modal-overlay">
          <div className="layout-modal-card teacher-modal-card" style={{ maxWidth: '920px', borderRadius: '14px', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header" style={{ background: '#5F3568', color: '#ffffff', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="modal-header-title" style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#ffffff' }}>
                <Users size={20} className="header-icon" style={{ color: '#ffffff' }} />
                <h3 style={{ margin: 0, color: '#ffffff', fontSize: '18px', fontWeight: 600 }}>{editingTeacher ? 'Edit Teacher' : 'Add New Teacher'}</h3>
              </div>
              <button 
                type="button" 
                className="layout-modal-close" 
                onClick={() => setShowModal(false)}
                style={{ background: 'rgba(255, 255, 255, 0.2)', border: 'none', color: '#ffffff', borderRadius: '50%', width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveTeacher}>
              <div className="layout-modal-body" style={{ padding: '24px', maxHeight: '76vh', overflowY: 'auto' }}>
                {formError && (
                  <div className="form-error-alert" style={{ marginBottom: '16px' }}>
                    <AlertTriangle size={16} />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="teacher-modal-grid">
                  {/* Left Column: Personal Information */}
                  <div className="teacher-modal-left-col">
                    <h4 className="section-subtitle" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px', fontWeight: 700, color: '#5F3568', margin: '0 0 16px 0' }}>
                      <User size={18} /> Personal Information
                    </h4>

                    {/* Academic Year - FIRST FIELD */}
                    <div className="teacher-form-group">
                      <label className="teacher-form-label">Academic Year <span className="req">*</span></label>
                      <select 
                        value={academicYearId} 
                        onChange={(e) => handleAcademicYearChange(e.target.value ? Number(e.target.value) : '')}
                        className="teacher-form-input"
                        required
                      >
                        <option value="">-- Select Academic Year --</option>
                        {academicYearsList.map(ay => (
                          <option key={ay.id} value={ay.id}>{ay.title}</option>
                        ))}
                      </select>
                    </div>

                    {/* First Name */}
                    <div className="teacher-form-group">
                      <label className="teacher-form-label">First Name <span className="req">*</span></label>
                      <input 
                        type="text" 
                        placeholder="Enter first name"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                        className="teacher-form-input"
                      />
                    </div>

                    {/* Last Name */}
                    <div className="teacher-form-group">
                      <label className="teacher-form-label">Last Name <span className="req">*</span></label>
                      <input 
                        type="text" 
                        placeholder="Enter last name"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                        className="teacher-form-input"
                      />
                    </div>

                    {/* Gender */}
                    <div className="teacher-form-group">
                      <label className="teacher-form-label">Gender <span className="req">*</span></label>
                      <select 
                        value={gender} 
                        onChange={(e) => setGender(e.target.value)}
                        className="teacher-form-input"
                        required
                      >
                        <option value="">-- Select Gender --</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Others">Others</option>
                      </select>
                    </div>

                    {/* Date of Birth */}
                    <div className="teacher-form-group">
                      <label className="teacher-form-label">Date of Birth</label>
                      <input 
                        type="date" 
                        value={dateOfBirth}
                        onChange={(e) => setDateOfBirth(e.target.value)}
                        className="teacher-form-input"
                      />
                    </div>

                    {/* ID No */}
                    <div className="teacher-form-group">
                      <label className="teacher-form-label">ID No</label>
                      <input 
                        type="text" 
                        placeholder="e.g. TCH-105 (Auto-generated if blank)"
                        value={idNo}
                        onChange={(e) => setIdNo(e.target.value)}
                        className="teacher-form-input"
                      />
                    </div>

                    {/* Phone Number */}
                    <div className="teacher-form-group">
                      <label className="teacher-form-label">Phone Number</label>
                      <input 
                        type="text" 
                        placeholder="e.g. 9876543210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        className="teacher-form-input"
                      />
                      {phone && phone.replace(/\D/g, '').length !== 10 && (
                        <span style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                          Phone number must be exactly 10 digits ({phone.replace(/\D/g, '').length}/10)
                        </span>
                      )}
                    </div>

                    {/* Email */}
                    <div className="teacher-form-group">
                      <label className="teacher-form-label">Email <span className="req">*</span></label>
                      <input 
                        type="email" 
                        placeholder="e.g. teacher@vidhyardhi.edu"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="teacher-form-input"
                      />
                      {email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && (
                        <span style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                          Please enter a valid email address (e.g. teacher@gmail.com)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Select Subjects & Class Assignments */}
                  <div className="teacher-modal-right-col">
                    <h4 className="section-subtitle" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px', fontWeight: 700, color: '#5F3568', margin: '0 0 16px 0' }}>
                      <BookOpen size={18} /> Select Subjects & Class Assignments
                    </h4>

                    {assignments.map((item, idx) => (
                      <div className="assignment-card" key={idx} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', marginBottom: '14px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
                        <div className="assignment-card-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                          <span className="assignment-card-title" style={{ fontSize: '13.5px', fontWeight: 700, color: '#5F3568' }}>
                            Teaching Assignment #{idx + 1}
                          </span>
                          {assignments.length > 1 && (
                            <button 
                              type="button" 
                              className="remove-assignment-btn" 
                              onClick={() => handleRemoveAssignment(idx)}
                              title="Remove assignment"
                              style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>

                        {/* Class Name */}
                        <div className="teacher-form-group" style={{ marginBottom: '12px' }}>
                          <label className="teacher-form-label">Class Name <span className="req">*</span></label>
                          <select 
                            value={String(item.classId || '')}
                            onChange={(e) => handleClassChangeInAssignment(idx, e.target.value)}
                            className="teacher-form-input"
                          >
                            <option value="">-- Select Class --</option>
                            {availableClassesList.map(cls => (
                              <option key={cls.id} value={String(cls.id)}>{cls.name}</option>
                            ))}
                          </select>
                        </div>

                        {/* Subject */}
                        <div className="teacher-form-group">
                          <label className="teacher-form-label">Subject <span className="req">*</span></label>
                          <select 
                            value={String(item.subjectId || '')}
                            onChange={(e) => handleSubjectChangeInAssignment(idx, e.target.value)}
                            className="teacher-form-input"
                            disabled={!item.classId}
                          >
                            <option value="">{item.classId ? '-- Select Subject --' : '-- Select Class First --'}</option>
                            {item.availableSubjects && item.availableSubjects.map(sub => (
                              <option key={sub.id} value={String(sub.id)}>{sub.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}

                    <button 
                      type="button" 
                      className="add-assignment-btn"
                      onClick={handleAddAssignment}
                      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '10px 16px', border: '1.5px dashed #5F3568', borderRadius: '10px', backgroundColor: 'rgba(95, 53, 104, 0.04)', color: '#5F3568', fontSize: '13.5px', fontWeight: 600, cursor: 'pointer', width: '100%', marginTop: '4px' }}
                    >
                      <Plus size={16} />
                      <span>Add Another Teaching Assignment</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="layout-modal-footer" style={{ background: '#f8fafc', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px', borderTop: '1px solid #e2e8f0' }}>
                <button type="button" className="modal-cancel-btn" onClick={() => setShowModal(false)} style={{ padding: '9px 20px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#475569', fontWeight: 600, fontSize: '13.5px', cursor: 'pointer' }}>
                  Cancel
                </button>
                <button type="submit" className="modal-submit-btn" style={{ padding: '9px 24px', borderRadius: '8px', border: 'none', background: '#5F3568', color: '#ffffff', fontWeight: 600, fontSize: '13.5px', cursor: 'pointer' }}>
                  {editingTeacher ? 'Update Teacher' : 'Create Teacher'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PROMOTE TEACHERS MODAL */}
      {showPromoteModal && (
        <div className="layout-modal-overlay">
          <div className="layout-modal-card promote-modal-card" style={{ maxWidth: '720px' }} onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header">
              <div className="modal-header-title">
                <TrendingUp size={20} className="header-icon" style={{ color: '#8b5cf6' }} />
                <h3>Promote Teachers to Next Academic Year</h3>
              </div>
              <button className="layout-modal-close" onClick={() => setShowPromoteModal(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="layout-modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
              <div className="promote-year-selectors">
                <div className="promote-year-group">
                  <label>From Academic Year</label>
                  <select 
                    value={promoteFromAcademicYearId}
                    onChange={(e) => setPromoteFromAcademicYearId(e.target.value)}
                    className="form-input"
                  >
                    {academicYearsList.map(ay => (
                      <option key={ay.id} value={ay.id}>{ay.title}</option>
                    ))}
                  </select>
                </div>

                <div className="promote-arrow">→</div>

                <div className="promote-year-group">
                  <label>Target Academic Year</label>
                  <select 
                    value={promoteTargetAcademicYearId}
                    onChange={(e) => setPromoteTargetAcademicYearId(e.target.value)}
                    className="form-input"
                  >
                    {academicYearsList.map(ay => (
                      <option key={ay.id} value={ay.id}>{ay.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="promote-search-bar" style={{ margin: '16px 0 12px' }}>
                <Search size={16} className="search-icon" />
                <input 
                  type="text" 
                  placeholder="Search teachers by name or ID..."
                  value={promoteSearchQuery}
                  onChange={(e) => setPromoteSearchQuery(e.target.value)}
                  className="search-input"
                />
              </div>

              <div className="promote-table-wrapper">
                <table className="users-table promote-table">
                  <thead>
                    <tr>
                      <th style={{ width: '40px' }}>
                        <input 
                          type="checkbox" 
                          checked={
                            filteredTeachersForPromote.length > 0 &&
                            filteredTeachersForPromote.every(t =>
                              selectedTeacherIdsToPromote.some(tId => String(tId) === String(t.id))
                            )
                          }
                          onChange={toggleSelectAllPromote}
                        />
                      </th>
                      <th>Teacher Name</th>
                      <th>Teacher ID</th>
                      <th>Current Year</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTeachersForPromote.length > 0 ? (
                      filteredTeachersForPromote.map(teacher => {
                        const isSelected = selectedTeacherIdsToPromote.some(tId => String(tId) === String(teacher.id))
                        return (
                          <tr key={teacher.id} onClick={() => toggleSelectTeacherForPromote(teacher.id)} style={{ cursor: 'pointer' }}>
                            <td onClick={(e) => e.stopPropagation()}>
                              <input 
                                type="checkbox" 
                                checked={isSelected}
                                onChange={(e) => {
                                  e.stopPropagation()
                                  toggleSelectTeacherForPromote(teacher.id)
                                }}
                                onClick={(e) => e.stopPropagation()}
                              />
                            </td>
                            <td><span className="user-name">{teacher.firstName} {teacher.lastName}</span></td>
                            <td>{teacher.idNo}</td>
                            <td><span className="academic-year-badge">{teacher.academicYear}</span></td>
                          </tr>
                        )
                      })
                    ) : (
                      <tr>
                        <td colSpan={4} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                          No teachers found for the selected Academic Year.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="layout-modal-footer">
              <button className="modal-cancel-btn" onClick={() => setShowPromoteModal(false)}>
                Cancel
              </button>
              <button 
                className="modal-submit-btn" 
                onClick={handleSavePromote}
                disabled={selectedTeacherIdsToPromote.length === 0 || promoting}
              >
                {promoting ? 'Promoting...' : `Promote Selected (${selectedTeacherIdsToPromote.length})`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingTeacher && (
        <div className="layout-modal-overlay">
          <div className="delete-modal-card" onClick={e => e.stopPropagation()}>
            <div className="delete-modal-header">
              <div className="delete-icon-wrapper">
                <AlertTriangle size={24} />
              </div>
              <h3>Confirm Delete</h3>
            </div>
            <div className="delete-modal-body">
              <p>
                Are you sure you want to delete teacher <strong>"{deletingTeacher.firstName} {deletingTeacher.lastName}"</strong>?
              </p>
              <p className="delete-subtext">This action cannot be undone.</p>
            </div>
            <div className="delete-modal-footer">
              <button className="modal-cancel-btn" onClick={() => setDeletingTeacher(null)}>
                Cancel
              </button>
              <button className="confirm-delete-btn" onClick={confirmDelete}>
                Delete Teacher
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
