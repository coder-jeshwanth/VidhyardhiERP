import { useState, useEffect } from 'react'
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
import {
  getParentDashboard,
  type ParentDashboardData
} from '../../utils/student'

interface DashboardProps {
  username?: string
}

export default function ParentDashboard({ username = 'Parent' }: DashboardProps) {
  const navigate = useNavigate()
  const [showTeacherModal, setShowTeacherModal] = useState(false)
  const [dashboardData, setDashboardData] = useState<ParentDashboardData | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  // Read active student from local storage
  const savedStudent = localStorage.getItem('activeStudent')
  const activeStudent = savedStudent ? JSON.parse(savedStudent) : null
  const studentId = activeStudent?.id || activeStudent?.studentId || 2

  // Today's Date Display
  const todayStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })

  // Load Parent Dashboard Data from API
  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getParentDashboard(studentId)
      setDashboardData(res)
    } catch (err: any) {
      console.error('Error fetching parent dashboard API:', err)
      setError(err.message || 'Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [studentId])

  // Extract Live API Values & Dynamic Student Details
  const studentInfo = dashboardData?.student_info
  const dynamicRollNo = studentInfo?.roll_number || activeStudent?.rollNo || activeStudent?.roll_number || activeStudent?.roll_no || activeStudent?.id || activeStudent?.studentId || ''
  const dynamicClassName = studentInfo?.class_name || activeStudent?.class || activeStudent?.class_name || activeStudent?.className || ''
  const dynamicStudentName = studentInfo?.student_name || activeStudent?.name || activeStudent?.student_name || ''

  const student = {
    name: dynamicStudentName,
    class: dynamicClassName,
    rollNo: dynamicRollNo,
    avatar: (dynamicStudentName || 'S').charAt(0)
  }

  const kpiData = dashboardData?.kpi

  // Helper to parse time string (e.g. "09:15 AM - 09:55 AM" or "9:15 AM") into total start minutes
  const parseStartTimeMinutes = (timeStr: string) => {
    if (!timeStr) return 0
    const startPart = timeStr.split('-')[0]?.trim() || ''
    const match = startPart.match(/(\d+):(\d+)\s*(AM|PM)/i)
    if (!match) return 0
    let hours = parseInt(match[1], 10)
    const minutes = parseInt(match[2], 10)
    const ampm = match[3].toUpperCase()
    if (ampm === 'PM' && hours < 12) hours += 12
    if (ampm === 'AM' && hours === 12) hours = 0
    return hours * 60 + minutes
  }

  const rawTimeline = dashboardData?.timeline_schedule || []
  const timelineSchedule = [...rawTimeline].sort((a, b) => parseStartTimeMinutes(a.time) - parseStartTimeMinutes(b.time))
  const upcomingExams = dashboardData?.upcoming_exams || []
  const assignmentAnalytics = dashboardData?.assignment_analytics || []
  const teacherRoster = dashboardData?.teacher_roster || []

  // Dynamic KPI Metrics using live API data
  const kpiMetrics = [
    {
      label: 'Overall Attendance',
      value: kpiData?.overall_attendance || '0.0%',
      subLabel: kpiData?.overall_attendance_sub_label || 'No record',
      colorClass: 'kpi-purple',
      iconBg: 'bg-purple',
      icon: CalendarCheck,
      path: '/parent/attendance',
      percentage: kpiData?.overall_attendance_percentage ?? 0
    },
    {
      label: 'Assessment Performance',
      value: kpiData?.assessment_performance || '0.0%',
      subLabel: kpiData?.assessment_performance_sub_label || 'No evaluation',
      colorClass: 'kpi-orange',
      iconBg: 'bg-orange',
      icon: Award,
      path: '/parent/assessment',
      percentage: kpiData?.assessment_performance_percentage ?? 0
    },
    {
      label: 'Assignments Progress',
      value: kpiData?.assignments_progress || '0 / 0',
      subLabel: kpiData?.assignments_progress_sub_label || '0 Pending',
      colorClass: 'kpi-green',
      iconBg: 'bg-green',
      icon: BookOpen,
      path: '/parent/assignments',
      percentage: kpiData?.assignments_progress_percentage ?? 0
    }
  ]

  const currentDayName = new Date().toLocaleDateString('en-US', { weekday: 'long' })

  // Dot color palette for timeline slots
  const dotColors = ['#3B82F6', '#F59E0B', '#10B981', '#5F3568', '#EC4899', '#8B5CF6', '#06B6D4', '#F97316', '#6366F1', '#14B8A6']

  return (
    <div className="admin-dashboard-container" style={{ padding: '4px 0' }}>
      
      {/* ── 1. Operational Header Banner ─────────────────────────────── */}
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
              {student.class && (
                <span style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', marginTop: '1px' }}>
                  Class {student.class}
                </span>
              )}
              {student.rollNo && (
                <span style={{ fontSize: '11px', fontWeight: 600, color: '#5F3568', marginTop: '1px' }}>
                  Roll #{student.rollNo}
                </span>
              )}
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

      {loading ? (
        <div style={{ padding: '60px', textAlign: 'center', color: '#64748b', fontSize: '15px', fontWeight: 600 }}>
          Loading dashboard insights...
        </div>
      ) : error ? (
        <div style={{ padding: '40px', textAlign: 'center', color: '#ef4444', fontWeight: 600 }}>
          {error}
        </div>
      ) : (
        <>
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

          {/* ── 3. Class Schedule Section ───────────────────────────── */}
          <div className="dashboard-content-panel" style={{ padding: '24px 28px', backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0' }}>
            <div className="panel-header-section" style={{ marginBottom: '24px' }}>
              <div className="panel-header-desc">
                <div className="panel-header-icon-box bg-purple-soft">
                  <Clock size={18} />
                </div>
                <div>
                  <h3 className="panel-title-text" style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A' }}>
                    Today's Class Schedule ({timelineSchedule.length} Periods)
                  </h3>
                  <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>
                    Schedule for {currentDayName}
                  </span>
                </div>
              </div>

              {currentDayName !== 'Sunday' && (
                <button
                  className="view-all-btn"
                  onClick={() => navigate('/parent/timetable')}
                  style={{ fontSize: '12.5px', fontWeight: 700, color: '#5F3568' }}
                >
                  Full Timetable <ChevronRight size={14} />
                </button>
              )}
            </div>

            {/* Schedule Container */}
            <div style={{ position: 'relative', padding: '0 0 5px 0', width: '100%' }}>
              
              {currentDayName === 'Sunday' ? (
                <div
                  style={{
                    padding: '36px 24px',
                    textAlign: 'center',
                    backgroundColor: '#FAF5FF',
                    borderRadius: '14px',
                    border: '1.5px dashed #F0D9FF',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  <span style={{ fontSize: '28px' }}>🎉</span>
                  <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#5F3568' }}>
                    Today is a Sunday — Holiday!
                  </h4>
                  <p style={{ margin: 0, fontSize: '13px', color: '#64748B', fontWeight: 500 }}>
                    No class periods are scheduled for today. Have a relaxing weekend!
                  </p>
                </div>
              ) : timelineSchedule.length === 0 ? (
                <div style={{ padding: '30px', textAlign: 'center', color: '#94a3b8', fontSize: '14px' }}>
                  No class schedule available for today.
                </div>
              ) : (
                <>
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

                  {/* Grid Layout for Timeline Items */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: `repeat(${Math.max(timelineSchedule.length, 1)}, 1fr)`,
                      gap: '2px',
                      position: 'relative',
                      zIndex: 2,
                      alignItems: 'center',
                      width: '100%'
                    }}
                  >
                    {timelineSchedule.map((slot, idx) => {
                      const isTop = slot.is_top
                      const dotColor = dotColors[idx % dotColors.length]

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
                                <span style={{ fontSize: '11px', fontWeight: 700, color: dotColor, marginTop: '2px' }}>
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
                            <div
                              style={{
                                position: 'absolute',
                                width: '2px',
                                height: '10px',
                                backgroundColor: dotColor,
                                top: isTop ? '-10px' : '14px'
                              }}
                            />
                            <div
                              style={{
                                width: '14px',
                                height: '14px',
                                borderRadius: '50%',
                                backgroundColor: '#FFFFFF',
                                border: `3px solid ${dotColor}`,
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
                                <span style={{ fontSize: '11.5px', fontWeight: 800, color: dotColor, lineHeight: '1.2' }}>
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
                              <span style={{ fontSize: '11.5px', fontWeight: 800, color: dotColor, marginTop: '2px' }}>
                                {slot.time}
                              </span>
                            )}
                          </div>

                        </div>
                      )
                    })}
                  </div>
                </>
              )}

            </div>
          </div>

          {/* ── 4. Main 2-Column Section: Assessment & Assignments Analytics ── */}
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
                {upcomingExams.length === 0 ? (
                  <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
                    No upcoming exams scheduled.
                  </div>
                ) : (
                  upcomingExams.map((exam, idx) => (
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
                            {exam.days_left}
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
                            Starts: {exam.start_date} • {exam.total_subjects} Papers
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
                  ))
                )}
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
                {assignmentAnalytics.length === 0 ? (
                  <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
                    No assignment records available.
                  </div>
                ) : (
                  assignmentAnalytics.map((asgn, idx) => (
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
                          Due: {asgn.due_date}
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
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </>
      )}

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
                    Assigned Teachers — Class {student.class}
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
              {teacherRoster.length === 0 ? (
                <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
                  No teacher roster available.
                </div>
              ) : (
                teacherRoster.map((t, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '14px 16px',
                      borderRadius: '12px',
                      backgroundColor: t.is_class_teacher ? '#FDF4FF' : '#F8FAFC',
                      border: t.is_class_teacher ? '1.5px solid #5F3568' : '1px solid #E2E8F0'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div
                        style={{
                          width: '42px',
                          height: '42px',
                          borderRadius: '50%',
                          backgroundColor: t.is_class_teacher ? '#5F3568' : '#E2E8F0',
                          color: t.is_class_teacher ? '#FFFFFF' : '#334155',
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
                          {t.is_class_teacher && (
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
                ))
              )}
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
