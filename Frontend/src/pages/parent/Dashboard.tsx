import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CalendarCheck,
  Award,
  BookOpen,
  Clock,
  ChevronRight,
  Calendar,
  FileCheck,
  Users,
  GraduationCap,
  X,
  Mail,
  Phone
} from 'lucide-react'
import '../../styles/admin/Dashboard.css'
import '../../styles/teacher/Dashboard.css'
import '../styles/Dashboard.css'

interface DashboardProps {
  username?: string
}

export default function ParentDashboard({ username = 'Parent' }: DashboardProps) {
  const navigate = useNavigate()
  const [showTeacherModal, setShowTeacherModal] = useState(false)

  // Read active student from local storage
  const savedStudent = localStorage.getItem('activeStudent')
  const activeStudent = savedStudent ? JSON.parse(savedStudent) : null

  const student = {
    name: activeStudent?.name || 'Rohan Kumar',
    class: activeStudent?.class || '10th Grade',
    section: activeStudent?.section || 'A',
    admissionNo: activeStudent?.admission || 'V-2023-089',
    rollNo: activeStudent?.rollNo || '15',
    avatar: (activeStudent?.name || 'Rohan').charAt(0)
  }

  // Today's Date Display
  const todayStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })

  // Dynamic KPI Metrics
  const kpiMetrics = [
    {
      label: 'Overall Attendance',
      value: '94.2%',
      subLabel: 'Present 47 of 50 Days',
      colorClass: 'kpi-purple',
      iconBg: 'bg-purple',
      icon: CalendarCheck,
      path: '/parent/attendance',
      percentage: 94.2
    },
    {
      label: 'Assessment Performance',
      value: '88.5%',
      subLabel: 'Class Rank: 4th',
      colorClass: 'kpi-orange',
      iconBg: 'bg-orange',
      icon: Award,
      path: '/parent/assessment',
      percentage: 88.5
    },
    {
      label: 'Assignments Progress',
      value: '8 / 10',
      subLabel: '2 Pending Submissions',
      colorClass: 'kpi-green',
      iconBg: 'bg-green',
      icon: BookOpen,
      path: '/parent/assignments',
      percentage: 80
    }
  ]

  // 10 Timeline Nodes (9 Academic Periods + 1 Activity Period, excluding breaks)
  const full10PeriodSchedule = [
    { period: 'Period 1', time: '09:00 AM', subject: 'Mathematics', teacher: 'Edward Will', status: 'Completed', isTop: true, dotColor: '#3B82F6' },
    { period: 'Period 2', time: '09:40 AM', subject: 'Physics', teacher: 'Sam C', status: 'Completed', isTop: false, dotColor: '#F59E0B' },
    { period: 'Period 3', time: '10:20 AM', subject: 'Chemistry', teacher: 'Anita R', status: 'Completed', isTop: true, dotColor: '#10B981' },
    { period: 'Period 4', time: '11:00 AM', subject: 'English', teacher: 'Jane P L', status: 'In Progress', isTop: false, dotColor: '#5F3568' },
    { period: 'Period 5', time: '11:40 AM', subject: 'Social Studies', teacher: 'Kiran M', status: 'Upcoming', isTop: true, dotColor: '#EC4899' },
    { period: 'Period 6', time: '12:20 PM', subject: 'Biology', teacher: 'Dr. Suresh', status: 'Upcoming', isTop: false, dotColor: '#8B5CF6' },
    { period: 'Period 7', time: '01:10 PM', subject: 'Computer Sci', teacher: 'Priya K', status: 'Upcoming', isTop: true, dotColor: '#06B6D4' },
    { period: 'Period 8', time: '01:50 PM', subject: 'Hindi / Sanskrit', teacher: 'Sunita P', status: 'Upcoming', isTop: false, dotColor: '#F97316' },
    { period: 'Period 9', time: '02:30 PM', subject: 'Telugu', teacher: 'Ramesh K', status: 'Upcoming', isTop: true, dotColor: '#6366F1' },
    { period: 'Activity Period', time: '03:10 PM', subject: 'Sports & PE', teacher: 'Coach Vikram', status: 'Upcoming', isTop: false, dotColor: '#14B8A6' }
  ]

  // Exam & Assessment Schedule Data
  const upcomingExams = [
    {
      title: 'Formative Assessment 1 (FA-1)',
      daysLeft: 0,
      startDate: 'Aug 01, 2026',
      totalSubjects: 5,
      status: 'Ongoing'
    },
    {
      title: 'Mid-Term Examinations 2026',
      daysLeft: 12,
      startDate: 'Aug 15, 2026',
      totalSubjects: 6,
      status: 'Upcoming'
    },
    {
      title: 'Formative Assessment 2 (FA-2)',
      daysLeft: 24,
      startDate: 'Aug 27, 2026',
      totalSubjects: 4,
      status: 'Scheduled'
    }
  ]

  // Assignments Analytics & Recent Submissions
  const assignmentAnalytics = [
    { subject: 'Mathematics - Algebra Set 3', dueDate: 'Aug 04, 2026', status: 'Submitted', score: 'Graded (A+)' },
    { subject: 'Science - Lab Report Chapter 4', dueDate: 'Aug 06, 2026', status: 'Pending Submission', score: 'Due Soon' },
    { subject: 'English - Essay Writing', dueDate: 'Aug 08, 2026', status: 'Pending Submission', score: 'In Draft' }
  ]

  // Teacher Roster handling active student's class
  const teacherRoster = [
    { role: 'Class Teacher & Science', name: 'Sam C', email: 'sam.c@vidhyardhi.edu', phone: '+91 98765 43210', isClassTeacher: true },
    { role: 'Mathematics Teacher', name: 'Edward Will', email: 'edward.w@vidhyardhi.edu', phone: '+91 98765 43211', isClassTeacher: false },
    { role: 'English Teacher', name: 'Jane P L', email: 'jane.p@vidhyardhi.edu', phone: '+91 98765 43212', isClassTeacher: false },
    { role: 'Telugu Teacher', name: 'Ramesh K', email: 'ramesh.k@vidhyardhi.edu', phone: '+91 98765 43213', isClassTeacher: false },
    { role: 'Computer Science', name: 'Priya K', email: 'priya.k@vidhyardhi.edu', phone: '+91 98765 43214', isClassTeacher: false },
    { role: 'Sports & PE Coach', name: 'Coach Vikram', email: 'vikram.pe@vidhyardhi.edu', phone: '+91 98765 43215', isClassTeacher: false }
  ]

  const currentDayName = new Date().toLocaleDateString('en-US', { weekday: 'long' })

  return (
    <div className="admin-dashboard-container" style={{ padding: '4px 0' }}>
      
      {/* ── 1. Mild Soft Background Operational Header ────────────────── */}
      <div
        className="dashboard-header-block"
        style={{
          backgroundColor: '#FDF4FF',
          border: '1px solid #F0D9FF',
          boxShadow: '0 4px 16px rgba(95, 53, 104, 0.05)',
          borderRadius: '16px',
          padding: '22px 28px'
        }}
      >
        <div className="header-greeting-area">
          <h1 className="header-main-title" style={{ fontSize: '22px', fontWeight: 800, color: '#3B1845', margin: '0 0 6px 0' }}>
            Welcome back, {username}!
          </h1>
          <p className="header-sub-text" style={{ fontSize: '13px', color: '#5F3568', margin: 0, fontWeight: 500 }}>
            Viewing real-time academic performance, live class schedule, and assessment progress for <strong>{student.name}</strong>.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          {/* View Teacher List Button */}
          <button
            onClick={() => setShowTeacherModal(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: '#5F3568',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '12px',
              padding: '9px 16px',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(95, 53, 104, 0.18)',
              transition: 'all 0.2s ease'
            }}
          >
            <Users size={16} /> View Teacher List
          </button>

          <div
            className="header-meta-pill"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '7px 14px'
            }}
          >
            <div
              className="student-avatar-large"
              style={{
                width: '36px',
                height: '36px',
                fontSize: '15px',
                backgroundColor: '#5F3568',
                color: '#FFFFFF',
                fontWeight: 700
              }}
            >
              {student.avatar}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>{student.name}</span>
              <span style={{ fontSize: '11px', fontWeight: 600, color: '#64748B' }}>
                Class {student.class} ({student.section}) • Roll #{student.rollNo}
              </span>
            </div>
          </div>

          <div
            className="header-meta-pill"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '9px 14px'
            }}
          >
            <Calendar size={15} style={{ color: '#5F3568' }} />
            <span className="current-date-text" style={{ color: '#3B1845', fontWeight: 700, fontSize: '12.5px' }}>{todayStr}</span>
          </div>
        </div>
      </div>

      {/* ── 2. Primary KPI Cards Row ────────────────────────────── */}
      <div className="dashboard-kpi-grid-container">
        {kpiMetrics.map((kpi, idx) => {
          const IconComponent = kpi.icon
          return (
            <div
              key={idx}
              className={`kpi-glass-card ${kpi.colorClass}`}
              onClick={() => navigate(kpi.path)}
              style={{ cursor: 'pointer', padding: '20px' }}
            >
              <div className="kpi-top-row">
                <div className="kpi-meta-info">
                  <span className="kpi-card-tag" style={{ fontSize: '11.5px', fontWeight: 700 }}>{kpi.label}</span>
                  <div className="kpi-card-value" style={{ fontSize: '28px', fontWeight: 800 }}>{kpi.value}</div>
                </div>
                <div className={`kpi-icon-circle-new ${kpi.iconBg}`}>
                  <IconComponent size={22} />
                </div>
              </div>

              <div className="kpi-split-bar-section">
                <div className="kpi-bottom-metrics">
                  <span className="mini-label" style={{ fontSize: '11.5px' }}>{kpi.subLabel}</span>
                  <span className="mini-val" style={{ color: '#5F3568', fontSize: '12px' }}>
                    Details <ChevronRight size={12} style={{ verticalAlign: 'middle' }} />
                  </span>
                </div>
                <div className="kpi-split-track">
                  <div
                    className="kpi-split-fill"
                    style={{
                      width: `${kpi.percentage}%`,
                      backgroundColor: idx === 0 ? '#5F3568' : idx === 1 ? '#ea580c' : '#059669'
                    }}
                  />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* ── 3. Image-Style Alternating Slide Timeline: 9 Periods + 1 Activity Period (No Horizontal Scrollbar) ─────── */}
      <div className="dashboard-content-panel" style={{ padding: '24px 28px', backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0' }}>
        <div className="panel-header-section" style={{ marginBottom: '24px' }}>
          <div className="panel-header-desc">
            <div className="panel-header-icon-box bg-purple-soft">
              <Clock size={18} />
            </div>
            <div>
              <h3 className="panel-title-text" style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A' }}>
                Today's Class Schedule (9 Periods + 1 Activity Period)
              </h3>
              <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>
                Chronological Slide-Style Timeline for {currentDayName}
              </span>
            </div>
          </div>

          <button
            className="view-all-btn"
            onClick={() => navigate('/parent/timetable')}
            style={{ fontSize: '12.5px', fontWeight: 700, color: '#5F3568' }}
          >
            Full Timetable <ChevronRight size={14} />
          </button>
        </div>

        {/* Slide-Template Style Timeline Container */}
        <div style={{ position: 'relative', padding: '0 0 5px 0', width: '100%' }}>
          
          {/* Horizontal Center Axis Line */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '2%',
              right: '2%',
              height: '3px',
              backgroundColor: '#334155',
              transform: 'translateY(-50%)',
              zIndex: 1
            }}
          />

          {/* 10 Items Grid Layout (Fits perfectly without horizontal scrollbar) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(10, 1fr)',
              gap: '2px',
              position: 'relative',
              zIndex: 2,
              alignItems: 'center',
              width: '100%'
            }}
          >
            {full10PeriodSchedule.map((slot, idx) => {
              const isTop = slot.isTop

              return (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    minHeight: '190px'
                  }}
                >
                  {/* TOP CONTENT BLOCK */}
                  <div
                    style={{
                      height: '70px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      visibility: isTop ? 'visible' : 'hidden',
                      textAlign: 'center',
                      padding: '0 2px',
                      marginBottom: '14px'
                    }}
                  >
                    {isTop && (
                      <>
                        <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#0F172A', lineHeight: '1.2' }}>
                          {slot.period}
                        </span>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: slot.dotColor, marginTop: '2px' }}>
                          {slot.subject}
                        </span>
                        <span style={{ fontSize: '10px', color: '#64748B', fontWeight: 600, marginTop: '1px' }}>
                          {slot.teacher}
                        </span>
                      </>
                    )}
                  </div>

                  {/* STEM & DOT ON AXIS LINE */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', height: '24px', justifyContent: 'center' }}>
                    {/* Vertical Connector Line (Positioned cleanly pointing to text without overlapping) */}
                    <div
                      style={{
                        position: 'absolute',
                        width: '2px',
                        height: '10px',
                        backgroundColor: slot.dotColor,
                        top: isTop ? '-10px' : '14px'
                      }}
                    />

                    {/* Circle Dot on Axis */}
                    <div
                      style={{
                        width: '14px',
                        height: '14px',
                        borderRadius: '50%',
                        backgroundColor: '#FFFFFF',
                        border: `3px solid ${slot.dotColor}`,
                        zIndex: 3,
                        boxShadow: '0 0 0 2px #FFFFFF'
                      }}
                    />
                  </div>

                  {/* BOTTOM CONTENT BLOCK */}
                  <div
                    style={{
                      height: '75px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'flex-start',
                      visibility: 'visible',
                      textAlign: 'center',
                      padding: '0 2px',
                      marginTop: '6px'
                    }}
                  >
                    {!isTop ? (
                      <>
                        <span style={{ fontSize: '11.5px', fontWeight: 800, color: slot.dotColor, lineHeight: '1.2' }}>
                          {slot.time}
                        </span>
                        <span style={{ fontSize: '11px', fontWeight: 800, color: '#0F172A', marginTop: '2px' }}>
                          {slot.period}
                        </span>
                        <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#475569', marginTop: '1px' }}>
                          {slot.subject}
                        </span>
                        <span style={{ fontSize: '10px', color: '#64748B', fontWeight: 600 }}>
                          {slot.teacher}
                        </span>
                      </>
                    ) : (
                      <span style={{ fontSize: '11.5px', fontWeight: 800, color: slot.dotColor, marginTop: '2px' }}>
                        {slot.time}
                      </span>
                    )}
                  </div>

                </div>
              )
            })}
          </div>

        </div>
      </div>

      {/* ── 4. Main 2-Column Section: Assessment Analytics & Assignments Analytics ── */}
      <div className="dashboard-sections-layout">
        
        {/* LEFT COLUMN: Exam & Assessment */}
        <div className="dashboard-content-panel" style={{ padding: '22px' }}>
          <div className="panel-header-section" style={{ marginBottom: '18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div className="panel-header-desc" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div className="panel-header-icon-box bg-orange-soft">
                <Award size={18} />
              </div>
              <h3 className="panel-title-text" style={{ fontSize: '16px', fontWeight: 700, margin: 0 }}>
                Exam & Assessment
              </h3>
            </div>

            <button
              className="view-all-btn"
              onClick={() => navigate('/parent/assessment')}
              style={{ fontSize: '12.5px', fontWeight: 700, color: '#5F3568', flexShrink: 0, marginLeft: 'auto' }}
            >
              Full Schedule <ChevronRight size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {upcomingExams.map((exam, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  {/* Days Left Badge Box */}
                  <div
                    style={{
                      width: '52px',
                      height: '52px',
                      borderRadius: '12px',
                      backgroundColor:
                        exam.status === 'Ongoing' ? '#FDF4FF' :
                        exam.status === 'Upcoming' ? '#FEF2F2' :
                        exam.status === 'Completed' ? '#DCFCE7' : '#F0F9FF',
                      border:
                        exam.status === 'Ongoing' ? '1px solid #F0D9FF' :
                        exam.status === 'Upcoming' ? '1px solid #FCA5A5' :
                        exam.status === 'Completed' ? '1px solid #86EFAC' : '1px solid #BAE6FD',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <span
                      style={{
                        fontSize: '17px',
                        fontWeight: 900,
                        color:
                          exam.status === 'Ongoing' ? '#5F3568' :
                          exam.status === 'Upcoming' ? '#DC2626' :
                          exam.status === 'Completed' ? '#166534' : '#0284C7',
                        lineHeight: '1'
                      }}
                    >
                      {exam.daysLeft}
                    </span>
                    <span style={{ fontSize: '9.5px', fontWeight: 800, color: '#475569', textTransform: 'uppercase', marginTop: '2px' }}>
                      Days
                    </span>
                  </div>

                  <div>
                    <h4 style={{ margin: '0 0 2px 0', fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>
                      {exam.title}
                    </h4>
                    <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600 }}>
                      Starts: {exam.startDate} • {exam.totalSubjects} Papers
                    </span>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 800,
                      padding: '4px 10px',
                      borderRadius: '12px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.4px',
                      backgroundColor:
                        exam.status === 'Ongoing' ? '#F3E8FF' :
                        exam.status === 'Upcoming' ? '#FEE2E2' :
                        exam.status === 'Completed' ? '#DCFCE7' : '#E0F2FE',
                      color:
                        exam.status === 'Ongoing' ? '#5F3568' :
                        exam.status === 'Upcoming' ? '#DC2626' :
                        exam.status === 'Completed' ? '#15803D' : '#0369A1'
                    }}
                  >
                    {exam.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN: Assignments Analytics & Submission Tracker */}
        <div className="dashboard-content-panel" style={{ padding: '22px' }}>
          <div className="panel-header-section" style={{ marginBottom: '18px' }}>
            <div className="panel-header-desc">
              <div className="panel-header-icon-box bg-green-soft">
                <FileCheck size={18} />
              </div>
              <div>
                <h3 className="panel-title-text" style={{ fontSize: '16px', fontWeight: 700 }}>
                  Assignments & Work Analytics
                </h3>
                <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>
                  Homework Submissions & Due Tracker
                </span>
              </div>
            </div>

            <button
              className="view-all-btn"
              onClick={() => navigate('/parent/assignments')}
              style={{ fontSize: '12.5px', fontWeight: 700, color: '#5F3568' }}
            >
              All Assignments <ChevronRight size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {assignmentAnalytics.map((asgn, idx) => (
              <div
                key={idx}
                style={{
                  padding: '14px 16px',
                  borderRadius: '12px',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <h4 style={{ margin: 0, fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>
                    {asgn.subject}
                  </h4>
                  <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600 }}>
                    Due: {asgn.dueDate}
                  </span>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <span
                    style={{
                      fontSize: '10.5px',
                      fontWeight: 800,
                      padding: '3px 8px',
                      borderRadius: '10px',
                      backgroundColor: asgn.status === 'Submitted' ? '#DCFCE7' : '#FEF3C7',
                      color: asgn.status === 'Submitted' ? '#15803D' : '#D97706'
                    }}
                  >
                    {asgn.status}
                  </span>
                  <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', display: 'block', marginTop: '3px' }}>
                    {asgn.score}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* ── 5. View Teacher List Modal ─────────────────────────────── */}
      {showTeacherModal && (
        <div className="layout-modal-overlay" onClick={() => setShowTeacherModal(false)}>
          <div className="layout-modal-card" style={{ maxWidth: '520px' }} onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: '#F3E8FF', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <GraduationCap size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '17px', fontWeight: 700, margin: 0, color: '#0F172A' }}>
                    Assigned Teachers — Class {student.class} ({student.section})
                  </h3>
                  <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>
                    Class Teacher & Subject Faculties handling {student.name}
                  </span>
                </div>
              </div>
              <button className="layout-modal-close" onClick={() => setShowTeacherModal(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="layout-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px', padding: '20px' }}>
              {teacherRoster.map((t, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 16px',
                    borderRadius: '12px',
                    backgroundColor: t.isClassTeacher ? '#FDF4FF' : '#F8FAFC',
                    border: t.isClassTeacher ? '1.5px solid #5F3568' : '1px solid #E2E8F0'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div
                      style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '50%',
                        backgroundColor: t.isClassTeacher ? '#5F3568' : '#E2E8F0',
                        color: t.isClassTeacher ? '#FFFFFF' : '#334155',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: '16px'
                      }}
                    >
                      {t.name.charAt(0)}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                          {t.name}
                        </h4>
                        {t.isClassTeacher && (
                          <span style={{ fontSize: '10px', fontWeight: 800, backgroundColor: '#5F3568', color: '#FFFFFF', padding: '2px 6px', borderRadius: '6px', textTransform: 'uppercase' }}>
                            Class Teacher
                          </span>
                        )}
                      </div>
                      <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>
                        {t.role}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '3px' }}>
                    <span style={{ fontSize: '11.5px', fontWeight: 600, color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Mail size={12} style={{ color: '#5F3568' }} /> {t.email}
                    </span>
                    <span style={{ fontSize: '11.5px', fontWeight: 600, color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Phone size={12} style={{ color: '#059669' }} /> {t.phone}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="layout-modal-footer" style={{ padding: '14px 20px', borderTop: '1px solid #E2E8F0', display: 'flex', justifyContent: 'flex-end' }}>
              <button className="modal-submit-btn" onClick={() => setShowTeacherModal(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
