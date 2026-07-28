import { useState } from 'react'
import { BookOpen, Clock, CheckCircle2, Filter, Calendar, User, Plus, X, FileText, Download, ArrowLeft } from 'lucide-react'
import '../../styles/admin/Assignments.css'

interface AssignmentItem {
  id: number
  code: string
  title: string
  academicYear: string
  class: string
  subject: string
  teacher: string
  dueDate: string
  totalStudents: number
  submitted: number
  status: 'Active' | 'Completed' | 'Overdue'
}

interface StudentSubmissionItem {
  id: number
  rollNo: string
  studentName: string
  submittedDate: string | null
  status: 'Submitted' | 'Pending'
  fileUrl: string | null
  fileName: string | null
}

const initialAssignments: AssignmentItem[] = [
  { id: 1, code: 'ASN-0101', title: 'Algebra Equations Practice', academicYear: '2026-2027', class: '5th Standard', subject: 'Mathematics', teacher: 'Jane Smith', dueDate: '2026-06-30', totalStudents: 50, submitted: 25, status: 'Active' },
  { id: 2, code: 'ASN-0102', title: 'Photosynthesis Essay & Diagram', academicYear: '2026-2027', class: '5th Standard', subject: 'Science', teacher: 'Robert Lee', dueDate: '2026-06-28', totalStudents: 50, submitted: 50, status: 'Completed' },
  { id: 3, code: 'ASN-0103', title: 'History Chapter 4 Q&A Worksheet', academicYear: '2026-2027', class: '8th Standard', subject: 'Social Studies', teacher: 'Alice Brown', dueDate: '2026-07-02', totalStudents: 45, submitted: 10, status: 'Overdue' },
  { id: 4, code: 'ASN-0104', title: 'English Grammar & Comprehension', academicYear: '2026-2027', class: '1st Standard', subject: 'English', teacher: 'Vinay KV', dueDate: '2026-07-29', totalStudents: 50, submitted: 18, status: 'Active' },
  { id: 5, code: 'ASN-0105', title: 'Physics Kinematics Lab Report', academicYear: '2026-2027', class: '8th Standard', subject: 'Science', teacher: 'Robert Lee', dueDate: '2026-07-25', totalStudents: 45, submitted: 45, status: 'Completed' },
]

const mockStudentSubmissions: Record<number, StudentSubmissionItem[]> = {
  1: [
    { id: 101, rollNo: '001', studentName: 'Tom Edward', submittedDate: '2026-06-28 14:30', status: 'Submitted', fileUrl: '#', fileName: 'algebra_hw_tom_edward.pdf' },
    { id: 102, rollNo: '002', studentName: 'Juda Jayden', submittedDate: '2026-06-29 09:15', status: 'Submitted', fileUrl: '#', fileName: 'algebra_practice_juda.pdf' },
    { id: 103, rollNo: '003', studentName: 'Talia Cole', submittedDate: null, status: 'Pending', fileUrl: null, fileName: null },
    { id: 104, rollNo: '004', studentName: 'Arjun Kumar', submittedDate: '2026-06-29 18:45', status: 'Submitted', fileUrl: '#', fileName: 'arjun_algebra_doc.pdf' },
    { id: 105, rollNo: '005', studentName: 'Priya Sharma', submittedDate: null, status: 'Pending', fileUrl: null, fileName: null },
  ],
  2: [
    { id: 201, rollNo: '001', studentName: 'Tom Edward', submittedDate: '2026-06-27 11:20', status: 'Submitted', fileUrl: '#', fileName: 'photosynthesis_tom.pdf' },
    { id: 202, rollNo: '002', studentName: 'Juda Jayden', submittedDate: '2026-06-27 16:00', status: 'Submitted', fileUrl: '#', fileName: 'juda_science_essay.pdf' },
    { id: 203, rollNo: '003', studentName: 'Talia Cole', submittedDate: '2026-06-28 10:10', status: 'Submitted', fileUrl: '#', fileName: 'talia_biology_report.pdf' },
  ],
}

