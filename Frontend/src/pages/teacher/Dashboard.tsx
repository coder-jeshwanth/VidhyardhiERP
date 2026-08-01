import { useState, useEffect } from 'react'
import { 
  Users, 
  GraduationCap, 
  BookOpen, 
  Clock, 
  CalendarRange, 
  Cake, 
  ChevronLeft, 
  ChevronRight, 
  X, 
  FileText, 
  AlertTriangle,
  ClipboardList,
  Check
} from 'lucide-react'
import '../../styles/admin/Dashboard.css'
import '../../styles/teacher/Dashboard.css'
import { getTeacherDashboardData } from '../../utils/teacher'

// --- Types matching Backend API payload ---
interface StudentPerClass {
  class_name: string
  count: number
  percentage: number
}

interface OverviewData {
  assigned_classes_count: number
  assigned_class_names: string[]
  subjects_handled_count: number
  assigned_subject_names: string[]
  total_students_count: number
  students_per_class: StudentPerClass[]
}

interface TimelinePeriod {
  period_name: string
  start_time: string
  subject_name: string
  status: string
}

interface TimelineData {
  date_string: string
  active_period_name: string
  periods: TimelinePeriod[]
}

interface BirthdayItem {
  name: string
  class_name: string
  date_of_birth: string
  age: number
  status: string
}

interface BirthdaysData {
  today_count: number
  tomorrow_count: number
  this_week_count: number
  this_month_count: number
  list: BirthdayItem[]
}

interface AssessmentProgressData {
  total_exams: number
  completed_exams: number
  ongoing_exams: number
  upcoming_exams: number
  completed_percentage: number
  ongoing_percentage: number
  upcoming_percentage: number
  pending_marks_alert: string | null
  pending_marks_count: number
}

interface AssignmentItem {
  assignment_id: number
  class_name: string
  title: string
  submitted_count: number
  total_count: number
  pending_count: number
  done_percentage: number
  due_date: string
}

interface AssignmentsData {
  active_assignments_count: number
  list: AssignmentItem[]
}

const PALETTE_COLORS = ['#5F3568', '#ea580c', '#2563eb', '#10b981', '#8b5cf6', '#ec4899', '#06b6d4']

