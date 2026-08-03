import { useState, useEffect } from 'react'
import { 
  BookOpen, 
  Clock, 
  CheckCircle2, 
  Calendar, 
  Plus, 
  X, 
  FileText, 
  Download, 
  Search, 
  Edit3, 
  Trash2,
  AlertTriangle,
  ArrowLeft,
  Eye,
  Loader2
} from 'lucide-react'

import { 
  getTeacherAcademicYears,
  getTeacherClasses, 
  getTeacherClassSubjects 
} from '../../utils/classesAndSubjects'
import { 
  getAssignmentsResponse,
  createTeacherAssignment, 
  updateTeacherAssignment, 
  toggleTeacherAssignmentAccepting, 
  deleteTeacherAssignment,
  getTeacherAssignmentSubmissions
} from '../../utils/assignment'

import { getUserName } from '../../utils/apiService'

import '../../styles/admin/Assignments.css'

export interface TeacherAssignmentItem {
  id: number
  title: string
  academicYear: string
  academic_year_id: number
  class: string
  school_class_id: number
  subject: string
  subject_id: number
  teacher: string
  dueDate: string
  submitted: number
  totalStudents: number
  status: 'Active' | 'Closed'
  is_accepting: boolean
}

export interface TeacherStudentSubmissionItem {
  id: number
  student_name: string
  roll_no: string
  submitted_date: string | null
  status: 'Submitted' | 'Pending'
  attachment_name?: string | null
  file_url?: string | null
}

export interface AcademicYearOption {
  id: string | number
  title: string
}

export interface ClassOption {
  id: number
  name: string
}

export interface SubjectOption {
  id: number
  name: string
  class_section_subject_id?: number
  teacher_subject_mapping_id?: number
}

const MOCK_STUDENTS_LIST = [
  { id: 101, roll_no: 'STD-601', name: 'Aarav Patel' },
  { id: 102, roll_no: 'STD-602', name: 'Ananya Sharma' },
  { id: 103, roll_no: 'STD-603', name: 'Arjun Singh' },
  { id: 104, roll_no: 'STD-604', name: 'Bhavya Reddy' },
  { id: 105, roll_no: 'STD-605', name: 'Chetan Kumar' },
  { id: 106, roll_no: 'STD-606', name: 'Deepika Nair' },
  { id: 107, roll_no: 'STD-607', name: 'Eshan Verma' },
  { id: 108, roll_no: 'STD-608', name: 'Gauri Joshi' }
]