export default function ManageAssignments() {
  const [assignmentsList, setAssignmentsList] = useState<AssignmentItem[]>(initialAssignments)
  const [selectedAcademicYear, setSelectedAcademicYear] = useState('All')
  const [selectedClass, setSelectedClass] = useState('All')
  const [selectedSubject, setSelectedSubject] = useState('All')
  const [selectedStatus, setSelectedStatus] = useState('All')

  // Navigation & Page State
  const [view, setView] = useState<'list' | 'detail'>('list')
  const [selectedAssignment, setSelectedAssignment] = useState<AssignmentItem | null>(null)
  const [viewingPdfStudent, setViewingPdfStudent] = useState<StudentSubmissionItem | null>(null)

  // Create Assignment Modal State (Clean non-prefilled default values)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newAcademicYear, setNewAcademicYear] = useState('')
  const [newClass, setNewClass] = useState('')
  const [newSubject, setNewSubject] = useState('')
  const [newTeacher, setNewTeacher] = useState('')
  const [newDueDate, setNewDueDate] = useState('')

  const filteredAssignments = assignmentsList.filter(a => {
    const ayMatch = selectedAcademicYear === 'All' || a.academicYear === selectedAcademicYear
    const classMatch = selectedClass === 'All' || a.class === selectedClass
    const subjectMatch = selectedSubject === 'All' || a.subject === selectedSubject
    const statusMatch = selectedStatus === 'All' || a.status === selectedStatus
    return ayMatch && classMatch && subjectMatch && statusMatch
  })

  // KPI Calculations (3 Cards Layout)
  const totalAssignmentsCount = assignmentsList.length
  const activeAssignmentsCount = assignmentsList.filter(a => a.status === 'Active').length
  const completedAssignmentsCount = assignmentsList.filter(a => a.status === 'Completed').length

  // Handle Row Click: Navigate to Full Page Detail View
  const handleAssignmentRowClick = (assignment: AssignmentItem) => {
    setSelectedAssignment(assignment)
    setView('detail')
  }

  // Handle Create Assignment Submission
  const handleCreateAssignmentSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim() || !newAcademicYear || !newClass || !newSubject || !newTeacher || !newDueDate) {
      alert('Please fill in all required fields.')
      return
    }

    const nextId = assignmentsList.length + 1
    const newAssignment: AssignmentItem = {
      id: nextId,
      code: `ASN-0${100 + nextId}`,
      title: newTitle.trim(),
      academicYear: newAcademicYear,
      class: newClass,
      subject: newSubject,
      teacher: newTeacher,
      dueDate: newDueDate,
      totalStudents: 50,
      submitted: 0,
      status: 'Active'
    }

    setAssignmentsList([newAssignment, ...assignmentsList])
    setNewTitle('')
    setNewAcademicYear('')
    setNewClass('')
    setNewSubject('')
    setNewTeacher('')
    setNewDueDate('')
    setShowCreateModal(false)
  }

  // Reset Create Modal Form
  const handleOpenCreateModal = () => {
    setNewTitle('')
    setNewAcademicYear('')
    setNewClass('')
    setNewSubject('')
    setNewTeacher('')
    setNewDueDate('')
    setShowCreateModal(true)
  }

  // Get student submissions list for selected assignment
  const getSubmissionsForAssignment = (assignmentId: number): StudentSubmissionItem[] => {
    return mockStudentSubmissions[assignmentId] || [
      { id: 901, rollNo: '001', studentName: 'Tom Edward', submittedDate: '2026-06-28 14:30', status: 'Submitted', fileUrl: '#', fileName: 'submitted_document_001.pdf' },
      { id: 902, rollNo: '002', studentName: 'Juda Jayden', submittedDate: '2026-06-29 09:15', status: 'Submitted', fileUrl: '#', fileName: 'submitted_document_002.pdf' },
      { id: 903, rollNo: '003', studentName: 'Talia Cole', submittedDate: null, status: 'Pending', fileUrl: null, fileName: null }
    ]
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
              {/* Clean 2-line Create Assignment Button */}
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

          {/* Filter Section Card */}
          <div className="assignments-filters-card">
            <div className="assignments-filters-header">
              <Filter size={16} className="assignments-filter-icon" />
              <span>Filter Assignment Records</span>
            </div>
            <div className="assignments-filters-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
              <div className="assignments-filter-group">
                <label className="assignments-filter-label">Academic Year</label>
                <select className="assignments-filter-select" value={selectedAcademicYear} onChange={e => setSelectedAcademicYear(e.target.value)}>
                  <option value="All">All Years</option>
                  <option value="2025-2026">2025-2026</option>
                  <option value="2026-2027">2026-2027</option>
                </select>
              </div>
              <div className="assignments-filter-group">
                <label className="assignments-filter-label">Class</label>
                <select className="assignments-filter-select" value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
                  <option value="All">All Classes</option>
                  <option value="1st Standard">1st Standard</option>
                  <option value="5th Standard">5th Standard</option>
                  <option value="8th Standard">8th Standard</option>
                </select>
              </div>
              <div className="assignments-filter-group">
                <label className="assignments-filter-label">Subject</label>
                <select className="assignments-filter-select" value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
                  <option value="All">All Subjects</option>
                  <option value="English">English</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Science">Science</option>
                  <option value="Social Studies">Social Studies</option>
                </select>
              </div>
              <div className="assignments-filter-group">
                <label className="assignments-filter-label">Status</label>
                <select className="assignments-filter-select" value={selectedStatus} onChange={e => setSelectedStatus(e.target.value)}>
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                  <option value="Overdue">Overdue</option>
                </select>
              </div>
            </div>
          </div>

          {/* Main Data Table */}
          <div className="assignments-table-card">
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
                  </tr>
                </thead>
                <tbody>
                  {filteredAssignments.length > 0 ? (
                    filteredAssignments.map(assignment => {
                      const subPercent = Math.round((assignment.submitted / assignment.totalStudents) * 100)
                      
                      let statusBadgeClass = 'active'
                      if (assignment.status === 'Completed') statusBadgeClass = 'completed'
                      if (assignment.status === 'Overdue') statusBadgeClass = 'overdue'

                      return (
                        <tr 
                          key={assignment.id} 
                          className="clickable-assignment-row"
                          onClick={() => handleAssignmentRowClick(assignment)}
                          title="Click to view detailed student submissions page"
                        >
                          <td>
                            <div className="assignment-title">{assignment.title}</div>
                            <div className="assignment-code">
                              <BookOpen size={12} style={{ display: 'inline', marginRight: '4px' }}/> {assignment.code}
                            </div>
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            <div style={{ fontWeight: 600, color: '#1e293b' }}>{assignment.class}</div>
                            <div className="assignment-meta">{assignment.subject}</div>
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 500 }}>
                              <User size={14} style={{ color: '#64748b' }} />
                              {assignment.teacher}
                            </div>
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#475569' }}>
                              <Calendar size={14} style={{ color: '#64748b' }} />
                              {new Date(assignment.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                            </div>
                          </td>
                          <td>
                            <div className="progress-container">
                              <div className="progress-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' }}>
                                <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#1e293b' }}>{assignment.submitted} / {assignment.totalStudents}</span>
                                <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', background: '#f1f5f9', padding: '1px 6px', borderRadius: '4px' }}>{subPercent}%</span>
                              </div>
                              <div className="progress-bar-bg">
                                <div className="progress-bar-fill submission" style={{ width: `${subPercent}%` }}></div>
                              </div>
                            </div>
                          </td>
                          <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                            <span className={`assignment-status-badge ${statusBadgeClass}`}>
                              {assignment.status}
                            </span>
                          </td>
                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                          <BookOpen size={32} style={{ color: '#cbd5e1' }} />
                          <span style={{ fontWeight: 600 }}>No assignments found matching filters.</span>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* ===== FULL-PAGE DETAIL VIEW FOR ASSIGNMENT SUBMISSIONS ===== */
        selectedAssignment && (
          <div className="assignment-detail-view" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Redesigned Navigation Header with Structured Meta Cards */}
            <div className="assignments-detail-nav" style={{ background: '#ffffff', padding: '20px 24px', borderRadius: '14px', border: '1px solid rgba(95, 53, 104, 0.1)', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <button 
                  className="assignments-back-btn"
                  onClick={() => setView('list')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#5F3568', fontWeight: 700, fontSize: '13.5px', cursor: 'pointer' }}
                >
                  <ArrowLeft size={16} /> Back to Assignments
                </button>

                <span className={`assignment-status-badge ${selectedAssignment.status.toLowerCase()}`}>
                  {selectedAssignment.status}
                </span>
              </div>

              <div>
                <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 800, color: '#1e293b' }}>
                  {selectedAssignment.title}
                </h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '12px' }}>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '6px 12px', borderRadius: '8px', fontSize: '12.5px', color: '#475569' }}>
                    Class: <strong style={{ color: '#1e293b' }}>{selectedAssignment.class}</strong>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '6px 12px', borderRadius: '8px', fontSize: '12.5px', color: '#475569' }}>
                    Subject: <strong style={{ color: '#1e293b' }}>{selectedAssignment.subject}</strong>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '6px 12px', borderRadius: '8px', fontSize: '12.5px', color: '#475569' }}>
                    Assigned Teacher: <strong style={{ color: '#1e293b' }}>{selectedAssignment.teacher}</strong>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '6px 12px', borderRadius: '8px', fontSize: '12.5px', color: '#475569' }}>
                    Due Date: <strong style={{ color: '#1e293b' }}>{new Date(selectedAssignment.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Submissions Summary Card (Renamed to Student Submissions List) */}
            <div className="assignments-table-card">
              <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#1e293b' }}>
                  Student Submissions List
                </h3>
                <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#5F3568' }}>
                  Total Submissions: {selectedAssignment.submitted} / {selectedAssignment.totalStudents} ({Math.round((selectedAssignment.submitted / selectedAssignment.totalStudents) * 100)}%)
                </span>
              </div>

              <div className="assignments-table-responsive">
                <table className="assignments-table">
                  <thead>
                    <tr>
                      <th style={{ width: '100px' }}>Roll No</th>
                      <th>Student Name</th>
                      <th>Submitted Date</th>
                      <th style={{ width: '150px' }}>Status</th>
                      <th>Submitted Attachment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getSubmissionsForAssignment(selectedAssignment.id).map(student => (
                      <tr key={student.id}>
                        <td style={{ fontWeight: 700 }}>{student.rollNo}</td>
                        <td style={{ fontWeight: 600, color: '#1e293b' }}>{student.studentName}</td>
                        <td style={{ fontSize: '13px', color: '#64748b' }}>
                          {student.submittedDate ? student.submittedDate : '—'}
                        </td>
                        <td>
                          <span style={{
                            display: 'inline-block',
                            padding: '4px 10px',
                            borderRadius: '12px',
                            fontSize: '12px',
                            fontWeight: 700,
                            background: student.status === 'Submitted' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                            color: student.status === 'Submitted' ? '#059669' : '#dc2626'
                          }}>
                            {student.status}
                          </span>
                        </td>
                        <td>
                          {student.fileUrl ? (
                            <button
                              type="button"
                              onClick={() => setViewingPdfStudent(student)}
                              style={{
                                background: '#f8fafc',
                                border: '1px solid #cbd5e1',
                                borderRadius: '6px',
                                padding: '6px 12px',
                                color: '#5F3568',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                fontSize: '12.5px',
                                fontWeight: 700
                              }}
                            >
                              <FileText size={14} /> {student.fileName}
                            </button>
                          ) : (
                            <span style={{ color: '#94a3b8', fontSize: '12.5px' }}>Not Uploaded</span>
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

      {/* ===== CREATE NEW ASSIGNMENT MODAL (Un-prefilled options & styled Title input) ===== */}
      {showCreateModal && (
        <div className="layout-modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="layout-modal-card" style={{ maxWidth: '580px', borderRadius: '14px', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header" style={{ background: '#5F3568', color: '#ffffff', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Plus size={20} style={{ color: '#ffffff' }} />
                <div>
                  <h3 style={{ margin: 0, color: '#ffffff', fontSize: '17px', fontWeight: 600 }}>
                    Create New Assignment
                  </h3>
                  <span style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.8)' }}>
                    Add assignment details for your class
                  </span>
                </div>
              </div>
              <button 
                type="button" 
                className="layout-modal-close" 
                onClick={() => setShowCreateModal(false)}
                style={{ background: 'rgba(255, 255, 255, 0.15)', color: '#ffffff', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateAssignmentSubmit}>
              <div className="layout-modal-body" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div className="assignments-filter-group">
                    <label className="assignments-filter-label">Academic Year *</label>
                    <select className="assignments-filter-select" value={newAcademicYear} onChange={e => setNewAcademicYear(e.target.value)} required>
                      <option value="">Select Academic Year</option>
                      <option value="2025-2026">2025-2026</option>
                      <option value="2026-2027">2026-2027</option>
                    </select>
                  </div>
                  <div className="assignments-filter-group">
                    <label className="assignments-filter-label">Class *</label>
                    <select className="assignments-filter-select" value={newClass} onChange={e => setNewClass(e.target.value)} required>
                      <option value="">Select Class</option>
                      <option value="1st Standard">1st Standard</option>
                      <option value="5th Standard">5th Standard</option>
                      <option value="8th Standard">8th Standard</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div className="assignments-filter-group">
                    <label className="assignments-filter-label">Subject *</label>
                    <select className="assignments-filter-select" value={newSubject} onChange={e => setNewSubject(e.target.value)} required>
                      <option value="">Select Subject</option>
                      <option value="English">English</option>
                      <option value="Mathematics">Mathematics</option>
                      <option value="Science">Science</option>
                      <option value="Social Studies">Social Studies</option>
                    </select>
                  </div>
                  <div className="assignments-filter-group">
                    <label className="assignments-filter-label">Subject Teacher *</label>
                    <select className="assignments-filter-select" value={newTeacher} onChange={e => setNewTeacher(e.target.value)} required>
                      <option value="">Select Teacher</option>
                      <option value="Vinay KV">Vinay KV</option>
                      <option value="Jane Smith">Jane Smith</option>
                      <option value="Robert Lee">Robert Lee</option>
                      <option value="Alice Brown">Alice Brown</option>
                    </select>
                  </div>
                </div>

                {/* Assignment Title Field with Proper Modal Input Styling */}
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
                  style={{ padding: '8px 18px', borderRadius: '8px', fontSize: '13.5px', fontWeight: 600, border: 'none', background: '#5F3568', color: '#ffffff', cursor: 'pointer' }}
                >
                  Create Assignment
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

            <div className="layout-modal-body" style={{ padding: '24px', background: '#f1f5f9' }}>
              <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '24px', minHeight: '260px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>
                    <div>
                      <strong style={{ fontSize: '15px', color: '#1e293b' }}>{selectedAssignment.title}</strong>
                      <div style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>Class: {selectedAssignment.class} • Subject: {selectedAssignment.subject}</div>
                    </div>
                    <span style={{ fontSize: '11.5px', background: '#e0f2fe', color: '#0284c7', padding: '4px 8px', borderRadius: '6px', fontWeight: 700, height: 'fit-content' }}>
                      PDF Attachment
                    </span>
                  </div>

                  <p style={{ fontSize: '13px', color: '#475569', lineHeight: 1.6 }}>
                    This document was submitted by parent/student <strong>{viewingPdfStudent.studentName}</strong> via the VidhyardhiERP Parents Portal on <em>{viewingPdfStudent.submittedDate}</em>.
                  </p>
                </div>

                <div style={{ background: '#f8fafc', border: '1px border-dashed #cbd5e1', borderRadius: '8px', padding: '14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <FileText size={24} style={{ color: '#5F3568' }} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '13.5px', color: '#1e293b' }}>{viewingPdfStudent.fileName}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748b' }}>Size: 1.4 MB • Format: PDF</div>
                    </div>
                  </div>
                  <a
                    href="#"
                    onClick={(e) => { e.preventDefault(); alert(`Downloading ${viewingPdfStudent.fileName}...`); }}
                    style={{ background: '#5F3568', color: '#ffffff', padding: '7px 14px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 700, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <Download size={14} /> Download PDF
                  </a>
                </div>
              </div>
            </div>

            <div className="layout-modal-footer" style={{ padding: '14px 24px', background: '#ffffff', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end' }}>
              <button 
                type="button"
                onClick={() => setViewingPdfStudent(null)}
                style={{ padding: '8px 18px', borderRadius: '8px', fontSize: '13.5px', fontWeight: 600, border: '1px solid #cbd5e1', background: '#ffffff', color: '#475569', cursor: 'pointer' }}
              >
                Back to Submissions
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
