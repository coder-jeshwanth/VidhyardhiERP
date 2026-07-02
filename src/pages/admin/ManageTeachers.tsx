import React, { useState } from 'react'
import { Search, Plus, Edit2, Trash2, X, Users, CalendarCheck, UserMinus, AlertTriangle } from 'lucide-react'
import '../../styles/admin/ManageUsers.css'

interface Teacher {
  id: string
  name: string
  email: string
  department: string
  status: 'active' | 'inactive'
  academicYear: string
}

const initialMockTeachers: Teacher[] = [
  { id: 'TCH-101', name: 'Jane Smith', email: 'jane.smith@school.edu', department: 'Mathematics', status: 'active', academicYear: '2023-2024' },
  { id: 'TCH-102', name: 'Robert Lee', email: 'robert.lee@school.edu', department: 'Science', status: 'inactive', academicYear: '2022-2023' },
  { id: 'TCH-103', name: 'Sarah Connor', email: 'sarah.c@school.edu', department: 'English', status: 'active', academicYear: '2023-2024' },
  { id: 'TCH-104', name: 'David Miller', email: 'david.m@school.edu', department: 'History', status: 'active', academicYear: '2024-2025' },
]

export default function ManageTeachers() {
  const [teachers, setTeachers] = useState<Teacher[]>(initialMockTeachers)
  const [searchQuery, setSearchQuery] = useState('')
  const [academicYear, setAcademicYear] = useState('2023-2024')

  const [showModal, setShowModal] = useState(false)
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null)
  const [deletingTeacher, setDeletingTeacher] = useState<Teacher | null>(null)

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    department: '',
    idNo: '',
    email: '',
    academicYear: '2023-2024',
    phone: '',
    joiningDate: '',
    status: 'active'
  })

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
  }

  const handleEditClick = (teacher: Teacher) => {
    const nameParts = teacher.name.split(' ')
    setFormData({
      firstName: nameParts[0] || '',
      lastName: nameParts.slice(1).join(' ') || '',
      department: teacher.department,
      idNo: teacher.id,
      email: teacher.email,
      academicYear: teacher.academicYear,
      phone: '', 
      joiningDate: '', 
      status: teacher.status
    })
    setEditingTeacher(teacher)
    setShowModal(true)
  }

  const handleDeleteClick = (teacher: Teacher) => {
    setDeletingTeacher(teacher)
  }

  const confirmDelete = () => {
    if (deletingTeacher) {
      setTeachers(teachers.filter(t => t.id !== deletingTeacher.id))
      setDeletingTeacher(null)
    }
  }

  const handleSaveTeacher = () => {
    if (editingTeacher) {
      const updatedTeachers = teachers.map(t => {
        if (t.id === editingTeacher.id) {
          return {
            ...t,
            name: `${formData.firstName} ${formData.lastName}`.trim(),
            department: formData.department,
            id: formData.idNo || t.id,
            email: formData.email,
            academicYear: formData.academicYear,
            status: formData.status as 'active' | 'inactive'
          }
        }
        return t
      })
      setTeachers(updatedTeachers)
    } else {
      const newTeacher: Teacher = {
        id: formData.idNo || `TCH-10${teachers.length + 1}`,
        name: `${formData.firstName} ${formData.lastName}`.trim() || 'New Teacher',
        email: formData.email,
        department: formData.department || 'General',
        status: formData.status as 'active' | 'inactive',
        academicYear: formData.academicYear || '2023-2024'
      }
      setTeachers([...teachers, newTeacher])
    }
    closeModal()
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingTeacher(null)
    setFormData({
      firstName: '',
      lastName: '',
      department: '',
      idNo: '',
      email: '',
      academicYear: '2023-2024',
      phone: '',
      joiningDate: '',
      status: 'active'
    })
  }

  const currentUsers = teachers.filter(user => 
    (user.academicYear === academicYear) &&
    (user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  const totalTeachers = teachers.length
  const currentYearTeachers = teachers.filter(t => t.academicYear === academicYear).length
  const inactiveTeachers = teachers.filter(t => t.status === 'inactive').length

  const renderTableRow = (user: Teacher) => {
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
        <td>{user.department}</td>
        <td>
          <span className={`status-badge ${user.status}`}>
            {user.status}
          </span>
        </td>
        <td>
          <div className="action-buttons">
            <button className="action-btn edit" title="Edit Teacher" onClick={() => handleEditClick(user)}><Edit2 size={16} /></button>
            <button className="action-btn delete" title="Delete Teacher" onClick={() => handleDeleteClick(user)}><Trash2 size={16} /></button>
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
            <span className="stat-card-title">Total Teachers</span>
            <span className="stat-card-value">{totalTeachers}</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon-wrapper success">
            <CalendarCheck className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Teachers ({academicYear})</span>
            <span className="stat-card-value">{currentYearTeachers}</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon-wrapper danger">
            <UserMinus className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Inactive Teachers</span>
            <span className="stat-card-value">{inactiveTeachers}</span>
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
              placeholder="Search teachers..."
              value={searchQuery}
              onChange={handleSearch}
            />
          </div>
          <button className="add-user-btn" onClick={() => setShowModal(true)}>
            <Plus size={18} />
            <span>Add New Teacher</span>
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
              <th>Department</th>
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
                  No teachers found for this academic year.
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
              <h3>{editingTeacher ? 'Edit Teacher' : 'Add New Teacher'}</h3>
              <button className="layout-modal-close" onClick={closeModal}>
                <X size={18} />
              </button>
            </div>
            <div className="layout-modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
              <div className="user-form-grid">
                <div className="form-section-title" style={{ marginTop: 0 }}>Teacher Details</div>
                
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
                  <label>Department</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Mathematics" 
                    value={formData.department}
                    onChange={(e) => setFormData({...formData, department: e.target.value})}
                  />
                </div>
                <div className="modal-form-group">
                  <label>ID No</label>
                  <input 
                    type="text" 
                    placeholder="e.g. TCH-105" 
                    value={formData.idNo}
                    onChange={(e) => setFormData({...formData, idNo: e.target.value})}
                  />
                </div>

                <div className="modal-form-group">
                  <label>Email Address</label>
                  <input 
                    type="email" 
                    placeholder="Enter email" 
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
                  <label>Academic Year</label>
                  <select 
                    value={formData.academicYear}
                    onChange={(e) => setFormData({...formData, academicYear: e.target.value})}
                  >
                    <option value="2024-2025">2024-2025</option>
                    <option value="2023-2024">2023-2024</option>
                    <option value="2022-2023">2022-2023</option>
                  </select>
                </div>
                
                <div className="form-section-title">Contact Information</div>

                <div className="modal-form-group form-group-full">
                  <label>Phone Number</label>
                  <input 
                    type="tel" 
                    placeholder="Enter phone number"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
                
                <div className="modal-form-group form-group-full">
                  <label>Joining Date</label>
                  <input 
                    type="date" 
                    value={formData.joiningDate}
                    onChange={(e) => setFormData({...formData, joiningDate: e.target.value})}
                  />
                </div>
              </div>
            </div>
            <div className="layout-modal-footer">
              <button className="modal-cancel-btn" onClick={closeModal}>Cancel</button>
              <button className="modal-submit-btn" onClick={handleSaveTeacher}>
                {editingTeacher ? 'Save Changes' : 'Create Teacher'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingTeacher && (
        <div className="layout-modal-overlay" onClick={() => setDeletingTeacher(null)}>
          <div className="layout-modal-card" style={{ maxWidth: '400px', textAlign: 'center', padding: '32px' }} onClick={e => e.stopPropagation()}>
            <div style={{ margin: '0 auto 20px', width: '60px', height: '60px', backgroundColor: '#fee2e2', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444' }}>
              <AlertTriangle size={28} />
            </div>
            <h3 style={{ fontSize: '20px', marginBottom: '12px', color: '#1e293b' }}>Delete Teacher?</h3>
            <p style={{ color: '#64748b', marginBottom: '24px', lineHeight: '1.5', fontSize: '14px' }}>
              Are you sure you want to delete <strong>{deletingTeacher.name}</strong>? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button className="modal-cancel-btn" onClick={() => setDeletingTeacher(null)} style={{ flex: 1, padding: '10px 0' }}>Cancel</button>
              <button className="modal-submit-btn" onClick={confirmDelete} style={{ flex: 1, padding: '10px 0', backgroundColor: '#ef4444', borderColor: '#ef4444' }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