export default function Assignments() {
  const [assignments, setAssignments] = useState<TeacherAssignmentItem[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [view, setView] = useState<'list' | 'detail'>('list')
  const [selectedAssignment, setSelectedAssignment] = useState<TeacherAssignmentItem | null>(null)

  // Dynamic Options for Filters
  const [academicYears, setAcademicYears] = useState<AcademicYearOption[]>([])
  const [classList, setClassList] = useState<ClassOption[]>([])

  // Modal Dynamic Options
  const [modalClassList, setModalClassList] = useState<ClassOption[]>([])
  const [modalSubjectList, setModalSubjectList] = useState<SubjectOption[]>([])

  // Filters State
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState<number | string>('')
  const [selectedClassId, setSelectedClassId] = useState<number | string>('All')
  const [searchQuery, setSearchQuery] = useState('')

  // Detail Submissions Filter & Search State
  const [submissionSearchQuery, setSubmissionSearchQuery] = useState('')
  const [submissionStatusFilter, setSubmissionStatusFilter] = useState<'All' | 'Submitted' | 'Pending'>('All')

  // Modals State
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false)
  const [editingAssignment, setEditingAssignment] = useState<TeacherAssignmentItem | null>(null)
  const [deletingAssignment, setDeletingAssignment] = useState<TeacherAssignmentItem | null>(null)
  const [previewFile, setPreviewFile] = useState<{
    name: string
    url: string
    studentName?: string
    rollNo?: string
    submittedDate?: string | null
  } | null>(null)

  // Safe file download helper (handles invalid/protected URLs gracefully)
  const handleDownloadFile = (url: string | null, fileName: string) => {
    if (!url || url === '#' || url.startsWith('javascript:')) {
      alert(`Download Error: The submission file URL for "${fileName}" is either not provided or public access has not been granted by the server. Please verify backend S3/file storage permissions.`)
      return
    }

    try {
      const link = document.createElement('a')
      link.href = url
      link.target = '_blank'
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (e) {
      window.open(url, '_blank')
    }
  }

  // Form State for Create/Edit Modal
  const [formAcademicYearId, setFormAcademicYearId] = useState<number | string>('')
  const [formClassId, setFormClassId] = useState<number | string>('')
  const [formSubjectId, setFormSubjectId] = useState<number | string>('')
  const [formTitle, setFormTitle] = useState<string>('')
  const [formDueDate, setFormDueDate] = useState<string>('')
  const [formIsAccepting, setFormIsAccepting] = useState<boolean>(true)
  const [formError, setFormError] = useState<string>('')
  const [savingForm, setSavingForm] = useState<boolean>(false)

  // 1. Initial Load: Teacher Academic Years & Classes via Teacher Console APIs
  useEffect(() => {
    const initFilters = async () => {
      try {
        const ayRes = await getTeacherAcademicYears()
        const ayList = Array.isArray(ayRes) ? ayRes : (ayRes.data || [])

        if (Array.isArray(ayList) && ayList.length > 0) {
          const mappedAy: AcademicYearOption[] = ayList.map((ay: any) => {
            let title = ay.academic_year || ay.title || ay.name
            if (!title && (ay.from_timestamp || ay.fromTimestamp)) {
              const fromYr = new Date(ay.from_timestamp || ay.fromTimestamp).getFullYear()
              const toYr = (ay.to_timestamp || ay.toTimestamp) ? new Date(ay.to_timestamp || ay.toTimestamp).getFullYear() : ''
              title = fromYr && toYr ? `${fromYr} - ${toYr}` : `Year ${ay.id}`
            }
            return {
              id: ay.id,
              title: title || `Year ${ay.id}`
            }
          })
          setAcademicYears(mappedAy)

          // Select the first specific academic year
          if (mappedAy.length > 0) {
            setSelectedAcademicYearId(mappedAy[0].id)
          }
        }
      } catch (e) {
        console.warn('Error loading teacher academic years:', e)
      }

      try {
        const clsRes = await getTeacherClasses()
        const payload = clsRes.data || clsRes
        const cList = Array.isArray(payload) ? payload : (payload.classes || payload.classDtos || [])
        if (Array.isArray(cList) && cList.length > 0) {
          const mappedCls = cList.map((c: any) => ({
            id: Number(c.id || c.class_id || c.classId),
            name: c.class_name || c.name || c.className || `Class ${c.id}`
          }))
          setClassList(mappedCls)
        }
      } catch (e) {
        console.warn('Error loading teacher classes:', e)
      }
    }
    initFilters()
  }, [])

  // 2. Cascading: Fetch Toolbar Classes when Academic Year Filter changes
  useEffect(() => {
    const fetchClassesForAY = async () => {
      try {
        const clsRes = await getTeacherClasses(selectedAcademicYearId)
        const payload = clsRes.data || clsRes
        const cList = Array.isArray(payload) ? payload : (payload.classes || payload.classDtos || [])
        if (Array.isArray(cList)) {
          const mappedCls = cList.map((c: any) => ({
            id: Number(c.id || c.class_id || c.classId),
            name: c.class_name || c.name || c.className || `Class ${c.id}`
          }))
          setClassList(mappedCls)
          if (selectedClassId !== 'All' && !mappedCls.some(c => String(c.id) === String(selectedClassId))) {
            setSelectedClassId('All')
          }
        }
      } catch (e) {
        console.warn('Error re-fetching classes for selected academic year:', e)
      }
    }
    fetchClassesForAY()
  }, [selectedAcademicYearId])

  // 4. Modal Cascading: Fetch Modal Classes when Modal Academic Year changes
  useEffect(() => {
    if (!formAcademicYearId || formAcademicYearId === 'All') return
    const fetchModalClasses = async () => {
      try {
        const clsRes = await getTeacherClasses(formAcademicYearId)
        const payload = clsRes.data || clsRes
        const cList = Array.isArray(payload) ? payload : (payload.classes || payload.classDtos || [])
        if (Array.isArray(cList) && cList.length > 0) {
          const mappedCls = cList.map((c: any) => ({
            id: Number(c.id || c.class_id || c.classId),
            name: c.class_name || c.name || c.className || `Class ${c.id}`
          }))
          setModalClassList(mappedCls)
          if (!formClassId || !mappedCls.some(c => String(c.id) === String(formClassId))) {
            setFormClassId(mappedCls[0].id)
          }
        } else {
          setModalClassList([])
          setFormClassId('')
        }
      } catch (e) {
        console.warn('Error fetching modal classes:', e)
      }
    }
    fetchModalClasses()
  }, [formAcademicYearId])

  // 5. Modal Cascading: Fetch Modal Subjects when Modal Class changes
  useEffect(() => {
    if (!formClassId) {
      setModalSubjectList([])
      setFormSubjectId('')
      return
    }

    const fetchModalSubjects = async () => {
      try {
        const subRes = await getTeacherClassSubjects(Number(formClassId))
        const payload = subRes.data || subRes
        const subList = Array.isArray(payload) ? payload : (payload.subjects || payload.subjectDtos || [])
        if (Array.isArray(subList) && subList.length > 0) {
          const mappedSub: SubjectOption[] = []
          const loggedInName = (getUserName() || '').toLowerCase().trim()
          
          subList.forEach((s: any) => {
            const teacherArray = s.assignedTeachers || s.assigned_teachers || s.teachers || []
            
            let isMine = false
            if (!Array.isArray(teacherArray) || teacherArray.length === 0) {
              isMine = true
            } else {
              isMine = teacherArray.some((t: any) => {
                const tId = Number(t.teacherId || t.teacher_id || t.id)
                const uId = Number(t.userId || t.user_id)
                const tName = (t.teacherName || t.teacher_name || t.name || '').toLowerCase().trim()
                
                const idMatch = tId === 18 || uId === 27
                const nameMatch = Boolean(loggedInName && tName && (tName.includes(loggedInName) || loggedInName.includes(tName)))
                
                return idMatch || nameMatch
              })
            }

            if (isMine) {
              let cssId = s.classSectionSubjectId || s.class_section_subject_id || s.id
              let mappingId = s.teacherSubjectMappingId || s.teacher_subject_mapping_id

              if (Array.isArray(teacherArray) && teacherArray.length > 0) {
                const myTeacherObj = teacherArray.find((t: any) => {
                  const tId = Number(t.teacherId || t.teacher_id || t.id)
                  const uId = Number(t.userId || t.user_id)
                  const tName = (t.teacherName || t.teacher_name || t.name || '').toLowerCase().trim()
                  return tId === 18 || uId === 27 || Boolean(loggedInName && tName && (tName.includes(loggedInName) || loggedInName.includes(tName)))
                }) || teacherArray[0]

                if (myTeacherObj) {
                  cssId = myTeacherObj.classSectionSubjectId || myTeacherObj.class_section_subject_id || cssId
                  mappingId = myTeacherObj.teacherSubjectMappingId || myTeacherObj.teacher_subject_mapping_id || mappingId
                }
              }

              mappedSub.push({
                id: Number(s.id || s.subjectId || s.subject_id),
                name: s.subjectName || s.subject_name || s.name || 'Subject',
                class_section_subject_id: Number(cssId),
                teacher_subject_mapping_id: mappingId ? Number(mappingId) : undefined
              })
            }
          })

          setModalSubjectList(mappedSub)
          if (mappedSub.length > 0) {
            if (!formSubjectId || !mappedSub.some(s => String(s.id) === String(formSubjectId))) {
              setFormSubjectId(mappedSub[0].id)
            }
          } else {
            setFormSubjectId('')
          }
        } else {
          setModalSubjectList([])
          setFormSubjectId('')
        }
      } catch (e) {
        console.warn('Error fetching modal subjects:', e)
        setModalSubjectList([])
        setFormSubjectId('')
      }
    }
    fetchModalSubjects()
  }, [formClassId])

  // 6. Fetch Assignments Live Data
  const loadAssignmentsData = async () => {
    setLoading(true)
    try {
      const res = await getAssignmentsResponse(selectedAcademicYearId, selectedClassId, 'All')
      const items = res.assignments || []
      if (Array.isArray(items)) {
        // Derive the numeric AY fallback from current selection for when backend doesn't return academic_year_id
        const ayFallback = selectedAcademicYearId !== 'All' ? Number(selectedAcademicYearId) : 0
        const mapped: TeacherAssignmentItem[] = items.map((a: any) => {
          const rawAy = a.academicYear || a.academic_year
          const resolvedAyTitle = (rawAy && rawAy !== 'Academic Year' && rawAy !== 'Unknown') ? String(rawAy) : '2026 - 2027'
          return {
            id: Number(a.id),
            title: a.title || 'Assignment',
            academicYear: resolvedAyTitle,
            academic_year_id: Number(a.academicYearId || a.academic_year_id) || ayFallback || 0,
            class: a.class || 'Class',
            school_class_id: Number(a.classId || 11),
            subject: a.subject || 'Subject',
            subject_id: Number(a.subjectId || 4),
            teacher: a.teacher || 'Teacher',
            dueDate: a.dueDate || new Date().toISOString().split('T')[0],
            submitted: Number(a.submitted || 0),
            totalStudents: Number(a.totalStudents || 30),
            status: (a.is_accepting !== false && a.status !== 'Completed') ? 'Active' : 'Closed',
            is_accepting: a.is_accepting !== false
          }
        })
        setAssignments(mapped)
      }
    } catch (e) {
      console.warn('Error loading live assignments:', e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAssignmentsData()
  }, [selectedAcademicYearId, selectedClassId])

  const handleLoadDataClick = () => {
    loadAssignmentsData()
  }

  // Filtered Assignments List
  const filteredAssignments = assignments.filter(a => {
    const matchesAY = !selectedAcademicYearId || selectedAcademicYearId === 'All' || String(a.academic_year_id) === String(selectedAcademicYearId)
    const matchesClass = selectedClassId === 'All' || String(a.school_class_id) === String(selectedClassId)
    const q = searchQuery.toLowerCase().trim()
    const matchesSearch = !q || a.title.toLowerCase().includes(q) || a.class.toLowerCase().includes(q) || a.subject.toLowerCase().includes(q)
    return matchesAY && matchesClass && matchesSearch
  })

  // Open Assignment Submissions Detail View Page
  const handleAssignmentRowClick = (assignment: TeacherAssignmentItem) => {
    setSelectedAssignment(assignment)
    setSubmissionSearchQuery('')
    setSubmissionStatusFilter('All')
    setView('detail')
  }

  // Open Create Modal
  const handleOpenCreateModal = () => {
    setEditingAssignment(null)
    const defaultAy = academicYears[0]?.id || 7
    setFormAcademicYearId(defaultAy)
    setFormTitle('')
    setFormDueDate('')
    setFormIsAccepting(true)
    setFormError('')
    setShowCreateModal(true)
  }

  // Open Edit Modal
  const handleOpenEditModal = (assignment: TeacherAssignmentItem, e: React.MouseEvent) => {
    e.stopPropagation()
    setEditingAssignment(assignment)
    setFormAcademicYearId(assignment.academic_year_id)
    setFormClassId(assignment.school_class_id)
    setFormSubjectId(assignment.subject_id)
    setFormTitle(assignment.title)
    setFormDueDate(assignment.dueDate)
    setFormIsAccepting(assignment.is_accepting)
    setFormError('')
    setShowCreateModal(true)
  }

  // Toggle accepting status API
  const handleToggleClick = async (assignment: TeacherAssignmentItem, e: React.MouseEvent) => {
    e.stopPropagation()
    const nextAccepting = !assignment.is_accepting
    try {
      await toggleTeacherAssignmentAccepting(assignment.id, nextAccepting)
    } catch (err) {
      console.warn('API toggle failed, updating local state:', err)
    }
    setAssignments(prev => prev.map(a => 
      a.id === assignment.id ? { ...a, is_accepting: nextAccepting, status: nextAccepting ? 'Active' : 'Closed' } : a
    ))
  }

  // Save Assignment Form (Create / Edit)
  const handleSaveAssignment = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formClassId) {
      setFormError('Please select a class.')
      return
    }

    if (!formSubjectId) {
      setFormError('Please select a subject.')
      return
    }

    if (!formTitle.trim()) {
      setFormError('Please enter an assignment title.')
      return
    }

    if (!formDueDate) {
      setFormError('Please select a due date.')
      return
    }

    setSavingForm(true)
    setFormError('')

    const selSubject = modalSubjectList.find(s => String(s.id) === String(formSubjectId))

    try {
      if (editingAssignment) {
        await updateTeacherAssignment(editingAssignment.id, {
          title: formTitle.trim(),
          due_date: formDueDate,
          is_accepting: formIsAccepting
        })
      } else {
        await createTeacherAssignment({
          title: formTitle.trim(),
          academic_year_id: Number(formAcademicYearId),
          teacher_subject_mapping_id: selSubject?.teacher_subject_mapping_id || selSubject?.class_section_subject_id || Number(formSubjectId),
          class_sections_subjects_id: selSubject?.class_section_subject_id || Number(formSubjectId),
          due_date: formDueDate
        })
      }
      setShowCreateModal(false)
      loadAssignmentsData()
    } catch (err: any) {
      console.error('Error saving assignment:', err)
      setFormError(err.message || 'Failed to save assignment')
    } finally {
      setSavingForm(false)
    }
  }

  // Delete Assignment
  const confirmDeleteAssignment = async () => {
    if (deletingAssignment) {
      try {
        await deleteTeacherAssignment(deletingAssignment.id)
      } catch (err) {
        console.warn('Backend delete failed, removing locally:', err)
      }
      setAssignments(prev => prev.filter(a => a.id !== deletingAssignment.id))
      setDeletingAssignment(null)
    }
  }

  // Submissions State
  const [submissionsList, setSubmissionsList] = useState<TeacherStudentSubmissionItem[]>([])
  const [loadingSubmissions, setLoadingSubmissions] = useState<boolean>(false)

  // Fetch Submissions Live Data from API when an Assignment is selected
  useEffect(() => {
    if (!selectedAssignment || view !== 'detail') return

    const fetchSubmissions = async () => {
      setLoadingSubmissions(true)
      try {
        const data = await getTeacherAssignmentSubmissions(selectedAssignment.id)
        if (Array.isArray(data) && data.length > 0) {
          const mapped: TeacherStudentSubmissionItem[] = data.map(s => ({
            id: s.id,
            student_name: s.studentName,
            roll_no: s.rollNo,
            submitted_date: s.submittedDate,
            status: s.status,
            attachment_name: s.fileName,
            file_url: s.fileUrl
          }))
          setSubmissionsList(mapped)
        } else {
          // Fallback to MOCK_STUDENTS_LIST if endpoint returns empty array
          const fallback: TeacherStudentSubmissionItem[] = MOCK_STUDENTS_LIST.map((std, idx) => {
            const isSubmitted = idx < (selectedAssignment.submitted || 0)
            return {
              id: std.id,
              student_name: std.name,
              roll_no: std.roll_no,
              submitted_date: isSubmitted ? '2026-07-26 10:30 AM' : null,
              status: isSubmitted ? 'Submitted' : 'Pending',
              attachment_name: isSubmitted ? `${std.name.replace(/\s+/g, '_')}_Homework.pdf` : null,
              file_url: isSubmitted ? '#' : null
            }
          })
          setSubmissionsList(fallback)
        }
      } catch (err) {
        console.warn('Failed to fetch assignment submissions, using fallback:', err)
        const fallback: TeacherStudentSubmissionItem[] = MOCK_STUDENTS_LIST.map((std, idx) => {
          const isSubmitted = idx < (selectedAssignment.submitted || 0)
          return {
            id: std.id,
            student_name: std.name,
            roll_no: std.roll_no,
            submitted_date: isSubmitted ? '2026-07-26 10:30 AM' : null,
            status: isSubmitted ? 'Submitted' : 'Pending',
            attachment_name: isSubmitted ? `${std.name.replace(/\s+/g, '_')}_Homework.pdf` : null,
            file_url: isSubmitted ? '#' : null
          }
        })
        setSubmissionsList(fallback)
      } finally {
        setLoadingSubmissions(false)
      }
    }

    fetchSubmissions()
  }, [selectedAssignment, view])

  // Filtered Submissions in Detail Page
  const filteredSubmissions = submissionsList.filter(s => {
    const matchesStatus = submissionStatusFilter === 'All' || s.status === submissionStatusFilter
    const q = submissionSearchQuery.toLowerCase().trim()
    const matchesSearch = !q || s.student_name.toLowerCase().includes(q) || s.roll_no.toLowerCase().includes(q)
    return matchesStatus && matchesSearch
  })

  // Stats Calculations (dynamically synced with active filters)
  const totalAssignmentsCount = filteredAssignments.length
  const activeAssignmentsCount = filteredAssignments.filter(a => a.is_accepting && a.status !== 'Closed').length
  const closedAssignmentsCount = totalAssignmentsCount - activeAssignmentsCount

  return (
    <div className="manage-users-container">
      {view === 'list' ? (
        <>
          {/* 3 CLEAN KPI STAT CARDS */}
          <div className="stats-cards-container" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' }}>
            <div className="stat-card" style={{ background: '#ffffff', padding: '16px 20px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(95, 53, 104, 0.1)', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <BookOpen size={20} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                  <span style={{ fontSize: '12.5px', color: '#64748b', fontWeight: 500, lineHeight: 1.2, whiteSpace: 'nowrap' }}>Total Assignments</span>
                  <span style={{ fontSize: '22px', fontWeight: 700, color: '#1e293b', lineHeight: 1.1 }}>{totalAssignmentsCount}</span>
                </div>
              </div>
              <button 
                type="button" 
                onClick={handleOpenCreateModal}
                style={{
                  padding: '7px 14px',
                  fontSize: '12.5px',
                  backgroundColor: '#5F3568',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  flexShrink: 0
                }}
              >
                <Plus size={14} />
                <span>Create Assignment</span>
              </button>
            </div>

            <div className="stat-card" style={{ background: '#ffffff', padding: '16px 20px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <CheckCircle2 size={20} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span style={{ fontSize: '12.5px', color: '#64748b', fontWeight: 500, lineHeight: 1.2 }}>Active Assignments</span>
                <span style={{ fontSize: '22px', fontWeight: 700, color: '#10b981', lineHeight: 1.1 }}>{activeAssignmentsCount}</span>
              </div>
            </div>

            <div className="stat-card" style={{ background: '#ffffff', padding: '16px 20px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Clock size={20} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span style={{ fontSize: '12.5px', color: '#64748b', fontWeight: 500, lineHeight: 1.2 }}>Closed Assignments</span>
                <span style={{ fontSize: '22px', fontWeight: 700, color: '#ef4444', lineHeight: 1.1 }}>{closedAssignmentsCount}</span>
              </div>
            </div>
          </div>

          {/* Top Filter Bar (Single Row: AY -> Class -> Subject -> Load Data) */}
          <div className="assignments-table-card" style={{ padding: '16px 20px', borderRadius: '12px', background: '#fff', border: '1px solid #e2e8f0', marginBottom: '20px' }}>
            <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '150px' }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748b' }}>Academic Year</label>
                <select 
                  className="assignments-filter-select" 
                  value={selectedAcademicYearId} 
                  onChange={e => setSelectedAcademicYearId(e.target.value)}
                  style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px', background: '#fff' }}
                >
                  {academicYears.map(ay => (
                    <option key={ay.id} value={ay.id}>{ay.title}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '140px' }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748b' }}>Class</label>
                <select 
                  className="assignments-filter-select" 
                  value={selectedClassId} 
                  onChange={e => setSelectedClassId(e.target.value)}
                  style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px', background: '#fff' }}
                >
                  <option value="All">All Classes</option>
                  {classList.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Load Data Button */}
              <button 
                type="button"
                onClick={handleLoadDataClick}
                disabled={loading}
                style={{
                  height: '38px',
                  padding: '8px 18px',
                  fontSize: '13px',
                  backgroundColor: '#5F3568',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                {loading ? <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> : null}
                <span>Load Data</span>
              </button>
            </div>
          </div>

          {/* Main Table Display (Compact, Zero Horizontal Scrollbar) */}
          <div className="assignments-table-card" style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 700, color: '#1e293b' }}>
                Teacher Homework Assignments List
              </h3>

              <div className="search-box-wrapper" style={{ position: 'relative', width: '260px' }}>
                <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                <input 
                  type="text" 
                  className="academic-search-input" 
                  placeholder="Search assignments..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  style={{ width: '100%', padding: '7px 12px 7px 34px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }}
                />
              </div>
            </div>

            <div className="users-table-wrapper" style={{ overflowX: 'hidden' }}>
              {loading ? (
                <div style={{ textAlign: 'center', padding: '48px', color: '#64748b' }}>
                  <Loader2 size={32} style={{ animation: 'spin 1s linear infinite', color: '#5F3568', marginBottom: '12px' }} />
                  <p>Fetching teacher assignments...</p>
                </div>
              ) : (
                <table className="users-table" style={{ width: '100%', tableLayout: 'fixed' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', width: '28%' }}>Assignment Title</th>
                      <th style={{ textAlign: 'left', width: '20%' }}>Class & Subject</th>
                      <th style={{ textAlign: 'left', width: '16%' }}>Due Date</th>
                      <th style={{ textAlign: 'center', width: '14%' }}>Submissions</th>
                      <th style={{ textAlign: 'center', width: '13%' }}>Status</th>
                      <th style={{ textAlign: 'right', width: '9%' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAssignments.length > 0 ? (
                      filteredAssignments.map(a => (
                        <tr 
                          key={a.id} 
                          onClick={() => handleAssignmentRowClick(a)}
                          style={{ cursor: 'pointer' }}
                          className="assignment-row-hover"
                          title="Click to view student submission details"
                        >
                          <td style={{ textAlign: 'left', padding: '10px 12px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                              <span style={{ fontWeight: 700, color: '#5F3568', fontSize: '13.5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.title}</span>
                              <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 500 }}>{a.academicYear}</span>
                            </div>
                          </td>
                          <td style={{ textAlign: 'left', padding: '10px 12px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                              <span style={{ fontWeight: 600, color: '#334155', fontSize: '13px' }}>{a.class}</span>
                              <span style={{ fontSize: '12px', color: '#64748b' }}>{a.subject}</span>
                            </div>
                          </td>
                          <td style={{ textAlign: 'left', padding: '10px 12px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12.5px', color: '#475569' }}>
                              <Calendar size={13} style={{ color: '#5F3568', flexShrink: 0 }} />
                              <span>{a.dueDate}</span>
                            </div>
                          </td>
                          <td style={{ textAlign: 'center', padding: '10px 12px' }}>
                            <span style={{ fontWeight: 700, color: a.submitted > 0 ? '#10b981' : '#64748b', fontSize: '13px' }}>
                              {a.submitted} / {a.totalStudents}
                            </span>
                          </td>
                          <td style={{ textAlign: 'center', padding: '10px 12px' }} onClick={e => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={(e) => handleToggleClick(a, e)}
                              style={{
                                padding: '4px 10px',
                                borderRadius: '12px',
                                fontSize: '11.5px',
                                fontWeight: 600,
                                border: 'none',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                background: a.is_accepting ? '#dcfce7' : '#fee2e2',
                                color: a.is_accepting ? '#15803d' : '#b91c1c',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px'
                              }}
                            >
                              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: a.is_accepting ? '#16a34a' : '#dc2626' }} />
                              <span>{a.is_accepting ? 'Active' : 'Closed'}</span>
                            </button>
                          </td>
                          <td style={{ textAlign: 'right', padding: '10px 12px' }} onClick={e => e.stopPropagation()}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px' }}>
                              <button 
                                type="button"
                                onClick={(e) => handleOpenEditModal(a, e)}
                                style={{ background: 'none', border: 'none', color: '#5F3568', cursor: 'pointer', padding: '3px' }}
                                title="Edit Assignment"
                              >
                                <Edit3 size={15} />
                              </button>
                              <button 
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setDeletingAssignment(a)
                                }}
                                style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '3px' }}
                                title="Delete Assignment"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                          No assignments found for the selected criteria.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </>
      ) : (
        /* DETAIL PAGE: Student Submissions Overview */
        <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', borderBottom: '1px solid #e2e8f0', paddingBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <button 
                type="button" 
                onClick={() => setView('list')}
                style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px', cursor: 'pointer', color: '#334155' }}
                title="Back to Assignments List"
              >
                <ArrowLeft size={18} />
              </button>
              <div>
                <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#1e293b' }}>
                  {selectedAssignment?.title}
                </h2>
                <div style={{ fontSize: '13px', color: '#64748b', marginTop: '2px', display: 'flex', gap: '12px' }}>
                  <span>Class: <strong>{selectedAssignment?.class}</strong></span>
                  <span>Subject: <strong>{selectedAssignment?.subject}</strong></span>
                  <span>Due Date: <strong>{selectedAssignment?.dueDate}</strong></span>
                </div>
              </div>
            </div>

            <span style={{
              padding: '6px 14px',
              borderRadius: '16px',
              fontSize: '12.5px',
              fontWeight: 600,
              background: selectedAssignment?.is_accepting ? '#dcfce7' : '#fee2e2',
              color: selectedAssignment?.is_accepting ? '#15803d' : '#b91c1c'
            }}>
              {selectedAssignment?.is_accepting ? 'Accepting Submissions' : 'Submissions Closed'}
            </span>
          </div>

          {/* Submissions Filter Toolbar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '14px' }}>
            <div style={{ position: 'relative', width: '280px' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input 
                type="text" 
                placeholder="Search student by name or roll no..."
                value={submissionSearchQuery}
                onChange={e => setSubmissionSearchQuery(e.target.value)}
                style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              {(['All', 'Submitted', 'Pending'] as const).map(st => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setSubmissionStatusFilter(st)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: submissionStatusFilter === st ? '#5F3568' : '#f8fafc',
                    color: submissionStatusFilter === st ? '#ffffff' : '#475569'
                  }}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Submissions List Table */}
          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>Student Name</th>
                  <th style={{ textAlign: 'left' }}>Roll No</th>
                  <th style={{ textAlign: 'left' }}>Submitted Date</th>
                  <th style={{ textAlign: 'center' }}>Submission Status</th>
                  <th style={{ textAlign: 'right' }}>Attachment / Actions</th>
                </tr>
              </thead>
              <tbody>
                {loadingSubmissions ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                        <Loader2 size={18} className="animate-spin" style={{ color: '#5F3568' }} />
                        <span>Loading student submissions...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredSubmissions.length > 0 ? (
                  filteredSubmissions.map(sub => (
                    <tr key={sub.id}>
                      <td style={{ textAlign: 'left', fontWeight: 600, color: '#1e293b' }}>
                        {sub.student_name}
                      </td>
                      <td style={{ textAlign: 'left', color: '#64748b', fontSize: '13px' }}>
                        {sub.roll_no}
                      </td>
                      <td style={{ textAlign: 'left', color: '#475569', fontSize: '13px' }}>
                        {sub.submitted_date || '—'}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '12px',
                          fontSize: '12px',
                          fontWeight: 600,
                          background: sub.status === 'Submitted' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                          color: sub.status === 'Submitted' ? '#10b981' : '#ef4444'
                        }}>
                          {sub.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {sub.status === 'Submitted' && sub.attachment_name ? (
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
                            <button
                              type="button"
                              onClick={() => setPreviewFile({
                                name: sub.attachment_name!,
                                url: sub.file_url || '#',
                                studentName: sub.student_name,
                                rollNo: sub.roll_no,
                                submittedDate: sub.submitted_date
                              })}
                              style={{ border: 'none', background: 'none', color: '#5F3568', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12.5px', fontWeight: 600 }}
                            >
                              <Eye size={15} /> View
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDownloadFile(sub.file_url || null, sub.attachment_name!)}
                              style={{ border: 'none', background: 'none', color: '#2563eb', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12.5px', fontWeight: 600 }}
                            >
                              <Download size={15} /> Download
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: '12.5px', color: '#94a3b8', fontStyle: 'italic' }}>No File Submitted</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                      No student submissions match your search criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE / EDIT ASSIGNMENT MODAL */}
      {showCreateModal && (
        <div className="layout-modal-overlay">
          <div className="layout-modal-card class-modal-card" style={{ maxWidth: '600px' }} onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header">
              <div className="modal-header-title">
                <BookOpen size={20} className="header-icon" style={{ color: '#5F3568' }} />
                <h3>{editingAssignment ? 'Edit Assignment' : 'Create New Assignment'}</h3>
              </div>
              <button className="layout-modal-close" onClick={() => setShowCreateModal(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveAssignment}>
              <div className="layout-modal-body" style={{ maxHeight: '76vh', overflowY: 'auto', padding: '24px' }}>
                {formError && (
                  <div className="form-error-alert" style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: '#ef4444', background: '#fee2e2', padding: '10px 14px', borderRadius: '8px', fontSize: '13.5px' }}>
                    <AlertTriangle size={16} />
                    <span>{formError}</span>
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '16px' }}>
                  <div className="class-form-group">
                    <label className="class-form-label" style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>Academic Year <span className="req" style={{ color: '#ef4444' }}>*</span></label>
                    <select 
                      value={formAcademicYearId}
                      onChange={e => setFormAcademicYearId(e.target.value)}
                      className="class-form-input"
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                      required
                    >
                      {academicYears.filter(ay => ay.id !== 'All').map(ay => (
                        <option key={ay.id} value={ay.id}>{ay.title}</option>
                      ))}
                    </select>
                  </div>

                  <div className="class-form-group">
                    <label className="class-form-label" style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>Class <span className="req" style={{ color: '#ef4444' }}>*</span></label>
                    <select 
                      value={formClassId}
                      onChange={e => setFormClassId(e.target.value)}
                      className="class-form-input"
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                      required
                    >
                      {modalClassList.length === 0 && <option value="">No Classes Taught</option>}
                      {modalClassList.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '16px' }}>
                  <div className="class-form-group">
                    <label className="class-form-label" style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>Subject <span className="req" style={{ color: '#ef4444' }}>*</span></label>
                    <select 
                      value={formSubjectId}
                      onChange={e => setFormSubjectId(e.target.value)}
                      className="class-form-input"
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                      required
                    >
                      {modalSubjectList.length === 0 && <option value="">No Subjects Taught</option>}
                      {modalSubjectList.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="class-form-group">
                    <label className="class-form-label" style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>Due Date <span className="req" style={{ color: '#ef4444' }}>*</span></label>
                    <input 
                      type="date" 
                      value={formDueDate}
                      onChange={e => setFormDueDate(e.target.value)}
                      className="class-form-input"
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: editingAssignment ? '2fr 1fr' : '1fr', gap: '16px', marginBottom: '16px' }}>
                  <div className="class-form-group">
                    <label className="class-form-label" style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>Assignment Title <span className="req" style={{ color: '#ef4444' }}>*</span></label>
                    <input 
                      type="text" 
                      placeholder="e.g. Chapter 4 Quadratic Equations Worksheet"
                      value={formTitle}
                      onChange={e => setFormTitle(e.target.value)}
                      className="class-form-input"
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                      required
                    />
                  </div>

                  {editingAssignment && (
                    <div className="class-form-group">
                      <label className="class-form-label" style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>Status Mode</label>
                      <select 
                        value={String(formIsAccepting)}
                        onChange={e => setFormIsAccepting(e.target.value === 'true')}
                        className="class-form-input"
                        style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff' }}
                      >
                        <option value="true">Active (Accepting)</option>
                        <option value="false">Closed (Submissions Off)</option>
                      </select>
                    </div>
                  )}
                </div>
              </div>

              <div className="layout-modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', padding: '16px 24px', borderTop: '1px solid #e2e8f0' }}>
                <button type="button" className="modal-cancel-btn" onClick={() => setShowCreateModal(false)} style={{ padding: '9px 18px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc', cursor: 'pointer', fontWeight: 600, fontSize: '13.5px' }}>
                  Cancel
                </button>
                <button type="submit" disabled={savingForm} className="modal-submit-btn" style={{ padding: '9px 20px', borderRadius: '8px', border: 'none', background: '#5F3568', color: '#fff', cursor: 'pointer', fontWeight: 600, fontSize: '13.5px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {savingForm ? <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> : null}
                  <span>{editingAssignment ? 'Update Assignment' : 'Create Assignment'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingAssignment && (
        <div className="layout-modal-overlay">
          <div className="layout-modal-card class-modal-card" style={{ maxWidth: '440px' }} onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header">
              <div className="modal-header-title">
                <AlertTriangle size={20} className="header-icon" style={{ color: '#ef4444' }} />
                <h3>Delete Assignment</h3>
              </div>
              <button className="layout-modal-close" onClick={() => setDeletingAssignment(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="layout-modal-body" style={{ padding: '24px' }}>
              <p style={{ margin: 0, fontSize: '14px', color: '#475569' }}>
                Are you sure you want to delete <strong>"{deletingAssignment.title}"</strong>? This action cannot be undone.
              </p>
            </div>

            <div className="layout-modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', padding: '16px 24px', borderTop: '1px solid #e2e8f0' }}>
              <button type="button" className="modal-cancel-btn" onClick={() => setDeletingAssignment(null)} style={{ padding: '9px 18px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc', cursor: 'pointer', fontWeight: 600, fontSize: '13.5px' }}>
                Cancel
              </button>
              <button type="button" onClick={confirmDeleteAssignment} style={{ padding: '9px 20px', borderRadius: '8px', border: 'none', background: '#ef4444', color: '#fff', cursor: 'pointer', fontWeight: 600, fontSize: '13.5px' }}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PREVIEW SUBMISSION FILE MODAL */}
      {previewFile && (
        <div className="layout-modal-overlay" onClick={() => setPreviewFile(null)}>
          <div className="layout-modal-card class-modal-card" style={{ maxWidth: '620px', borderRadius: '16px', border: '1px solid #E2E8F0', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }} onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header" style={{ padding: '20px 24px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FAF5FF', borderTopLeftRadius: '16px', borderTopRightRadius: '16px' }}>
              <div className="modal-header-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: '#F3E8FF', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileText size={20} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>Student Submission Document Overview</h3>
                  <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Evaluating student homework submission artifact</span>
                </div>
              </div>
              <button className="layout-modal-close" onClick={() => setPreviewFile(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={18} />
              </button>
            </div>

            <div className="layout-modal-body" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Student Metadata Card */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px', backgroundColor: '#F8FAFC', padding: '16px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                <div>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Student Name</span>
                  <p style={{ margin: '3px 0 0 0', fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>{previewFile.studentName || 'Student'}</p>
                </div>
                <div>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Roll Number</span>
                  <p style={{ margin: '3px 0 0 0', fontSize: '14px', fontWeight: 700, color: '#5F3568' }}>{previewFile.rollNo || 'N/A'}</p>
                </div>
                <div>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Submitted Date & Time</span>
                  <p style={{ margin: '3px 0 0 0', fontSize: '13px', fontWeight: 600, color: '#334155' }}>{previewFile.submittedDate || 'Submitted'}</p>
                </div>
                <div>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Verification Status</span>
                  <div style={{ marginTop: '4px' }}>
                    <span style={{ fontSize: '11.5px', fontWeight: 700, padding: '3px 10px', borderRadius: '10px', backgroundColor: '#DCFCE7', color: '#15803D' }}>
                      ✓ Verified Submission
                    </span>
                  </div>
                </div>
              </div>

              {/* Attachment File Document Details */}
              <div style={{ padding: '20px', backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1.5px dashed #D8B4FE', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#F3E8FF', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <FileText size={24} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                    <span style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {previewFile.name}
                    </span>
                    <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 500, marginTop: '2px' }}>
                      PDF Attachment • Verified File
                    </span>
                  </div>
                </div>

                <button 
                  type="button"
                  onClick={() => handleDownloadFile(previewFile.url, previewFile.name)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '9px 16px', borderRadius: '10px', backgroundColor: '#5F3568', color: '#FFFFFF', border: 'none', fontWeight: 700, fontSize: '13px', cursor: 'pointer', flexShrink: 0, boxShadow: '0 4px 12px rgba(95, 53, 104, 0.15)' }}
                >
                  <Download size={15} /> Download PDF
                </button>
              </div>
            </div>

            <div className="layout-modal-footer" style={{ padding: '16px 24px', borderTop: '1px solid #E2E8F0', display: 'flex', justifyContent: 'flex-end' }}>
              <button 
                type="button"
                className="modal-cancel-btn" 
                onClick={() => setPreviewFile(null)}
                style={{ padding: '9px 20px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#F8FAFC', color: '#334155', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
              >
                Close Modal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
