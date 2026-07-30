import { useState } from 'react'
import { 
  Users, 
  GraduationCap, 
  ShieldCheck, 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  FileText, 
  AlertTriangle, 
  Clock,
  BarChart3,
  CalendarRange,
  ArrowRight,
  UserCheck,
  UserX
} from 'lucide-react'
import '../../styles/admin/Dashboard.css'

export default function AdminDashboard() {
  const [fromDate, setFromDate] = useState('2026-07-01')
  const [toDate, setToDate] = useState('2026-07-30')

  // Calculate percentage splits for visual bars
  const totalStudents = 1250
  const boysCount = 650
  const girlsCount = 600
  const boysPct = Math.round((boysCount / totalStudents) * 100)
  const girlsPct = 100 - boysPct

  const totalTeachers = 85
  const maleTeachers = 40
  const femaleTeachers = 45
  const maleTeachersPct = Math.round((maleTeachers / totalTeachers) * 100)
  const femaleTeachersPct = 100 - maleTeachersPct

  const totalAdmins = 8
  const maleAdmins = 5
  const femaleAdmins = 3
  const maleAdminsPct = Math.round((maleAdmins / totalAdmins) * 100)
  const femaleAdminsPct = 100 - maleAdminsPct

  return (
    <div className="admin-dashboard-container">
      {/* Header section with profile overview */}
      <div className="dashboard-header-block">
        <div className="header-greeting-area">
          <span className="system-pill">Academic Control Centre</span>
          <h1 className="header-main-title">Operational Dashboard</h1>
          <p className="header-sub-text">Monitor school enrollment, teacher allocation, student attendance compliance, and academic evaluation status.</p>
        </div>
        <div className="header-meta-pill">
          <CalendarRange size={16} className="text-primary" />
          <span className="current-date-text">Academic Year 2026-2027</span>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="dashboard-kpi-grid-container">
        {/* KPI 1: Students */}
        <div className="kpi-glass-card kpi-purple">
          <div className="kpi-top-row">
            <div className="kpi-meta-info">
              <span className="kpi-card-tag">Student Enrollment</span>
              <h2 className="kpi-card-value">1,250</h2>
            </div>
            <div className="kpi-icon-circle-new">
              <Users size={22} />
            </div>
          </div>
          
          <div className="kpi-bar-visualization">
            <div className="kpi-bar-labels">
              <span className="label-left">Boys: {boysCount} ({boysPct}%)</span>
              <span className="label-right">Girls: {girlsCount} ({girlsPct}%)</span>
            </div>
            <div className="kpi-split-track">
              <div className="kpi-split-fill fill-boys" style={{ width: `${boysPct}%` }}></div>
              <div className="kpi-split-fill fill-girls" style={{ width: `${girlsPct}%` }}></div>
            </div>
          </div>
        </div>

        {/* KPI 2: Teachers */}
        <div className="kpi-glass-card kpi-blue">
          <div className="kpi-top-row">
            <div className="kpi-meta-info">
              <span className="kpi-card-tag">Teaching Faculty</span>
              <h2 className="kpi-card-value">85</h2>
            </div>
            <div className="kpi-icon-circle-new">
              <GraduationCap size={22} />
            </div>
          </div>

          <div className="kpi-bar-visualization">
            <div className="kpi-bar-labels">
              <span className="label-left">Male: {maleTeachers} ({maleTeachersPct}%)</span>
              <span className="label-right">Female: {femaleTeachers} ({femaleTeachersPct}%)</span>
            </div>
            <div className="kpi-split-track">
              <div className="kpi-split-fill fill-male" style={{ width: `${maleTeachersPct}%` }}></div>
              <div className="kpi-split-fill fill-female" style={{ width: `${femaleTeachersPct}%` }}></div>
            </div>
          </div>
        </div>

        {/* KPI 3: Admins */}
        <div className="kpi-glass-card kpi-emerald">
          <div className="kpi-top-row">
            <div className="kpi-meta-info">
              <span className="kpi-card-tag">Staff Administrators</span>
              <h2 className="kpi-card-value">8</h2>
            </div>
            <div className="kpi-icon-circle-new">
              <ShieldCheck size={22} />
            </div>
          </div>

          <div className="kpi-bar-visualization">
            <div className="kpi-bar-labels">
              <span className="label-left">Male: {maleAdmins} ({maleAdminsPct}%)</span>
              <span className="label-right">Female: {femaleAdmins} ({femaleAdminsPct}%)</span>
            </div>
            <div className="kpi-split-track">
              <div className="kpi-split-fill fill-male" style={{ width: `${maleAdminsPct}%` }}></div>
              <div className="kpi-split-fill fill-female" style={{ width: `${femaleAdminsPct}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Analytics Rows */}
      <div className="dashboard-sections-layout">
        {/* Attendance Control Panel */}
        <div className="dashboard-content-panel">
          <div className="panel-header-section">
            <div className="panel-header-desc">
              <div className="panel-header-icon-box bg-purple-soft">
                <BarChart3 size={18} />
              </div>
              <div>
                <h3 className="panel-title-text">Attendance Analytics</h3>
                <p className="panel-title-sub">Summary metrics of student attendance records</p>
              </div>
            </div>

            {/* Premium Date Filters */}
            <div className="panel-date-picker-bar">
              <div className="date-picker-group">
                <span className="date-label-tag">From</span>
                <input 
                  type="date" 
                  value={fromDate}
                  onChange={e => setFromDate(e.target.value)}
                  className="custom-date-picker-input"
                />
              </div>
              <span className="date-arrow-sep"><ArrowRight size={14} /></span>
              <div className="date-picker-group">
                <span className="date-label-tag">To</span>
                <input 
                  type="date" 
                  value={toDate}
                  onChange={e => setToDate(e.target.value)}
                  className="custom-date-picker-input"
                />
              </div>
            </div>
          </div>

          <div className="att-kpi-detail-grid">
            <div className="att-kpi-sub-card border-left-grey">
              <div className="att-card-header">
                <span className="att-tag">Total Logged</span>
                <Calendar size={15} className="text-secondary" />
              </div>
              <span className="att-count-label">12,450</span>
              <span className="att-footer-note">Attendance records</span>
            </div>

            <div className="att-kpi-sub-card border-left-green">
              <div className="att-card-header">
                <span className="att-tag text-green">Present</span>
                <UserCheck size={15} className="text-green" />
              </div>
              <span className="att-count-label text-green-bold">11,800</span>
              <span className="att-footer-note">94.8% Attendance rate</span>
            </div>

            <div className="att-kpi-sub-card border-left-red">
              <div className="att-card-header">
                <span className="att-tag text-red">Absent</span>
                <UserX size={15} className="text-red" />
              </div>
              <span className="att-count-label text-red-bold">650</span>
              <span className="att-footer-note">5.2% Absence rate</span>
            </div>
          </div>

          {/* Visual Progress Compliance Bar */}
          <div className="attendance-compliance-meter">
            <div className="meter-label-row">
              <span className="meter-title">Attendance Compliance Rate</span>
              <span className="meter-percentage text-green">94.8%</span>
            </div>
            <div className="meter-progress-track">
              <div className="meter-progress-fill bg-green" style={{ width: '94.8%' }}></div>
            </div>
          </div>
        </div>

        {/* Academic Assessments Panel */}
        <div className="dashboard-content-panel">
          <div className="panel-header-section">
            <div className="panel-header-desc">
              <div className="panel-header-icon-box bg-blue-soft">
                <FileText size={18} />
              </div>
              <div>
                <h3 className="panel-title-text">Assessments & Marks Tracking</h3>
                <p className="panel-title-sub">Overview of examinations and grading completion status</p>
              </div>
            </div>
            <span className="panel-status-pill bg-blue text-blue">24 Total Exams</span>
          </div>

          <div className="asm-lifecycle-row">
            <div className="lifecycle-card border-bottom-green">
              <div className="lifecycle-header">
                <span className="badge-bullet bg-green"></span>
                <span>Completed</span>
              </div>
              <span className="lifecycle-value">12</span>
            </div>

            <div className="lifecycle-card border-bottom-orange">
              <div className="lifecycle-header">
                <span className="badge-bullet bg-orange"></span>
                <span>On-Going</span>
              </div>
              <span className="lifecycle-value">8</span>
            </div>

            <div className="lifecycle-card border-bottom-blue">
              <div className="lifecycle-header">
                <span className="badge-bullet bg-blue"></span>
                <span>Upcoming</span>
              </div>
              <span className="lifecycle-value">4</span>
            </div>
          </div>

          {/* Focus Alert Box: Marks Entry Pending */}
          <div className="focus-pending-marks-banner">
            <div className="pending-banner-icon-area">
              <AlertTriangle size={24} />
            </div>
            <div className="pending-banner-details">
              <div className="banner-tag-label">Pending Action</div>
              <div className="banner-title-flex">
                <h4 className="banner-value-text">145 Student Marks Unentered</h4>
              </div>
              <p className="banner-desc-text">Marks entry is currently pending for current examinations. Complete allocations to compile reports.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
