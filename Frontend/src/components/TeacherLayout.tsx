import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  BookOpen,
  CalendarCheck,
  FileEdit,
  CalendarDays,
  LogOut, 
  Menu,
  User,
  ChevronDown,
  Bell,
  ClipboardCheck,
  X,
  UserCheck,
  Mail,
  BadgeCheck
} from 'lucide-react'
import '../styles/TeacherLayout.css'

interface TeacherLayoutProps {
  children: React.ReactNode
  username: string
}

export default function TeacherLayout({ children, username }: TeacherLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [showProfileModal, setShowProfileModal] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const menuItems = [
    { label: 'Dashboard', path: '/teacher/dashboard', icon: LayoutDashboard },
    { label: 'Classes/Subjects', path: '/teacher/classes', icon: BookOpen },
    { label: 'Attendance', path: '/teacher/attendance', icon: CalendarCheck },
    { label: 'Assignment Approvals', path: '/teacher/assignment-approvals', icon: ClipboardCheck },
    { label: 'Assessment/Marks', path: '/teacher/assessment', icon: FileEdit },
    { label: 'Timetable', path: '/teacher/timetable', icon: CalendarDays },
    { label: 'Leave Approval', path: '/teacher/leave-approval', icon: ClipboardCheck },
  ]

  const handleLogout = () => {
    navigate('/login')
  }

  const isActive = (path: string) => location.pathname === path || (path === '/teacher/dashboard' && location.pathname === '/teacher')

  return (
    <div className="teacher-layout">
      {/* Sidebar */}
      <aside className={`teacher-sidebar ${sidebarOpen ? 'open' : 'collapsed'}`}>
        {/* Logo Section */}
        <div className="sidebar-logo">
          <img src="/logo.png" alt="Logo" className="sidebar-logo-img" />
        </div>

        {/* Navigation Menu */}
        <nav className="sidebar-nav">
          {menuItems.map((item) => {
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
      <div className="teacher-main">
        {/* Navbar */}
        <nav className="teacher-navbar">
          <div className="navbar-left">
            <button
              className="sidebar-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              title="Toggle Sidebar"
            >
              <Menu size={24} />
            </button>
            <h1 className="page-heading">
              {menuItems.find(item => isActive(item.path))?.label || 'Teacher Portal'}
            </h1>
          </div>
          <div className="navbar-right">
            {/* Notifications */}
            <div className="notification-wrapper">
              <button className="notification-btn" title="Notifications">
                <Bell size={20} />
                <span className="notification-badge">0</span>
              </button>
              
              <div className="notification-dropdown">
                <div className="notification-header">
                  <span className="notification-title">Notifications</span>
                  <span className="notification-count">0 new</span>
                </div>
                <div className="notification-list">
                  <div className="notification-footer">
                    <button className="mark-read-btn">Mark all as read</button>
                  </div>
                </div>
              </div>
            </div>

            <div className="user-profile-wrapper">
              <div className="user-profile">
                <div className="user-avatar">{username.charAt(0)}</div>
                <span className="username">{username}</span>
                <ChevronDown size={16} className="user-dropdown-icon" />
              </div>
              
              <div className="user-dropdown-menu">
                <div className="dropdown-header">
                  <span className="dropdown-name">{username}</span>
                  <span className="dropdown-role">Teacher</span>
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
        <div className="page-content">
          <div className="content-card">
            {children}
          </div>
        </div>
      </div>

      {showProfileModal && (
        <div className="layout-modal-overlay" onClick={() => setShowProfileModal(false)}>
          <div className="layout-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="layout-modal-header">
              <div className="modal-header-title">
                <UserCheck size={20} className="header-icon" />
                <h3>Teacher Profile</h3>
              </div>
              <button className="layout-modal-close" onClick={() => setShowProfileModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="layout-modal-body">
              {/* Profile Hero Section */}
              <div className="profile-hero-card">
                <div className="profile-hero-avatar">
                  {username.charAt(0)}
                  <span className="avatar-status-badge" title="Active"></span>
                </div>
                <div className="profile-hero-info">
                  <div className="hero-name-row">
                    <h4 className="profile-hero-name">{username}</h4>
                    <span className="profile-hero-badge">
                      <BadgeCheck size={13} /> Senior Teacher
                    </span>
                  </div>
                  <div className="profile-hero-email">
                    <Mail size={14} />
                    <span>teacher@vidhyardhi.edu</span>
                  </div>
                </div>
              </div>

              {/* Profile Details Grid */}
              <div className="profile-detail-grid">
                <div className="profile-detail-item" style={{ textAlign: 'left', alignItems: 'flex-start' }}>
                  <span className="detail-label" style={{ textAlign: 'left', width: '100%', display: 'block' }}>Contact Number</span>
                  <span className="detail-value" style={{ textAlign: 'left', width: '100%', display: 'block' }}>+91 98765 11111</span>
                </div>

                <div className="profile-detail-item" style={{ textAlign: 'left', alignItems: 'flex-start' }}>
                  <span className="detail-label" style={{ textAlign: 'left', width: '100%', display: 'block' }}>Department</span>
                  <span className="detail-value" style={{ textAlign: 'left', width: '100%', display: 'block' }}>Academic Staff</span>
                </div>

                <div className="profile-detail-item full-width" style={{ textAlign: 'left', alignItems: 'flex-start' }}>
                  <span className="detail-label" style={{ textAlign: 'left', width: '100%', display: 'block' }}>Email Address</span>
                  <span className="detail-value" style={{ textAlign: 'left', width: '100%', display: 'block' }}>teacher@vidhyardhi.edu</span>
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
    </div>
  )
}
