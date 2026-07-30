import { useState } from 'react'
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
  Filter,
  Eye
} from 'lucide-react'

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

const TEACHER_ASSIGNED_SUBJECTS = [
  { class_id: 1, class_name: 'Class 6', subject_id: 101, subject_name: 'Mathematics' },
  { class_id: 1, class_name: 'Class 6', subject_id: 104, subject_name: 'Kannada' },
  { class_id: 2, class_name: 'Class 7', subject_id: 101, subject_name: 'Mathematics' },
  { class_id: 3, class_name: 'Class 8', subject_id: 101, subject_name: 'Mathematics' }
]

const MOCK_ACADEMIC_YEARS = [
  { id: 1, title: '2025 - 2026' },
  { id: 2, title: '2026 - 2027' }
]

const MOCK_TEACHER_ASSIGNMENTS: TeacherAssignmentItem[] = [
  {
    id: 1,
    title: 'Algebra Worksheet - Quadratic Equations',
    academicYear: '2025 - 2026',
    academic_year_id: 1,
    class: 'Class 6',
    school_class_id: 1,
    subject: 'Mathematics',
    subject_id: 101,
    teacher: 'Nikil R',
    dueDate: '2026-08-05',
    submitted: 22,
    totalStudents: 30,
    status: 'Active',
    is_accepting: true
  },
  {
    id: 2,
    title: 'Kannada Grammar Assignment',
    academicYear: '2025 - 2026',
    academic_year_id: 1,
    class: 'Class 6',
    school_class_id: 1,
    subject: 'Kannada',
    subject_id: 104,
    teacher: 'Nikil R',
    dueDate: '2026-08-08',
    submitted: 18,
    totalStudents: 30,
    status: 'Active',
    is_accepting: true
  },
  {
    id: 3,
    title: 'Geometry Theorem Proofs',
    academicYear: '2025 - 2026',
    academic_year_id: 1,
    class: 'Class 7',
    school_class_id: 2,
    subject: 'Mathematics',
    subject_id: 101,
    teacher: 'Nikil R',
    dueDate: '2026-07-28',
    submitted: 30,
    totalStudents: 30,
    status: 'Closed',
    is_accepting: false
  }
]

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
  const [assignments, setAssignments] = useState<TeacherAssignmentItem[]>(MOCK_TEACHER_ASSIGNMENTS)
  const [view, setView] = useState<'list' | 'detail'>('list')
  const [selectedAssignment, setSelectedAssignment] = useState<TeacherAssignmentItem | null>(null)

  // Filters State
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState<number | string>('All')
  const [selectedClassId, setSelectedClassId] = useState<number | string>('All')
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | string>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [hasLoadedData, setHasLoadedData] = useState<boolean>(true)

  // Detail Submissions Filter & Search State
  const [submissionSearchQuery, setSubmissionSearchQuery] = useState('')
  const [submissionStatusFilter, setSubmissionStatusFilter] = useState<'All' | 'Submitted' | 'Pending'>('All')

  // Modals State
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false)
  const [editingAssignment, setEditingAssignment] = useState<TeacherAssignmentItem | null>(null)
  const [deletingAssignment, setDeletingAssignment] = useState<TeacherAssignmentItem | null>(null)
  const [previewFile, setPreviewFile] = useState<{ name: string; url: string } | null>(null)

  // Form State for Create/Edit Modal
  const [formAcademicYearId, setFormAcademicYearId] = useState<number | string>(1)
  const [formClassId, setFormClassId] = useState<number | string>('')
  const [formSubjectId, setFormSubjectId] = useState<number | string>('')
  const [formTitle, setFormTitle] = useState<string>('')
  const [formDueDate, setFormDueDate] = useState<string>('')
  const [formError, setFormError] = useState<string>('')

  // Unique Classes & Subjects taught by teacher
  const teacherClasses = Array.from(
    new Map(TEACHER_ASSIGNED_SUBJECTS.map(item => [item.class_id, { id: item.class_id, name: item.class_name }])).values()
  )

  const teacherSubjects = Array.from(
    new Map(TEACHER_ASSIGNED_SUBJECTS.map(item => [item.subject_id, { id: item.subject_id, name: item.subject_name }])).values()
  )

  const availableSubjectsForModal = TEACHER_ASSIGNED_SUBJECTS.filter(item => 
    !formClassId || item.class_id === Number(formClassId)
  )

  // Filtered Assignments List
  const filteredAssignments = assignments.filter(a => {
    const matchesAY = selectedAcademicYearId === 'All' || String(a.academic_year_id) === String(selectedAcademicYearId)
    const matchesClass = selectedClassId === 'All' || String(a.school_class_id) === String(selectedClassId)
    const matchesSubject = selectedSubjectId === 'All' || String(a.subject_id) === String(selectedSubjectId)
    const q = searchQuery.toLowerCase().trim()
    const matchesSearch = !q || a.title.toLowerCase().includes(q) || a.class.toLowerCase().includes(q) || a.subject.toLowerCase().includes(q)
    return matchesAY && matchesClass && matchesSubject && matchesSearch
  })

  // Handle Load Data
  const handleLoadDataClick = () => {
    // TODO: Replace with Teacher-specific backend API calls when backend endpoint is ready
    setHasLoadedData(true)
  }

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
    setFormAcademicYearId(1)
    setFormClassId(teacherClasses[0]?.id || '')
    setFormSubjectId(availableSubjectsForModal[0]?.subject_id || '')
    setFormTitle('')
    setFormDueDate('')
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
    setFormError('')
    setShowCreateModal(true)
  }

  // Toggle accepting status
  const handleToggleClick = (assignment: TeacherAssignmentItem, e: React.MouseEvent) => {
    e.stopPropagation()
    const nextAccepting = !assignment.is_accepting
    setAssignments(prev => prev.map(a => 
      a.id === assignment.id ? { ...a, is_accepting: nextAccepting, status: nextAccepting ? 'Active' : 'Closed' } : a
    ))
  }

  // Save Assignment Form (Create / Edit)
  const handleSaveAssignment = (e: React.FormEvent) => {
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

    const selClass = TEACHER_ASSIGNED_SUBJECTS.find(t => t.class_id === Number(formClassId))
    const selSubject = TEACHER_ASSIGNED_SUBJECTS.find(t => t.subject_id === Number(formSubjectId))
    const selAy = MOCK_ACADEMIC_YEARS.find(ay => ay.id === Number(formAcademicYearId))

    if (editingAssignment) {
      setAssignments(prev => prev.map(a => {
        if (a.id === editingAssignment.id) {
          return {
            ...a,
            title: formTitle.trim(),
            academicYear: selAy?.title || '2025 - 2026',
            academic_year_id: Number(formAcademicYearId),
            class: selClass?.class_name || `Class ${formClassId}`,
            school_class_id: Number(formClassId),
            subject: selSubject?.subject_name || `Subject ${formSubjectId}`,
            subject_id: Number(formSubjectId),
            dueDate: formDueDate
          }
        }
        return a
      }))
    } else {
      const newAssignment: TeacherAssignmentItem = {
        id: Date.now(),
        title: formTitle.trim(),
        academicYear: selAy?.title || '2025 - 2026',
        academic_year_id: Number(formAcademicYearId),
        class: selClass?.class_name || `Class ${formClassId}`,
        school_class_id: Number(formClassId),
        subject: selSubject?.subject_name || `Subject ${formSubjectId}`,
        subject_id: Number(formSubjectId),
        teacher: 'Nikil R',
        dueDate: formDueDate,
        submitted: 0,
        totalStudents: 30,
        status: 'Active',
        is_accepting: true
      }
      setAssignments(prev => [newAssignment, ...prev])
    }

    setShowCreateModal(false)
  }

  // Delete Assignment
  const confirmDeleteAssignment = () => {
    if (deletingAssignment) {
      setAssignments(prev => prev.filter(a => a.id !== deletingAssignment.id))
      setDeletingAssignment(null)
    }
  }

  // Generate Submissions List for selected assignment
  const getSubmissionsForAssignment = (assignment: TeacherAssignmentItem): TeacherStudentSubmissionItem[] => {
    return MOCK_STUDENTS_LIST.map((s, idx) => {
      const isSubmitted = idx < assignment.submitted
      return {
        id: s.id,
        roll_no: s.roll_no,
        student_name: s.name,
        submitted_date: isSubmitted ? `${assignment.dueDate} 10:30 AM` : null,
        status: isSubmitted ? 'Submitted' : 'Pending',
        attachment_name: isSubmitted ? `${s.name.toLowerCase().replace(/\s+/g, '_')}_assignment.pdf` : null,
        file_url: isSubmitted ? '#' : null
      }
    })
  }

  // Stats Calculations
  const totalAssignmentsCount = assignments.length
  const activeAssignmentsCount = assignments.filter(a => a.status === 'Active').length
  const closedAssignmentsCount = assignments.filter(a => a.status === 'Closed').length

  // Current Submissions Data in Detail View
  const submissionsData = selectedAssignment ? getSubmissionsForAssignment(selectedAssignment) : []
  const filteredSubmissions = submissionsData.filter(sub => {
    const matchesStatus = submissionStatusFilter === 'All' || sub.status === submissionStatusFilter
    const q = submissionSearchQuery.toLowerCase().trim()
    const matchesSearch = !q || sub.student_name.toLowerCase().includes(q) || sub.roll_no.toLowerCase().includes(q)
    return matchesStatus && matchesSearch
  })

  const submittedSubmissionsCount = submissionsData.filter(s => s.status === 'Submitted').length
  const pendingSubmissionsCount = submissionsData.length - submittedSubmissionsCount

  return (
    <div className="manage-users-container">
      {view === 'list' ? (
        <>
          {/* 3 KPI Stat Cards */}
          <div className="stats-cards-container">
            <div className="stat-card total-classes-card">
              <div className="stat-card-left" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div className="stat-card-icon-wrapper primary">
                  <BookOpen className="stat-card-icon" />
                </div>
                <div className="stat-card-content">
                  <span className="stat-card-title">Total Assignments</span>
                  <span className="stat-card-value">{totalAssignmentsCount}</span>
                </div>
              </div>
              <button type="button" className="add-user-btn inline-add-class-btn" onClick={handleOpenCreateModal} style={{ whiteSpace: 'nowrap' }}>
                <Plus size={15} />
                <span>Create Assignment</span>
              </button>
            </div>

            <div className="stat-card">
              <div className="stat-card-icon-wrapper success">
                <CheckCircle2 className="stat-card-icon" />
              </div>
              <div className="stat-card-content">
                <span className="stat-card-title">Active Assignments</span>
                <span className="stat-card-value">{activeAssignmentsCount}</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-icon-wrapper danger">
                <Clock className="stat-card-icon" />
              </div>
              <div className="stat-card-content">
                <span className="stat-card-title">Closed Assignments</span>
                <span className="stat-card-value">{closedAssignmentsCount}</span>
              </div>
            </div>
          </div>

          {/* Top Filter Bar (Academic Year -> Class -> Subject -> Load Data on ONE single row) */}
          <div className="assignments-table-card" style={{ padding: '16px 20px', borderRadius: '12px', background: '#fff', border: '1px solid #e2e8f0', marginBottom: '20px' }}>
            <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '160px' }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748b' }}>Academic Year</label>
                <select 
                  className="assignments-filter-select" 
                  value={selectedAcademicYearId} 
                  onChange={e => setSelectedAcademicYearId(e.target.value === 'All' ? 'All' : Number(e.target.value))}
                  style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px' }}
                >
                  <option value="All">All Years</option>
                  {MOCK_ACADEMIC_YEARS.map(ay => (
                    <option key={ay.id} value={ay.id}>{ay.title}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '160px' }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748b' }}>Class</label>
                <select 
                  className="assignments-filter-select" 
                  value={selectedClassId} 
                  onChange={e => setSelectedClassId(e.target.value === 'All' ? 'All' : Number(e.target.value))}
                  style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px' }}
                >
                  <option value="All">All Classes</option>
                  {teacherClasses.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '160px' }}>
                <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748b' }}>Subject</label>
                <select 
                  className="assignments-filter-select" 
                  value={selectedSubjectId} 
                  onChange={e => setSelectedSubjectId(e.target.value === 'All' ? 'All' : Number(e.target.value))}
                  style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px' }}
                >
                  <option value="All">All Subjects</option>
                  {teacherSubjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <button 
                type="button"
                onClick={handleLoadDataClick}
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
                  whiteSpace: 'nowrap'
                }}
              >
                Load Data
              </button>
            </div>
          </div>

          {/* Main Table Display */}
          {!hasLoadedData ? (
            <div style={{ textAlign: 'center', padding: '56px 24px', background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <Clock size={36} style={{ color: '#5F3568', marginBottom: '12px', opacity: 0.8 }} />
              <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#1e293b' }}>Teacher Assignments Overview</h3>
              <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b' }}>
                Select Academic Year, Class, Subject and click <strong>"Load Data"</strong> to view assignments.
              </p>
            </div>
          ) : (
            <div className="assignments-table-card" style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              {/* Table Header Toolbar: Title on Left, Search Input on Right */}
              <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>
                  Assignments List
                </h3>

                <div className="search-box-wrapper" style={{ position: 'relative', width: '280px' }}>
                  <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input 
                    type="text" 
                    className="academic-search-input" 
                    placeholder="Search by assignment title..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13.5px' }}
                  />
                </div>
              </div>

              <div className="assignments-table-responsive">
                <table className="assignments-table">
                  <thead>
                    <tr>
                      <th>Assignment Title</th>
                      <th style={{ whiteSpace: 'nowrap' }}>Class & Subject</th>
                      <th style={{ whiteSpace: 'nowrap' }}>Due Date</th>
                      <th style={{ width: '190px', whiteSpace: 'nowrap' }}>Submissions</th>
                      <th style={{ textAlign: 'center', width: '110px', whiteSpace: 'nowrap' }}>Status</th>
                      <th style={{ textAlign: 'center', width: '120px' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAssignments.length > 0 ? (
                      filteredAssignments.map((a) => {
                        const percentage = a.totalStudents > 0 ? Math.round((a.submitted / a.totalStudents) * 100) : 0
                        const statusClass = a.status.toLowerCase()

                        return (
                          <tr 
                            key={a.id} 
                            onClick={() => handleAssignmentRowClick(a)}
                            style={{ cursor: 'pointer' }}
                            className="assignment-row-hover"
                            title="Click to view student submission details"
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
                                    gap: '5px'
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

                                {/* Edit Button */}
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
                                    justifyContent: 'center'
                                  }}
                                  title="Edit Assignment"
                                >
                                  <Edit3 size={15} />
                                </button>

                                {/* Delete Button */}
                                <button
                                  type="button"
                                  onClick={(e) => { e.stopPropagation(); setDeletingAssignment(a); }}
                                  style={{
                                    background: 'rgba(239, 68, 68, 0.1)',
                                    border: 'none',
                                    color: '#ef4444',
                                    cursor: 'pointer',
                                    padding: '6px 8px',
                                    borderRadius: '6px',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                  }}
                                  title="Delete Assignment"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })
                    ) : (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                          No assignments found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      ) : (
        /* ===== DETAILED ASSIGNMENT SUBMISSION TRACKER PAGE (Matching Admin Design) ===== */
        selectedAssignment && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#ffffff', padding: '16px 24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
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

            <div style={{ background: '#ffffff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #e2e8f0', paddingBottom: '16px', marginBottom: '20px' }}>
                <div>
                  <h2 style={{ margin: '0 0 6px 0', fontSize: '20px', fontWeight: 700, color: '#1e293b' }}>{selectedAssignment.title}</h2>
                  <div style={{ display: 'flex', gap: '16px', color: '#64748b', fontSize: '13.5px' }}>
                    <span><strong>Class:</strong> {selectedAssignment.class}</span>
                    <span><strong>Subject:</strong> {selectedAssignment.subject}</span>
                    <span><strong>Academic Year:</strong> {selectedAssignment.academicYear}</span>
                  </div>
                </div>
              </div>

              {/* 3 KPI Summary Stat Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
                <div style={{ background: '#f8fafc', padding: '16px 20px', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(95,53,104,0.1)', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <BookOpen size={20} />
                  </div>
                  <div>
                    <span style={{ fontSize: '12.5px', color: '#64748b', display: 'block' }}>Total Students</span>
                    <span style={{ fontSize: '20px', fontWeight: 700, color: '#1e293b' }}>{submissionsData.length}</span>
                  </div>
                </div>

                <div style={{ background: '#f8fafc', padding: '16px 20px', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(16,185,129,0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CheckCircle2 size={20} />
                  </div>
                  <div>
                    <span style={{ fontSize: '12.5px', color: '#64748b', display: 'block' }}>Submitted</span>
                    <span style={{ fontSize: '20px', fontWeight: 700, color: '#10b981' }}>{submittedSubmissionsCount}</span>
                  </div>
                </div>

                <div style={{ background: '#f8fafc', padding: '16px 20px', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(239,68,68,0.1)', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Clock size={20} />
                  </div>
                  <div>
                    <span style={{ fontSize: '12.5px', color: '#64748b', display: 'block' }}>Pending Submissions</span>
                    <span style={{ fontSize: '20px', fontWeight: 700, color: '#ef4444' }}>{pendingSubmissionsCount}</span>
                  </div>
                </div>
              </div>

              {/* Toolbar: Status Filter on Left, Search on Right */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Filter size={16} style={{ color: '#64748b' }} />
                  <span style={{ fontSize: '13px', fontWeight: 600, color: '#475569' }}>Filter Status:</span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {(['All', 'Submitted', 'Pending'] as const).map(st => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setSubmissionStatusFilter(st)}
                        style={{
                          padding: '5px 12px',
                          borderRadius: '6px',
                          fontSize: '12.5px',
                          fontWeight: 600,
                          border: '1px solid #cbd5e1',
                          background: submissionStatusFilter === st ? '#5F3568' : '#ffffff',
                          color: submissionStatusFilter === st ? '#ffffff' : '#475569',
                          cursor: 'pointer'
                        }}
                      >
                        {st === 'All' ? 'All Submissions' : st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="search-box-wrapper" style={{ position: 'relative', width: '260px' }}>
                  <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input 
                    type="text" 
                    placeholder="Search student..."
                    value={submissionSearchQuery}
                    onChange={e => setSubmissionSearchQuery(e.target.value)}
                    style={{ width: '100%', padding: '7.5px 12px 7.5px 36px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }}
                  />
                </div>
              </div>

              {/* Submissions Table */}
              <div className="assignments-table-responsive">
                <table className="assignments-table">
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', width: '120px' }}>Roll No</th>
                      <th style={{ textAlign: 'left' }}>Student Name</th>
                      <th style={{ textAlign: 'left' }}>Submission Date</th>
                      <th style={{ textAlign: 'center' }}>Attachment File</th>
                      <th style={{ textAlign: 'center', width: '120px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSubmissions.length > 0 ? (
                      filteredSubmissions.map(sub => (
                        <tr key={sub.id}>
                          <td style={{ textAlign: 'left', fontWeight: 600, color: '#475569' }}>{sub.roll_no}</td>
                          <td style={{ textAlign: 'left', fontWeight: 600, color: '#1e293b' }}>{sub.student_name}</td>
                          <td style={{ textAlign: 'left', fontSize: '13px', color: '#64748b' }}>
                            {sub.submitted_date || '-'}
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            {sub.attachment_name ? (
                              <button 
                                type="button" 
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '5px 12px', borderRadius: '6px', background: 'rgba(95,53,104,0.1)', color: '#5F3568', border: 'none', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                                onClick={() => setPreviewFile({ name: sub.attachment_name!, url: sub.file_url || '#' })}
                              >
                                <Eye size={14} /> View File
                              </button>
                            ) : (
                              <span style={{ fontSize: '12.5px', color: '#94a3b8', fontStyle: 'italic' }}>No File Attached</span>
                            )}
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <span style={{
                              padding: '4px 12px',
                              borderRadius: '12px',
                              fontSize: '11.5px',
                              fontWeight: 600,
                              background: sub.status === 'Submitted' ? '#dcfce7' : '#fee2e2',
                              color: sub.status === 'Submitted' ? '#15803d' : '#b91c1c'
                            }}>
                              {sub.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                          No student submissions match your filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )
      )}

      {/* CREATE / EDIT ASSIGNMENT MODAL (No Total Marks & No Description/Instructions!) */}
      {showCreateModal && (
        <div className="layout-modal-overlay">
          <div className="layout-modal-card assignment-modal-card" style={{ maxWidth: '540px' }} onClick={e => e.stopPropagation()}>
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
                      onChange={e => setFormAcademicYearId(Number(e.target.value))}
                      className="class-form-input"
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                      required
                    >
                      {MOCK_ACADEMIC_YEARS.map(ay => (
                        <option key={ay.id} value={ay.id}>{ay.title}</option>
                      ))}
                    </select>
                  </div>

                  <div className="class-form-group">
                    <label className="class-form-label" style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>Class <span className="req" style={{ color: '#ef4444' }}>*</span></label>
                    <select 
                      value={formClassId}
                      onChange={e => {
                        const newClsId = Number(e.target.value)
                        setFormClassId(newClsId)
                        const filteredSubs = TEACHER_ASSIGNED_SUBJECTS.filter(item => item.class_id === newClsId)
                        if (filteredSubs.length > 0) setFormSubjectId(filteredSubs[0].subject_id)
                        else setFormSubjectId('')
                      }}
                      className="class-form-input"
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                      required
                    >
                      <option value="">-- Select Class --</option>
                      {teacherClasses.map(c => (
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
                      onChange={e => setFormSubjectId(Number(e.target.value))}
                      className="class-form-input"
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                      required
                    >
                      <option value="">-- Select Subject --</option>
                      {availableSubjectsForModal.map(s => (
                        <option key={s.subject_id} value={s.subject_id}>{s.subject_name}</option>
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
              </div>

              <div className="layout-modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', padding: '16px 24px', borderTop: '1px solid #e2e8f0' }}>
                <button type="button" className="modal-cancel-btn" onClick={() => setShowCreateModal(false)} style={{ padding: '9px 18px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc', cursor: 'pointer', fontWeight: 600, fontSize: '13.5px' }}>
                  Cancel
                </button>
                <button type="submit" className="modal-submit-btn" style={{ padding: '9px 20px', borderRadius: '8px', background: '#5F3568', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '13.5px' }}>
                  {editingAssignment ? 'Update Assignment' : 'Create Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingAssignment && (
        <div className="layout-modal-overlay">
          <div className="delete-modal-card" style={{ maxWidth: '440px', background: '#fff', padding: '24px', borderRadius: '12px' }} onClick={e => e.stopPropagation()}>
            <div className="delete-modal-header" style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#fee2e2', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <AlertTriangle size={20} />
              </div>
              <h3 style={{ margin: 0, fontSize: '16px', color: '#1e293b' }}>Delete Assignment</h3>
            </div>
            <div className="delete-modal-body" style={{ marginBottom: '20px', color: '#475569', fontSize: '14px' }}>
              Are you sure you want to delete assignment <strong>"{deletingAssignment.title}"</strong>?
            </div>
            <div className="delete-modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button type="button" className="modal-cancel-btn" onClick={() => setDeletingAssignment(null)} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}>
                Cancel
              </button>
              <button type="button" onClick={confirmDeleteAssignment} style={{ padding: '8px 16px', borderRadius: '8px', background: '#ef4444', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FILE PREVIEW & DOWNLOAD MODAL */}
      {previewFile && (
        <div className="layout-modal-overlay" onClick={() => setPreviewFile(null)}>
          <div className="layout-modal-card class-modal-card" style={{ maxWidth: '640px' }} onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header">
              <div className="modal-header-title">
                <FileText size={20} className="header-icon" style={{ color: '#5F3568' }} />
                <h3>Student Attachment Preview</h3>
              </div>
              <button className="layout-modal-close" onClick={() => setPreviewFile(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="layout-modal-body" style={{ padding: '28px', textAlign: 'center' }}>
              <FileText size={48} style={{ color: '#5F3568', marginBottom: '12px' }} />
              <h4 style={{ margin: '0 0 6px 0', fontSize: '16px', color: '#1e293b' }}>{previewFile.name}</h4>
              <p style={{ margin: '0 0 20px 0', fontSize: '13px', color: '#64748b' }}>PDF Document Submitted by Student</p>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => alert(`Downloading file: ${previewFile.name}`)}
                  style={{ padding: '9px 20px', borderRadius: '8px', background: '#5F3568', color: '#fff', border: 'none', fontWeight: 600, fontSize: '13px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                >
                  <Download size={15} /> Download PDF File
                </button>
              </div>
            </div>

            <div className="layout-modal-footer">
              <button className="modal-cancel-btn" onClick={() => setPreviewFile(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
