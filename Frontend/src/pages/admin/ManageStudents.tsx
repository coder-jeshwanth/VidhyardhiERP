import React, { useState } from 'react'
import { Search, Plus, Edit2, Trash2, X, Users, CalendarCheck, UserMinus, AlertTriangle } from 'lucide-react'
import '../../styles/admin/ManageUsers.css'

interface Student {
  id: string
  name: string
  email: string
  class: string
  status: 'active' | 'inactive'
  academicYear: string
}

const initialMockStudents: Student[] = [
  { id: 'STU-001', name: 'Arjun Kumar', email: 'arjun@student.edu', class: '5th Standard (A)', status: 'active', academicYear: '2023-2024' },
  { id: 'STU-002', name: 'Priya Sharma', email: 'priya@student.edu', class: '8th Standard (B)', status: 'active', academicYear: '2023-2024' },
  { id: 'STU-003', name: 'Rahul Verma', email: 'rahul@student.edu', class: '10th Standard (A)', status: 'inactive', academicYear: '2022-2023' },
  { id: 'STU-004', name: 'Anjali Desai', email: 'anjali@student.edu', class: '10th Standard (B)', status: 'inactive', academicYear: '2022-2023' },
  { id: 'STU-005', name: 'Vikram Singh', email: 'vikram@student.edu', class: '1st Standard (A)', status: 'active', academicYear: '2024-2025' },
]

