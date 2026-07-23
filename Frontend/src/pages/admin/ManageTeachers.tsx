import React, { useState } from 'react'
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
  BookOpen,
  TrendingUp,
  Check,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import '../../styles/admin/ManageUsers.css'
import '../../styles/admin/Teachers.css'

export interface TeachingAssignment {
  id: string
  className: string
  section: string
  subject: string
}

export interface Teacher {
  id: string
  firstName: string
  lastName: string
  gender: string
  dateOfBirth: string
  academicYear: string
  idNo: string
  phone: string
  email: string
  assignments: TeachingAssignment[]
  status: 'active' | 'inactive'
}

const mockAcademicYears = ['2025 - 2026', '2026 - 2027', '2024 - 2025']
const availableClasses = ['Class A', 'Class B', 'Class C', 'Class D', '5th Standard', '6th Standard']
const availableSections = ['Section A', 'Section B', 'Section C', 'Section D']
const availableSubjectsList = [
  'Mathematics',
  'Science',
  'English',
  'Physics',
  'Chemistry',
  'Biology',
  'Social Studies',
  'Computer Science',
  'Environmental Science',
  'Hindi',
  'Physical Education'
]

const initialMockTeachers: Teacher[] = [
  {
    id: 'TCH-101',
    firstName: 'Jane',
    lastName: 'Smith',
    gender: 'Female',
    dateOfBirth: '1988-04-12',
    academicYear: '2025 - 2026',
    idNo: 'TCH-101',
    phone: '+91 9876543210',
    email: 'jane.smith@vidhyardhi.edu',
    assignments: [
      { id: 'as-1', className: 'Class A', section: 'Section A', subject: 'Mathematics' },
      { id: 'as-2', className: 'Class A', section: 'Section B', subject: 'Mathematics' }
    ],
    status: 'active'
  },
  {
    id: 'TCH-102',
    firstName: 'Robert',
    lastName: 'Lee',
    gender: 'Male',
    dateOfBirth: '1985-09-25',
    academicYear: '2025 - 2026',
    idNo: 'TCH-102',
    phone: '+91 9876543211',
    email: 'robert.lee@vidhyardhi.edu',
    assignments: [
      { id: 'as-3', className: 'Class A', section: 'Section B', subject: 'Science' },
      { id: 'as-4', className: 'Class B', section: 'Section A', subject: 'Physics' }
    ],
    status: 'active'
  },
  {
    id: 'TCH-103',
    firstName: 'Alice',
    lastName: 'Brown',
    gender: 'Female',
    dateOfBirth: '1990-11-05',
    academicYear: '2025 - 2026',
    idNo: 'TCH-103',
    phone: '+91 9876543212',
    email: 'alice.brown@vidhyardhi.edu',
    assignments: [
      { id: 'as-5', className: 'Class B', section: 'Section A', subject: 'Biology' }
    ],
    status: 'active'
  },
  {
    id: 'TCH-104',
    firstName: 'John',
    lastName: 'Doe',
    gender: 'Male',
    dateOfBirth: '1987-03-14',
    academicYear: '2025 - 2026',
    idNo: 'TCH-104',
    phone: '+91 9876543213',
    email: 'john.doe@vidhyardhi.edu',
    assignments: [{ id: 'as-6', className: 'Class B', section: 'Section B', subject: 'English' }],
    status: 'active'
  },
  {
    id: 'TCH-105',
    firstName: 'Mary',
    lastName: 'Johnson',
    gender: 'Female',
    dateOfBirth: '1992-07-22',
    academicYear: '2025 - 2026',
    idNo: 'TCH-105',
    phone: '+91 9876543214',
    email: 'mary.johnson@vidhyardhi.edu',
    assignments: [{ id: 'as-7', className: 'Class C', section: 'Section A', subject: 'Physics' }],
    status: 'active'
  },
  {
    id: 'TCH-106',
    firstName: 'Charlie',
    lastName: 'Davis',
    gender: 'Male',
    dateOfBirth: '1989-12-01',
    academicYear: '2025 - 2026',
    idNo: 'TCH-106',
    phone: '+91 9876543215',
    email: 'charlie.davis@vidhyardhi.edu',
    assignments: [{ id: 'as-8', className: 'Class C', section: 'Section B', subject: 'Chemistry' }],
    status: 'active'
  },
  {
    id: 'TCH-107',
    firstName: 'Emily',
    lastName: 'Wilson',
    gender: 'Female',
    dateOfBirth: '1991-05-18',
    academicYear: '2025 - 2026',
    idNo: 'TCH-107',
    phone: '+91 9876543216',
    email: 'emily.wilson@vidhyardhi.edu',
    assignments: [{ id: 'as-9', className: '5th Standard', section: 'Section A', subject: 'Social Studies' }],
    status: 'active'
  },
  {
    id: 'TCH-108',
    firstName: 'David',
    lastName: 'Taylor',
    gender: 'Male',
    dateOfBirth: '1984-08-30',
    academicYear: '2025 - 2026',
    idNo: 'TCH-108',
    phone: '+91 9876543217',
    email: 'david.taylor@vidhyardhi.edu',
    assignments: [{ id: 'as-10', className: '6th Standard', section: 'Section A', subject: 'Computer Science' }],
    status: 'active'
  },
  {
    id: 'TCH-109',
    firstName: 'Sophia',
    lastName: 'Anderson',
    gender: 'Female',
    dateOfBirth: '1993-01-10',
    academicYear: '2025 - 2026',
    idNo: 'TCH-109',
    phone: '+91 9876543218',
    email: 'sophia.a@vidhyardhi.edu',
    assignments: [{ id: 'as-11', className: 'Class A', section: 'Section C', subject: 'Hindi' }],
    status: 'active'
  },
  {
    id: 'TCH-110',
    firstName: 'James',
    lastName: 'Thomas',
    gender: 'Male',
    dateOfBirth: '1986-06-15',
    academicYear: '2025 - 2026',
    idNo: 'TCH-110',
    phone: '+91 9876543219',
    email: 'james.t@vidhyardhi.edu',
    assignments: [{ id: 'as-12', className: 'Class B', section: 'Section C', subject: 'Physical Education' }],
    status: 'active'
  }
]

