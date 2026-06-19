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
  KeyRound,
  ChevronDown,
  Bell,
  ClipboardCheck
} from 'lucide-react'
import '../styles/TeacherLayout.css'

interface TeacherLayoutProps {
  children: React.ReactNode
  username: string
}

export default function TeacherLayout({ children, username }: TeacherLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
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
                <button className="dropdown-item">
                  <User size={16} />
                  <span>My Profile</span>
                </button>
                <button className="dropdown-item">
                  <KeyRound size={16} />
                  <span>Change Password</span>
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
    </div>
  )
}
