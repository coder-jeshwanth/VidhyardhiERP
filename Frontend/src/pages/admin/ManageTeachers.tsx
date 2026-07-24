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
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import { getAllTeachers, createTeacher, updateTeacher, deleteTeacher } from '../../utils/teacher'
import { getAllAcademicYears } from '../../utils/academicYear'
import '../../styles/admin/ManageUsers.css'
import '../../styles/admin/Teachers.css'

// Parse LocalDateTime from backend — handles both array [2025,6,1,0,0,0] and ISO string "2025-06-01T00:00:00"
const parseLocalDateTimeField = (val: any): string => {
  if (!val) return ''
  if (Array.isArray(val) && val.length >= 3) {
    const [year, month, day] = val
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  }
  if (typeof val === 'string') return val.split('T')[0]
  return ''
}

export interface TeachingAssignment {
  id: string
  className: string
  section: string
  subject: string
}

export interface Teacher {
  id: string | number
  userId?: string | number
  firstName: string
  lastName: string
  gender: string
  dateOfBirth: string
  academicYear: string
  academicYearId?: number
  idNo: string
  phone: string
  email: string
  assignments: TeachingAssignment[]
  status: 'active' | 'inactive'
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
  const [selectedTeacherIdsToPromote, setSelectedTeacherIdsToPromote] = useState<(string | number)[]>([])
  const [promoteFromAcademicYearId, setPromoteFromAcademicYearId] = useState<string | number>('')
  const [promoteTargetAcademicYearId, setPromoteTargetAcademicYearId] = useState<string | number>('')
  const [promoteSearchQuery, setPromoteSearchQuery] = useState('')

  // Form State
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [gender, setGender] = useState('Male')
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [academicYearId, setAcademicYearId] = useState<number>(1)
  const [idNo, setIdNo] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')

