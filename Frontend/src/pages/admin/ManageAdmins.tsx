import React, { useState } from 'react'
import { Search, Plus, Edit2, Trash2, X, Shield, ShieldCheck, ShieldAlert, AlertTriangle } from 'lucide-react'
import '../../styles/admin/ManageUsers.css'

interface Admin {
  id: string
  name: string
  email: string
  status: 'active' | 'inactive'
  phone?: string
  gender?: string
  dateOfBirth?: string
}

const initialMockAdmins: Admin[] = [
  { id: 'ADM-001', name: 'Super Admin', email: 'admin@vidhyardhi.edu', status: 'active', phone: '123-456-7890', gender: 'Male', dateOfBirth: '1985-04-12' },
  { id: 'ADM-002', name: 'System Manager', email: 'sysadmin@vidhyardhi.edu', status: 'active', phone: '987-654-3210', gender: 'Female', dateOfBirth: '1988-09-23' },
  { id: 'ADM-003', name: 'Data Entry', email: 'data@vidhyardhi.edu', status: 'inactive', phone: '555-123-4567', gender: 'Other', dateOfBirth: '1992-01-18' },
]

export default function ManageAdmins() {
  const [admins, setAdmins] = useState<Admin[]>(initialMockAdmins)
  const [searchQuery, setSearchQuery] = useState('')

  const [showModal, setShowModal] = useState(false)
  const [editingAdmin, setEditingAdmin] = useState<Admin | null>(null)
  const [deletingAdmin, setDeletingAdmin] = useState<Admin | null>(null)

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    idNo: '',
    email: '',
    phone: '',
    gender: '',
    dateOfBirth: ''
  })

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
  }

  const handleEditClick = (admin: Admin) => {
    const nameParts = admin.name.split(' ')
    setFormData({
      firstName: nameParts[0] || '',
      lastName: nameParts.slice(1).join(' ') || '',
      idNo: admin.id,
      email: admin.email,
      phone: admin.phone || '',
      gender: admin.gender || '',
      dateOfBirth: admin.dateOfBirth || ''
    })
    setEditingAdmin(admin)
    setShowModal(true)
  }

  const handleDeleteClick = (admin: Admin) => {
    setDeletingAdmin(admin)
  }

  const confirmDelete = () => {
    if (deletingAdmin) {
      setAdmins(admins.filter(a => a.id !== deletingAdmin.id))
      setDeletingAdmin(null)
    }
  }

  const handleSaveAdmin = () => {
    if (editingAdmin) {
      const updatedAdmins = admins.map(a => {
        if (a.id === editingAdmin.id) {
          return {
            ...a,
            name: `${formData.firstName} ${formData.lastName}`.trim(),
            id: formData.idNo || a.id,
            email: formData.email,
            phone: formData.phone,
            gender: formData.gender,
            dateOfBirth: formData.dateOfBirth,
            status: a.status
          }
        }
        return a
      })
      setAdmins(updatedAdmins)
    } else {
      const newAdmin: Admin = {
        id: formData.idNo || `ADM-00${admins.length + 1}`,
        name: `${formData.firstName} ${formData.lastName}`.trim() || 'New Admin',
        email: formData.email,
        phone: formData.phone,
        gender: formData.gender,
        dateOfBirth: formData.dateOfBirth,
        status: 'active'
      }
      setAdmins([...admins, newAdmin])
    }
    closeModal()
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingAdmin(null)
    setFormData({
      firstName: '',
      lastName: '',
      idNo: '',
      email: '',
      phone: '',
      gender: '',
      dateOfBirth: ''
    })
  }

  const currentUsers = admins.filter(user => 
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const totalAdmins = admins.length
  const activeAdmins = admins.filter(a => a.status === 'active').length
  const inactiveAdmins = admins.filter(a => a.status === 'inactive').length

  const handleToggleAdminStatus = (user: Admin, e: React.MouseEvent) => {
    e.stopPropagation()
    const nextStatus: 'active' | 'inactive' = user.status === 'active' ? 'inactive' : 'active'
    setAdmins(admins.map(a => a.id === user.id ? { ...a, status: nextStatus } : a))
  }

  const renderTableRow = (user: Admin) => {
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
        <td>{user.phone || '-'}</td>
        <td>{user.gender || '-'}</td>
        <td>{user.dateOfBirth || '-'}</td>
        <td>
          <button 
            type="button"
            className={`toggle-switch-btn ${user.status === 'active' ? 'active' : 'inactive'}`}
            onClick={(e) => handleToggleAdminStatus(user, e)}
            title={user.status === 'active' ? 'Click to deactivate' : 'Click to activate'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              width: '44px',
              height: '24px',
              borderRadius: '12px',
              backgroundColor: user.status === 'active' ? '#10b981' : '#cbd5e1',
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
                transform: user.status === 'active' ? 'translateX(20px)' : 'translateX(0px)',
                transition: 'transform 0.2s ease'
              }}
            />
          </button>
        </td>
        <td className="actions-cell">
          <div className="user-action-buttons">
            <button className="user-action-btn edit" title="Edit Admin" onClick={() => handleEditClick(user)}><Edit2 size={14} /></button>
            <button className="user-action-btn delete" title="Delete Admin" onClick={() => handleDeleteClick(user)}><Trash2 size={14} /></button>
          </div>
        </td>
      </tr>
    )
  }

  return (
    <div className="manage-users-container">
      {/* Professional Stats Cards */}
      <div className="stats-cards-container">
        <div className="stat-card total-admins-card">
          <div className="stat-card-icon-wrapper primary">
            <Shield className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Total Admins</span>
            <span className="stat-card-value">{totalAdmins}</span>
          </div>
          <button className="add-user-btn add-admin-stat-btn" onClick={() => setShowModal(true)}>
            <Plus size={16} />
            <span>Add Admin</span>
          </button>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon-wrapper success">
            <ShieldCheck className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Active Admins</span>
            <span className="stat-card-value">{activeAdmins}</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon-wrapper danger">
            <ShieldAlert className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Inactive Admins</span>
            <span className="stat-card-value">{inactiveAdmins}</span>
          </div>
        </div>
      </div>

      <div className="manage-users-header">
        {/* Search */}
        <div className="manage-users-actions">
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              className="search-input" 
              placeholder="Search admins..."
              value={searchQuery}
              onChange={handleSearch}
            />
          </div>
        </div>
      </div>

      <div className="users-table-wrapper">
        <table className="users-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>ID</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Gender</th>
              <th>Date of Birth</th>
              <th>Status</th>
              <th className="actions-cell">Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentUsers.length > 0 ? (
              currentUsers.map(renderTableRow)
            ) : (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '32px', color: '#6b7280' }}>
                  No admins found.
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
              <h3>{editingAdmin ? 'Edit Admin' : 'Add New Admin'}</h3>
              <button className="layout-modal-close" onClick={closeModal}>
                <X size={18} />
              </button>
            </div>
            <div className="layout-modal-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
              <div className="user-form-grid">
                <div className="form-section-title" style={{ marginTop: 0 }}>Admin Details</div>
                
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
                  <label>Gender</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({...formData, gender: e.target.value})}
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="modal-form-group">
                  <label>Date of Birth</label>
                  <input
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => setFormData({...formData, dateOfBirth: e.target.value})}
                  />
                </div>
                
                {editingAdmin && (
                  <div className="modal-form-group">
                    <label>ID No</label>
                    <input 
                      type="text" 
                      placeholder="e.g. ADM-105"
                      value={formData.idNo}
                      onChange={(e) => setFormData({...formData, idNo: e.target.value})}
                    />
                  </div>
                )}
                
                <div className="form-section-title">Contact Information</div>

                <div className="modal-form-group">
                  <label>Email Address</label>
                  <input 
                    type="email" 
                    placeholder="Enter email address"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
                <div className="modal-form-group">
                  <label>Phone Number</label>
                  <input 
                    type="tel" 
                    placeholder="Enter phone number"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
              </div>
            </div>
            <div className="layout-modal-footer">
              <button className="modal-cancel-btn" onClick={closeModal}>Cancel</button>
              <button className="modal-submit-btn" onClick={handleSaveAdmin}>
                {editingAdmin ? 'Save Changes' : 'Create Admin'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingAdmin && (
        <div className="layout-modal-overlay" onClick={() => setDeletingAdmin(null)}>
          <div className="layout-modal-card" style={{ maxWidth: '400px', textAlign: 'center', padding: '32px' }} onClick={e => e.stopPropagation()}>
            <div style={{ margin: '0 auto 20px', width: '60px', height: '60px', backgroundColor: '#fee2e2', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444' }}>
              <AlertTriangle size={28} />
            </div>
            <h3 style={{ fontSize: '20px', marginBottom: '12px', color: '#1e293b' }}>Delete Admin?</h3>
            <p style={{ color: '#64748b', marginBottom: '24px', lineHeight: '1.5', fontSize: '14px' }}>
              Are you sure you want to delete <strong>{deletingAdmin.name}</strong>? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button className="modal-cancel-btn" onClick={() => setDeletingAdmin(null)} style={{ flex: 1, padding: '10px 0' }}>Cancel</button>
              <button className="modal-submit-btn" onClick={confirmDelete} style={{ flex: 1, padding: '10px 0', backgroundColor: '#ef4444', borderColor: '#ef4444' }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
