import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  CalendarCheck, 
  FileEdit, 
  CalendarRange, 
  LogOut, 
  Menu,
  User,
  KeyRound,
  ChevronDown,
  Bell
} from 'lucide-react'
import '../styles/ParentLayout.css'

interface ParentLayoutProps {
  children: React.ReactNode
  username: string
}

export default function ParentLayout({ children, username }: ParentLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const navigate = useNavigate()
  const location = useLocation()

  const menuItems = [
    { label: 'Dashboard', path: '/parent/dashboard', icon: LayoutDashboard },
    { label: 'Attendance', path: '/parent/attendance', icon: CalendarCheck },
    { label: 'Assessment', path: '/parent/assessment', icon: FileEdit },
    { label: 'Leave Request', path: '/parent/leave-request', icon: CalendarRange },
  ]

  const handleLogout = () => {
    navigate('/login')
  }

  const isActive = (path: string) => location.pathname === path

  return (
    <div className="parent-layout">
      {/* Sidebar */}
      <aside className={`parent-sidebar ${sidebarOpen ? 'open' : 'collapsed'}`}>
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

            <div className="user-profile-wrapper">
              <div className="user-profile">
                <div className="user-avatar">{username.charAt(0)}</div>
                <span className="username">{username}</span>
                <ChevronDown size={16} className="user-dropdown-icon" />
              </div>
              
              <div className="user-dropdown-menu">
                <div className="dropdown-header">
                  <span className="dropdown-name">{username}</span>
                  <span className="dropdown-role">Parent</span>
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