export default function TeacherDashboard() {
  // API State Holders (Initialized with empty defaults matching contract)
  const [overview, setOverview] = useState<OverviewData>({
    assigned_classes_count: 0,
    assigned_class_names: [],
    subjects_handled_count: 0,
    assigned_subject_names: [],
    total_students_count: 0,
    students_per_class: []
  })

  const [timeline, setTimeline] = useState<TimelineData>({
    date_string: '',
    active_period_name: 'None',
    periods: []
  })

  const [birthdays, setBirthdays] = useState<BirthdaysData>({
    today_count: 0,
    tomorrow_count: 0,
    this_week_count: 0,
    this_month_count: 0,
    list: []
  })

  const [assessmentProgress, setAssessmentProgress] = useState<AssessmentProgressData>({
    total_exams: 0,
    completed_exams: 0,
    ongoing_exams: 0,
    upcoming_exams: 0,
    completed_percentage: 0,
    ongoing_percentage: 0,
    upcoming_percentage: 0,
    pending_marks_alert: null,
    pending_marks_count: 0
  })

  const [assignments, setAssignments] = useState<AssignmentsData>({
    active_assignments_count: 0,
    list: []
  })

  // Modal & Navigation States
  const [showBirthdayModal, setShowBirthdayModal] = useState<boolean>(false)
  const [activeBirthdayIndex, setActiveBirthdayIndex] = useState<number>(0)

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await getTeacherDashboardData()
        const d = res.data || res.message || res
        if (d && typeof d === 'object') {
          if (d.overview) setOverview(d.overview)
          if (d.timeline) {
            // Sort periods by period_name (e.g. Period 1, Period 2...) if needed
            const sortedPeriods = [...(d.timeline.periods || [])].sort((a, b) => {
              const numA = parseInt(a.period_name.replace(/[^0-9]/g, '')) || 0
              const numB = parseInt(b.period_name.replace(/[^0-9]/g, '')) || 0
              return numA - numB
            })
            setTimeline({ ...d.timeline, periods: sortedPeriods })
          }
          if (d.birthdays) setBirthdays(d.birthdays)
          if (d.assessment_progress) setAssessmentProgress(d.assessment_progress)
          if (d.assignments) setAssignments(d.assignments)
        }
      } catch (e) {
        console.error('Failed to fetch teacher dashboard API data:', e)
      }
    }
    fetchDashboard()
  }, [])

  const currentCelebrant = birthdays.list && birthdays.list.length > 0 ? birthdays.list[activeBirthdayIndex] : null

  const handleNextBirthday = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (birthdays.list.length > 0) {
      setActiveBirthdayIndex((prev) => (prev + 1) % birthdays.list.length)
    }
  }

  const handlePrevBirthday = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (birthdays.list.length > 0) {
      setActiveBirthdayIndex((prev) => (prev - 1 + birthdays.list.length) % birthdays.list.length)
    }
  }

  return (
    <div className="admin-dashboard-container" style={{ padding: '24px 32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Row 1: Top 3 Primary KPI Cards (Thin Grayish All-Around Borders by Default) */}
      <div className="dashboard-kpi-grid-container">
        
        {/* KPI 1: Assigned Classes (Purple Theme) */}
        <div className="kpi-glass-card kpi-purple" style={{ border: '1px solid #cbd5e1' }}>
          <div className="kpi-top-row">
            <div className="kpi-meta-info">
              <span className="kpi-card-tag">ASSIGNED CLASSES</span>
              <h2 className="kpi-card-value">{overview.assigned_classes_count}</h2>
            </div>
            <div className="kpi-icon-circle-new bg-purple">
              <GraduationCap size={22} />
            </div>
          </div>
          <div className="kpi-split-bar-section">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Handled Classes:
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                {overview.assigned_class_names && overview.assigned_class_names.length > 0 ? (
                  overview.assigned_class_names.map(cls => (
                    <span key={cls} style={{ fontSize: '11px', fontWeight: 700, background: 'rgba(95, 53, 104, 0.1)', color: '#5F3568', padding: '2px 8px', borderRadius: '6px', border: '1px solid rgba(95, 53, 104, 0.2)' }}>
                      {cls}
                    </span>
                  ))
                ) : (
                  <span style={{ fontSize: '11px', color: '#94a3b8', fontStyle: 'italic' }}>No classes assigned</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* KPI 2: Total Subjects (Orange Theme) */}
        <div className="kpi-glass-card kpi-orange" style={{ border: '1px solid #cbd5e1' }}>
          <div className="kpi-top-row">
            <div className="kpi-meta-info">
              <span className="kpi-card-tag">SUBJECTS HANDLED</span>
              <h2 className="kpi-card-value">{overview.subjects_handled_count}</h2>
            </div>
            <div className="kpi-icon-circle-new bg-orange">
              <BookOpen size={22} />
            </div>
          </div>
          <div className="kpi-split-bar-section">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Handled Subjects:
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
                {overview.assigned_subject_names && overview.assigned_subject_names.length > 0 ? (
                  overview.assigned_subject_names.map(sbj => (
                    <span key={sbj} style={{ fontSize: '10.5px', fontWeight: 700, background: 'rgba(249, 115, 22, 0.1)', color: '#ea580c', padding: '2px 7px', borderRadius: '6px', border: '1px solid rgba(249, 115, 22, 0.2)' }}>
                      {sbj}
                    </span>
                  ))
                ) : (
                  <span style={{ fontSize: '11px', color: '#94a3b8', fontStyle: 'italic' }}>No subjects handled</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* KPI 3: Total Students (Dynamic Class Breakdown Split) */}
        <div className="kpi-glass-card kpi-green" style={{ border: '1px solid #cbd5e1' }}>
          <div className="kpi-top-row">
            <div className="kpi-meta-info">
              <span className="kpi-card-tag">TOTAL STUDENTS</span>
              <h2 className="kpi-card-value">{overview.total_students_count}</h2>
            </div>
            <div className="kpi-icon-circle-new bg-green">
              <Users size={22} />
            </div>
          </div>
          <div className="kpi-split-bar-section">
            {overview.students_per_class && overview.students_per_class.length > 0 ? (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', marginBottom: '6px' }}>
                  {overview.students_per_class.map((item, idx) => {
                    const color = PALETTE_COLORS[idx % PALETTE_COLORS.length]
                    return (
                      <div key={item.class_name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10.5px' }}>
                        <span style={{ color: '#64748b', fontWeight: 600 }}>{item.class_name}:</span>
                        <span style={{ color: color, fontWeight: 700 }}>{item.count} ({item.percentage}%)</span>
                      </div>
                    )
                  })}
                </div>
                <div className="kpi-split-track" style={{ display: 'flex' }}>
                  {overview.students_per_class.map((item, idx) => {
                    const color = PALETTE_COLORS[idx % PALETTE_COLORS.length]
                    return (
                      <div key={item.class_name} style={{ width: `${item.percentage}%`, height: '100%', background: color }}></div>
                    )
                  })}
                </div>
              </>
            ) : (
              <span style={{ fontSize: '11px', color: '#94a3b8', fontStyle: 'italic' }}>No student data available</span>
            )}
          </div>
        </div>
      </div>

      {/* Row 2: Interactive Horizontal Timeline Stop Node View */}
      <div className="dashboard-content-panel" style={{ padding: '20px 24px', background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(95, 53, 104, 0.08)', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Clock size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 700, color: '#0f172a' }}>
                Daily View Timetable ({timeline.periods ? timeline.periods.length : 0} Period Timeline)
              </h3>
              <p style={{ margin: 0, fontSize: '12px', color: '#64748b', fontWeight: 500 }}>Linear period timeline progression</p>
            </div>
          </div>

          <span style={{
            background: '#f8fafc',
            border: '1px solid #cbd5e1',
            color: '#475569',
            fontSize: '11.5px',
            fontWeight: 600,
            padding: '4px 12px',
            borderRadius: '20px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }}></span>
            {timeline.date_string || 'Today'} (Active: {timeline.active_period_name || 'None'})
          </span>
        </div>

        {/* Timeline Axis Line & Stops Layout */}
        <div style={{ position: 'relative', padding: '16px 10px 10px 10px' }}>
          {/* Horizontal Connecting Timeline Axis Line */}
          <div style={{
            position: 'absolute',
            top: '56px',
            left: '40px',
            right: '40px',
            height: '3px',
            background: 'linear-gradient(90deg, #10b981 0%, #5F3568 50%, #e2e8f0 100%)',
            zIndex: 1
          }}></div>

          {/* Period Stop Nodes Grid */}
          {timeline.periods && timeline.periods.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${timeline.periods.length}, 1fr)`, gap: '6px', position: 'relative', zIndex: 2 }}>
              {timeline.periods.map((slot) => {
                const isCurrent = timeline.active_period_name && timeline.active_period_name.toLowerCase() === slot.period_name.toLowerCase()
                return (
                  <div 
                    key={slot.period_name}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      textAlign: 'center',
                      gap: '8px'
                    }}
                  >
                    {/* Top Time Badge */}
                    <span style={{ fontSize: '10.5px', fontWeight: 600, color: isCurrent ? '#5F3568' : '#64748b', whiteSpace: 'nowrap' }}>
                      {slot.start_time}
                    </span>

                    {/* Timeline Stop Circular Node */}
                    <div style={{
                      width: isCurrent ? '34px' : '28px',
                      height: isCurrent ? '34px' : '28px',
                      borderRadius: '50%',
                      background: slot.status === 'COMPLETED' ? '#10b981' : isCurrent ? '#5F3568' : '#ffffff',
                      color: slot.status === 'COMPLETED' || isCurrent ? '#ffffff' : '#64748b',
                      border: isCurrent ? '3px solid #e9d5ff' : slot.status === 'COMPLETED' ? 'none' : '2px solid #cbd5e1',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '10.5px',
                      fontWeight: 700,
                      boxShadow: isCurrent ? '0 0 12px rgba(95, 53, 104, 0.4)' : 'none',
                      transition: 'all 0.2s ease'
                    }}>
                      {slot.status === 'COMPLETED' ? (
                        <Check size={14} />
                      ) : (
                        <span>{slot.period_name.replace(/^Period\s*/i, 'P')}</span>
                      )}
                    </div>

                    {/* Bottom Details Stack */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: isCurrent ? '#5F3568' : '#0f172a', whiteSpace: 'nowrap' }}>
                        {slot.subject_name}
                      </span>
                      <span style={{
                        fontSize: '9px',
                        fontWeight: 700,
                        padding: '1px 6px',
                        borderRadius: '6px',
                        background: slot.status === 'COMPLETED' ? '#dcfce7' : slot.status === 'ONGOING' ? '#f3e8ff' : slot.status === 'FREE' ? '#f1f5f9' : '#eff6ff',
                        color: slot.status === 'COMPLETED' ? '#15803d' : slot.status === 'ONGOING' ? '#5F3568' : slot.status === 'FREE' ? '#64748b' : '#1d4ed8'
                      }}>
                        {slot.status}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '20px', color: '#94a3b8', fontSize: '13px', position: 'relative', zIndex: 2 }}>
              No period schedule available for today.
            </div>
          )}
        </div>
      </div>

      {/* Row 3: My Class Birthdays (Left 50%) & Teacher Examination Progress (Right 50%) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        
        {/* Left: My Class Birthdays Section */}
        <div className="dashboard-content-panel" style={{ padding: '20px', background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(249, 115, 22, 0.12)', color: '#ea580c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Cake size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>
                My Class Birthdays
              </h3>
              <p style={{ margin: 0, fontSize: '11.5px', color: '#64748b', fontWeight: 500 }}>Students celebrating this month</p>
            </div>
          </div>

          {/* Celebrant Banner Card */}
          <div 
            onClick={() => setShowBirthdayModal(true)}
            style={{
              background: 'linear-gradient(135deg, rgba(95, 53, 104, 0.06) 0%, rgba(249, 115, 22, 0.06) 100%)',
              border: '1px solid #cbd5e1',
              borderRadius: '12px',
              padding: '12px 14px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: '6px',
              flex: 1,
              position: 'relative',
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(0,0,0,0.02)'
            }}
            title="Click to view full Class Birthday List"
          >
            {currentCelebrant ? (
              <>
                {/* Top Status Tag */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{
                    background: currentCelebrant.status?.includes('Today') ? '#dcfce7' : currentCelebrant.status?.includes('Tomorrow') ? '#eff6ff' : '#faf5ff',
                    color: currentCelebrant.status?.includes('Today') ? '#15803d' : currentCelebrant.status?.includes('Tomorrow') ? '#1d4ed8' : '#7e22ce',
                    border: currentCelebrant.status?.includes('Today') ? '1px solid #bbf7d0' : currentCelebrant.status?.includes('Tomorrow') ? '1px solid #bfdbfe' : '1px solid #e9d5ff',
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '2px 10px',
                    borderRadius: '16px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}>
                    <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: currentCelebrant.status?.includes('Today') ? '#15803d' : '#1d4ed8' }}></span>
                    {currentCelebrant.status || 'Upcoming'}
                  </span>

                  <span style={{ fontSize: '10.5px', fontWeight: 600, color: '#94a3b8' }}>
                    {activeBirthdayIndex + 1} of {birthdays.list.length}
                  </span>
                </div>

                {/* Middle Info */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <button 
                    onClick={handlePrevBirthday}
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      border: '1px solid #cbd5e1',
                      background: '#ffffff',
                      color: '#475569',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      flexShrink: 0
                    }}
                  >
                    <ChevronLeft size={14} />
                  </button>

                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      background: '#5F3568',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '15px',
                      flexShrink: 0
                    }}>
                      {currentCelebrant.name.charAt(0)}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>
                          {currentCelebrant.name}
                        </h4>
                        <span style={{
                          background: 'rgba(249, 115, 22, 0.12)',
                          color: '#c2410c',
                          fontSize: '10.5px',
                          fontWeight: 700,
                          padding: '1px 6px',
                          borderRadius: '10px'
                        }}>
                          {currentCelebrant.class_name}
                        </span>
                      </div>

                      <span style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <CalendarRange size={12} style={{ color: '#5F3568' }} /> {currentCelebrant.date_of_birth}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 8px', borderLeft: '1px solid #cbd5e1', flexShrink: 0 }}>
                    <span style={{ fontSize: '18px', fontWeight: 800, color: '#f97316', lineHeight: 1 }}>{currentCelebrant.age}</span>
                    <span style={{ fontSize: '9px', fontWeight: 700, color: '#64748b' }}>YRS</span>
                  </div>

                  <button 
                    onClick={handleNextBirthday}
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      border: '1px solid #cbd5e1',
                      background: '#ffffff',
                      color: '#475569',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      flexShrink: 0
                    }}
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', color: '#94a3b8', padding: '16px', fontSize: '13px' }}>
                No birthday celebrants for my classes this month.
              </div>
            )}
          </div>

          {/* 2x2 Grid Stat Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div style={{ background: '#fefce8', border: '1px solid #fef08a', borderRadius: '10px', padding: '8px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#ca8a04' }}>TODAY</span>
              <span style={{ fontSize: '18px', fontWeight: 800, color: '#eab308' }}>{birthdays.today_count}</span>
            </div>
            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '8px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#1d4ed8' }}>TOMORROW</span>
              <span style={{ fontSize: '18px', fontWeight: 800, color: '#2563eb' }}>{birthdays.tomorrow_count}</span>
            </div>
            <div style={{ background: '#faf5ff', border: '1px solid #e9d5ff', borderRadius: '10px', padding: '8px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#7e22ce' }}>THIS WEEK</span>
              <span style={{ fontSize: '18px', fontWeight: 800, color: '#5F3568' }}>{birthdays.this_week_count}</span>
            </div>
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '8px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#15803d' }}>THIS MONTH</span>
              <span style={{ fontSize: '18px', fontWeight: 800, color: '#10b981' }}>{birthdays.this_month_count}</span>
            </div>
          </div>
        </div>

        {/* Right: Teacher Examination & Assessment Progress Section */}
        <div className="dashboard-content-panel" style={{ padding: '20px', background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(95, 53, 104, 0.08)', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FileText size={18} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 700, color: '#0f172a' }}>
                  Examination & Assessment Progress
                </h3>
                <p style={{ margin: 0, fontSize: '11.5px', color: '#64748b', fontWeight: 500 }}>Active assessments for my subjects</p>
              </div>
            </div>

            {/* Arc Gauge & Status Breakdown */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '14px' }}>
              <div style={{ width: '110px', height: '80px', flexShrink: 0 }}>
                <svg viewBox="0 0 160 110" style={{ width: '100%', height: '100%' }}>
                  <path d="M 20 90 A 60 60 0 0 1 140 90" fill="none" stroke="#f1f5f9" strokeWidth="16" strokeLinecap="round" />
                  <path d="M 20 90 A 60 60 0 0 1 100 35" fill="none" stroke="#10b981" strokeWidth="16" strokeLinecap="round" />
                  <path d="M 100 35 A 60 60 0 0 1 130 65" fill="none" stroke="#f97316" strokeWidth="16" strokeLinecap="round" />
                  <path d="M 130 65 A 60 60 0 0 1 140 90" fill="none" stroke="#5F3568" strokeWidth="16" strokeLinecap="round" />
                  <text x="80" y="75" textAnchor="middle" fontSize="20" fontWeight="800" fill="#0f172a">{assessmentProgress.total_exams}</text>
                  <text x="80" y="92" textAnchor="middle" fontSize="9" fontWeight="700" fill="#64748b">TOTAL EXAMS</text>
                </svg>
              </div>

              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', fontWeight: 600, color: '#475569', marginBottom: '2px' }}>
                    <span>Completed ({assessmentProgress.completed_exams})</span>
                    <span style={{ color: '#10b981', fontWeight: 700 }}>{assessmentProgress.completed_percentage}%</span>
                  </div>
                  <div style={{ height: '6px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: `${assessmentProgress.completed_percentage}%`, height: '100%', background: '#10b981' }}></div>
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', fontWeight: 600, color: '#475569', marginBottom: '2px' }}>
                    <span>On-Going ({assessmentProgress.ongoing_exams})</span>
                    <span style={{ color: '#ea580c', fontWeight: 700 }}>{assessmentProgress.ongoing_percentage}%</span>
                  </div>
                  <div style={{ height: '6px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: `${assessmentProgress.ongoing_percentage}%`, height: '100%', background: '#f97316' }}></div>
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', fontWeight: 600, color: '#475569', marginBottom: '2px' }}>
                    <span>Upcoming ({assessmentProgress.upcoming_exams})</span>
                    <span style={{ color: '#5F3568', fontWeight: 700 }}>{assessmentProgress.upcoming_percentage}%</span>
                  </div>
                  <div style={{ height: '6px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: `${assessmentProgress.upcoming_percentage}%`, height: '100%', background: '#5F3568' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Pending Marks Warning Banner (Rendered dynamically if pending alert exists) */}
          {assessmentProgress.pending_marks_count > 0 || assessmentProgress.pending_marks_alert ? (
            <div style={{ background: '#fff7ed', border: '1px solid #ffedd5', borderRadius: '10px', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <AlertTriangle size={18} style={{ color: '#ea580c', flexShrink: 0 }} />
              <div>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#c2410c' }}>{assessmentProgress.pending_marks_count} Marks Pending Entry</span>
                <p style={{ margin: 0, fontSize: '11px', color: '#7c2d12', fontWeight: 500 }}>{assessmentProgress.pending_marks_alert || 'Marks entry is overdue.'}</p>
              </div>
            </div>
          ) : (
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '8px 12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Check size={16} style={{ color: '#16a34a' }} />
              <span style={{ fontSize: '11.5px', fontWeight: 600, color: '#15803d' }}>All assessment marks are up to date!</span>
            </div>
          )}
        </div>
      </div>

      {/* Row 4: Assignments & Homework Tracker (Full Width 100% Horizontal Row) */}
      <div className="dashboard-content-panel" style={{ padding: '20px 24px', background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(37, 99, 235, 0.08)', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ClipboardList size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 700, color: '#0f172a' }}>
                Assignments & Homework Tracker
              </h3>
              <p style={{ margin: 0, fontSize: '12px', color: '#64748b', fontWeight: 500 }}>Live submission status for tasks created by me</p>
            </div>
          </div>

          <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#2563eb', background: '#eff6ff', border: '1px solid #bfdbfe', padding: '4px 12px', borderRadius: '20px' }}>
            {assignments.active_assignments_count} Active Assignments
          </span>
        </div>

        {/* Dynamic Assignment Cards Grid */}
        {assignments.list && assignments.list.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(assignments.list.length, 4)}, 1fr)`, gap: '14px' }}>
            {assignments.list.map(asg => {
              const pct = Math.round(asg.done_percentage)
              const color = PALETTE_COLORS[asg.assignment_id % PALETTE_COLORS.length] || '#2563eb'
              return (
                <div key={asg.assignment_id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '10px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#475569', background: '#ffffff', border: '1px solid #cbd5e1', padding: '2px 8px', borderRadius: '6px' }}>
                        {asg.class_name}
                      </span>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: color }}>
                        {pct}% Done
                      </span>
                    </div>

                    <h4 style={{ margin: '0 0 4px 0', fontSize: '13.5px', fontWeight: 700, color: '#0f172a' }}>{asg.title}</h4>
                    <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 500 }}>Due: {asg.due_date}</span>
                  </div>

                  {/* Progress Track */}
                  <div>
                    <div style={{ width: '100%', height: '6px', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden', marginBottom: '6px' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: '3px' }}></div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10.5px', color: '#64748b', fontWeight: 600 }}>
                      <span>{asg.submitted_count}/{asg.total_count} Submitted</span>
                      <span style={{ color: '#ef4444' }}>{asg.pending_count} Pending</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div style={{ textAlign: 'center', color: '#94a3b8', padding: '24px', fontSize: '13px' }}>
            No active assignments created.
          </div>
        )}
      </div>

      {/* Class Birthday List Modal Popup */}
      {showBirthdayModal && (
        <div 
          style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px'
          }}
          onClick={() => setShowBirthdayModal(false)}
        >
          <div 
            style={{
              background: '#ffffff',
              color: '#1e293b',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '850px',
              maxHeight: '85vh',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              border: '1px solid #e2e8f0'
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{
              padding: '16px 24px',
              borderBottom: '1px solid #e2e8f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: '#5F3568'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Cake size={20} style={{ color: '#ffffff' }} />
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#ffffff' }}>
                  Class Birthday List - Current Month
                </h3>
              </div>
              <button 
                onClick={() => setShowBirthdayModal(false)}
                style={{
                  background: 'rgba(255, 255, 255, 0.15)',
                  border: 'none',
                  color: '#ffffff',
                  cursor: 'pointer',
                  padding: '6px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body Table */}
            <div className="users-table-wrapper" style={{ overflowY: 'auto', padding: '20px', maxHeight: 'calc(85vh - 70px)' }}>
              <table className="users-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #f1f5f9' }}>
                    <th style={{ textAlign: 'left', padding: '12px', color: '#64748b', fontSize: '12px', fontWeight: 700 }}>Student Name</th>
                    <th style={{ textAlign: 'center', padding: '12px', color: '#64748b', fontSize: '12px', fontWeight: 700 }}>Class</th>
                    <th style={{ textAlign: 'left', padding: '12px', color: '#64748b', fontSize: '12px', fontWeight: 700 }}>Date of Birth</th>
                    <th style={{ textAlign: 'center', padding: '12px', color: '#64748b', fontSize: '12px', fontWeight: 700 }}>Age</th>
                    <th style={{ textAlign: 'right', padding: '12px', color: '#64748b', fontSize: '12px', fontWeight: 700 }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {birthdays.list && birthdays.list.length > 0 ? (
                    birthdays.list.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ textAlign: 'left', padding: '14px 12px', fontWeight: 700, color: '#1e293b', fontSize: '13px' }}>{item.name}</td>
                        <td style={{ textAlign: 'center', padding: '14px 12px' }}>
                          <span style={{
                            background: 'rgba(95, 53, 104, 0.08)',
                            color: '#5F3568',
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '3px 10px',
                            borderRadius: '12px',
                            display: 'inline-block'
                          }}>
                            {item.class_name}
                          </span>
                        </td>
                        <td style={{ textAlign: 'left', padding: '14px 12px', color: '#475569', fontSize: '12.5px' }}>{item.date_of_birth}</td>
                        <td style={{ textAlign: 'center', padding: '14px 12px', fontWeight: 700, color: '#5F3568', fontSize: '13px' }}>{item.age}</td>
                        <td style={{ textAlign: 'right', padding: '14px 12px' }}>
                          <span style={{
                            background: item.status?.includes('Today') ? '#dcfce7' : item.status?.includes('Tomorrow') ? '#eff6ff' : '#f8fafc',
                            color: item.status?.includes('Today') ? '#15803d' : item.status?.includes('Tomorrow') ? '#1d4ed8' : '#64748b',
                            border: item.status?.includes('Today') ? '1px solid #bbf7d0' : item.status?.includes('Tomorrow') ? '1px solid #bfdbfe' : '1px solid #e2e8f0',
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '3px 10px',
                            borderRadius: '12px',
                            display: 'inline-block'
                          }}>
                            {item.status || 'Upcoming'}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: '#94a3b8' }}>
                        No birthday records found for this month.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
