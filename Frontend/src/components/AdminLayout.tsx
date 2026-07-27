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
  BadgeCheck,
  PenLine
} from 'lucide-react'
import { clearAuth, getUserName, getAdminProfile } from '../utils/apiService'
import '../styles/AdminLayout.css'

interface AdminLayoutProps {
  children: React.ReactNode
  username?: string
}

const formatDate = (dateStr?: string) => {
  if (!dateStr) return 'N/A'
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return dateStr
    return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })
  } catch (e) {
    return dateStr
  }
}

export default function AdminLayout({ children, username }: AdminLayoutProps) {
  const displayName = username || getUserName() || 'Admin User'
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const navigate = useNavigate()
  const location = useLocation()

  // Modals state
  const [showProfileModal, setShowProfileModal] = useState(false)
  const [profileData, setProfileData] = useState<any>(null)
  const [profileLoading, setProfileLoading] = useState(false)

  const menuItems = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Manage Student', path: '/admin/students', icon: Users },
    { label: 'Manage Teacher', path: '/admin/teachers', icon: Users },
    { label: 'Manage Admin', path: '/admin/admins', icon: Users },
    { label: 'Academic Year', path: '/admin/academic-year', icon: Calendar },
    { label: 'Classes/Subjects', path: '/admin/classes', icon: BookOpen },
    { label: 'Assessments', path: '/admin/assessments', icon: FileEdit },
    { label: 'Marks', path: '/admin/marks', icon: PenLine },
    { label: 'Timetable', path: '/admin/timetable', icon: CalendarDays },
    { label: 'Attendance', path: '/admin/attendance', icon: CalendarCheck },
    { label: 'Assignments', path: '/admin/assignments', icon: ClipboardCheck },
    { label: 'Leave Approvals', path: '/admin/leave-approvals', icon: CalendarRange },
    { label: 'Events', path: '/admin/events', icon: PartyPopper },
    { label: 'Help & Queries', path: '/admin/help-queries', icon: HelpCircle },
  ]

  const handleLogout = () => {
    clearAuth()
    navigate('/login')
  }

  const handleOpenProfile = async () => {
    setShowProfileModal(true)
    setProfileLoading(true)
    try {
      const res = await getAdminProfile()
      const data = res.data || res.message || res
      setProfileData(data)
    } catch (err) {
      console.error('Failed to load profile:', err)
    } finally {
      setProfileLoading(false)
    }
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
                <div className="user-avatar">{displayName.charAt(0)}</div>
                <span className="username">{displayName}</span>
                <ChevronDown size={16} className="user-dropdown-icon" />
              </div>
              
              <div className="user-dropdown-menu">
                <div className="dropdown-header">
                  <span className="dropdown-name">{displayName}</span>
                  <span className="dropdown-role">Administrator</span>
                </div>
                <div className="dropdown-divider"></div>
                <button className="dropdown-item" onClick={handleOpenProfile}>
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
              {profileLoading ? (
                <div style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>Loading profile...</div>
              ) : (
                <>
                  {/* Profile Hero Section */}
                  <div className="profile-hero-card">
                    <div className="profile-hero-avatar">
                      {(profileData?.first_name ? profileData.first_name.charAt(0) : displayName.charAt(0)).toUpperCase()}
                      <span className="avatar-status-badge" title="Active"></span>
                    </div>
                    <div className="profile-hero-info">
                      <div className="hero-name-row">
                        <h4 className="profile-hero-name">
                          {profileData?.first_name ? `${profileData.first_name} ${profileData.last_name || ''}`.trim() : displayName}
                        </h4>
                        <span className="profile-hero-badge">
                          <BadgeCheck size={13} /> {profileData?.role || 'Administrator'}
                        </span>
                      </div>
                      <div className="profile-hero-email">
                        <Mail size={14} />
                        <span>{profileData?.email || 'admin@vidhyardhi.edu'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Profile Details Grid */}
                  <div className="profile-detail-grid">
                    <div className="profile-detail-item" style={{ textAlign: 'left', alignItems: 'flex-start' }}>
                      <span className="detail-label" style={{ textAlign: 'left', width: '100%', display: 'block' }}>ID No</span>
                      <span className="detail-value" style={{ textAlign: 'left', width: '100%', display: 'block' }}>{profileData?.id_no || (profileData?.user_id ? `ID: ${profileData.user_id}` : 'ADM-001')}</span>
                    </div>

                    <div className="profile-detail-item" style={{ textAlign: 'left', alignItems: 'flex-start' }}>
                      <span className="detail-label" style={{ textAlign: 'left', width: '100%', display: 'block' }}>Phone Number</span>
                      <span className="detail-value" style={{ textAlign: 'left', width: '100%', display: 'block' }}>{profileData?.phone_number || 'N/A'}</span>
                    </div>

                    <div className="profile-detail-item" style={{ textAlign: 'left', alignItems: 'flex-start' }}>
                      <span className="detail-label" style={{ textAlign: 'left', width: '100%', display: 'block' }}>Gender</span>
                      <span className="detail-value" style={{ textAlign: 'left', width: '100%', display: 'block', textTransform: 'capitalize' }}>{profileData?.gender || 'N/A'}</span>
                    </div>

                    <div className="profile-detail-item" style={{ textAlign: 'left', alignItems: 'flex-start' }}>
                      <span className="detail-label" style={{ textAlign: 'left', width: '100%', display: 'block' }}>Date of Birth</span>
                      <span className="detail-value" style={{ textAlign: 'left', width: '100%', display: 'block' }}>{formatDate(profileData?.date_of_birth)}</span>
                    </div>

                    {(profileData?.academic_year_from || profileData?.academic_year_to) && (
                      <div className="profile-detail-item full-width" style={{ textAlign: 'left', alignItems: 'flex-start' }}>
                        <span className="detail-label" style={{ textAlign: 'left', width: '100%', display: 'block' }}>Academic Year Duration</span>
                        <span className="detail-value" style={{ textAlign: 'left', width: '100%', display: 'block', color: '#5f3568', fontWeight: 600 }}>
                          {formatDate(profileData?.academic_year_from)} — {formatDate(profileData?.academic_year_to)}
                        </span>
                      </div>
                    )}

                    {profileData?.class_teacher_classes && profileData.class_teacher_classes.length > 0 && (
                      <div className="profile-detail-item full-width" style={{ textAlign: 'left', alignItems: 'flex-start' }}>
                        <span className="detail-label" style={{ textAlign: 'left', width: '100%', display: 'block', marginBottom: '8px' }}>Class Teacher Of</span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', width: '100%' }}>
                          {profileData.class_teacher_classes.map((c: any, i: number) => (
                            <span key={i} style={{
                              padding: '6px 14px',
                              borderRadius: '20px',
                              background: 'linear-gradient(135deg, #5f3568 0%, #4a2850 100%)',
                              color: '#ffffff',
                              fontSize: '13px',
                              fontWeight: 600,
                              boxShadow: '0 2px 6px rgba(95, 53, 104, 0.25)'
                            }}>
                              {c.class_name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {profileData?.school_class && profileData.school_class.length > 0 && (
                      <div className="profile-detail-item full-width" style={{ textAlign: 'left', alignItems: 'flex-start' }}>
                        <span className="detail-label" style={{ textAlign: 'left', width: '100%', display: 'block', marginBottom: '8px' }}>Assigned Classes & Mapped Subjects</span>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
                          {profileData.school_class.map((sc: any, idx: number) => (
                            <div key={idx} style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '10px 14px',
                              borderRadius: '10px',
                              background: '#f8fafc',
                              border: '1px solid #e2e8f0'
                            }}>
                              <span style={{ fontWeight: 700, color: '#1e293b', fontSize: '14px' }}>
                                {sc.class_name} {sc.section_name ? `(${sc.section_name})` : ''}
                              </span>
                              <span style={{
                                padding: '4px 12px',
                                borderRadius: '6px',
                                background: 'rgba(95, 53, 104, 0.1)',
                                color: '#5f3568',
                                fontSize: '12px',
                                fontWeight: 600
                              }}>
                                {sc.subject_name}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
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
