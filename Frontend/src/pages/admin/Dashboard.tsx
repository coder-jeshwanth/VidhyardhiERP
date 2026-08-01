import { useState } from 'react'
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

export default function AdminDashboard() {
  const [selectedAcademicYear, setSelectedAcademicYear] = useState('2026-2027')
  const [academicYearsList] = useState<string[]>(['2026-2027', '2025-2026', '2024-2025'])

  const [selectedClassTrend, setSelectedClassTrend] = useState<string>('all')
  const [trendClassesList] = useState<{ id: number; name: string }[]>([
    { id: 1, name: 'Class 1' },
    { id: 2, name: 'Class 2' },
    { id: 3, name: 'Class 3' },
    { id: 4, name: 'Class 4' },
    { id: 5, name: 'Class 5' }
  ])

  // Interactive Bar Hover State
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null)

  // Birthday List Modal State
  const [showBirthdayModal, setShowBirthdayModal] = useState<boolean>(false)

  // Birthday Celebrants State & Navigation
  const birthdayCelebrants = [
    { 
      id: 1, 
      name: 'Ananya Sharma', 
      role: 'Student (Class 8)', 
      date: 'Aug 1, 2012', 
      age: 14, 
      avatarBg: '#5F3568', 
      statusTag: 'Celebrated Today', 
      statusBg: '#dcfce7', 
      statusColor: '#15803d', 
      statusBorder: '#bbf7d0',
      idBadge: 'STU-8042',
      dept: 'Science Stream'
    },
    { 
      id: 2, 
      name: 'Rahul M', 
      role: 'Faculty (Mathematics)', 
      date: 'Aug 1, 1994', 
      age: 32, 
      avatarBg: '#f97316', 
      statusTag: 'Celebrated Today', 
      statusBg: '#dcfce7', 
      statusColor: '#15803d', 
      statusBorder: '#bbf7d0',
      idBadge: 'FAC-1029',
      dept: 'Mathematics Dept'
    },
    { 
      id: 3, 
      name: 'SK Sajid', 
      role: 'Student (Class 10)', 
      date: 'Aug 2, 2010', 
      age: 16, 
      avatarBg: '#10b981', 
      statusTag: 'Upcoming Tomorrow', 
      statusBg: '#eff6ff', 
      statusColor: '#1d4ed8', 
      statusBorder: '#bfdbfe',
      idBadge: 'STU-1004',
      dept: 'High School Wing'
    },
    { 
      id: 4, 
      name: 'Priya A', 
      role: 'Faculty (English)', 
      date: 'Aug 5, 1996', 
      age: 30, 
      avatarBg: '#2563eb', 
      statusTag: 'Upcoming This Week', 
      statusBg: '#faf5ff', 
      statusColor: '#7e22ce', 
      statusBorder: '#e9d5ff',
      idBadge: 'FAC-2041',
      dept: 'Languages Dept'
    }
  ]

  const fullBirthdayList = [
    { id: 1, name: 'Ananya Sharma', role: 'Student', standard: '8th Standard', dob: 'Aug 1, 2012', age: 14, status: 'Celebrated Today' },
    { id: 2, name: 'Rahul M', role: 'Faculty', standard: 'Mathematics Dept', dob: 'Aug 1, 1994', age: 32, status: 'Celebrated Today' },
    { id: 3, name: 'SK Sajid', role: 'Student', standard: '10th Standard', dob: 'Aug 2, 2010', age: 16, status: 'Upcoming Tomorrow' },
    { id: 4, name: 'Priya A', role: 'Faculty', standard: 'English Dept', dob: 'Aug 5, 1996', age: 30, status: 'Upcoming' },
    { id: 5, name: 'Kavitha R', role: 'Student', standard: '1st Standard', dob: 'Aug 10, 2015', age: 11, status: 'Upcoming' },
    { id: 6, name: 'Venkatesh P', role: 'Faculty', standard: 'Physics Dept', dob: 'Aug 14, 1988', age: 38, status: 'Upcoming' },
    { id: 7, name: 'Sravani K', role: 'Student', standard: '5th Standard', dob: 'Aug 18, 2011', age: 15, status: 'Upcoming' },
    { id: 8, name: 'Mahesh B', role: 'Faculty', standard: 'Computer Science', dob: 'Aug 22, 1992', age: 34, status: 'Upcoming' }
  ]

  const [activeBirthdayIndex, setActiveBirthdayIndex] = useState(0)
  const currentCelebrant = birthdayCelebrants[activeBirthdayIndex]

  const handleNextBirthday = (e: React.MouseEvent) => {
    e.stopPropagation()
    setActiveBirthdayIndex((prev) => (prev + 1) % birthdayCelebrants.length)
  }

  const handlePrevBirthday = (e: React.MouseEvent) => {
    e.stopPropagation()
    setActiveBirthdayIndex((prev) => (prev - 1 + birthdayCelebrants.length) % birthdayCelebrants.length)
  }

  // Summary Metrics & Gender Splits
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

  const totalAdmins = 12
  const maleAdmins = 7
  const femaleAdmins = 5
  const maleAdminsPct = Math.round((maleAdmins / totalAdmins) * 100)
  const femaleAdminsPct = 100 - maleAdminsPct

  // Line Chart Points (Attendance Trend: Present vs Absent)
  // Coordinates for SVG canvas viewBox 0 0 500 180
  const linePointsPresent = [
    { day: 'Mon', val: 96, x: 40, y: 35 },
    { day: 'Tue', val: 93, x: 124, y: 55 },
    { day: 'Wed', val: 97, x: 208, y: 28 },
    { day: 'Thu', val: 91, x: 292, y: 70 },
    { day: 'Fri', val: 95, x: 376, y: 42 },
    { day: 'Sat', val: 89, x: 460, y: 84 },
  ]

  const linePointsAbsent = [
    { day: 'Mon', val: 4, x: 40, y: 145 },
    { day: 'Tue', val: 7, x: 124, y: 130 },
    { day: 'Wed', val: 3, x: 208, y: 152 },
    { day: 'Thu', val: 9, x: 292, y: 120 },
    { day: 'Fri', val: 5, x: 376, y: 140 },
    { day: 'Sat', val: 11, x: 460, y: 110 },
  ]

  const pathPresent = "M 40,35 C 80,45 84,55 124,55 C 164,55 168,28 208,28 C 248,28 252,70 292,70 C 332,70 336,42 376,42 C 416,42 420,84 460,84"
  const areaPresent = `${pathPresent} L 460,160 L 40,160 Z`

  const pathAbsent = "M 40,145 C 80,140 84,130 124,130 C 164,130 168,152 208,152 C 248,152 252,120 292,120 C 332,120 336,140 376,140 C 416,140 420,110 460,110"

  // Class-wise Marks Bar Chart Data
  const barChartData = [
    { class: 'Class 1', avg: 88, target: 85, color: '#5F3568' },
    { class: 'Class 2', avg: 82, target: 85, color: '#f97316' },
    { class: 'Class 3', avg: 94, target: 85, color: '#10b981' },
    { class: 'Class 4', avg: 78, target: 85, color: '#f97316' },
    { class: 'Class 5', avg: 90, target: 85, color: '#5F3568' },
    { class: 'Class 6', avg: 86, target: 85, color: '#10b981' },
    { class: 'Class 7', avg: 92, target: 85, color: '#5F3568' },
    { class: 'Class 8', avg: 84, target: 85, color: '#f97316' },
  ]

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
            onChange={e => setSelectedAcademicYear(e.target.value)}
          >
            {academicYearsList.map(ay => {
              const cleanVal = ay.replace(/^Academic Year\s*/i, '')
              return <option key={ay} value={ay}>{cleanVal}</option>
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
              <h2 className="kpi-card-value">1,250</h2>
            </div>
            <div className="kpi-icon-circle-new bg-purple">
              <Users size={22} />
            </div>
          </div>
          <div className="kpi-split-bar-section">
            <div className="kpi-bottom-metrics">
              <div className="mini-metric-item">
                <span className="mini-label">Male (Boys)</span>
                <span className="mini-val purple-text">{boysCount} ({boysPct}%)</span>
              </div>
              <div className="mini-metric-item">
                <span className="mini-label">Female (Girls)</span>
                <span className="mini-val green-text">{girlsCount} ({girlsPct}%)</span>
              </div>
            </div>
            <div className="kpi-split-track">
              <div className="kpi-split-fill bg-purple" style={{ width: `${boysPct}%` }}></div>
              <div className="kpi-split-fill bg-green" style={{ width: `${girlsPct}%` }}></div>
            </div>
          </div>
        </div>

        {/* KPI 2: Teaching Faculty (Orange Theme) */}
        <div className="kpi-glass-card kpi-orange">
          <div className="kpi-top-row">
            <div className="kpi-meta-info">
              <span className="kpi-card-tag">Teaching Faculty</span>
              <h2 className="kpi-card-value">{totalTeachers}</h2>
            </div>
            <div className="kpi-icon-circle-new bg-orange">
              <GraduationCap size={22} />
            </div>
          </div>
          <div className="kpi-split-bar-section">
            <div className="kpi-bottom-metrics">
              <div className="mini-metric-item">
                <span className="mini-label">Male Faculty</span>
                <span className="mini-val orange-text">{maleTeachers} ({maleTeachersPct}%)</span>
              </div>
              <div className="mini-metric-item">
                <span className="mini-label">Female Faculty</span>
                <span className="mini-val green-text">{femaleTeachers} ({femaleTeachersPct}%)</span>
              </div>
            </div>
            <div className="kpi-split-track">
              <div className="kpi-split-fill bg-orange" style={{ width: `${maleTeachersPct}%` }}></div>
              <div className="kpi-split-fill bg-green" style={{ width: `${femaleTeachersPct}%` }}></div>
            </div>
          </div>
        </div>

        {/* KPI 3: Admin & Staff (Green Theme) */}
        <div className="kpi-glass-card kpi-green">
          <div className="kpi-top-row">
            <div className="kpi-meta-info">
              <span className="kpi-card-tag">Staff Administrators</span>
              <h2 className="kpi-card-value">{totalAdmins}</h2>
            </div>
            <div className="kpi-icon-circle-new bg-green">
              <ShieldCheck size={22} />
            </div>
          </div>
          <div className="kpi-split-bar-section">
            <div className="kpi-bottom-metrics">
              <div className="mini-metric-item">
                <span className="mini-label">Male Admins</span>
                <span className="mini-val purple-text">{maleAdmins} ({maleAdminsPct}%)</span>
              </div>
              <div className="mini-metric-item">
                <span className="mini-label">Female Admins</span>
                <span className="mini-val green-text">{femaleAdmins} ({femaleAdminsPct}%)</span>
              </div>
            </div>
            <div className="kpi-split-track">
              <div className="kpi-split-fill bg-purple" style={{ width: `${maleAdminsPct}%` }}></div>
              <div className="kpi-split-fill bg-green" style={{ width: `${femaleAdminsPct}%` }}></div>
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
                {trendClassesList.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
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
              {linePointsPresent.map((pt, idx) => (
                <g key={`pres-${idx}`}>
                  <circle cx={pt.x} cy={pt.y} r="5" fill="#ffffff" stroke="#10b981" strokeWidth="2.5" />
                  <text x={pt.x} y={pt.y - 9} textAnchor="middle" fontSize="10" fontWeight="700" fill="#10b981">{pt.val}%</text>
                  <text x={pt.x} y="175" textAnchor="middle" fontSize="11" fontWeight="600" fill="#64748b">{pt.day}</text>
                </g>
              ))}

              {/* Absent Data Dots */}
              {linePointsAbsent.map((pt, idx) => (
                <g key={`abs-${idx}`}>
                  <circle cx={pt.x} cy={pt.y} r="4" fill="#ffffff" stroke="#f97316" strokeWidth="2" />
                  <text x={pt.x} y={pt.y + 13} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ea580c">{pt.val}%</text>
                </g>
              ))}
            </svg>
          </div>

          {/* Present (94.8%) & Absent (5.2%) Legend Pills at the Bottom */}
          <div className="chart-legend-pills" style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '14px', paddingTop: '10px' }}>
            <span className="legend-pill green" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 600, padding: '4px 14px', borderRadius: '20px', background: '#dcfce7', color: '#15803d', border: '1px solid #bbf7d0' }}>
              <span className="dot bg-green" style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></span> Present (94.8%)
            </span>
            <span className="legend-pill orange" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 600, padding: '4px 14px', borderRadius: '20px', background: '#ffedd5', color: '#c2410c', border: '1px solid #fed7aa' }}>
              <span className="dot bg-orange" style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f97316' }}></span> Absent (5.2%)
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
            {/* Top Row: Celebration Status Tag */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{
                background: currentCelebrant.statusBg,
                color: currentCelebrant.statusColor,
                border: `1px solid ${currentCelebrant.statusBorder}`,
                fontSize: '11.5px',
                fontWeight: 800,
                padding: '3px 12px',
                borderRadius: '20px',
                letterSpacing: '0.3px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: currentCelebrant.statusColor }}></span>
                {currentCelebrant.statusTag}
              </span>

              <span style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8' }}>
                Celebrant {activeBirthdayIndex + 1} of {birthdayCelebrants.length}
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
                  background: currentCelebrant.avatarBg,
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

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '12.5px', color: '#475569', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <CalendarRange size={13} style={{ color: '#5F3568' }} /> {currentCelebrant.date}
                    </span>
                    <span style={{ fontSize: '11.5px', color: '#64748b', background: '#f1f5f9', padding: '1px 8px', borderRadius: '6px', fontWeight: 600 }}>
                      {currentCelebrant.dept}
                    </span>
                  </div>
                </div>
              </div>

              {/* Age Metric Badge */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '2px 14px',
                borderLeft: '1.5px solid #cbd5e1',
                flexShrink: 0
              }}>
                <span style={{ fontSize: '24px', fontWeight: 900, color: '#f97316', lineHeight: 1 }}>{currentCelebrant.age}</span>
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#64748b', letterSpacing: '0.6px' }}>YEARS</span>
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
          </div>

          {/* Stat Cards Grid (2x2 Grid: Row 1 = TODAY & TOMORROW, Row 2 = THIS WEEK & THIS MONTH) */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {/* Today */}
            <div style={{
              background: '#fefce8',
              border: '1px solid #fef08a',
              borderRadius: '12px',
              padding: '12px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#ca8a04', letterSpacing: '0.5px' }}>TODAY</span>
              <span style={{ fontSize: '22px', fontWeight: 900, color: '#eab308', lineHeight: 1 }}>3</span>
            </div>

            {/* Tomorrow */}
            <div style={{
              background: '#eff6ff',
              border: '1px solid #bfdbfe',
              borderRadius: '12px',
              padding: '12px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#1d4ed8', letterSpacing: '0.5px' }}>TOMORROW</span>
              <span style={{ fontSize: '22px', fontWeight: 900, color: '#2563eb', lineHeight: 1 }}>5</span>
            </div>

            {/* Week */}
            <div style={{
              background: '#faf5ff',
              border: '1px solid #e9d5ff',
              borderRadius: '12px',
              padding: '12px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#7e22ce', letterSpacing: '0.5px' }}>THIS WEEK</span>
              <span style={{ fontSize: '22px', fontWeight: 900, color: '#5F3568', lineHeight: 1 }}>12</span>
            </div>

            {/* Month */}
            <div style={{
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
              borderRadius: '12px',
              padding: '12px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#15803d', letterSpacing: '0.5px' }}>THIS MONTH</span>
              <span style={{ fontSize: '22px', fontWeight: 900, color: '#10b981', lineHeight: 1 }}>28</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Analytics Layout Row 2: Bar Chart & Examination Progress */}
      <div className="dashboard-sections-layout">
        {/* Class-wise Marks Visual Bar Chart */}
        <div className="dashboard-content-panel">
          <div className="panel-header-section">
            <div className="panel-header-desc">
              <div className="panel-header-icon-box bg-green-soft">
                <BarChart3 size={18} />
              </div>
              <div>
                <h3 className="panel-title-text">Class-wise Academic Performance</h3>
                <p className="panel-title-sub">Average score percentage by standard (Target: 85%)</p>
              </div>
            </div>
          </div>

          {/* Interactive SVG Bar Chart */}
          <div className="bar-chart-container">
            <svg viewBox="0 0 500 190" className="dashboard-svg-chart">
              {/* Target Benchmark Line (85%) */}
              <line x1="30" y1="45" x2="480" y2="45" stroke="#f97316" strokeDasharray="5 3" strokeWidth="1.5" />
              <text x="440" y="38" fontSize="10" fontWeight="700" fill="#ea580c">Target 85%</text>

              {/* Bars */}
              {barChartData.map((b, idx) => {
                const xPos = 40 + idx * 56
                const barHeight = (b.avg / 100) * 130
                const yPos = 160 - barHeight
                const isHovered = hoveredBarIndex === idx

                return (
                  <g 
                    key={`bar-${idx}`} 
                    onMouseEnter={() => setHoveredBarIndex(idx)}
                    onMouseLeave={() => setHoveredBarIndex(null)}
                    style={{ cursor: 'pointer', transition: 'transform 0.2s ease' }}
                  >
                    {/* Bar Background Track */}
                    <rect x={xPos} y="30" width="28" height="130" rx="6" fill="#f8fafc" />
                    
                    {/* Active Bar Fill with Interactive Glow / Hover highlight */}
                    <rect 
                      x={xPos} 
                      y={yPos} 
                      width="28" 
                      height={barHeight} 
                      rx="6" 
                      fill={b.color}
                      opacity={isHovered ? 1 : 0.88}
                      stroke={isHovered ? '#0f172a' : 'none'}
                      strokeWidth={isHovered ? 1.5 : 0}
                      style={{
                        transition: 'all 0.2s ease',
                        filter: isHovered ? 'drop-shadow(0 4px 8px rgba(0,0,0,0.18))' : 'none'
                      }}
                    />
                    
                    {/* Value Label */}
                    <text 
                      x={xPos + 14} 
                      y={yPos - 6} 
                      textAnchor="middle" 
                      fontSize={isHovered ? "11" : "10"} 
                      fontWeight="800" 
                      fill={b.color}
                    >
                      {b.avg}%
                    </text>
                    
                    {/* Class Label (Class 1, Class 2, etc.) */}
                    <text 
                      x={xPos + 14} 
                      y="178" 
                      textAnchor="middle" 
                      fontSize={isHovered ? "10.5" : "9.5"} 
                      fontWeight={isHovered ? "800" : "600"} 
                      fill={isHovered ? '#0f172a' : '#64748b'}
                    >
                      {b.class}
                    </text>

                    {/* Hover Interactive Tooltip */}
                    {isHovered && (
                      <g transform={`translate(${xPos - 30}, ${yPos - 36})`}>
                        <rect x="0" y="0" width="88" height="24" rx="6" fill="#0f172a" opacity="0.92" />
                        <text x="44" y="16" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffffff">
                          {b.class}: {b.avg}%
                        </text>
                      </g>
                    )}
                  </g>
                )
              })}

              <line x1="30" y1="160" x2="480" y2="160" stroke="#cbd5e1" strokeWidth="1.5" />
            </svg>
          </div>
        </div>

        {/* Academic Assessments & Examination Status (Redesigned Visual Layout) */}
        <div className="dashboard-content-panel">
          <div className="panel-header-section">
            <div className="panel-header-desc">
              <div className="panel-header-icon-box bg-purple-soft">
                <FileText size={18} />
              </div>
              <div>
                <h3 className="panel-title-text">Examination & Assessment Progress</h3>
                <p className="panel-title-sub">Status breakdown of current academic evaluations</p>
              </div>
            </div>
          </div>

          {/* Redesigned Visual Assessment Layout: SVG Semi-Circle Arc & Progress Columns */}
          <div className="assessment-visual-grid">
            {/* SVG Arc Gauge */}
            <div className="assessment-gauge-box">
              <svg viewBox="0 0 160 110" className="assessment-gauge-svg">
                {/* Track */}
                <path d="M 20 90 A 60 60 0 0 1 140 90" fill="none" stroke="#f1f5f9" strokeWidth="16" strokeLinecap="round" />
                {/* Completed Arc (Green 58%) */}
                <path d="M 20 90 A 60 60 0 0 1 110 38" fill="none" stroke="#10b981" strokeWidth="16" strokeLinecap="round" />
                {/* On-Going Arc (Orange 25%) */}
                <path d="M 110 38 A 60 60 0 0 1 138 75" fill="none" stroke="#f97316" strokeWidth="16" strokeLinecap="round" />
                {/* Upcoming Arc (Purple 17%) */}
                <path d="M 138 75 A 60 60 0 0 1 140 90" fill="none" stroke="#5F3568" strokeWidth="16" strokeLinecap="round" />
                <text x="80" y="75" textAnchor="middle" fontSize="22" fontWeight="800" fill="#0f172a">24</text>
                <text x="80" y="92" textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748b">TOTAL EXAMS</text>
              </svg>
            </div>

            {/* Visual Bars Column */}
            <div className="assessment-bars-column">
              {/* Completed */}
              <div className="asm-bar-item">
                <div className="asm-bar-label-row">
                  <span className="asm-bar-name"><span className="dot bg-green"></span> Completed</span>
                  <span className="asm-bar-val green-text">14 Exams (58%)</span>
                </div>
                <div className="asm-progress-track">
                  <div className="asm-progress-fill bg-green" style={{ width: '58%' }}></div>
                </div>
                <span className="asm-bar-sub">Report cards compiled</span>
              </div>

              {/* On-Going */}
              <div className="asm-bar-item">
                <div className="asm-bar-label-row">
                  <span className="asm-bar-name"><span className="dot bg-orange"></span> On-Going</span>
                  <span className="asm-bar-val orange-text">6 Exams (25%)</span>
                </div>
                <div className="asm-progress-track">
                  <div className="asm-progress-fill bg-orange" style={{ width: '25%' }}></div>
                </div>
                <span className="asm-bar-sub">Examinations active</span>
              </div>

              {/* Upcoming */}
              <div className="asm-bar-item">
                <div className="asm-bar-label-row">
                  <span className="asm-bar-name"><span className="dot bg-purple"></span> Upcoming</span>
                  <span className="asm-bar-val purple-text">4 Exams (17%)</span>
                </div>
                <div className="asm-progress-track">
                  <div className="asm-progress-fill bg-purple" style={{ width: '17%' }}></div>
                </div>
                <span className="asm-bar-sub">Schedules published</span>
              </div>
            </div>
          </div>

          {/* Pending Marks Entry Warning Banner */}
          <div className="focus-pending-marks-banner">
            <div className="pending-banner-icon-area">
              <AlertTriangle size={24} />
            </div>
            <div className="pending-banner-details">
              <div className="banner-tag-label">Pending Action Required</div>
              <h4 className="banner-value-text">145 Student Marks Unentered</h4>
              <p className="banner-desc-text">Marks entry is currently pending for current examinations. Complete faculty allocations to compile report cards.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Birthday List Modal Popup (VidhyardhiERP Modal & Table Design) */}
      {showBirthdayModal && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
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
              maxWidth: '920px',
              maxHeight: '85vh',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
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

            {/* Modal Body Table (VidhyardhiERP Table Design System) */}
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
                  {fullBirthdayList.map((item) => (
                    <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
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
                      <td style={{ textAlign: 'left', padding: '16px 12px', color: '#475569', fontWeight: 600, fontSize: '13px' }}>{item.standard}</td>
                      <td style={{ textAlign: 'left', padding: '16px 12px', color: '#64748b', fontSize: '13px' }}>{item.dob}</td>
                      <td style={{ textAlign: 'center', padding: '16px 12px', fontWeight: 800, color: '#5F3568', fontSize: '13.5px' }}>{item.age}</td>
                      <td style={{ textAlign: 'right', padding: '16px 12px' }}>
                        <span style={{
                          background: item.status.includes('Today') ? '#dcfce7' : item.status.includes('Tomorrow') ? '#eff6ff' : '#f8fafc',
                          color: item.status.includes('Today') ? '#15803d' : item.status.includes('Tomorrow') ? '#1d4ed8' : '#64748b',
                          border: item.status.includes('Today') ? '1px solid #bbf7d0' : item.status.includes('Tomorrow') ? '1px solid #bfdbfe' : '1px solid #e2e8f0',
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '3px 10px',
                          borderRadius: '12px',
                          display: 'inline-block'
                        }}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