export default function ManageStudents() {
  const [students, setStudents] = useState<Student[]>(initialMockStudents)
  const [searchQuery, setSearchQuery] = useState('')
  const [academicYear, setAcademicYear] = useState('2023-2024')

  const [showModal, setShowModal] = useState(false)
  const [editingStudent, setEditingStudent] = useState<Student | null>(null)
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null)

  const [showFatherDetails, setShowFatherDetails] = useState(true)
  const [showMotherDetails, setShowMotherDetails] = useState(true)

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    class: '',
    section: '',
    status: 'active',
    academicYear: '2023-2024'
  })

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
  }

  const handleEditClick = (student: Student) => {
    const nameParts = student.name.split(' ')
    setFormData({
      firstName: nameParts[0] || '',
      lastName: nameParts.slice(1).join(' ') || '',
      email: student.email,
      class: student.class.split(' (')[0] || '',
      section: student.class.includes('(') ? student.class.split('(')[1].replace(')', '') : '',
      status: student.status,
      academicYear: student.academicYear
    })
    setEditingStudent(student)
    setShowModal(true)
  }

  const handleDeleteClick = (student: Student) => {
    setDeletingStudent(student)
  }

  const confirmDelete = () => {
    if (deletingStudent) {
      setStudents(students.filter(s => s.id !== deletingStudent.id))
      setDeletingStudent(null)
    }
  }

  const handleSaveStudent = () => {
    if (editingStudent) {
      const updatedStudents = students.map(s => {
        if (s.id === editingStudent.id) {
          return {
            ...s,
            name: `${formData.firstName} ${formData.lastName}`.trim(),
            email: formData.email,
            class: `${formData.class || '1st Standard'} (${formData.section || 'A'})`,
            status: formData.status as 'active' | 'inactive',
            academicYear: formData.academicYear
          }
        }
        return s
      })
      setStudents(updatedStudents)
    } else {
      const newStudent: Student = {
        id: `STU-00${students.length + 1}`,
        name: `${formData.firstName} ${formData.lastName}`.trim() || 'New Student',
        email: formData.email,
        class: `${formData.class || '1st Standard'} (${formData.section || 'A'})`,
        status: formData.status as 'active' | 'inactive',
        academicYear: formData.academicYear || '2023-2024'
      }
      setStudents([...students, newStudent])
    }
    closeModal()
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingStudent(null)
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      class: '',
      section: '',
      status: 'active',
      academicYear: '2023-2024'
    })
  }

  const currentUsers = students.filter(user => 
    (user.academicYear === academicYear) &&
    (user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  const totalStudents = students.length
  const currentYearStudents = students.filter(s => s.academicYear === academicYear).length
  const inactiveStudents = students.filter(s => s.status === 'inactive').length

  const renderTableRow = (user: Student) => {
    return (
      <tr key={user.id}>
        <td>
          <div className="user-cell">
            <div className="user-avatar-small">{user.name.charAt(0)}</div>
            <span className="user-name">{user.name}</span>
          </div>
        </td>
        <td>{user.id}</td>
        <td>{user.email}</td>
        <td>{user.class}</td>
        <td>
          <span className={`status-badge ${user.status}`}>
            {user.status}
          </span>
        </td>
        <td>
          <div className="action-buttons">
            <button className="action-btn edit" title="Edit Student" onClick={() => handleEditClick(user)}><Edit2 size={16} /></button>
            <button className="action-btn delete" title="Delete Student" onClick={() => handleDeleteClick(user)}><Trash2 size={16} /></button>
          </div>
        </td>
      </tr>
    )
  }

  return (
    <div className="manage-users-container">
      {/* Professional Stats Cards */}
      <div className="stats-cards-container">
        <div className="stat-card">
          <div className="stat-card-icon-wrapper primary">
            <Users className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Total Students</span>
            <span className="stat-card-value">{totalStudents}</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon-wrapper success">
            <CalendarCheck className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Students ({academicYear})</span>
            <span className="stat-card-value">{currentYearStudents}</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon-wrapper danger">
            <UserMinus className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Inactive Students</span>
            <span className="stat-card-value">{inactiveStudents}</span>
          </div>
        </div>
      </div>

      <div className="manage-users-header">
        <div className="academic-year-selector">
          <label style={{ fontWeight: 600, color: 'var(--text-dark)' }}>Academic Year:</label>
          <div className="select-wrapper">
            <select 
              className="academic-year-select"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
            >
              <option value="2022-2023">2022-2023</option>
              <option value="2023-2024">2023-2024</option>
              <option value="2024-2025">2024-2025</option>
            </select>
          </div>
        </div>

        <div className="manage-users-actions">
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              className="search-input" 
              placeholder="Search students..."
              value={searchQuery}
              onChange={handleSearch}
            />
          </div>
          <button className="add-user-btn" onClick={() => setShowModal(true)}>
            <Plus size={18} />
            <span>Add New Student</span>
          </button>
        </div>
      </div>

      <div className="users-table-wrapper">
        <table className="users-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>ID</th>
              <th>Email</th>
              <th>Class/Grade</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentUsers.length > 0 ? (
              currentUsers.map(renderTableRow)
            ) : (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '32px', color: '#6b7280' }}>
                  No students found for this academic year.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div className="layout-modal-overlay" onClick={closeModal}>
          <div className="layout-modal-card student-modal-card" onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header">
              <h3>{editingStudent ? 'Edit Student' : 'Add New Student'}</h3>
              <button className="layout-modal-close" onClick={closeModal}>
                <X size={18} />
              </button>
            </div>
            <div className="layout-modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
              <div className="user-form-grid">
                <div className="form-section-title" style={{ marginTop: 0 }}>Student Details</div>
                
                <div className="modal-form-group">
                  <label>First Name</label>
                  <input 
                    type="text" 
                    placeholder="Enter first name" 
                    value={formData.firstName}
                    onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                  />
                </div>
                <div className="modal-form-group">
                  <label>Last Name</label>
                  <input 
                    type="text" 
                    placeholder="Enter last name" 
                    value={formData.lastName}
                    onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                  />
                </div>
                
                <div className="modal-form-group">
                  <label>Student Email</label>
                  <input 
                    type="email" 
                    placeholder="Enter student email" 
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
                <div className="modal-form-group">
                  <label>Status</label>
                  <select 
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>

                <div className="modal-form-group">
                  <label>Class/Grade</label>
                  <select 
                    value={formData.class}
                    onChange={(e) => setFormData({...formData, class: e.target.value})}
                  >
                    <option value="">Select Class</option>
                    <option value="1st Standard">1st Standard</option>
                    <option value="5th Standard">5th Standard</option>
                    <option value="8th Standard">8th Standard</option>
                    <option value="10th Standard">10th Standard</option>
                  </select>
                </div>
                <div className="modal-form-group">
                  <label>Section</label>
                  <select 
                    value={formData.section}
                    onChange={(e) => setFormData({...formData, section: e.target.value})}
                  >
                    <option value="">Select Section</option>
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                  </select>
                </div>

                {/* PARENT DETAILS SECTION */}
                <div className="form-section-title">Parent Details</div>
                
                <div className="form-group-full" style={{ marginBottom: '8px' }}>
                  <div className="parent-checkbox-group">
                    <label className="custom-checkbox">
                      <input 
                        type="checkbox" 
                        checked={showFatherDetails}
                        onChange={(e) => setShowFatherDetails(e.target.checked)}
                      />
                      <span className="checkmark"></span>
                      Include Father's Details
                    </label>
                    <label className="custom-checkbox">
                      <input 
                        type="checkbox" 
                        checked={showMotherDetails}
                        onChange={(e) => setShowMotherDetails(e.target.checked)}
                      />
                      <span className="checkmark"></span>
                      Include Mother's Details
                    </label>
                  </div>
                </div>

                {showFatherDetails && (
                  <>
                    <div className="modal-form-group form-group-full">
                      <label>Father's Name</label>
                      <input type="text" placeholder="Enter father's name" />
                    </div>
                    <div className="modal-form-group">
                      <label>Father's Email</label>
                      <input type="email" placeholder="Enter father's email" />
                    </div>
                    <div className="modal-form-group">
                      <label>Father's Phone Number</label>
                      <input type="tel" placeholder="Enter father's phone" />
                    </div>
                  </>
                )}

                {showMotherDetails && (
                  <>
                    <div className="modal-form-group form-group-full" style={{ marginTop: showFatherDetails ? '8px' : '0' }}>
                      <label>Mother's Name</label>
                      <input type="text" placeholder="Enter mother's name" />
                    </div>
                    <div className="modal-form-group">
                      <label>Mother's Email</label>
                      <input type="email" placeholder="Enter mother's email" />
                    </div>
                    <div className="modal-form-group">
                      <label>Mother's Phone Number</label>
                      <input type="tel" placeholder="Enter mother's phone" />
                    </div>
                  </>
                )}

              </div>
            </div>
            <div className="layout-modal-footer">
              <button className="modal-cancel-btn" onClick={closeModal}>Cancel</button>
              <button className="modal-submit-btn" onClick={handleSaveStudent}>
                {editingStudent ? 'Save Changes' : 'Create Student'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingStudent && (
        <div className="layout-modal-overlay" onClick={() => setDeletingStudent(null)}>
          <div className="layout-modal-card" style={{ maxWidth: '400px', textAlign: 'center', padding: '32px' }} onClick={e => e.stopPropagation()}>
            <div style={{ margin: '0 auto 20px', width: '60px', height: '60px', backgroundColor: '#fee2e2', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444' }}>
              <AlertTriangle size={28} />
            </div>
            <h3 style={{ fontSize: '20px', marginBottom: '12px', color: '#1e293b' }}>Delete Student?</h3>
            <p style={{ color: '#64748b', marginBottom: '24px', lineHeight: '1.5', fontSize: '14px' }}>
              Are you sure you want to delete <strong>{deletingStudent.name}</strong>? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button className="modal-cancel-btn" onClick={() => setDeletingStudent(null)} style={{ flex: 1, padding: '10px 0' }}>Cancel</button>
              <button className="modal-submit-btn" onClick={confirmDelete} style={{ flex: 1, padding: '10px 0', backgroundColor: '#ef4444', borderColor: '#ef4444' }}>Delete</button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
