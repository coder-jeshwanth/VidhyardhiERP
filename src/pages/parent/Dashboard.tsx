import React from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  CalendarCheck, 
  FileEdit, 
  CalendarRange, 
  HelpCircle, 
  PartyPopper,
  Clock,
  BookOpen,
  Award,
  Bell,
  ChevronRight,
  UserCheck
} from 'lucide-react'
import '../styles/Dashboard.css'

interface DashboardProps {
  username?: string
}

export default function ParentDashboard({ username = 'Parent' }: DashboardProps) {
  const navigate = useNavigate()

  // Read active student from local storage
  const savedStudent = localStorage.getItem('activeStudent')
  const activeStudent = savedStudent ? JSON.parse(savedStudent) : null

  const student = {
    name: activeStudent?.name || 'Rohan Kumar',
    class: activeStudent?.class || '10th Grade',
    section: activeStudent?.section || 'A',
    admissionNo: activeStudent?.admission || 'V-2023-089',
    avatar: (activeStudent?.name || 'Rohan').charAt(0)
  }

  const kpis = [
    { label: 'Attendance', value: '94%', icon: CalendarCheck, path: '/parent/attendance' },
    { label: 'Assessment Avg', value: '88%', icon: Award, path: '/parent/assessment' },
    { label: 'Pending Assignments', value: '2', icon: BookOpen, path: '/parent/assignments' },
    { label: 'Upcoming Events', value: '3', icon: PartyPopper, path: '/parent/events' }
  ]

  const quickActions = [
    { label: 'Attendance', icon: CalendarCheck, path: '/parent/attendance' },
    { label: 'Leave Request', icon: CalendarRange, path: '/parent/leave-request' },
    { label: 'Timetable', icon: Clock, path: '/parent/timetable' },
    { label: 'Help & Support', icon: HelpCircle, path: '/parent/help-queries' },
    { label: 'Events', icon: PartyPopper, path: '/parent/events' },
    { label: 'Assessments', icon: FileEdit, path: '/parent/assessment' }
  ]

  return (
    <div className="dashboard-wrapper">
      
      {/* ================= FULL WIDTH HERO ================= */}
      <div className="welcome-card">
        <div className="welcome-info">
          <h1>Welcome back, {username}!</h1>
          <p>Here is {student.name}'s latest academic overview.</p>
          <div className="welcome-badges">
            <span className="welcome-badge">Class {student.class} - {student.section}</span>
            <span className="welcome-badge">ID: {student.admissionNo}</span>
          </div>
        </div>
        <div className="student-avatar-large">
          {student.avatar}
        </div>
      </div>

      <div className="dashboard-grid">
        
        {/* ================= LEFT COLUMN ================= */}
        <div className="dash-col-left">

          {/* 2. KPI Cards */}
          <div className="kpi-grid">
            {kpis.map((kpi, index) => {
              const Icon = kpi.icon
              return (
                <div key={index} className="kpi-card" onClick={() => navigate(kpi.path)}>
                  <div className="kpi-icon-wrap">
                    <Icon size={24} />
                  </div>
                  <div className="kpi-info">
                    <h4>{kpi.label}</h4>
                    <p className="kpi-value">{kpi.value}</p>
                  </div>
                </div>
              )
            })}
          </div>

          {/* 4. Today's Attendance Timeline */}
          <div className="dash-card">
            <div className="dash-card-header">
              <h3>Today's Attendance Timeline</h3>
              <CalendarCheck size={20} color="#64748b" />
            </div>
            <div className="timeline-track">
              <div className="timeline-item">
                <div className="timeline-dot present"></div>
                <div className="timeline-content">
                  <h4>Morning Assembly</h4>
                  <p>08:30 AM • Present</p>
                </div>
              </div>
              <div className="timeline-item">
                <div className="timeline-dot present"></div>
                <div className="timeline-content">
                  <h4>Period 1: Mathematics</h4>
                  <p>09:00 AM • Present</p>
                </div>
              </div>
              <div className="timeline-item">
                <div className="timeline-dot present"></div>
                <div className="timeline-content">
                  <h4>Period 2: Science</h4>
                  <p>09:45 AM • Present</p>
                </div>
              </div>
              <div className="timeline-item">
                <div className="timeline-dot"></div>
                <div className="timeline-content">
                  <h4>Period 3: English</h4>
                  <p>Upcoming at 10:45 AM</p>
                </div>
              </div>
            </div>
          </div>

          {/* 5. Recent Assessment Scores */}
          <div className="dash-card">
            <div className="dash-card-header">
              <h3>Recent Assessment Scores</h3>
              <FileEdit size={20} color="#64748b" />
            </div>
            
            <div className="score-bar-wrapper">
              <div className="score-header">
                <span>FA 1 - Mathematics</span>
                <span>45/50 (90%)</span>
              </div>
              <div className="score-track">
                <div className="score-fill" style={{ width: '90%' }}></div>
              </div>
            </div>
            
            <div className="score-bar-wrapper">
              <div className="score-header">
                <span>FA 1 - Science</span>
                <span>42/50 (84%)</span>
              </div>
              <div className="score-track">
                <div className="score-fill" style={{ width: '84%' }}></div>
              </div>
            </div>

            <div className="score-bar-wrapper">
              <div className="score-header">
                <span>FA 1 - English</span>
                <span>48/50 (96%)</span>
              </div>
              <div className="score-track">
                <div className="score-fill" style={{ width: '96%' }}></div>
              </div>
            </div>
          </div>

        </div>

        {/* ================= RIGHT COLUMN ================= */}
        <div className="dash-col-right">

          {/* 7. Quick Actions */}
          <div className="dash-card" style={{ padding: '20px' }}>
            <div className="dash-card-header" style={{ marginBottom: '16px' }}>
              <h3>Quick Actions</h3>
            </div>
            <div className="quick-actions-grid">
              {quickActions.map((action, index) => {
                const Icon = action.icon
                return (
                  <button 
                    key={index} 
                    className="quick-action-btn"
                    onClick={() => navigate(action.path)}
                  >
                    <Icon size={24} className="qa-icon" />
                    <span>{action.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 3. Upcoming Events */}
          <div className="dash-card">
            <div className="dash-card-header">
              <h3>Upcoming Events</h3>
              <a href="/parent/events" className="view-all-link" onClick={e => { e.preventDefault(); navigate('/parent/events') }}>
                View All <ChevronRight size={16} />
              </a>
            </div>
            
            <div className="event-item-mini">
              <div className="event-date-box">
                <span className="month">Jul</span>
                <span className="day">15</span>
              </div>
              <div className="event-info-mini">
                <h4>Annual Sports Day</h4>
                <p>Main Sports Ground • 09:00 AM</p>
              </div>
            </div>
            
            <div className="event-item-mini">
              <div className="event-date-box">
                <span className="month">Aug</span>
                <span className="day">05</span>
              </div>
              <div className="event-info-mini">
                <h4>Science Exhibition</h4>
                <p>School Auditorium • 10:00 AM</p>
              </div>
            </div>
            
            <div className="event-item-mini">
              <div className="event-date-box">
                <span className="month">Sep</span>
                <span className="day">22</span>
              </div>
              <div className="event-info-mini">
                <h4>Annual Day Celebration</h4>
                <p>Main Auditorium • 05:00 PM</p>
              </div>
            </div>
          </div>

          {/* 6. School Announcements */}
          <div className="dash-card">
            <div className="dash-card-header">
              <h3>School Announcements</h3>
              <Bell size={20} color="#64748b" />
            </div>
            <div className="announcement-item">
              <h4>Fee Payment Deadline</h4>
              <p>The last date for the 2nd term fee payment is 31st July without late fees.</p>
            </div>
            <div className="announcement-item">
              <h4>Winter Uniform Guidelines</h4>
              <p>Please note the updated guidelines for winter uniforms starting next month.</p>
            </div>
          </div>

          {/* 8. Recent Activities Feed */}
          <div className="dash-card">
            <div className="dash-card-header">
              <h3>Recent Activities</h3>
              <Clock size={20} color="#64748b" />
            </div>
            <div className="activity-feed">
              <div className="activity-item">
                <div className="activity-icon"><UserCheck size={16} /></div>
                <div className="activity-details">
                  <p>Attendance marked Present for yesterday.</p>
                  <span>1 day ago</span>
                </div>
              </div>
              <div className="activity-item">
                <div className="activity-icon"><Award size={16} /></div>
                <div className="activity-details">
                  <p>Scored 48/50 in English FA 1.</p>
                  <span>3 days ago</span>
                </div>
              </div>
              <div className="activity-item">
                <div className="activity-icon"><BookOpen size={16} /></div>
                <div className="activity-details">
                  <p>New Math Assignment published.</p>
                  <span>5 days ago</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
