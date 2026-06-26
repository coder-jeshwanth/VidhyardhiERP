import React, { useState } from 'react'
import { Search, Plus, Edit2, Trash2, X } from 'lucide-react'
import '../../styles/admin/ManageUsers.css'

type RoleType = 'Students' | 'Teachers' | 'Parents' | 'Admins'

interface User {
  id: string
  name: string
  email: string
  status: 'active' | 'inactive'
  [key: string]: any // For role-specific fields
}

const mockUsers: Record<RoleType, User[]> = {
  Students: [
    { id: 'STU-001', name: 'Arjun Kumar', email: 'arjun@student.edu', class: '5th Standard (A)', status: 'active' },
    { id: 'STU-002', name: 'Priya Sharma', email: 'priya@student.edu', class: '8th Standard (B)', status: 'active' },
  ],
  Teachers: [
    { id: 'TCH-101', name: 'Jane Smith', email: 'jane.smith@school.edu', department: 'Mathematics', status: 'active' },
    { id: 'TCH-102', name: 'Robert Lee', email: 'robert.lee@school.edu', department: 'Science', status: 'inactive' },
  ],
  Parents: [
    { id: 'PAR-201', name: 'Vikram Kumar', email: 'vikram.k@parent.edu', children: 'Arjun Kumar', status: 'active' },
  ],
  Admins: [
    { id: 'ADM-001', name: 'Super Admin', email: 'admin@vidhyardhi.edu', role: 'System Admin', status: 'active' },
  ]
}

export default function ManageUsers() {
  const [activeTab, setActiveTab] = useState<RoleType>('Students')
  const [searchQuery, setSearchQuery] = useState('')
  const [showModal, setShowModal] = useState(false)

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
  }

  const currentUsers = mockUsers[activeTab].filter(user => 
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const renderTableHeaders = () => {
    switch(activeTab) {
      case 'Students':
        return (
          <>
            <th>Name</th>
            <th>ID</th>
            <th>Email</th>
            <th>Class/Grade</th>
            <th>Status</th>
            <th>Actions</th>
          </>
        )
      case 'Teachers':
        return (
          <>
            <th>Name</th>
            <th>ID</th>
            <th>Email</th>
            <th>Department</th>
            <th>Status</th>
            <th>Actions</th>
          </>
        )
      case 'Parents':
        return (
          <>
            <th>Name</th>
            <th>ID</th>
            <th>Email</th>
            <th>Children</th>
            <th>Status</th>
            <th>Actions</th>
          </>
        )
      case 'Admins':
        return (
          <>
            <th>Name</th>
            <th>ID</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            <th>Actions</th>
          </>
        )
    }
  }

  const renderTableRow = (user: User) => {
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
        
        {/* Role Specific Column */}
        {activeTab === 'Students' && <td>{user.class}</td>}
        {activeTab === 'Teachers' && <td>{user.department}</td>}
        {activeTab === 'Parents' && <td>{user.children}</td>}
        {activeTab === 'Admins' && <td>{user.role}</td>}

        <td>
          <span className={`status-badge ${user.status}`}>
            {user.status}
          </span>
        </td>
        <td>
          <div className="action-buttons">
            <button className="action-btn edit" title="Edit User"><Edit2 size={16} /></button>
            <button className="action-btn delete" title="Delete User"><Trash2 size={16} /></button>
          </div>
        </td>
      </tr>
    )
  }

  return (
    <div className="manage-users-container">
      <div className="manage-users-header">
        <div className="manage-users-actions">
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              className="search-input" 
              placeholder={`Search ${activeTab.toLowerCase()}...`}
              value={searchQuery}
              onChange={handleSearch}
            />
          </div>
          <button className="add-user-btn" onClick={() => setShowModal(true)}>
            <Plus size={18} />
            <span>Add New User</span>
          </button>
        </div>
      </div>

      <div className="users-tabs">
        {(['Students', 'Teachers', 'Parents', 'Admins'] as RoleType[]).map(tab => (
          <button
            key={tab}
            className={`user-tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => { setActiveTab(tab); setSearchQuery(''); }}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="users-table-wrapper">
        <table className="users-table">
          <thead>
            <tr>
              {renderTableHeaders()}
            </tr>
          </thead>
          <tbody>
            {currentUsers.length > 0 ? (
              currentUsers.map(renderTableRow)
            ) : (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '32px', color: '#6b7280' }}>
                  No {activeTab.toLowerCase()} found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add User Modal Placeholder */}
      {showModal && (
        <div className="layout-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="layout-modal-card" onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header">
              <h3>Add New {activeTab.slice(0, -1)}</h3>
              <button className="layout-modal-close" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="layout-modal-body">
              <div className="user-form-grid">
                <div className="modal-form-group">
                  <label>Full Name</label>
                  <input type="text" placeholder="Enter full name" />
                </div>
                <div className="modal-form-group">
                  <label>Email Address</label>
                  <input type="email" placeholder="Enter email" />
                </div>
                {activeTab === 'Students' && (
                  <div className="modal-form-group">
                    <label>Class/Grade</label>
                    <select>
                      <option>1st Standard</option>
                      <option>5th Standard</option>
                      <option>8th Standard</option>
                    </select>
                  </div>
                )}
                {activeTab === 'Teachers' && (
                  <div className="modal-form-group">
                    <label>Department</label>
                    <input type="text" placeholder="e.g. Science" />
                  </div>
                )}
                <div className="modal-form-group form-group-full">
                  <label>Password</label>
                  <input type="password" placeholder="Assign initial password" />
                </div>
              </div>
            </div>
            <div className="layout-modal-footer">
              <button className="modal-cancel-btn" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="modal-submit-btn">Create User</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
