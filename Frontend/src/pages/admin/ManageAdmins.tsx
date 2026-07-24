import React, { useState, useEffect } from 'react'
import { Search, Plus, Edit2, Trash2, X, Shield, ShieldCheck, ShieldAlert, AlertTriangle } from 'lucide-react'
import { getAllAdmins, createAdmin, updateAdmin, deleteAdmin } from '../../utils/apiService'
import '../../styles/admin/ManageUsers.css'

export interface AdminUser {
  user_id: number
  id_no?: string
  first_name: string
  last_name: string
  gender: string
  date_of_birth: string
  email: string
  phone_number: string
  is_active: boolean
}

export default function ManageAdmins() {
  const [admins, setAdmins] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [searchQuery, setSearchQuery] = useState('')

  const [showModal, setShowModal] = useState(false)
  const [editingAdmin, setEditingAdmin] = useState<AdminUser | null>(null)
  const [deletingAdmin, setDeletingAdmin] = useState<AdminUser | null>(null)
  const [togglingAdmin, setTogglingAdmin] = useState<{ admin: AdminUser; targetStatus: boolean } | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    idNo: '',
    email: '',
    phone: '',
    gender: '',
    dateOfBirth: '',
    isActive: true
  })

  const fetchAdminsList = async () => {
    setLoading(true)
    try {
      const res = await getAllAdmins()
      const list = Array.isArray(res.data) ? res.data : (Array.isArray(res.message) ? res.message : (Array.isArray(res) ? res : []))
      setAdmins(list)
    } catch (err) {
      console.error('Failed to fetch admins:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAdminsList()
  }, [])

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
  }

  const handleEditClick = (admin: AdminUser) => {
    setEditingAdmin(admin)
    setFormData({
      firstName: admin.first_name || '',
      lastName: admin.last_name || '',
      idNo: admin.id_no || `ADM-${admin.user_id}`,
      email: admin.email || '',
      phone: admin.phone_number || '',
      gender: admin.gender ? admin.gender.charAt(0).toUpperCase() + admin.gender.slice(1).toLowerCase() : 'Male',
      dateOfBirth: admin.date_of_birth || '',
      isActive: admin.is_active ?? true
    })
    setShowModal(true)
  }

  const handleDeleteClick = (admin: AdminUser) => {
    setDeletingAdmin(admin)
  }

  const confirmDelete = async () => {
    if (!deletingAdmin) return
    try {
      await deleteAdmin(deletingAdmin.user_id)
      setDeletingAdmin(null)
      fetchAdminsList()
    } catch (err: any) {
      console.error('Failed to delete admin:', err)
      alert(err.message || 'Failed to delete admin')
    }
  }

  const formatGenderForBackend = (g?: string) => {
    if (!g) return 'male'
    const val = g.toLowerCase()
    if (val.includes('fem')) return 'female'
    if (val.includes('oth')) return 'others'
    return 'male'
  }

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value
    // Real-time restriction: keep only digits and limit to 10 digits max
    const numericOnly = rawVal.replace(/\D/g, '').slice(0, 10)
    setFormData(prev => ({ ...prev, phone: numericOnly }))
  }

  const handleSaveAdmin = async () => {
    if (!formData.firstName.trim()) {
      alert('Please enter first name.')
      return
    }

    if (!formData.gender) {
      alert('Please select a gender.')
      return
    }

    const emailTrimmed = formData.email.trim()
    if (!emailTrimmed) {
      alert('Please enter an email address.')
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(emailTrimmed)) {
      alert('Please enter a valid email address (e.g., admin@example.com).')
      return
    }

    const phoneTrimmed = formData.phone.trim()
    if (!phoneTrimmed) {
      alert('Please enter a phone number.')
      return
    }

    if (phoneTrimmed.length !== 10) {
      alert('Phone number must be exactly 10 digits.')
      return
    }

    setSubmitting(true)
    try {
      const payload = {
        first_name: formData.firstName,
        last_name: formData.lastName,
        gender: formatGenderForBackend(formData.gender),
        date_of_birth: formData.dateOfBirth || '2000-01-01',
        phone_number: phoneTrimmed,
        email: emailTrimmed,
        is_active: editingAdmin ? formData.isActive : true
      }

      if (editingAdmin) {
        // Triggers PUT /api/v1/admin/id/{user_id}
        await updateAdmin(editingAdmin.user_id, payload)
      } else {
        await createAdmin(payload)
      }

      closeModal()
      fetchAdminsList()
    } catch (err: any) {
      console.error('Failed to save admin:', err)
      alert(err.message || 'Failed to save admin')
    } finally {
      setSubmitting(false)
    }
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
      dateOfBirth: '',
      isActive: true
    })
  }

  const handleToggleAdminStatus = (user: AdminUser, e: React.MouseEvent) => {
    e.stopPropagation()
    setTogglingAdmin({ admin: user, targetStatus: !user.is_active })
  }

  const confirmToggleStatus = async () => {
    if (!togglingAdmin) return
    const { admin, targetStatus } = togglingAdmin
    try {
      // Triggers PUT /api/v1/admin/id/{user_id}
      await updateAdmin(admin.user_id, {
        first_name: admin.first_name,
        last_name: admin.last_name,
        gender: formatGenderForBackend(admin.gender),
        date_of_birth: admin.date_of_birth,
        phone_number: admin.phone_number,
        email: admin.email,
        is_active: targetStatus
      })
      setTogglingAdmin(null)
      fetchAdminsList()
    } catch (err: any) {
      console.error('Failed to toggle status:', err)
      alert(err.message || 'Failed to update admin status')
    }
  }

  const currentUsers = admins.filter(user => {
    const fullName = `${user.first_name || ''} ${user.last_name || ''}`.toLowerCase()
    const email = (user.email || '').toLowerCase()
    const phone = (user.phone_number || '').toLowerCase()
    const idNo = (user.id_no || `${user.user_id}`).toLowerCase()
    const query = searchQuery.toLowerCase()

    return fullName.includes(query) || email.includes(query) || phone.includes(query) || idNo.includes(query)
  })

  const totalAdmins = admins.length
  const activeAdmins = admins.filter(a => a.is_active).length
  const inactiveAdmins = admins.filter(a => !a.is_active).length

  const renderTableRow = (user: AdminUser) => {
    const fullName = `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'Admin'
    const displayId = user.id_no || `ADM-${user.user_id}`

    return (
      <tr key={user.user_id}>
        <td>
          <div className="user-cell">
            <div className="user-avatar-small">{fullName.charAt(0).toUpperCase()}</div>
            <span className="user-name">{fullName}</span>
          </div>
        </td>
        <td style={{ fontWeight: 600, color: '#4b5563' }}>{displayId}</td>
        <td>{user.email}</td>
        <td>{user.phone_number || '-'}</td>
        <td style={{ textTransform: 'capitalize' }}>{user.gender || '-'}</td>
        <td>{user.date_of_birth || '-'}</td>
        <td>
          <button 
            type="button"
            className={`toggle-switch-btn ${user.is_active ? 'active' : 'inactive'}`}
            onClick={(e) => handleToggleAdminStatus(user, e)}
            title={user.is_active ? 'Click to deactivate' : 'Click to activate'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              width: '44px',
              height: '24px',
              borderRadius: '12px',
              backgroundColor: user.is_active ? '#10b981' : '#cbd5e1',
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
                transform: user.is_active ? 'translateX(20px)' : 'translateX(0px)',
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
              placeholder="Search admins by name, ID, email, or phone..."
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
              <th>ID No</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Gender</th>
              <th>Date of Birth</th>
              <th>Status</th>
              <th className="actions-cell">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '32px', color: '#6b7280' }}>
                  Loading admins...
                </td>
              </tr>
            ) : currentUsers.length > 0 ? (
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
                    <option value="" disabled>Select Gender</option>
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
                      disabled
                      value={formData.idNo}
                      style={{ backgroundColor: '#f1f5f9', cursor: 'not-allowed' }}
                    />
                  </div>
                )}
                
                <div className="form-section-title">Contact Information</div>

                <div className="modal-form-group">
                  <label>Email Address</label>
                  <input 
                    type="email" 
                    placeholder="Enter email address (e.g. admin@example.com)"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                  {formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim()) && (
                    <small style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                      Please enter a valid email address
                    </small>
                  )}
                </div>
                <div className="modal-form-group">
                  <label>Phone Number</label>
                  <input 
                    type="tel" 
                    placeholder="Enter 10-digit phone number"
                    value={formData.phone}
                    maxLength={10}
                    onChange={handlePhoneChange}
                  />
                  {formData.phone && formData.phone.length > 0 && formData.phone.length < 10 && (
                    <small style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                      Phone number must be 10 digits ({formData.phone.length}/10)
                    </small>
                  )}
                </div>
              </div>
            </div>
            <div className="layout-modal-footer">
              <button className="modal-cancel-btn" onClick={closeModal}>Cancel</button>
              <button className="modal-submit-btn" onClick={handleSaveAdmin} disabled={submitting}>
                {submitting ? 'Saving...' : editingAdmin ? 'Save Changes' : 'Create Admin'}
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
              Are you sure you want to delete <strong>{deletingAdmin.first_name} {deletingAdmin.last_name}</strong>? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button className="modal-cancel-btn" onClick={() => setDeletingAdmin(null)} style={{ flex: 1, padding: '10px 0' }}>Cancel</button>
              <button className="modal-submit-btn" onClick={confirmDelete} style={{ flex: 1, padding: '10px 0', backgroundColor: '#ef4444', borderColor: '#ef4444' }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* STATUS TOGGLE CONFIRMATION MODAL */}
      {togglingAdmin && (
        <div className="layout-modal-overlay" onClick={() => setTogglingAdmin(null)}>
          <div className="layout-modal-card" style={{ maxWidth: '420px', textAlign: 'center', padding: '32px' }} onClick={e => e.stopPropagation()}>
            <div style={{ margin: '0 auto 20px', width: '60px', height: '60px', backgroundColor: togglingAdmin.targetStatus ? '#dcfce7' : '#fee2e2', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: togglingAdmin.targetStatus ? '#16a34a' : '#dc2626' }}>
              {togglingAdmin.targetStatus ? <ShieldCheck size={28} /> : <AlertTriangle size={28} />}
            </div>
            <h3 style={{ fontSize: '20px', marginBottom: '12px', color: '#1e293b' }}>
              {togglingAdmin.targetStatus ? 'Activate Admin?' : 'Deactivate Admin?'}
            </h3>
            <p style={{ color: '#64748b', marginBottom: '24px', lineHeight: '1.5', fontSize: '14px' }}>
              Are you sure you want to set status of <strong>{togglingAdmin.admin.first_name} {togglingAdmin.admin.last_name}</strong> to <strong>{togglingAdmin.targetStatus ? 'Active' : 'Inactive'}</strong>?
              {!togglingAdmin.targetStatus && ' Inactive users will not be allowed to log into the application.'}
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button className="modal-cancel-btn" onClick={() => setTogglingAdmin(null)} style={{ flex: 1, padding: '10px 0' }}>Cancel</button>
              <button 
                className="modal-submit-btn" 
                onClick={confirmToggleStatus} 
                style={{ 
                  flex: 1, 
                  padding: '10px 0', 
                  backgroundColor: togglingAdmin.targetStatus ? '#16a34a' : '#dc2626', 
                  borderColor: togglingAdmin.targetStatus ? '#16a34a' : '#dc2626' 
                }}
              >
                Yes, {togglingAdmin.targetStatus ? 'Activate' : 'Deactivate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
