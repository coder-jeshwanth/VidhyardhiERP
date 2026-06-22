import { 
  BookOpen, Clock, AlertCircle, 
  FileText, CheckCircle, Megaphone, 
  BarChart3, ChevronRight, PlayCircle,
  Calendar, Users
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import '../../styles/teacher/Dashboard.css'

export default function Dashboard() {
  const navigate = useNavigate()

  return (
    <div className="teacher-dashboard">
      <div className="dashboard-header">
        <div className="header-title">
          <h2>Teacher Overview</h2>
          <p>Welcome back, Jane. Here is your summary for today.</p>
        </div>
      </div>

      {/* KPI Cards Row (Now 3 cards) */}
      <div className="kpi-grid">
        <div className="kpi-card tasks-card">
          <div className="kpi-icon"><FileText size={22} /></div>
          <div className="kpi-info">
            <h3>15</h3>
            <p>Pending Assignments</p>
          </div>
        </div>
        <div className="kpi-card leaves-card">
          <div className="kpi-icon"><Clock size={22} /></div>
          <div className="kpi-info">
            <h3>3</h3>
            <p>Leave Requests</p>
          </div>
        </div>
        <div className="kpi-card classes-card">
          <div className="kpi-icon"><BookOpen size={22} /></div>
          <div className="kpi-info">
            <h3>4</h3>
            <p>Scheduled Classes</p>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-main-grid">
        {/* Left Column */}
        <div className="grid-col-left">
          
          {/* Today's Schedule */}
          <div className="dashboard-widget schedule-widget">
            <div className="widget-header">
              <h3><Calendar size={18} className="widget-icon" /> Today's Schedule</h3>
              <button className="view-all-btn" onClick={() => navigate('/teacher/timetable')}>
                View Timetable <ChevronRight size={16} />
              </button>
            </div>
            <div className="schedule-timeline">
              <div className="timeline-item active">
                <div className="time-col">
                  <span className="time">10:00 AM</span>
                  <span className="duration">45 Min</span>
                </div>
                <div className="timeline-content">
                  <div className="timeline-content-header">
                    <h4>Grade 10 Math</h4>
                    <span className="room-badge">Room 204</span>
                  </div>
                  <button className="action-btn primary" onClick={() => navigate('/teacher/attendance')}>
                    <PlayCircle size={16} /> Take Attendance
                  </button>
                </div>
              </div>
              <div className="timeline-item">
                <div className="time-col">
                  <span className="time">11:00 AM</span>
                  <span className="duration">45 Min</span>
                </div>
                <div className="timeline-content">
                  <div className="timeline-content-header">
                    <h4>Grade 9 Science</h4>
                    <span className="room-badge">Lab 2</span>
                  </div>
                </div>
              </div>
              <div className="timeline-item">
                <div className="time-col">
                  <span className="time">01:00 PM</span>
                  <span className="duration">60 Min</span>
                </div>
                <div className="timeline-content">
                   <div className="timeline-content-header">
                    <h4>Grade 11 Physics</h4>
                    <span className="room-badge">Room 305</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mini Analytics */}
          <div className="dashboard-widget analytics-widget">
            <div className="widget-header">
              <h3><BarChart3 size={18} className="widget-icon" /> Class Attendance Trend</h3>
            </div>
            <div className="analytics-content">
              <div className="bar-chart">
                <div className="bar-group">
                  <div className="bar"><div className="bar-fill" style={{ height: '95%' }}></div></div>
                  <span>Mon</span>
                </div>
                <div className="bar-group">
                  <div className="bar"><div className="bar-fill" style={{ height: '88%' }}></div></div>
                  <span>Tue</span>
                </div>
                <div className="bar-group">
                  <div className="bar"><div className="bar-fill" style={{ height: '92%' }}></div></div>
                  <span>Wed</span>
                </div>
                <div className="bar-group">
                  <div className="bar"><div className="bar-fill" style={{ height: '100%' }}></div></div>
                  <span>Thu</span>
                </div>
                <div className="bar-group">
                  <div className="bar"><div className="bar-fill active" style={{ height: '92%' }}></div></div>
                  <span>Fri</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column */}
        <div className="grid-col-right">
          
          {/* Quick Actions */}
          <div className="dashboard-widget quick-actions-widget">
            <div className="widget-header">
              <h3>Quick Actions</h3>
            </div>
            <div className="quick-actions-grid">
              <button className="quick-action-btn" onClick={() => navigate('/teacher/assignment-approvals')}>
                <CheckCircle size={18} />
                <span>Grade Work</span>
              </button>
              <button className="quick-action-btn" onClick={() => navigate('/teacher/attendance')}>
                <Users size={18} />
                <span>Attendance</span>
              </button>
              <button className="quick-action-btn" onClick={() => navigate('/teacher/assessment')}>
                <FileText size={18} />
                <span>Add Marks</span>
              </button>
            </div>
          </div>

          {/* To-Do / Alerts */}
          <div className="dashboard-widget alerts-widget">
            <div className="widget-header">
              <h3><AlertCircle size={18} className="widget-icon" /> Action Items</h3>
            </div>
            <div className="alerts-list">
              <div className="alert-item urgent">
                <div className="alert-icon-wrapper"><AlertCircle size={16} /></div>
                <div className="alert-content">
                  <h4>Grade Mid-Term Math Papers</h4>
                  <p>Due in 2 days</p>
                </div>
              </div>
              <div className="alert-item warning">
                <div className="alert-icon-wrapper"><Clock size={16} /></div>
                <div className="alert-content">
                  <h4>Approve Medical Leave</h4>
                  <p>John Doe (Grade 10)</p>
                </div>
              </div>
              <div className="alert-item info">
                <div className="alert-icon-wrapper"><CheckCircle size={16} /></div>
                <div className="alert-content">
                  <h4>Review Science Project</h4>
                  <p>Grade 9 submissions</p>
                </div>
              </div>
            </div>
          </div>

          {/* Notice Board */}
          <div className="dashboard-widget notices-widget">
            <div className="widget-header">
              <h3><Megaphone size={18} className="widget-icon" /> Notice Board</h3>
            </div>
            <div className="notices-list">
              <div className="notice-item">
                <div className="notice-content">
                  <h4>Staff Meeting</h4>
                  <p>Main hall at 4:00 PM today.</p>
                </div>
                <span className="notice-date">Oct 24</span>
              </div>
              <div className="notice-item">
                <div className="notice-content">
                  <h4>Mid-Term Grades</h4>
                  <p>Submit grades by end of week.</p>
                </div>
                <span className="notice-date">Oct 20</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
