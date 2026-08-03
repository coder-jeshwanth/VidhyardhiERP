import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  CalendarDays,
  HelpCircle,
  LayoutDashboard,
  CalendarCheck,
  FileEdit,
  CalendarRange,
  ClipboardList,
  LogOut,
  Menu,
  User,
  ChevronDown,
  Bell,
  X,
  PartyPopper,
  ShieldAlert,
  MessageCircle
} from 'lucide-react'
import { logoutApi, getUserName } from '../utils/apiService'
import '../styles/ParentLayout.css'

interface ParentLayoutProps {
  children: React.ReactNode
  username?: string
}

export default function ParentLayout({ children, username }: ParentLayoutProps) {
  const displayName = username || getUserName() || 'Parent User'
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const navigate = useNavigate()
  const location = useLocation()

  const [childrenProfiles, setChildrenProfiles] = useState<Array<{
    id: string
    name: string
    admission: string
    class: string
    section: string
    standard: string
  }>>(() => {
    const saved = localStorage.getItem('childrenProfiles')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
      } catch (e) {
        console.error(e)
      }
    }
    const parentStudentsRaw = localStorage.getItem('parent_students')
    if (parentStudentsRaw) {
      try {
        const pStudents = JSON.parse(parentStudentsRaw)
        if (Array.isArray(pStudents) && pStudents.length > 0) {
          return pStudents.map((s: any) => ({
            id: String(s.student_id || s.id),
            name: s.name || s.student_name || 'Student',
            admission: `STD-${s.student_id || s.id}`,
            class: s.class_name || 'School Class',
            section: '',
            standard: s.class_name ? String(s.class_name).replace(/[^0-9]/g, '') || '1' : '1'
          }))
        }
      } catch (e) {
        console.error(e)
      }
    }
    return [
      {
        id: '1',
        name: 'Student',
        admission: 'STD-001',
        class: 'School Class',
        section: '',
        standard: '1',
      }
    ]
  })

  const [activeStudent, setActiveStudent] = useState(() => {
    const saved = localStorage.getItem('activeStudent')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        const found = childrenProfiles.find(c => c.id === parsed.id)
        if (found) return found
      } catch (e) {
        console.error(e)
      }
    }
    const defaultStudent = childrenProfiles[0]
    localStorage.setItem('activeStudent', JSON.stringify(defaultStudent))
    localStorage.setItem('selectedStandard', defaultStudent.standard)
    return defaultStudent
  })

  const handleSwitchStudent = (student: typeof childrenProfiles[0]) => {
    localStorage.setItem('activeStudent', JSON.stringify(student))
    localStorage.setItem('selectedStandard', student.standard)
    setActiveStudent(student)
    window.location.reload()
  }

  // Modals state
  const [showProfileModal, setShowProfileModal] = useState(false)
  const [showAddChildModal, setShowAddChildModal] = useState(false)

  // Add Child Form State
  const [newChildName, setNewChildName] = useState('')
  const [newChildAdmission, setNewChildAdmission] = useState('')
  const [newChildClass, setNewChildClass] = useState('5th Standard')
  const [newChildSection, setNewChildSection] = useState('A')

  const handleAddChildSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newChildName.trim() || !newChildAdmission.trim()) return

    const standardMap: Record<string, string> = {
      '1st Standard': '1',
      '2nd Standard': '2',
      '3rd Standard': '3',
      '4th Standard': '4',
      '5th Standard': '5'
    }
    const standardKey = standardMap[newChildClass] || '5'
    const newStudent = {
      id: `child_${Date.now()}`,
      name: newChildName,
      admission: newChildAdmission,
      class: newChildClass,
      section: newChildSection,
      standard: standardKey
    }

    const updatedList = [...childrenProfiles, newStudent]
    setChildrenProfiles(updatedList)
    localStorage.setItem('childrenProfiles', JSON.stringify(updatedList))

    // Automatically switch to the newly created child profile
    localStorage.setItem('activeStudent', JSON.stringify(newStudent))
    localStorage.setItem('selectedStandard', newStudent.standard)

    setShowAddChildModal(false)
    setNewChildName('')
    setNewChildAdmission('')

    window.location.reload()
  }

  const menuItems = [
    { label: 'Dashboard', path: '/parent/dashboard', icon: LayoutDashboard },
    { label: 'Attendance', path: '/parent/attendance', icon: CalendarCheck },
    { label: 'View Time Table', path: '/parent/timetable', icon: CalendarDays },
    { label: 'Assessment', path: '/parent/assessment', icon: FileEdit },
    { label: 'Assignments', path: '/parent/assignments', icon: ClipboardList },
    { label: 'Raise a Complaint', path: '/parent/raise-complaint', icon: ShieldAlert },
    { label: 'Feedback', path: '/parent/feedback', icon: MessageCircle },
    { label: 'Leave Request', path: '/parent/leave-request', icon: CalendarRange, hidden: true },
    { label: 'Help & Queries', path: '/parent/help-queries', icon: HelpCircle, hidden: true },
    { label: 'Events', path: '/parent/events', icon: PartyPopper, hidden: true },
  ]

  const handleLogout = async () => {
    await logoutApi()
    navigate('/login')
  }

  const isActive = (path: string) => location.pathname === path

  return (
    <div className="parent-layout">
      {sidebarOpen && (
        <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)}></div>
      )}
      <aside className={`parent-sidebar ${sidebarOpen ? 'open' : 'collapsed'}`}>
        {/* Mobile close button inside sidebar */}
        <button className="sidebar-close-btn-mobile" onClick={() => setSidebarOpen(false)} title="Close Menu">
          <X size={20} />
        </button>
        {/* Logo Section */}
        <div className="sidebar-logo">
          <img src="/logo.png" alt="Logo" className="sidebar-logo-img" />
        </div>

        {/* Navigation Menu */}
        <nav className="sidebar-nav">
          {menuItems.filter(item => !item.hidden).map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.path}
                className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
                onClick={() => navigate(item.path)}
                title={item.label}
              >
                <span className="nav-icon"><Icon size={20} /></span>
                {sidebarOpen && <span className="nav-label">{item.label}</span>}
              </button>
            )
          })}
        </nav>

        {/* Logout Button */}
        <button
          className="logout-btn"
          onClick={handleLogout}
          title="Logout"
        >
          <span className="logout-icon"><LogOut size={20} /></span>
          {sidebarOpen && <span className="logout-label">Logout</span>}
        </button>
      </aside>

      {/* Main Content */}
      <div className="parent-main">
        {/* Navbar */}
        <nav className="parent-navbar">
          <div className="navbar-left">
            <button
              className="sidebar-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              title="Toggle Sidebar"
            >
              <Menu size={24} />
            </button>
            <h1 className="page-heading">
              {menuItems.find(item => isActive(item.path))?.label || 'Parent Portal'}
            </h1>
          </div>
          <div className="navbar-right">
            {/* Notifications */}
            <div className="notification-wrapper">
              <button className="notification-btn" title="Notifications">
                <Bell size={20} />
                <span className="notification-badge">3</span>
              </button>

              <div className="notification-dropdown">
                <div className="notification-header">
                  <span className="notification-title">Notifications</span>
                  <span className="notification-count">3 new</span>
                </div>
                <div className="notification-list">
                  <div className="notification-item unread">
                    <div className="notification-dot"></div>
                    <div className="notification-content">
                      <p className="notification-text">Attendance marked absent for Period 3 today.</p>
                      <span className="notification-time">10 mins ago</span>
                    </div>
                  </div>
                  <div className="notification-item unread">
                    <div className="notification-dot"></div>
                    <div className="notification-content">
                      <p className="notification-text">FA2 marks have been published. Check Assessments.</p>
                      <span className="notification-time">2 hours ago</span>
                    </div>
                  </div>
                  <div className="notification-item unread">
                    <div className="notification-dot"></div>
                    <div className="notification-content">
                      <p className="notification-text">Leave request for Apr 10–11 approved.</p>
                      <span className="notification-time">Yesterday</span>
                    </div>
                  </div>
                  <div className="notification-item">
                    <div className="notification-dot"></div>
                    <div className="notification-content">
                      <p className="notification-text">Parent-Teacher Meeting scheduled on 25 March 2026.</p>
                      <span className="notification-time">Yesterday</span>
                    </div>
                  </div>
                </div>
                <div className="notification-footer">
                  <button className="mark-read-btn">Mark all as read</button>
                </div>
              </div>
            </div>

            {/* Children Profiles Selector */}
            <div className="user-profile-wrapper">
              <div className="child-selector-pill">
                <div className="child-avatar">
                  {activeStudent.name.charAt(0)}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: '1.2' }}>
                  <span className="child-label">Viewing</span>
                  <span className="child-name">{activeStudent.name}</span>
                </div>
                <ChevronDown size={16} className="user-dropdown-icon" style={{ marginLeft: '4px', color: '#c2410c' }} />
              </div>

              <div className="user-dropdown-menu">
                <div className="dropdown-section-title">Children Profiles</div>
                <div className="student-profile-list">
                  {childrenProfiles.map((student) => (
                    <button
                      key={student.id}
                      className={`student-profile-item ${activeStudent.id === student.id ? 'active' : ''}`}
                      onClick={() => handleSwitchStudent(student)}
                    >
                      <div className="student-avatar-mini">
                        {student.name.charAt(0)}
                      </div>
                      <div className="student-profile-info">
                        <span className="student-profile-name">{student.name}</span>
                        <span className="student-profile-class">{student.class} ({student.section})</span>
                      </div>
                      {activeStudent.id === student.id && (
                        <div className="active-checkmark-dot"></div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="user-profile-wrapper">
              <div className="user-profile">
                <div className="user-avatar">{displayName.charAt(0)}</div>
                <span className="username">{displayName}</span>
                <ChevronDown size={16} className="user-dropdown-icon" />
              </div>

              <div className="user-dropdown-menu">
                <div className="dropdown-header">
                  <span className="dropdown-name">{displayName}</span>
                  <span className="dropdown-role">Parent</span>
                  <span className="dropdown-active-child">Active: {activeStudent.name}</span>
                </div>

                <div className="dropdown-divider"></div>
                <button className="dropdown-item" onClick={() => setShowProfileModal(true)}>
                  <User size={16} />
                  <span>My Profile</span>
                </button>
                <div className="dropdown-divider"></div>
                <button className="dropdown-item logout-text" onClick={handleLogout}>
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>
        </nav>

        {/* Page Content */}
        <div className={`page-content ${location.pathname.includes('/help-queries') || location.pathname.includes('/events') ? 'full-page-no-padding' : ''}`}>
          {location.pathname.includes('/help-queries') || location.pathname.includes('/events') ? (
            children
          ) : (
            <div className="content-card">
              {children}
            </div>
          )}
        </div>
      </div>

      {/* ===== MY PROFILE MODAL ===== */}
      {showProfileModal && (
        <div className="layout-modal-overlay" onClick={() => setShowProfileModal(false)}>
          <div className="layout-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="layout-modal-header">
              <h3>Parent Profile</h3>
              <button className="layout-modal-close" onClick={() => setShowProfileModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="layout-modal-body">
              <div className="profile-summary-card">
                <div className="profile-summary-avatar">{displayName.charAt(0)}</div>
                <div className="profile-summary-content">
                  <span className="profile-summary-name">{displayName}</span>
                  <span className="profile-summary-role">Parent</span>
                  <span className="profile-summary-email">john.doe@example.com</span>
                </div>
              </div>
              <div className="profile-detail-grid">
                <div className="profile-detail-item">
                  <span className="detail-label">Parent Name</span>
                  <span className="detail-value">{displayName}</span>
                </div>
                <div className="profile-detail-item">
                  <span className="detail-label">Relationship</span>
                  <span className="detail-value">Father</span>
                </div>
                <div className="profile-detail-item">
                  <span className="detail-label">Contact Number</span>
                  <span className="detail-value">+91 98765 43210</span>
                </div>
                <div className="profile-detail-item">
                  <span className="detail-label">Email Address</span>
                  <span className="detail-value">john.doe@example.com</span>
                </div>
                <div className="profile-detail-item full-width">
                  <span className="detail-label">Home Address</span>
                  <span className="detail-value">Flat 402, Royal Gardens, Sector 12, Dwarka, New Delhi</span>
                </div>
                <div className="profile-detail-item full-width">
                  <span className="detail-label">Registered Children</span>
                  <div className="profile-children-badges">
                    {childrenProfiles.map(child => (
                      <span key={child.id} className="child-badge">
                        {child.name} ({child.class})
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="layout-modal-footer">
              <button className="modal-close-btn" onClick={() => setShowProfileModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== ADD STUDENT PROFILE MODAL ===== */}
      {showAddChildModal && (
        <div className="layout-modal-overlay" onClick={() => setShowAddChildModal(false)}>
          <div className="layout-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="layout-modal-header">
              <h3>Add Student Profile</h3>
              <button className="layout-modal-close" onClick={() => setShowAddChildModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleAddChildSubmit}>
              <div className="layout-modal-body">
                <div className="modal-form-group">
                  <label>Student Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Vikram Kumar"
                    value={newChildName}
                    onChange={(e) => setNewChildName(e.target.value)}
                    required
                  />
                </div>
                <div className="modal-form-group">
                  <label>Admission Number</label>
                  <input
                    type="text"
                    placeholder="e.g. VID-2026-0042"
                    value={newChildAdmission}
                    onChange={(e) => setNewChildAdmission(e.target.value)}
                    required
                  />
                </div>
                <div className="modal-form-row">
                  <div className="modal-form-group">
                    <label>Class / Grade</label>
                    <select value={newChildClass} onChange={(e) => setNewChildClass(e.target.value)}>
                      <option value="1st Standard">1st Standard</option>
                      <option value="2nd Standard">2nd Standard</option>
                      <option value="3rd Standard">3rd Standard</option>
                      <option value="4th Standard">4th Standard</option>
                      <option value="5th Standard">5th Standard</option>
                    </select>
                  </div>
                  <div className="modal-form-group">
                    <label>Section</label>
                    <select value={newChildSection} onChange={(e) => setNewChildSection(e.target.value)}>
                      <option value="A">Section A</option>
                      <option value="B">Section B</option>
                      <option value="C">Section C</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="layout-modal-footer">
                <button type="button" className="modal-cancel-btn" onClick={() => setShowAddChildModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="modal-submit-btn">
                  Register Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}



    </div>
  )
}
