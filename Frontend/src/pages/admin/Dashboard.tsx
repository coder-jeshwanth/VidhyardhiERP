import { useState, useEffect } from 'react'
import { 
  Users, 
  GraduationCap, 
  ShieldCheck, 
  FileText, 
  AlertTriangle, 
  TrendingUp,
  BarChart3,
  CalendarRange,
  Cake,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react'
import '../../styles/admin/Dashboard.css'
import { getAdminDashboardData } from '../../utils/admin'
import { getAllAcademicYears } from '../../utils/academicYear'

// --- TypeScript Interfaces matching GET /api/v1/admin/dashboard payload ---
interface DemographicSplit {
  total: number
  male_count: number
  female_count: number
  others_count: number
  male_percentage: number
  female_percentage: number
  others_percentage: number
}

interface AttendanceTrendItem {
  day: string
  present_percentage: number
  absent_percentage: number
}

interface ClassPerformanceItem {
  class_id: number
  class_name: string
  average_percentage: number
  status: string
}

interface AssessmentProgressData {
  total_exams: number
  completed_exams: number
  ongoing_exams: number
  upcoming_exams: number
  completed_percentage: number
  ongoing_percentage: number
  upcoming_percentage: number
}

interface BirthdayItem {
  name: string
  role: string
  class_or_department: string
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

const PALETTE_COLORS = ['#5F3568', '#f97316', '#10b981', '#f97316', '#5F3568', '#10b981', '#5F3568', '#f97316']

export default function AdminDashboard() {
  const [selectedAcademicYear, setSelectedAcademicYear] = useState('2026-2027')
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState<number | string | undefined>(undefined)
  const [academicYearsList, setAcademicYearsList] = useState<Array<{ id: number | string; title: string }>>([])

  const [selectedClassTrend, setSelectedClassTrend] = useState<string>('all')

  // Interactive Bar Hover State
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null)

  // Birthday List Modal State
  const [showBirthdayModal, setShowBirthdayModal] = useState<boolean>(false)
  const [activeBirthdayIndex, setActiveBirthdayIndex] = useState<number>(0)

  // API State Holders
  const [students, setStudents] = useState<DemographicSplit>({
    total: 10,
    male_count: 5,
    female_count: 5,
    others_count: 0,
    male_percentage: 50,
    female_percentage: 50,
    others_percentage: 0
  })

  const [faculty, setFaculty] = useState<DemographicSplit>({
    total: 5,
    male_count: 3,
    female_count: 2,
    others_count: 0,
    male_percentage: 60,
    female_percentage: 40,
    others_percentage: 0
  })

  const [admins, setAdmins] = useState<DemographicSplit>({
    total: 3,
    male_count: 2,
    female_count: 1,
    others_count: 0,
    male_percentage: 66.7,
    female_percentage: 33.3,
    others_percentage: 0
  })

  const [attendanceTrend, setAttendanceTrend] = useState<AttendanceTrendItem[]>([
    { day: 'Mon', present_percentage: 61.1, absent_percentage: 38.9 },
    { day: 'Tue', present_percentage: 0, absent_percentage: 0 },
    { day: 'Wed', present_percentage: 0, absent_percentage: 0 },
    { day: 'Thu', present_percentage: 0, absent_percentage: 0 },
    { day: 'Fri', present_percentage: 0, absent_percentage: 0 },
    { day: 'Sat', present_percentage: 0, absent_percentage: 0 }
  ])

  const [classPerformance, setClassPerformance] = useState<ClassPerformanceItem[]>([
    { class_id: 1, class_name: '1st Standard', average_percentage: 62.5, status: 'Needs Improvement' },
    { class_id: 2, class_name: '2nd Standard', average_percentage: 0, status: 'Needs Improvement' },
    { class_id: 3, class_name: '3rd Standard', average_percentage: 0, status: 'Needs Improvement' },
    { class_id: 4, class_name: '4th Standard', average_percentage: 0, status: 'Needs Improvement' },
    { class_id: 5, class_name: '5th Standard', average_percentage: 0, status: 'Needs Improvement' }
  ])

  const [assessmentProgress, setAssessmentProgress] = useState<AssessmentProgressData>({
    total_exams: 2,
    completed_exams: 1,
    ongoing_exams: 0,
    upcoming_exams: 1,
    completed_percentage: 50.0,
    ongoing_percentage: 0.0,
    upcoming_percentage: 50.0
  })

  const [pendingMarksCount, setPendingMarksCount] = useState<number>(0)

  const [birthdays, setBirthdays] = useState<BirthdaysData>({
    today_count: 0,
    tomorrow_count: 0,
    this_week_count: 0,
    this_month_count: 1,
    list: [
      {
        name: 'Maya Patel',
        role: 'Student',
        class_or_department: '3rd Standard',
        date_of_birth: '2019-08-21',
        age: 7,
        status: 'Upcoming'
      }
    ]
  })

  // Fetch Academic Years list on mount
  useEffect(() => {
    const fetchAcademicYears = async () => {
      try {
        const res = await getAllAcademicYears()
        const list = res.data || res.message || res
        if (Array.isArray(list) && list.length > 0) {
          const mapped = list.map((ay: any) => ({
            id: ay.id,
            title: ay.title || ay.name || `${ay.from_timestamp?.substring(0, 4)}-${ay.to_timestamp?.substring(0, 4)}`
          }))
          setAcademicYearsList(mapped)
          if (!selectedAcademicYearId) {
            setSelectedAcademicYearId(mapped[0].id)
            setSelectedAcademicYear(mapped[0].title)
          }
        }
      } catch (e) {
        console.error('Academic years fetch error:', e)
      }
    }
    fetchAcademicYears()
  }, [])

  // Fetch Admin Dashboard data dynamically on academic year selection
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await getAdminDashboardData(selectedAcademicYearId)
        const d = res.data || res.message || res
        if (d && typeof d === 'object') {
          if (d.students) setStudents(d.students)
          if (d.faculty) setFaculty(d.faculty)
          if (d.admins) setAdmins(d.admins)
          if (d.attendance_trend) setAttendanceTrend(d.attendance_trend)
          if (d.class_performance) setClassPerformance(d.class_performance)
          if (d.assessment_progress) setAssessmentProgress(d.assessment_progress)
          if (d.pending_marks_count != null) setPendingMarksCount(d.pending_marks_count)
          if (d.birthdays) setBirthdays(d.birthdays)
        }
      } catch (e) {
        console.error('Admin dashboard fetch error:', e)
      }
    }
    fetchDashboard()
  }, [selectedAcademicYearId])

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

  // Filtered Class Performance list based on dropdown selection
  const filteredClassPerformance = selectedClassTrend === 'all' 
    ? classPerformance 
    : classPerformance.filter(c => String(c.class_id) === selectedClassTrend || c.class_name === selectedClassTrend)

  // Construct SVG points & bezier path dynamically for Attendance Trend
  const xCoords = [40, 124, 208, 292, 376, 460]
  const presentPoints = attendanceTrend.map((item, idx) => {
    const x = xCoords[idx] || (40 + idx * 84)
    const pct = item.present_percentage || 0
    // Chart viewBox 0 0 500 180, active drawing zone y=20 (100%) to y=160 (0%) -> range 140px
    const y = Math.round(160 - (pct / 100) * 140)
    return { day: item.day, val: Math.round(pct * 10) / 10, x, y }
  })

  const absentPoints = attendanceTrend.map((item, idx) => {
    const x = xCoords[idx] || (40 + idx * 84)
    const pct = item.absent_percentage || 0
    const y = Math.round(160 - (pct / 100) * 140)
    return { day: item.day, val: Math.round(pct * 10) / 10, x, y }
  })

  const pathPresent = presentPoints.length > 0
    ? presentPoints.reduce((acc, pt, idx) => {
        if (idx === 0) return `M ${pt.x},${pt.y}`
        const prevPt = presentPoints[idx - 1]
        const cp1x = prevPt.x + 40
        const cp2x = pt.x - 40
        return `${acc} C ${cp1x},${prevPt.y} ${cp2x},${pt.y} ${pt.x},${pt.y}`
      }, '')
    : "M 40,160 L 460,160"

  const areaPresent = `${pathPresent} L 460,160 L 40,160 Z`

  const pathAbsent = absentPoints.length > 0
    ? absentPoints.reduce((acc, pt, idx) => {
        if (idx === 0) return `M ${pt.x},${pt.y}`
        const prevPt = absentPoints[idx - 1]
        const cp1x = prevPt.x + 40
        const cp2x = pt.x - 40
        return `${acc} C ${cp1x},${prevPt.y} ${cp2x},${pt.y} ${pt.x},${pt.y}`
      }, '')
    : "M 40,160 L 460,160"

  // Calculate average weekly Present and Absent percentage for legend pills
  const avgPresentPct = attendanceTrend.length > 0
    ? (attendanceTrend.reduce((sum, i) => sum + i.present_percentage, 0) / attendanceTrend.length).toFixed(1)
    : '0.0'
  const avgAbsentPct = attendanceTrend.length > 0
    ? (attendanceTrend.reduce((sum, i) => sum + i.absent_percentage, 0) / attendanceTrend.length).toFixed(1)
    : '0.0'

  return (
    <div className="admin-dashboard-container">
      {/* Header section with Academic Year Filter on right */}
      <div className="dashboard-header-block" style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', padding: '16px 24px', background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
        <div className="header-meta-pill" style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#f8fafc', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '10px' }}>
          <CalendarRange size={18} style={{ color: '#5F3568' }} />
          <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#475569' }}>Academic Year:</span>
          <select 
            className="dashboard-ay-dropdown"
            value={selectedAcademicYear}
            onChange={e => {
              const selectedTitle = e.target.value
              setSelectedAcademicYear(selectedTitle)
              const found = academicYearsList.find(ay => ay.title === selectedTitle)
              if (found) {
                setSelectedAcademicYearId(found.id)
              }
            }}
          >
            {academicYearsList.map(ay => {
              const cleanVal = ay.title.replace(/^Academic Year\s*/i, '')
              return <option key={ay.id} value={ay.title}>{cleanVal}</option>
            })}
          </select>
        </div>
      </div>

      {/* Top 3 Primary KPI Cards */}
      <div className="dashboard-kpi-grid-container">
        {/* KPI 1: Student Enrollment (Purple Theme) */}
        <div className="kpi-glass-card kpi-purple">
          <div className="kpi-top-row">
            <div className="kpi-meta-info">
              <span className="kpi-card-tag">Total Students</span>
              <h2 className="kpi-card-value">{students.total.toLocaleString()}</h2>
            </div>
            <div className="kpi-icon-circle-new bg-purple">
              <Users size={22} />
            </div>
          </div>
          <div className="kpi-split-bar-section">
            <div className="kpi-bottom-metrics">
              <div className="mini-metric-item">
                <span className="mini-label">Male (Boys)</span>
                <span className="mini-val purple-text">{students.male_count} ({Math.round(students.male_percentage)}%)</span>
              </div>
              <div className="mini-metric-item">
                <span className="mini-label">Female (Girls)</span>
                <span className="mini-val green-text">{students.female_count} ({Math.round(students.female_percentage)}%)</span>
              </div>
            </div>
            <div className="kpi-split-track">
              <div className="kpi-split-fill bg-purple" style={{ width: `${students.male_percentage}%` }}></div>
              <div className="kpi-split-fill bg-green" style={{ width: `${students.female_percentage}%` }}></div>
            </div>
          </div>
        </div>

        {/* KPI 2: Teaching Faculty (Orange Theme) */}
        <div className="kpi-glass-card kpi-orange">
          <div className="kpi-top-row">
            <div className="kpi-meta-info">
              <span className="kpi-card-tag">Teaching Faculty</span>
              <h2 className="kpi-card-value">{faculty.total}</h2>
            </div>
            <div className="kpi-icon-circle-new bg-orange">
              <GraduationCap size={22} />
            </div>
          </div>
          <div className="kpi-split-bar-section">
            <div className="kpi-bottom-metrics">
              <div className="mini-metric-item">
                <span className="mini-label">Male Faculty</span>
                <span className="mini-val orange-text">{faculty.male_count} ({Math.round(faculty.male_percentage)}%)</span>
              </div>
              <div className="mini-metric-item">
                <span className="mini-label">Female Faculty</span>
                <span className="mini-val green-text">{faculty.female_count} ({Math.round(faculty.female_percentage)}%)</span>
              </div>
            </div>
            <div className="kpi-split-track">
              <div className="kpi-split-fill bg-orange" style={{ width: `${faculty.male_percentage}%` }}></div>
              <div className="kpi-split-fill bg-green" style={{ width: `${faculty.female_percentage}%` }}></div>
            </div>
          </div>
        </div>

        {/* KPI 3: Admin & Staff (Green Theme) */}
        <div className="kpi-glass-card kpi-green">
          <div className="kpi-top-row">
            <div className="kpi-meta-info">
              <span className="kpi-card-tag">Staff Administrators</span>
              <h2 className="kpi-card-value">{admins.total}</h2>
            </div>
            <div className="kpi-icon-circle-new bg-green">
              <ShieldCheck size={22} />
            </div>
          </div>
          <div className="kpi-split-bar-section">
            <div className="kpi-bottom-metrics">
              <div className="mini-metric-item">
                <span className="mini-label">Male Admins</span>
                <span className="mini-val purple-text">{admins.male_count} ({Math.round(admins.male_percentage)}%)</span>
              </div>
              <div className="mini-metric-item">
                <span className="mini-label">Female Admins</span>
                <span className="mini-val green-text">{admins.female_count} ({Math.round(admins.female_percentage)}%)</span>
              </div>
            </div>
            <div className="kpi-split-track">
              <div className="kpi-split-fill bg-purple" style={{ width: `${admins.male_percentage}%` }}></div>
              <div className="kpi-split-fill bg-green" style={{ width: `${admins.female_percentage}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Analytics Layout Row 1: Line Graph & Birthdays */}
      <div className="dashboard-sections-layout">
        {/* Visual Line Graph Component */}
        <div className="dashboard-content-panel">
          <div className="panel-header-section" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div className="panel-header-desc" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="panel-header-icon-box bg-green-soft">
                <TrendingUp size={18} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h3 className="panel-title-text" style={{ margin: 0 }}>Attendance Trend</h3>
                  <span style={{ background: 'rgba(95, 53, 104, 0.08)', border: '1px solid rgba(95, 53, 104, 0.2)', color: '#5F3568', fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '10px' }}>
                    Present Week Analysis
                  </span>
                </div>
                <p className="panel-title-sub" style={{ margin: 0 }}>Weekly comparative percentage for present & absent students</p>
              </div>
            </div>

            {/* All Classes Filter on Right Side on same row */}
            <div style={{ marginLeft: 'auto' }}>
              <select
                className="dashboard-class-dropdown"
                value={selectedClassTrend}
                onChange={e => setSelectedClassTrend(e.target.value)}
              >
                <option value="all">All Classes</option>
                {classPerformance.map(c => (
                  <option key={c.class_id} value={c.class_name}>{c.class_name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* SVG Line Graph */}
          <div className="svg-chart-container" style={{ position: 'relative' }}>
            <svg viewBox="0 0 500 180" className="dashboard-svg-chart">
              {/* Background Grid Lines */}
              <line x1="40" y1="20" x2="460" y2="20" stroke="#f1f5f9" strokeDasharray="4" />
              <line x1="40" y1="55" x2="460" y2="55" stroke="#f1f5f9" strokeDasharray="4" />
              <line x1="40" y1="90" x2="460" y2="90" stroke="#f1f5f9" strokeDasharray="4" />
              <line x1="40" y1="125" x2="460" y2="125" stroke="#f1f5f9" strokeDasharray="4" />
              <line x1="40" y1="160" x2="460" y2="160" stroke="#cbd5e1" strokeWidth="1.5" />

              {/* Gradient Area for Present Attendance */}
              <defs>
                <linearGradient id="greenGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Area Under Present Curve */}
              <path d={areaPresent} fill="url(#greenGradient)" />

              {/* Present Curve (Green) */}
              <path d={pathPresent} fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" />

              {/* Absent Curve (Orange) */}
              <path d={pathAbsent} fill="none" stroke="#f97316" strokeWidth="2.5" strokeDasharray="5 3" strokeLinecap="round" />

              {/* Present Data Dots */}
              {presentPoints.map((pt, idx) => (
                <g key={`pres-${idx}`}>
                  <circle cx={pt.x} cy={pt.y} r="5" fill="#ffffff" stroke="#10b981" strokeWidth="2.5" />
                  <text x={pt.x} y={pt.y - 9} textAnchor="middle" fontSize="10" fontWeight="700" fill="#10b981">{pt.val}%</text>
                  <text x={pt.x} y="175" textAnchor="middle" fontSize="11" fontWeight="600" fill="#64748b">{pt.day}</text>
                </g>
              ))}

              {/* Absent Data Dots */}
              {absentPoints.map((pt, idx) => (
                <g key={`abs-${idx}`}>
                  <circle cx={pt.x} cy={pt.y} r="4" fill="#ffffff" stroke="#f97316" strokeWidth="2" />
                  {pt.val > 0 && (
                    <text x={pt.x} y={pt.y + 13} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ea580c">{pt.val}%</text>
                  )}
                </g>
              ))}
            </svg>
          </div>

          {/* Present & Absent Legend Pills at the Bottom */}
          <div className="chart-legend-pills" style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '14px', paddingTop: '10px' }}>
            <span className="legend-pill green" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 600, padding: '4px 14px', borderRadius: '20px', background: '#dcfce7', color: '#15803d', border: '1px solid #bbf7d0' }}>
              <span className="dot bg-green" style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></span> Present ({avgPresentPct}%)
            </span>
            <span className="legend-pill orange" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 600, padding: '4px 14px', borderRadius: '20px', background: '#ffedd5', color: '#c2410c', border: '1px solid #fed7aa' }}>
              <span className="dot bg-orange" style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f97316' }}></span> Absent ({avgAbsentPct}%)
            </span>
          </div>
        </div>

        {/* Birthdays Module Component */}
        <div className="dashboard-content-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Module Header */}
          <div className="panel-header-section" style={{ marginBottom: '0px' }}>
            <div className="panel-header-desc" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div className="panel-header-icon-box" style={{ background: 'rgba(249, 115, 22, 0.12)', color: '#ea580c', width: '38px', height: '38px' }}>
                <Cake size={19} />
              </div>
              <div>
                <h3 className="panel-title-text" style={{ margin: 0, fontSize: '16px', fontWeight: 800 }}>
                  Birthdays
                </h3>
                <p className="panel-title-sub" style={{ margin: 0, fontSize: '12px' }}>Celebrations for this month</p>
              </div>
            </div>
          </div>

          {/* Carousel & Featured Person Banner (Main Click Trigger for Modal) */}
          <div 
            onClick={() => setShowBirthdayModal(true)}
            style={{
              background: 'linear-gradient(135deg, rgba(95, 53, 104, 0.06) 0%, rgba(249, 115, 22, 0.06) 100%)',
              border: '1px solid #cbd5e1',
              borderRadius: '14px',
              padding: '16px 18px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: '25px',
              flex: 1,
              position: 'relative',
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
              transition: 'all 0.2s ease'
            }}
            title="Click to view full Birthday List for Current Month"
          >
            {currentCelebrant ? (
              <>
                {/* Top Row: Celebration Status Tag */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{
                    background: currentCelebrant.status?.includes('Today') ? '#dcfce7' : currentCelebrant.status?.includes('Tomorrow') ? '#eff6ff' : '#faf5ff',
                    color: currentCelebrant.status?.includes('Today') ? '#15803d' : currentCelebrant.status?.includes('Tomorrow') ? '#1d4ed8' : '#7e22ce',
                    border: currentCelebrant.status?.includes('Today') ? '1px solid #bbf7d0' : currentCelebrant.status?.includes('Tomorrow') ? '1px solid #bfdbfe' : '1px solid #e9d5ff',
                    fontSize: '11.5px',
                    fontWeight: 800,
                    padding: '3px 12px',
                    borderRadius: '20px',
                    letterSpacing: '0.3px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: currentCelebrant.status?.includes('Today') ? '#15803d' : '#1d4ed8' }}></span>
                    {currentCelebrant.status || 'Upcoming'}
                  </span>

                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8' }}>
                    Celebrant {activeBirthdayIndex + 1} of {birthdays.list.length}
                  </span>
                </div>

                {/* Middle Main Content Row */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                  {/* Left Arrow Button */}
                  <button 
                    onClick={handlePrevBirthday}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      border: '1px solid #cbd5e1',
                      background: '#ffffff',
                      color: '#475569',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
                      flexShrink: 0
                    }}
                    title="Previous Celebrant"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  {/* Person Details Center Info */}
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '14px', overflow: 'hidden' }}>
                    <div style={{
                      width: '50px',
                      height: '50px',
                      borderRadius: '50%',
                      background: '#5F3568',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: '18px',
                      flexShrink: 0,
                      boxShadow: '0 4px 10px rgba(0,0,0,0.12)',
                      border: '2px solid #ffffff'
                    }}>
                      {currentCelebrant.name.charAt(0)}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {currentCelebrant.name}
                        </h4>
                        <span style={{
                          background: 'rgba(249, 115, 22, 0.14)',
                          color: '#c2410c',
                          border: '1px solid rgba(249, 115, 22, 0.3)',
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: '12px',
                          whiteSpace: 'nowrap'
                        }}>
                          {currentCelebrant.role}
                        </span>
                      </div>

                      <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <CalendarRange size={13} style={{ color: '#5F3568' }} /> {currentCelebrant.date_of_birth}
                      </span>
                    </div>
                  </div>

                  {/* Right Side Age Circle Accent */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 10px', borderLeft: '1.5px solid #cbd5e1', flexShrink: 0 }}>
                    <span style={{ fontSize: '20px', fontWeight: 800, color: '#f97316', lineHeight: 1 }}>{currentCelebrant.age}</span>
                    <span style={{ fontSize: '9.5px', fontWeight: 800, color: '#64748b', letterSpacing: '0.5px' }}>YRS</span>
                  </div>

                  {/* Right Arrow Button */}
                  <button 
                    onClick={handleNextBirthday}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      border: '1px solid #cbd5e1',
                      background: '#ffffff',
                      color: '#475569',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
                      flexShrink: 0
                    }}
                    title="Next Celebrant"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', color: '#94a3b8', padding: '16px', fontSize: '13px' }}>
                No birthday celebrants for this month.
              </div>
            )}
          </div>

          {/* 2x2 Grid Stat Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div style={{ background: '#fefce8', border: '1px solid #fef08a', borderRadius: '10px', padding: '10px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#ca8a04' }}>TODAY</span>
              <span style={{ fontSize: '18px', fontWeight: 800, color: '#eab308' }}>{birthdays.today_count}</span>
            </div>
            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '10px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#1d4ed8' }}>TOMORROW</span>
              <span style={{ fontSize: '18px', fontWeight: 800, color: '#2563eb' }}>{birthdays.tomorrow_count}</span>
            </div>
            <div style={{ background: '#faf5ff', border: '1px solid #e9d5ff', borderRadius: '10px', padding: '10px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#7e22ce' }}>THIS WEEK</span>
              <span style={{ fontSize: '18px', fontWeight: 800, color: '#5F3568' }}>{birthdays.this_week_count}</span>
            </div>
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '10px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#15803d' }}>THIS MONTH</span>
              <span style={{ fontSize: '18px', fontWeight: 800, color: '#10b981' }}>{birthdays.this_month_count}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Analytics Layout Row 2: Marks Bar Chart & Assessment Progress */}
      <div className="dashboard-sections-layout">
        {/* Left Card: Class-wise Academic Performance */}
        <div className="dashboard-content-panel">
          {/* Panel Header (Same Row for Icon and Title) */}
          <div className="panel-header-with-badge" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <div className="panel-header-left" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '12px' }}>
              <div className="panel-icon-box" style={{ background: '#dcfce7', color: '#10b981', width: '38px', height: '38px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <BarChart3 size={20} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <h3 className="panel-title-text" style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#0f172a' }}>Class-wise Academic Performance</h3>
                <p className="panel-subtitle-text" style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#64748b' }}>Average score percentage by standard</p>
              </div>
            </div>
          </div>

          {/* Bar Chart Canvas Container */}
          <div style={{ height: '230px', position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', paddingTop: '4px' }}>
            {/* 8 Vertical Pill Bars Grid - Spans full width without right offset */}
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${filteredClassPerformance && filteredClassPerformance.length > 0 ? filteredClassPerformance.length : 8}, 1fr)`, gap: '12px', height: '185px', alignItems: 'flex-end', position: 'relative', zIndex: 4, paddingLeft: '10px', paddingRight: '10px' }}>
              {filteredClassPerformance && filteredClassPerformance.length > 0 ? (
                filteredClassPerformance.map((item, index) => {
                  const color = PALETTE_COLORS[index % PALETTE_COLORS.length]
                  const isHovered = hoveredBarIndex === index
                  const heightPct = Math.min(100, Math.max(0, item.average_percentage))
                  return (
                    <div 
                      key={item.class_id || index}
                      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}
                      onMouseEnter={() => setHoveredBarIndex(index)}
                      onMouseLeave={() => setHoveredBarIndex(null)}
                    >
                      {/* Floating Percentage Label above bar */}
                      <span style={{ fontSize: '11.5px', fontWeight: 800, color: color, marginBottom: '4px', textAlign: 'center', lineHeight: 1 }}>
                        {Math.round(item.average_percentage)}%
                      </span>

                      {/* Pill Track Outer Box (150px tall - represents 100% max) */}
                      <div 
                        style={{
                          width: '100%',
                          maxWidth: '36px',
                          height: '150px',
                          background: '#f8fafc',
                          borderRadius: '8px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'flex-end',
                          overflow: 'hidden',
                          border: '1px solid #f1f5f9'
                        }}
                      >
                        {/* Bar Fill */}
                        <div 
                          style={{
                            width: '100%',
                            height: `${heightPct}%`,
                            backgroundColor: color,
                            borderRadius: '8px 8px 8px 8px',
                            transition: 'all 0.3s ease',
                            transform: isHovered ? 'scaleY(1.02)' : 'scaleY(1)',
                            opacity: isHovered ? 0.9 : 1,
                            cursor: 'pointer'
                          }}
                        ></div>
                      </div>
                    </div>
                  )
                })
              ) : (
                <div style={{ textAlign: 'center', width: '100%', color: '#94a3b8', fontSize: '13px', paddingTop: '40px' }}>
                  No class performance data available.
                </div>
              )}
            </div>

            {/* Solid Horizontal Baseline Line directly below bars */}
            <div style={{ width: '100%', height: '1.5px', background: '#cbd5e1', marginTop: '2px', zIndex: 2 }}></div>

            {/* Short-form Class Standard Labels (e.g., 1st Std, 2nd Std) BELOW baseline */}
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${filteredClassPerformance && filteredClassPerformance.length > 0 ? filteredClassPerformance.length : 8}, 1fr)`, gap: '12px', paddingLeft: '10px', paddingRight: '10px', paddingTop: '8px' }}>
              {filteredClassPerformance && filteredClassPerformance.length > 0 && (
                filteredClassPerformance.map((item, index) => {
                  const shortName = item.class_name.replace(/Standard/i, 'Std')
                  return (
                    <span key={item.class_id || index} style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', textAlign: 'center', whiteSpace: 'nowrap' }}>
                      {shortName}
                    </span>
                  )
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Card: Examination & Assessment Progress */}
        <div className="dashboard-content-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            {/* Panel Header (Same Row for Icon and Title) */}
            <div className="panel-header-with-badge" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
              <div className="panel-header-left" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '12px' }}>
                <div className="panel-icon-box" style={{ background: '#f3e8ff', color: '#5F3568', width: '38px', height: '38px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <FileText size={20} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <h3 className="panel-title-text" style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#0f172a' }}>Examination & Assessment Progress</h3>
                  <p className="panel-subtitle-text" style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#64748b' }}>Status breakdown of current academic evaluations</p>
                </div>
              </div>
            </div>

            {/* Arc Gauge & Status Stack Row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '14px' }}>
              {/* Left Arc Gauge Graphic */}
              <div style={{ width: '130px', height: '95px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg viewBox="0 0 160 110" style={{ width: '100%', height: '100%' }}>
                  {/* Background Track Arc */}
                  <path d="M 20 90 A 60 60 0 0 1 140 90" fill="none" stroke="#f1f5f9" strokeWidth="16" strokeLinecap="round" />
                  {/* Completed Arc (Green) */}
                  <path d="M 20 90 A 60 60 0 0 1 100 35" fill="none" stroke="#10b981" strokeWidth="16" strokeLinecap="round" />
                  {/* Ongoing Arc (Orange) */}
                  <path d="M 100 35 A 60 60 0 0 1 130 65" fill="none" stroke="#f97316" strokeWidth="16" strokeLinecap="round" />
                  {/* Upcoming Arc (Purple) */}
                  <path d="M 130 65 A 60 60 0 0 1 140 90" fill="none" stroke="#5F3568" strokeWidth="16" strokeLinecap="round" />

                  {/* Center Content */}
                  <text x="80" y="75" textAnchor="middle" fontSize="22" fontWeight="800" fill="#0f172a">{assessmentProgress.total_exams || 24}</text>
                  <text x="80" y="92" textAnchor="middle" fontSize="9" fontWeight="700" fill="#64748b">TOTAL EXAMS</text>
                </svg>
              </div>

              {/* Right Status Breakdown Stats Stack */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {/* Completed */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></span>
                      Completed
                    </span>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#10b981' }}>
                      {assessmentProgress.completed_exams || 14} Exams ({Math.round(assessmentProgress.completed_percentage || 58)}%)
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '6px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: `${assessmentProgress.completed_percentage || 58}%`, height: '100%', background: '#10b981', borderRadius: '3px' }}></div>
                  </div>
                  <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 500 }}>Report cards compiled</span>
                </div>

                {/* On-Going */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f97316' }}></span>
                      On-Going
                    </span>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#ea580c' }}>
                      {assessmentProgress.ongoing_exams || 6} Exams ({Math.round(assessmentProgress.ongoing_percentage || 25)}%)
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '6px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: `${assessmentProgress.ongoing_percentage || 25}%`, height: '100%', background: '#f97316', borderRadius: '3px' }}></div>
                  </div>
                  <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 500 }}>Examinations active</span>
                </div>

                {/* Upcoming */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#5F3568' }}></span>
                      Upcoming
                    </span>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#5F3568' }}>
                      {assessmentProgress.upcoming_exams || 4} Exams ({Math.round(assessmentProgress.upcoming_percentage || 17)}%)
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '6px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: `${assessmentProgress.upcoming_percentage || 17}%`, height: '100%', background: '#5F3568', borderRadius: '3px' }}></div>
                  </div>
                  <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 500 }}>Schedules published</span>
                </div>
              </div>
            </div>
          </div>

          {/* Pending Action Required Dashed Warning Banner */}
          <div style={{ background: '#fff7ed', border: '1.5px dashed #f97316', borderRadius: '12px', padding: '14px 16px', display: 'flex', alignItems: 'flex-start', gap: '14px', marginTop: '16px' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: '#ffedd5', color: '#ea580c', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <AlertTriangle size={18} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
              <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#ea580c', textTransform: 'uppercase', letterSpacing: '0.6px' }}>PENDING ACTION REQUIRED</span>
              <h4 style={{ margin: '2px 0 2px 0', fontSize: '14.5px', fontWeight: 800, color: '#9a3412' }}>{pendingMarksCount || 145} Student Marks Unentered</h4>
              <p style={{ margin: 0, fontSize: '11.5px', color: '#7c2d12', lineHeight: 1.45, fontWeight: 500 }}>Marks entry is currently pending for current examinations. Complete faculty allocations to compile report cards.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Birthday List Modal Popup */}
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
              padding: '18px 24px',
              borderBottom: '1px solid #e2e8f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: '#5F3568'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Cake size={22} style={{ color: '#ffffff' }} />
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#ffffff' }}>
                  Birthday List - Current Month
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
                    <th style={{ textAlign: 'left', padding: '12px', color: '#64748b', fontSize: '12px', fontWeight: 700 }}>Name</th>
                    <th style={{ textAlign: 'center', padding: '12px', color: '#64748b', fontSize: '12px', fontWeight: 700 }}>Role</th>
                    <th style={{ textAlign: 'left', padding: '12px', color: '#64748b', fontSize: '12px', fontWeight: 700 }}>Class / Department</th>
                    <th style={{ textAlign: 'left', padding: '12px', color: '#64748b', fontSize: '12px', fontWeight: 700 }}>Date of Birth</th>
                    <th style={{ textAlign: 'center', padding: '12px', color: '#64748b', fontSize: '12px', fontWeight: 700 }}>Age</th>
                    <th style={{ textAlign: 'right', padding: '12px', color: '#64748b', fontSize: '12px', fontWeight: 700 }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {birthdays.list && birthdays.list.length > 0 ? (
                    birthdays.list.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ textAlign: 'left', padding: '16px 12px', fontWeight: 700, color: '#1e293b', fontSize: '13.5px' }}>{item.name}</td>
                        <td style={{ textAlign: 'center', padding: '16px 12px' }}>
                          <span style={{
                            background: item.role === 'Faculty' ? 'rgba(95, 53, 104, 0.1)' : 'rgba(249, 115, 22, 0.1)',
                            color: item.role === 'Faculty' ? '#5F3568' : '#c2410c',
                            border: item.role === 'Faculty' ? '1px solid rgba(95, 53, 104, 0.2)' : '1px solid rgba(249, 115, 22, 0.2)',
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '3px 10px',
                            borderRadius: '12px',
                            display: 'inline-block'
                          }}>
                            {item.role}
                          </span>
                        </td>
                        <td style={{ textAlign: 'left', padding: '16px 12px', color: '#475569', fontWeight: 600, fontSize: '13px' }}>{item.class_or_department}</td>
                        <td style={{ textAlign: 'left', padding: '16px 12px', color: '#64748b', fontSize: '13px' }}>{item.date_of_birth}</td>
                        <td style={{ textAlign: 'center', padding: '16px 12px', fontWeight: 800, color: '#5F3568', fontSize: '13.5px' }}>{item.age}</td>
                        <td style={{ textAlign: 'right', padding: '16px 12px' }}>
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
                      <td colSpan={6} style={{ textAlign: 'center', padding: '24px', color: '#94a3b8' }}>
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