export default function ManageTeachers() {
  const [teachers, setTeachers] = useState<Teacher[]>(initialMockTeachers)
  
  // Search state: searchInputValue is typed, appliedSearchQuery is executed on Search button click
  const [searchInputValue, setSearchInputValue] = useState('')
  const [appliedSearchQuery, setAppliedSearchQuery] = useState('')
  
  const [selectedAcademicYear, setSelectedAcademicYear] = useState('2025 - 2026')

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1)
  const RECORDS_PER_PAGE = 7

  // Modals state
  const [viewingTeacher, setViewingTeacher] = useState<Teacher | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null)
  const [deletingTeacher, setDeletingTeacher] = useState<Teacher | null>(null)
  const [formError, setFormError] = useState('')

  // Promote Teachers Modal State
  const [showPromoteModal, setShowPromoteModal] = useState(false)
  const [selectedTeacherIdsToPromote, setSelectedTeacherIdsToPromote] = useState<string[]>([])
  const [promoteFromAcademicYear, setPromoteFromAcademicYear] = useState('2025 - 2026')
  const [promoteTargetAcademicYear, setPromoteTargetAcademicYear] = useState('2026 - 2027')
  const [promoteSearchQuery, setPromoteSearchQuery] = useState('')

  // Form State according to user requirements
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [gender, setGender] = useState('Male')
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [academicYear, setAcademicYear] = useState('2025 - 2026')
  const [idNo, setIdNo] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')

  // Teaching Assignments State
  const [assignments, setAssignments] = useState<TeachingAssignment[]>([
    { id: 'as-init-1', className: '', section: '', subject: '' }
  ])

  const handleOpenAddModal = () => {
    setEditingTeacher(null)
    setFirstName('')
    setLastName('')
    setGender('Male')
    setDateOfBirth('')
    setAcademicYear('2025 - 2026')
    setIdNo('')
    setPhone('')
    setEmail('')
    setAssignments([
      { id: `as-${Date.now()}`, className: '', section: '', subject: '' }
    ])
    setFormError('')
    setShowModal(true)
  }

  const handleEditClick = (teacher: Teacher, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    setEditingTeacher(teacher)
    setFirstName(teacher.firstName)
    setLastName(teacher.lastName)
    setGender(teacher.gender)
    setDateOfBirth(teacher.dateOfBirth)
    setAcademicYear(teacher.academicYear)
    setIdNo(teacher.idNo)
    setPhone(teacher.phone)
    setEmail(teacher.email)
    setAssignments(teacher.assignments.length > 0 ? teacher.assignments : [
      { id: `as-${Date.now()}`, className: '', section: '', subject: '' }
    ])
    setFormError('')
    setShowModal(true)
  }

  const handleDeleteClick = (teacher: Teacher, e: React.MouseEvent) => {
    e.stopPropagation()
    setDeletingTeacher(teacher)
  }

  const confirmDelete = () => {
    if (deletingTeacher) {
      setTeachers(teachers.filter(t => t.id !== deletingTeacher.id))
      if (viewingTeacher?.id === deletingTeacher.id) {
        setViewingTeacher(null)
      }
      setDeletingTeacher(null)
    }
  }

  const handleToggleTeacherStatus = (teacher: Teacher, e: React.MouseEvent) => {
    e.stopPropagation()
    const nextStatus: 'active' | 'inactive' = teacher.status === 'active' ? 'inactive' : 'active'
    setTeachers(teachers.map(t => t.id === teacher.id ? { ...t, status: nextStatus } : t))
    if (viewingTeacher && viewingTeacher.id === teacher.id) {
      setViewingTeacher({ ...viewingTeacher, status: nextStatus })
    }
  }

  // Promote Teachers Handlers
  const handleOpenPromoteModal = () => {
    setSelectedTeacherIdsToPromote([])
    setPromoteFromAcademicYear(mockAcademicYears[0] || '2025 - 2026')
    setPromoteTargetAcademicYear(mockAcademicYears[1] || '2026 - 2027')
    setPromoteSearchQuery('')
    setShowPromoteModal(true)
  }

  const toggleSelectTeacherForPromote = (id: string) => {
    if (selectedTeacherIdsToPromote.includes(id)) {
      setSelectedTeacherIdsToPromote(selectedTeacherIdsToPromote.filter(tId => tId !== id))
    } else {
      setSelectedTeacherIdsToPromote([...selectedTeacherIdsToPromote, id])
    }
  }

  const toggleSelectAllPromote = () => {
    if (selectedTeacherIdsToPromote.length === filteredTeachersForPromote.length) {
      setSelectedTeacherIdsToPromote([])
    } else {
      setSelectedTeacherIdsToPromote(filteredTeachersForPromote.map(t => t.id))
    }
  }

  const handleSavePromote = () => {
    if (selectedTeacherIdsToPromote.length === 0) return

    setTeachers(teachers.map(t => {
      if (selectedTeacherIdsToPromote.includes(t.id)) {
        return {
          ...t,
          academicYear: promoteTargetAcademicYear
        }
      }
      return t
    }))

    setShowPromoteModal(false)
  }

  // Assignment Management Handlers
  const handleAddAssignment = () => {
    setAssignments([
      ...assignments,
      {
        id: `as-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        className: '',
        section: '',
        subject: ''
      }
    ])
  }

  const handleRemoveAssignment = (id: string) => {
    if (assignments.length > 1) {
      setAssignments(assignments.filter(a => a.id !== id))
    }
  }

  const handleUpdateAssignment = (id: string, field: keyof TeachingAssignment, value: string) => {
    setAssignments(assignments.map(a => a.id === id ? { ...a, [field]: value } : a))
  }

  const handleSaveTeacher = (e: React.FormEvent) => {
    e.preventDefault()

    if (!firstName.trim() || !lastName.trim()) {
      setFormError('Please enter First Name and Last Name.')
      return
    }

    if (!email.trim()) {
      setFormError('Please enter Email Address.')
      return
    }

    const teacherId = idNo.trim() || editingTeacher?.id || `TCH-${Date.now().toString().slice(-4)}`

    const finalTeacherData: Teacher = {
      id: teacherId,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      gender,
      dateOfBirth,
      academicYear,
      idNo: teacherId,
      phone: phone.trim(),
      email: email.trim(),
      assignments: assignments.filter(a => a.className && a.section && a.subject),
      status: editingTeacher ? editingTeacher.status : 'active'
    }

    if (editingTeacher) {
      setTeachers(teachers.map(t => t.id === editingTeacher.id ? finalTeacherData : t))
      if (viewingTeacher?.id === editingTeacher.id) {
        setViewingTeacher(finalTeacherData)
      }
    } else {
      setTeachers([finalTeacherData, ...teachers])
    }

    setShowModal(false)
  }

  // Handle Search Submission
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setAppliedSearchQuery(searchInputValue)
    setCurrentPage(1)
  }

  // Filtered List based on Applied Search & Academic Year Dropdown
  const filteredTeachers = teachers.filter(t => {
    const q = appliedSearchQuery.toLowerCase().trim()
    const fullName = `${t.firstName} ${t.lastName}`.toLowerCase()
    const matchesSearch = 
      !q ||
      fullName.includes(q) ||
      t.email.toLowerCase().includes(q) ||
      t.idNo.toLowerCase().includes(q)

    const matchesAY = selectedAcademicYear === 'All' || t.academicYear === selectedAcademicYear

    return matchesSearch && matchesAY
  })

  // Pagination Calculations
  const totalFilteredCount = filteredTeachers.length
  const totalPages = Math.ceil(totalFilteredCount / RECORDS_PER_PAGE) || 1
  const currentPaginatedTeachers = filteredTeachers.slice(
    (currentPage - 1) * RECORDS_PER_PAGE,
    currentPage * RECORDS_PER_PAGE
  )

  // Filtered Teachers for Promote Modal search
  const filteredTeachersForPromote = teachers.filter(t => {
    const q = promoteSearchQuery.toLowerCase()
    const fullName = `${t.firstName} ${t.lastName}`.toLowerCase()
    const matchesSearch = fullName.includes(q) || t.email.toLowerCase().includes(q) || t.idNo.toLowerCase().includes(q)
    const matchesFromAY = !promoteFromAcademicYear || t.academicYear === promoteFromAcademicYear
    return matchesSearch && matchesFromAY
  })

  const totalTeachers = teachers.length
  const maleTeachersCount = teachers.filter(t => t.gender === 'Male').length
  const femaleTeachersCount = teachers.filter(t => t.gender === 'Female').length

  return (
    <div className="manage-users-container">
      {/* Stats Cards */}
      <div className="stats-cards-container">
        <div className="stat-card total-classes-card">
          <div className="stat-card-left">
            <div className="stat-card-icon-wrapper primary">
              <Users className="stat-card-icon" />
            </div>
            <div className="stat-card-content">
              <span className="stat-card-title">Total Teachers</span>
              <span className="stat-card-value">{totalTeachers}</span>
            </div>
          </div>
          <button className="add-user-btn inline-add-class-btn" onClick={handleOpenAddModal}>
            <Plus size={16} />
            <span>Add New Teacher</span>
          </button>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon-wrapper info" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#2563eb' }}>
            <User className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Male Teachers</span>
            <span className="stat-card-value">{maleTeachersCount}</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon-wrapper warning" style={{ backgroundColor: 'rgba(236, 72, 153, 0.1)', color: '#db2777' }}>
            <UserCheck className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Female Teachers</span>
            <span className="stat-card-value">{femaleTeachersCount}</span>
          </div>
        </div>
      </div>

      {/* Action & Filter Bar */}
      <div className="academic-actions-bar" style={{ marginBottom: '20px' }}>
        {/* Search Form with Input + Search Button */}
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '280px' }}>
          <div className="search-box-wrapper" style={{ flex: 1, maxWidth: '100%' }}>
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              className="academic-search-input" 
              placeholder="Search teacher by name, email, ID..."
              value={searchInputValue}
              onChange={(e) => setSearchInputValue(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>
          <button 
            type="submit" 
            className="table-search-btn"
            style={{
              padding: '9px 18px',
              borderRadius: '8px',
              backgroundColor: '#5F3568',
              color: '#ffffff',
              border: 'none',
              fontWeight: 600,
              fontSize: '13.5px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'background-color 0.2s ease'
            }}
          >
            Search
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <div className="filter-box-wrapper">
            <Filter size={16} className="filter-icon" />
            <select 
              value={selectedAcademicYear} 
              onChange={(e) => {
                setSelectedAcademicYear(e.target.value)
                setCurrentPage(1)
              }}
              className="academic-status-select"
            >
              <option value="All">All Academic Years</option>
              {mockAcademicYears.map(ay => (
                <option key={ay} value={ay}>{ay}</option>
              ))}
            </select>
          </div>

          <button 
            className="promote-teachers-btn" 
            onClick={handleOpenPromoteModal}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 16px',
              borderRadius: '10px',
              border: '1px solid rgba(95, 53, 104, 0.2)',
              backgroundColor: 'rgba(95, 53, 104, 0.08)',
              color: '#5F3568',
              fontSize: '13.5px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <TrendingUp size={16} />
            <span>Promote Teachers</span>
          </button>
        </div>
      </div>

      {/* Teachers Table */}
      <div className="users-table-wrapper">
        <table className="users-table">
          <thead>
            <tr>
              <th style={{ textAlign: 'left' }}>Teacher Name</th>
              <th style={{ textAlign: 'left' }}>ID No</th>
              <th style={{ textAlign: 'left' }}>Gender & DOB</th>
              {selectedAcademicYear === 'All' && <th style={{ textAlign: 'left' }}>Academic Year</th>}
              <th style={{ textAlign: 'left' }}>Contact Info</th>
              <th style={{ textAlign: 'left' }}>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentPaginatedTeachers.length > 0 ? (
              currentPaginatedTeachers.map(t => (
                <tr 
                  key={t.id}
                  className="clickable-class-row"
                  onClick={() => setViewingTeacher(t)}
                  title="Click to view teacher profile details"
                >
                  <td style={{ textAlign: 'left' }}>
                    <div className="user-cell">
                      <div className="user-avatar-placeholder" style={{ backgroundColor: '#5F3568', color: '#fff', width: '34px', height: '34px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '13.5px' }}>
                        {t.firstName.charAt(0)}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span className="user-name class-link-text">{t.firstName} {t.lastName}</span>
                        <span style={{ fontSize: '12px', color: '#6b7280' }}>{t.email}</span>
                      </div>
                    </div>
                  </td>
                  <td style={{ textAlign: 'left' }}>
                    <span className="reg-no-badge">{t.idNo}</span>
                  </td>
                  <td style={{ textAlign: 'left' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      <span className={`gender-badge ${t.gender.toLowerCase()}`} style={{ width: 'fit-content' }}>
                        {t.gender}
                      </span>
                      {t.dateOfBirth && (
                        <span style={{ fontSize: '11.5px', color: '#64748b' }}>{t.dateOfBirth}</span>
                      )}
                    </div>
                  </td>
                  {selectedAcademicYear === 'All' && (
                    <td style={{ textAlign: 'left' }}>
                      <span style={{ fontSize: '13px', color: '#475569', fontWeight: 500 }}>{t.academicYear}</span>
                    </td>
                  )}
                  <td style={{ textAlign: 'left' }}>
                    <span style={{ fontSize: '13px', color: '#4b5563' }}>{t.phone || 'N/A'}</span>
                  </td>
                  <td style={{ textAlign: 'left' }} onClick={(e) => e.stopPropagation()}>
                    <button 
                      type="button"
                      className={`toggle-switch-btn ${t.status === 'active' ? 'active' : 'inactive'}`}
                      onClick={(e) => handleToggleTeacherStatus(t, e)}
                      title={t.status === 'active' ? 'Click to deactivate' : 'Click to activate'}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        width: '44px',
                        height: '24px',
                        borderRadius: '12px',
                        backgroundColor: t.status === 'active' ? '#10b981' : '#cbd5e1',
                        padding: '2px',
                        border: 'none',
                        cursor: 'pointer',
                        transition: 'background-color 0.2s ease',
                        position: 'relative'
                      }}
                    >
                      <span 
                        style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          backgroundColor: '#ffffff',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                          transform: t.status === 'active' ? 'translateX(20px)' : 'translateX(0px)',
                          transition: 'transform 0.2s ease'
                        }}
                      />
                    </button>
                  </td>
                  <td className="text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="user-action-buttons" style={{ justifyContent: 'flex-end' }}>
                      <button className="user-action-btn edit" title="Edit Teacher" onClick={(e) => handleEditClick(t, e)}>
                        <Edit2 size={14} />
                      </button>
                      <button className="user-action-btn delete" title="Delete Teacher" onClick={(e) => handleDeleteClick(t, e)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={selectedAcademicYear === 'All' ? 7 : 6} style={{ textAlign: 'center', padding: '36px', color: '#6b7280' }}>
                  No teachers found matching your search criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* PAGINATION BAR */}
        {totalFilteredCount > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderTop: '1px solid rgba(0, 0, 0, 0.06)', background: '#fafafa', borderRadius: '0 0 12px 12px' }}>
            <button
              type="button"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 14px',
                borderRadius: '8px',
                border: '1px solid rgba(95, 53, 104, 0.2)',
                backgroundColor: currentPage === 1 ? '#f1f5f9' : '#ffffff',
                color: currentPage === 1 ? '#9ca3af' : '#5F3568',
                fontSize: '13px',
                fontWeight: 600,
                cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <ChevronLeft size={16} /> Previous
            </button>

            <span style={{ fontSize: '13.5px', fontWeight: 600, color: '#374151' }}>
              Page <span style={{ color: '#5F3568', fontWeight: 700 }}>{currentPage}</span> of <span style={{ color: '#5F3568', fontWeight: 700 }}>{totalPages}</span>
            </span>

            <button
              type="button"
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages || totalPages === 0}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 14px',
                borderRadius: '8px',
                border: '1px solid rgba(95, 53, 104, 0.2)',
                backgroundColor: currentPage === totalPages || totalPages === 0 ? '#f1f5f9' : '#ffffff',
                color: currentPage === totalPages || totalPages === 0 ? '#9ca3af' : '#5F3568',
                fontSize: '13px',
                fontWeight: 600,
                cursor: currentPage === totalPages || totalPages === 0 ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      {/* VIEW TEACHER DETAILS MODAL */}
      {viewingTeacher && (
        <div className="layout-modal-overlay" onClick={() => setViewingTeacher(null)}>
          <div className="layout-modal-card teacher-modal-card" onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header">
              <div className="modal-header-title">
                <Users size={20} className="header-icon" />
                <h3>Teacher Profile Details</h3>
              </div>
              <button className="layout-modal-close" onClick={() => setViewingTeacher(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="layout-modal-body" style={{ maxHeight: '76vh', overflowY: 'auto' }}>
              <div className="teacher-modal-grid">
                {/* Left Side: Personal Information */}
                <div className="teacher-modal-left-col">
                  <h4 className="section-subtitle" style={{ marginTop: 0 }}>
                    <User size={16} /> Personal Information
                  </h4>

                  <div className="view-detail-card">
                    <div className="view-detail-row">
                      <span className="view-detail-label">Full Name:</span>
                      <span className="view-detail-value font-bold">{viewingTeacher.firstName} {viewingTeacher.lastName}</span>
                    </div>

                    <div className="view-detail-row">
                      <span className="view-detail-label">ID No:</span>
                      <span className="reg-no-badge">{viewingTeacher.idNo}</span>
                    </div>

                    <div className="view-detail-row">
                      <span className="view-detail-label">Gender:</span>
                      <span className={`gender-badge ${viewingTeacher.gender.toLowerCase()}`}>{viewingTeacher.gender}</span>
                    </div>

                    <div className="view-detail-row">
                      <span className="view-detail-label">Date of Birth:</span>
                      <span className="view-detail-value">{viewingTeacher.dateOfBirth || 'N/A'}</span>
                    </div>

                    <div className="view-detail-row">
                      <span className="view-detail-label">Academic Year:</span>
                      <span className="view-detail-value">{viewingTeacher.academicYear}</span>
                    </div>

                    <div className="view-detail-row">
                      <span className="view-detail-label">Phone Number:</span>
                      <span className="view-detail-value">{viewingTeacher.phone || 'N/A'}</span>
                    </div>

                    <div className="view-detail-row">
                      <span className="view-detail-label">Email Address:</span>
                      <span className="view-detail-value">{viewingTeacher.email}</span>
                    </div>
                  </div>
                </div>

                {/* Right Side: Assigned Classes & Subjects */}
                <div className="teacher-modal-right-col">
                  <h4 className="section-subtitle" style={{ marginTop: 0 }}>
                    <BookOpen size={16} /> Assigned Classes & Subjects ({viewingTeacher.assignments.length})
                  </h4>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {viewingTeacher.assignments.length > 0 ? (
                      viewingTeacher.assignments.map((as, idx) => (
                        <div key={as.id || idx} className="assignment-card" style={{ background: '#ffffff' }}>
                          <div className="assignment-card-header">
                            <span className="assignment-card-title">Assignment #{idx + 1}</span>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', fontSize: '13px' }}>
                            <div>
                              <span style={{ fontSize: '11px', color: '#64748b', display: 'block' }}>Class</span>
                              <strong>{as.className}</strong>
                            </div>
                            <div>
                              <span style={{ fontSize: '11px', color: '#64748b', display: 'block' }}>Section</span>
                              <strong>{as.section}</strong>
                            </div>
                            <div>
                              <span style={{ fontSize: '11px', color: '#64748b', display: 'block' }}>Subject</span>
                              <strong style={{ color: '#5F3568' }}>{as.subject}</strong>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div style={{ padding: '24px', textAlign: 'center', color: '#6b7280', background: '#f8fafc', borderRadius: '10px', fontSize: '13px' }}>
                        No class or subject assignments configured for this teacher.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="layout-modal-footer">
              <button type="button" className="modal-cancel-btn" onClick={() => setViewingTeacher(null)}>
                Close
              </button>
              <button 
                type="button" 
                className="modal-submit-btn" 
                onClick={() => {
                  const t = viewingTeacher
                  setViewingTeacher(null)
                  handleEditClick(t)
                }}
              >
                <Edit2 size={14} style={{ marginRight: '6px' }} /> Edit Teacher
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PROMOTE TEACHERS MODAL */}
      {showPromoteModal && (
        <div className="layout-modal-overlay" onClick={() => setShowPromoteModal(false)}>
          <div className="layout-modal-card" style={{ maxWidth: '620px' }} onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header">
              <div className="modal-header-title">
                <TrendingUp size={20} className="header-icon" />
                <h3>Promote Teachers</h3>
              </div>
              <button className="layout-modal-close" onClick={() => setShowPromoteModal(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="layout-modal-body" style={{ maxHeight: '72vh', overflowY: 'auto' }}>
              {/* Academic Year Selection Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '18px' }}>
                {/* From Academic Year */}
                <div className="teacher-form-group">
                  <label className="teacher-form-label" style={{ fontWeight: 600, color: '#1e293b' }}>
                    From Academic Year <span className="req">*</span>
                  </label>
                  <select 
                    value={promoteFromAcademicYear}
                    onChange={(e) => setPromoteFromAcademicYear(e.target.value)}
                    className="teacher-form-input"
                  >
                    {mockAcademicYears.map(ay => (
                      <option key={ay} value={ay}>{ay}</option>
                    ))}
                  </select>
                </div>

                {/* To Academic Year (Target) */}
                <div className="teacher-form-group">
                  <label className="teacher-form-label" style={{ fontWeight: 600, color: '#5F3568' }}>
                    To Academic Year (Target) <span className="req">*</span>
                  </label>
                  <select 
                    value={promoteTargetAcademicYear}
                    onChange={(e) => setPromoteTargetAcademicYear(e.target.value)}
                    className="teacher-form-input"
                    style={{ borderColor: '#5F3568', fontWeight: 600 }}
                  >
                    {mockAcademicYears.map(ay => (
                      <option key={ay} value={ay}>{ay}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Search input inside promote modal */}
              <div className="search-box-wrapper" style={{ maxWidth: '100%', marginBottom: '14px' }}>
                <Search size={16} className="search-icon" />
                <input
                  type="text"
                  className="academic-search-input"
                  placeholder="Search teachers by name or email..."
                  value={promoteSearchQuery}
                  onChange={(e) => setPromoteSearchQuery(e.target.value)}
                  style={{ fontSize: '13px', padding: '8px 10px 8px 32px' }}
                />
              </div>

              {/* Teacher Selection List Header (Select All) */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: '#f1f5f9', borderRadius: '8px', marginBottom: '8px' }}>
                <label className="custom-checkbox-label" style={{ margin: 0, fontSize: '13px', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={filteredTeachersForPromote.length > 0 && selectedTeacherIdsToPromote.length === filteredTeachersForPromote.length}
                    onChange={toggleSelectAllPromote}
                  />
                  <span className="checkbox-box">
                    {selectedTeacherIdsToPromote.length > 0 && <Check size={12} />}
                  </span>
                  <span className="checkbox-text">Select All Teachers ({filteredTeachersForPromote.length})</span>
                </label>
                <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>
                  {selectedTeacherIdsToPromote.length} Selected
                </span>
              </div>

              {/* Scrollable Teacher List */}
              <div style={{ maxHeight: '240px', overflowY: 'auto', border: '1px solid rgba(0, 0, 0, 0.08)', borderRadius: '10px' }}>
                {filteredTeachersForPromote.length > 0 ? (
                  filteredTeachersForPromote.map(t => {
                    const isSelected = selectedTeacherIdsToPromote.includes(t.id)
                    return (
                      <div
                        key={t.id}
                        className={`promote-teacher-item ${isSelected ? 'selected' : ''}`}
                        onClick={() => toggleSelectTeacherForPromote(t.id)}
                      >
                        <label className="custom-checkbox-label" onClick={e => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelectTeacherForPromote(t.id)}
                          />
                          <span className="checkbox-box">
                            {isSelected && <Check size={12} />}
                          </span>
                        </label>

                        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                          <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#1f2937' }}>
                            {t.firstName} {t.lastName}
                          </span>
                          <span style={{ fontSize: '12px', color: '#6b7280' }}>
                            {t.email} • {t.idNo}
                          </span>
                        </div>

                        <span className="meta-badge" style={{ fontSize: '11.5px' }}>
                          Current: {t.academicYear}
                        </span>
                      </div>
                    )
                  })
                ) : (
                  <div style={{ textAlign: 'center', padding: '24px', color: '#6b7280', fontSize: '13px' }}>
                    No teachers found for {promoteFromAcademicYear}.
                  </div>
                )}
              </div>
            </div>

            <div className="layout-modal-footer">
              <button type="button" className="modal-cancel-btn" onClick={() => setShowPromoteModal(false)}>
                Close
              </button>
              <button
                type="button"
                className="modal-submit-btn"
                onClick={handleSavePromote}
                disabled={selectedTeacherIdsToPromote.length === 0}
                style={{ opacity: selectedTeacherIdsToPromote.length === 0 ? 0.6 : 1, cursor: selectedTeacherIdsToPromote.length === 0 ? 'not-allowed' : 'pointer' }}
              >
                Save & Promote {selectedTeacherIdsToPromote.length > 0 ? `(${selectedTeacherIdsToPromote.length})` : ''}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT TEACHER MODAL (WIDE RECTANGLE SPLIT) */}
      {showModal && (
        <div className="layout-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="layout-modal-card teacher-modal-card" onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header">
              <div className="modal-header-title">
                <Users size={20} className="header-icon" />
                <h3>{editingTeacher ? 'Edit Teacher' : 'Add New Teacher'}</h3>
              </div>
              <button className="layout-modal-close" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveTeacher}>
              <div className="layout-modal-body" style={{ maxHeight: '76vh', overflowY: 'auto' }}>
                {formError && (
                  <div className="form-error-alert" style={{ marginBottom: '16px' }}>
                    <AlertTriangle size={16} />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="teacher-modal-grid">
                  {/* Left Side: Personal & Academic Info */}
                  <div className="teacher-modal-left-col">
                    <h4 className="section-subtitle" style={{ marginTop: 0 }}>
                      <Users size={16} /> Personal Information
                    </h4>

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
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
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

                    {/* Academic Year Dropdown */}
                    <div className="teacher-form-group">
                      <label className="teacher-form-label">Academic Year <span className="req">*</span></label>
                      <select 
                        value={academicYear}
                        onChange={(e) => setAcademicYear(e.target.value)}
                        className="teacher-form-input"
                      >
                        {mockAcademicYears.map(ay => (
                          <option key={ay} value={ay}>{ay}</option>
                        ))}
                      </select>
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
                        type="tel" 
                        placeholder="e.g. +91 9876543210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="teacher-form-input"
                      />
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
                    </div>
                  </div>

                  {/* Right Side: Select Subjects & Class Assignments */}
                  <div className="teacher-modal-right-col">
                    <h4 className="section-subtitle" style={{ marginTop: 0 }}>
                      <BookOpen size={16} /> Select Subjects & Class Assignments
                    </h4>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {assignments.map((assignment, index) => (
                        <div key={assignment.id} className="assignment-card">
                          <div className="assignment-card-header">
                            <span className="assignment-card-title">Teaching Assignment #{index + 1}</span>
                            {assignments.length > 1 && (
                              <button 
                                type="button" 
                                className="remove-assignment-btn" 
                                onClick={() => handleRemoveAssignment(assignment.id)}
                                title="Remove Assignment"
                              >
                                <X size={14} />
                              </button>
                            )}
                          </div>

                          {/* Class Name Dropdown */}
                          <div className="teacher-form-group">
                            <label className="teacher-form-label">Class Name <span className="req">*</span></label>
                            <select 
                              value={assignment.className}
                              onChange={(e) => handleUpdateAssignment(assignment.id, 'className', e.target.value)}
                              className="teacher-form-input"
                            >
                              <option value="">-- Select Class --</option>
                              {availableClasses.map(cls => (
                                <option key={cls} value={cls}>{cls}</option>
                              ))}
                            </select>
                          </div>

                          {/* Section Dropdown */}
                          <div className="teacher-form-group">
                            <label className="teacher-form-label">Section <span className="req">*</span></label>
                            <select 
                              value={assignment.section}
                              onChange={(e) => handleUpdateAssignment(assignment.id, 'section', e.target.value)}
                              className="teacher-form-input"
                            >
                              <option value="">-- Select Section --</option>
                              {availableSections.map(sec => (
                                <option key={sec} value={sec}>{sec}</option>
                              ))}
                            </select>
                          </div>

                          {/* Subject Dropdown */}
                          <div className="teacher-form-group">
                            <label className="teacher-form-label">Subject <span className="req">*</span></label>
                            <select 
                              value={assignment.subject}
                              onChange={(e) => handleUpdateAssignment(assignment.id, 'subject', e.target.value)}
                              className="teacher-form-input"
                            >
                              <option value="">-- Select Subject --</option>
                              {availableSubjectsList.map(sub => (
                                <option key={sub} value={sub}>{sub}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                      ))}

                      {/* Add Another Class/Section/Subject Assignment Button */}
                      <button 
                        type="button" 
                        className="add-assignment-btn" 
                        onClick={handleAddAssignment}
                      >
                        <Plus size={16} />
                        <span>Add Another Teaching Assignment</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="layout-modal-footer">
                <button type="button" className="modal-cancel-btn" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="modal-submit-btn">
                  {editingTeacher ? 'Save Changes' : 'Create Teacher'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingTeacher && (
        <div className="layout-modal-overlay" onClick={() => setDeletingTeacher(null)}>
          <div className="delete-modal-card" onClick={e => e.stopPropagation()}>
            <div className="delete-modal-header">
              <div className="delete-icon-wrapper">
                <AlertTriangle size={24} />
              </div>
              <h3>Confirm Delete</h3>
            </div>
            <div className="delete-modal-body">
              <p>
                Are you sure you want to delete <strong>"{deletingTeacher.firstName} {deletingTeacher.lastName}"</strong>?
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
