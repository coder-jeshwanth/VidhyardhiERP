import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Users,
  BookOpen,
  CalendarCheck,
  FileEdit,
  CalendarDays,
  ClipboardCheck,
  CalendarRange,
  HelpCircle,
  PartyPopper,
  LogOut, 
  Menu,
  User,
  ChevronDown,
  Bell,
  X,
  ShieldCheck,
  Mail,
  Calendar,
  BadgeCheck
} from 'lucide-react'
import '../styles/AdminLayout.css'

interface AdminLayoutProps {
  children: React.ReactNode
  username: string
}

export default function AdminLayout({ children, username }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const navigate = useNavigate()
  const location = useLocation()

  // Modals state
  const [showProfileModal, setShowProfileModal] = useState(false)

  const menuItems = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Manage Student', path: '/admin/students', icon: Users },
    { label: 'Manage Teacher', path: '/admin/teachers', icon: Users },
    { label: 'Manage Admin', path: '/admin/admins', icon: Users },
    { label: 'Academic Year', path: '/admin/academic-year', icon: Calendar },
    { label: 'Classes/Subjects', path: '/admin/classes', icon: BookOpen },
    { label: 'Timetable', path: '/admin/timetable', icon: CalendarDays },
    { label: 'Attendance', path: '/admin/attendance', icon: CalendarCheck },
    { label: 'Assessment/Marks', path: '/admin/assessments', icon: FileEdit },
    { label: 'Assignments', path: '/admin/assignments', icon: ClipboardCheck },
    { label: 'Leave Approvals', path: '/admin/leave-approvals', icon: CalendarRange },
    { label: 'Events', path: '/admin/events', icon: PartyPopper },
    { label: 'Help & Queries', path: '/admin/help-queries', icon: HelpCircle },
  ]

  const handleLogout = () => {
    navigate('/login')
  }

  const isActive = (path: string) => location.pathname === path || (path === '/admin/dashboard' && location.pathname === '/admin')

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : 'collapsed'}`}>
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
      <div className="admin-main">
        {/* Navbar */}
        <nav className="admin-navbar">
          <div className="navbar-left">
            <button
              className="sidebar-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              title="Toggle Sidebar"
            >
              <Menu size={24} />
            </button>
            <h1 className="page-heading">
              {menuItems.find(item => isActive(item.path))?.label || 'Admin Portal'}
            </h1>
          </div>
          <div className="navbar-right">
            {/* Notifications */}
            <div className="notification-wrapper">
              <button className="notification-btn" title="Notifications">
                <Bell size={20} />
                <span className="notification-badge">2</span>
              </button>
              
              <div className="notification-dropdown">
                <div className="notification-header">
                  <span className="notification-title">Notifications</span>
                  <span className="notification-count">2 new</span>
                </div>
                <div className="notification-list">
                  <div className="notification-item unread">
                    <div className="notification-dot"></div>
                    <div className="notification-content">
                      <p className="notification-text">New teacher registration pending approval.</p>
                      <span className="notification-time">5 mins ago</span>
                    </div>
                  </div>
                  <div className="notification-item unread">
                    <div className="notification-dot"></div>
                    <div className="notification-content">
                      <p className="notification-text">System backup completed successfully.</p>
                      <span className="notification-time">1 hour ago</span>
                    </div>
                  </div>
                </div>
                <div className="notification-footer">
                  <button className="mark-read-btn">Mark all as read</button>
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
                  <span className="dropdown-role">Administrator</span>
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

      {/* ===== MY PROFILE MODAL ===== */}
      {showProfileModal && (
        <div className="layout-modal-overlay" onClick={() => setShowProfileModal(false)}>
          <div className="layout-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="layout-modal-header">
              <div className="modal-header-title">
                <ShieldCheck size={20} className="header-icon" />
                <h3>Admin Profile</h3>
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
                      <BadgeCheck size={13} /> System Administrator
                    </span>
                  </div>
                  <div className="profile-hero-email">
                    <Mail size={14} />
                    <span>admin@vidhyardhi.edu</span>
                  </div>
                </div>
              </div>

              {/* Profile Details Grid */}
              <div className="profile-detail-grid">
                <div className="profile-detail-item" style={{ textAlign: 'left', alignItems: 'flex-start' }}>
                  <span className="detail-label" style={{ textAlign: 'left', width: '100%', display: 'block' }}>Admin ID</span>
                  <span className="detail-value" style={{ textAlign: 'left', width: '100%', display: 'block' }}>ADM-001</span>
                </div>

                <div className="profile-detail-item" style={{ textAlign: 'left', alignItems: 'flex-start' }}>
                  <span className="detail-label" style={{ textAlign: 'left', width: '100%', display: 'block' }}>Phone Number</span>
                  <span className="detail-value" style={{ textAlign: 'left', width: '100%', display: 'block' }}>+91 98765 00000</span>
                </div>

                <div className="profile-detail-item" style={{ textAlign: 'left', alignItems: 'flex-start' }}>
                  <span className="detail-label" style={{ textAlign: 'left', width: '100%', display: 'block' }}>Gender</span>
                  <span className="detail-value" style={{ textAlign: 'left', width: '100%', display: 'block' }}>Male</span>
                </div>

                <div className="profile-detail-item" style={{ textAlign: 'left', alignItems: 'flex-start' }}>
                  <span className="detail-label" style={{ textAlign: 'left', width: '100%', display: 'block' }}>Date of Birth</span>
                  <span className="detail-value" style={{ textAlign: 'left', width: '100%', display: 'block' }}>12 April 1985</span>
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