  // Fetch Academic Years & Teachers from Backend Database
  const fetchAcademicYearsData = async () => {
    try {
      const res = await getAllAcademicYears()
      const list = res.data || res.message || res
      if (Array.isArray(list)) {
        const mappedAy = list.map((ay: any) => {
          const fromDate = parseLocalDateTimeField(ay.from_timestamp)
          const toDate = parseLocalDateTimeField(ay.to_timestamp)
          const startYear = fromDate ? new Date(fromDate).getFullYear() : ''
          const endYear = toDate ? new Date(toDate).getFullYear() : ''
          const title = (startYear && endYear) ? `${startYear} - ${endYear}` : `AY ${ay.id}`
          return { id: Number(ay.id), title }
        })
        setAcademicYearsList(mappedAy)
        if (mappedAy.length > 0) {
          setAcademicYearId(mappedAy[0].id)
          setPromoteFromAcademicYearId(mappedAy[0].id)
          setPromoteTargetAcademicYearId(mappedAy[1]?.id || mappedAy[0].id)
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
          const ayFrom = item.academic_year_from ? new Date(item.academic_year_from).getFullYear() : ''
          const ayTo = item.academic_year_to ? new Date(item.academic_year_to).getFullYear() : ''
          const ayTitle = (ayFrom && ayTo) ? `${ayFrom} - ${ayTo}` : ''

          return {
            id: item.teacher_id || item.user_id || item.id,
            userId: item.user_id || item.id,
            firstName: item.first_name || '',
            lastName: item.last_name || '',
            gender: item.gender || 'Male',
            dateOfBirth: item.date_of_birth ? String(item.date_of_birth) : '',
            academicYear: (() => {
              const f = parseLocalDateTimeField(item.academic_year_from)
              const t = parseLocalDateTimeField(item.academic_year_to)
              const y1 = f ? new Date(f).getFullYear() : ''
              const y2 = t ? new Date(t).getFullYear() : ''
              return (y1 && y2) ? `${y1} - ${y2}` : '2025 - 2026'
            })(),
            academicYearId: item.academic_year_id,
            idNo: item.id_no || `TCH-${item.teacher_id || item.id}`,
            phone: item.phone_number || '',
            email: item.email || '',
            assignments: [],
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
    setGender('Male')
    setDateOfBirth('')
    setAcademicYearId(academicYearsList[0]?.id || 1)
    setIdNo('')
    setPhone('')
    setEmail('')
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
    setAcademicYearId(teacher.academicYearId || academicYearsList[0]?.id || 1)
    setIdNo(teacher.idNo)
    setPhone(teacher.phone)
    setEmail(teacher.email)
    setFormError('')
    setShowModal(true)
  }

  const handleDeleteClick = (teacher: Teacher, e: React.MouseEvent) => {
    e.stopPropagation()
    setDeletingTeacher(teacher)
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
        gender: teacher.gender,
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
    setShowPromoteModal(false)
  }

  const handleSaveTeacher = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!firstName.trim() || !lastName.trim()) {
      setFormError('Please enter First Name and Last Name.')
      return
    }

    if (!email.trim()) {
      setFormError('Please enter Email Address.')
      return
    }

    const payload = {
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      gender: gender,
      date_of_birth: dateOfBirth || null,
      phone_number: phone.trim(),
      email: email.trim(),
      id_no: idNo.trim() || undefined,
      academic_year_id: Number(academicYearId) || (academicYearsList[0]?.id || 1),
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

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearchExecute()
    }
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

    const matchesAY = selectedAcademicYearId === 'All' || String(t.academicYearId) === String(selectedAcademicYearId)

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

  // Stats calculation
  const totalTeachers = teachers.length
  const activeTeachers = teachers.filter(t => t.status === 'active').length
  const inactiveTeachers = teachers.filter(t => t.status === 'inactive').length

  // Pagination calculations
  const totalPages = Math.ceil(filteredTeachers.length / RECORDS_PER_PAGE) || 1
  const safeCurrentPage = Math.min(currentPage, totalPages)
  const indexOfLastRecord = safeCurrentPage * RECORDS_PER_PAGE
  const indexOfFirstRecord = indexOfLastRecord - RECORDS_PER_PAGE
  const currentTeachers = filteredTeachers.slice(indexOfFirstRecord, indexOfLastRecord)

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }

  return (
    <div className="manage-users-container">
      {/* 3 Stats Cards */}
      <div className="stats-cards-container">
        <div className="teacher-stat-card">
          <div className="stat-card-left">
            <div className="stat-card-icon-wrapper primary">
              <Users className="stat-card-icon" />
            </div>
            <div className="stat-card-content">
              <span className="stat-card-title">Total Teachers</span>
              <span className="stat-card-value">{totalTeachers}</span>
            </div>
          </div>
          <button className="add-teacher-btn" onClick={handleOpenAddModal}>
            <Plus size={15} />
            <span>Add New Teacher</span>
          </button>
        </div>

        <div className="teacher-stat-card">
          <div className="stat-card-left">
            <div className="stat-card-icon-wrapper success">
              <UserCheck className="stat-card-icon" />
            </div>
            <div className="stat-card-content">
              <span className="stat-card-title">Active Teachers</span>
              <span className="stat-card-value">{activeTeachers}</span>
            </div>
          </div>
        </div>

        <div className="teacher-stat-card">
          <div className="stat-card-left">
            <div className="stat-card-icon-wrapper danger">
              <AlertTriangle className="stat-card-icon" />
            </div>
            <div className="stat-card-content">
              <span className="stat-card-title">Inactive Teachers</span>
              <span className="stat-card-value">{inactiveTeachers}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action / Search / Academic Year Filter Bar */}
      <div className="manage-users-header">
        <div className="manage-users-actions">
          {/* Search Box */}
          <div className="teacher-search-wrapper">
            <Search size={16} className="search-icon" />
            <input 
              type="text" 
              className="search-input" 
              placeholder="Search teachers by name, ID, email..."
              value={searchInputValue}
              onChange={(e) => setSearchInputValue(e.target.value)}
              onKeyDown={handleSearchKeyDown}
            />
            <button className="search-execute-btn" onClick={handleSearchExecute} title="Search">
              Search
            </button>
          </div>

          {/* Academic Year Filter Dropdown */}
          <div className="academic-filter-wrapper">
            <Filter size={16} className="filter-icon" />
            <select 
              value={selectedAcademicYearId}
              onChange={(e) => { setSelectedAcademicYearId(e.target.value); setCurrentPage(1); }}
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
              <th>Academic Year</th>
              <th>Status</th>
              <th className="actions-cell">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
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
                  <td>
                    <span className="academic-year-badge">{teacher.academicYear}</span>
                  </td>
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
                      <button className="user-action-btn delete" title="Delete Teacher" onClick={(e) => handleDeleteClick(teacher, e)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                  No teachers found matching your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Table Pagination Bar */}
        {filteredTeachers.length > 0 && (
          <div className="table-pagination-container">
            <span className="pagination-info">
              Showing {indexOfFirstRecord + 1} to {Math.min(indexOfLastRecord, filteredTeachers.length)} of {filteredTeachers.length} entries
            </span>
            <div className="pagination-buttons">
              <button 
                className="pagination-btn" 
                onClick={() => handlePageChange(safeCurrentPage - 1)}
                disabled={safeCurrentPage === 1}
              >
                <ChevronLeft size={16} /> Prev
              </button>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  className={`pagination-num-btn ${safeCurrentPage === page ? 'active' : ''}`}
                  onClick={() => handlePageChange(page)}
                >
                  {page}
                </button>
              ))}

              <button 
                className="pagination-btn" 
                onClick={() => handlePageChange(safeCurrentPage + 1)}
                disabled={safeCurrentPage === totalPages}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* VIEW TEACHER SIDE DRAWER */}
      {viewingTeacher && (
        <div className="layout-modal-overlay" onClick={() => setViewingTeacher(null)}>
          <div className="user-drawer-card" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <div className="drawer-user-info">
                <div className="drawer-avatar teacher">
                  <User size={24} />
                </div>
                <div>
                  <h3 className="drawer-user-name">{viewingTeacher.firstName} {viewingTeacher.lastName}</h3>
                  <span className="drawer-user-role">Teacher ({viewingTeacher.idNo})</span>
                </div>
              </div>
              <button className="layout-modal-close" onClick={() => setViewingTeacher(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="drawer-body">
              <div className="drawer-section">
                <h4 className="drawer-section-title">Personal & Contact Details</h4>
                <div className="drawer-info-grid">
                  <div className="info-item">
                    <span className="info-label">Full Name</span>
                    <span className="info-value">{viewingTeacher.firstName} {viewingTeacher.lastName}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Gender</span>
                    <span className="info-value">{viewingTeacher.gender}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Date of Birth</span>
                    <span className="info-value">{viewingTeacher.dateOfBirth ? new Date(viewingTeacher.dateOfBirth).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Academic Year</span>
                    <span className="info-value">{viewingTeacher.academicYear}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Email Address</span>
                    <span className="info-value">{viewingTeacher.email}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Phone Number</span>
                    <span className="info-value">{viewingTeacher.phone || '-'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="drawer-footer">
              <button className="drawer-btn secondary" onClick={() => setViewingTeacher(null)}>Close</button>
              <button className="drawer-btn primary" onClick={() => { const t = viewingTeacher; setViewingTeacher(null); handleEditClick(t); }}>
                <Edit2 size={14} /> Edit Teacher
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT TEACHER MODAL */}
      {showModal && (
        <div className="layout-modal-overlay">
          <div className="layout-modal-card teacher-modal-card" style={{ maxWidth: '860px' }} onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header">
              <div className="modal-header-title">
                <User size={20} className="header-icon" />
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

                <div className="user-form-grid">
                  <div className="form-section-title" style={{ marginTop: 0 }}>Basic Personal Information</div>

                  <div className="form-row two-cols">
                    <div className="form-group">
                      <label className="form-label">First Name <span className="req">*</span></label>
                      <input 
                        type="text" 
                        placeholder="e.g. Jane"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                        className="form-input"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Last Name <span className="req">*</span></label>
                      <input 
                        type="text" 
                        placeholder="e.g. Smith"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                        className="form-input"
                      />
                    </div>
                  </div>

                  <div className="form-row three-cols">
                    <div className="form-group">
                      <label className="form-label">Gender <span className="req">*</span></label>
                      <select 
                        value={gender} 
                        onChange={(e) => setGender(e.target.value)}
                        className="form-input"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Date of Birth</label>
                      <input 
                        type="date" 
                        value={dateOfBirth}
                        onChange={(e) => setDateOfBirth(e.target.value)}
                        className="form-input"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Academic Year <span className="req">*</span></label>
                      <select 
                        value={academicYearId} 
                        onChange={(e) => setAcademicYearId(Number(e.target.value))}
                        className="form-input"
                      >
                        {academicYearsList.map(ay => (
                          <option key={ay.id} value={ay.id}>{ay.title}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-section-title">Account & Contact Details</div>

                  <div className="form-row three-cols">
                    <div className="form-group">
                      <label className="form-label">Teacher ID No (Optional)</label>
                      <input 
                        type="text" 
                        placeholder="Auto-generated if empty"
                        value={idNo}
                        onChange={(e) => setIdNo(e.target.value)}
                        className="form-input"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Phone Number</label>
                      <input 
                        type="text" 
                        placeholder="e.g. +91 9876543210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="form-input"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Email Address <span className="req">*</span></label>
                      <input 
                        type="email" 
                        placeholder="teacher@vidhyardhi.edu"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="form-input"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="layout-modal-footer">
                <button type="button" className="modal-cancel-btn" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="modal-submit-btn">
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
                          checked={filteredTeachersForPromote.length > 0 && selectedTeacherIdsToPromote.length === filteredTeachersForPromote.length}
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
                        const isSelected = selectedTeacherIdsToPromote.includes(teacher.id)
                        return (
                          <tr key={teacher.id} onClick={() => toggleSelectTeacherForPromote(teacher.id)} style={{ cursor: 'pointer' }}>
                            <td>
                              <input 
                                type="checkbox" 
                                checked={isSelected}
                                onChange={() => toggleSelectTeacherForPromote(teacher.id)}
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
                disabled={selectedTeacherIdsToPromote.length === 0}
              >
                Promote Selected ({selectedTeacherIdsToPromote.length})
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
