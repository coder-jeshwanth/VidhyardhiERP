import { useState, useEffect } from 'react'
import { getAllAcademicYears } from '../../utils/academicYear'
import { getAllClasses } from '../../utils/classesAndSubjects'
import { 
  Users, 
  GraduationCap, 
  ShieldCheck, 
  Calendar, 
  FileText, 
  AlertTriangle, 
  TrendingUp,
  PieChart as PieIcon,
  BarChart3,
  CalendarRange,
  ArrowRight,
  UserCheck,
  UserX,
  Award,
  BookOpen
} from 'lucide-react'
import '../../styles/admin/Dashboard.css'

export default function AdminDashboard() {
  const [selectedAcademicYear, setSelectedAcademicYear] = useState('2026-2027')
  const [academicYearsList, setAcademicYearsList] = useState<string[]>(['2026-2027', '2025-2026', '2024-2025'])

  const [selectedClassTrend, setSelectedClassTrend] = useState<string>('all')
  const [trendClassesList, setTrendClassesList] = useState<{ id: number; name: string }[]>([])

  // Fetch Academic Years list dynamically for dropdown
  useEffect(() => {
    async function fetchAyList() {
      try {
        const res = await getAllAcademicYears()
        const data = res.data || res.message || (Array.isArray(res) ? res : [])
        if (Array.isArray(data) && data.length > 0) {
          const titles = data.map((ay: any) => {
            if (ay.title) return ay.title
            if (ay.from_timestamp && ay.to_timestamp) {
              const fromYr = new Date(ay.from_timestamp).getFullYear()
              const toYr = new Date(ay.to_timestamp).getFullYear()
              if (!isNaN(fromYr) && !isNaN(toYr)) return `${fromYr}-${toYr}`
            }
            return `Academic Year ${ay.id}`
          })
          setAcademicYearsList(titles)
          setSelectedAcademicYear(titles[0])
        }
      } catch (e) {
        console.warn('Could not fetch academic years for dashboard header:', e)
      }
    }
    fetchAyList()
  }, [])

  // Fetch Classes for Attendance Trend dropdown
  useEffect(() => {
    async function fetchClasses() {
      try {
        const list = await getAllClasses()
        const data = Array.isArray(list) ? list : (list?.data || [])
        if (Array.isArray(data) && data.length > 0) {
          setTrendClassesList(data)
        }
      } catch (e) {
        console.warn('Could not fetch classes for attendance trend:', e)
      }
    }
    fetchClasses()
  }, [])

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
      {/* Header section */}
      <div className="dashboard-header-block">
        <div className="header-greeting-area">
          <span className="system-pill">Academic Control Centre</span>
          <h1 className="header-main-title">Operational Overview</h1>
          <p className="header-sub-text">Monitor student demographics, faculty workload, attendance trends, and academic performance metrics.</p>
        </div>
        <div className="header-meta-pill">
          <CalendarRange size={16} style={{ color: '#5F3568' }} />
          <select 
            className="dashboard-ay-dropdown"
            value={selectedAcademicYear}
            onChange={e => setSelectedAcademicYear(e.target.value)}
            style={{
              border: 'none',
              background: 'transparent',
              fontWeight: 700,
              fontSize: '13px',
              color: '#475569',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            {academicYearsList.map(ay => (
              <option key={ay} value={ay}>{ay.startsWith('Academic Year') ? ay : `Academic Year ${ay}`}</option>
            ))}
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

      {/* Main Analytics Layout Row 1: Line Graph & Donut Chart */}
      <div className="dashboard-sections-layout">
        {/* Visual Line Graph Component */}
        <div className="dashboard-content-panel">
          <div className="panel-header-section">
            <div className="panel-header-desc">
              <div className="panel-header-icon-box bg-green-soft">
                <TrendingUp size={18} />
              </div>
              <div>
                <h3 className="panel-title-text">Attendance Trend</h3>
                <p className="panel-title-sub">Weekly comparative percentage for present & absent students</p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <select
                className="dashboard-class-dropdown"
                value={selectedClassTrend}
                onChange={e => setSelectedClassTrend(e.target.value)}
                style={{
                  padding: '5px 10px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  background: '#f8fafc',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  color: '#1e293b',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="all">All Classes</option>
                {trendClassesList.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>

              <div className="chart-legend-pills">
                <span className="legend-pill green"><span className="dot bg-green"></span> Present (94.8%)</span>
                <span className="legend-pill orange"><span className="dot bg-orange"></span> Absent (5.2%)</span>
              </div>
            </div>
          </div>

          {/* SVG Line Graph */}
          <div className="svg-chart-container">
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
        </div>

        {/* Visual Donut Chart Component: Student Demographics & Ratios */}
        <div className="dashboard-content-panel">
          <div className="panel-header-section">
            <div className="panel-header-desc">
              <div className="panel-header-icon-box bg-orange-soft">
                <PieIcon size={18} />
              </div>
              <div>
                <h3 className="panel-title-text">Demographic & Gender Split</h3>
                <p className="panel-title-sub">Proportional ratio across total enrolled students</p>
              </div>
            </div>
          </div>

          <div className="donut-chart-wrapper">
            <div className="donut-visual-box">
              <svg viewBox="0 0 160 160" className="donut-svg">
                {/* Segment 1: Boys (Purple 52%) */}
                <circle
                  cx="80" cy="80" r="60"
                  fill="none"
                  stroke="#5F3568"
                  strokeWidth="20"
                  strokeDasharray="196 377"
                  strokeDashoffset="0"
                />
                {/* Segment 2: Girls (Orange 48%) */}
                <circle
                  cx="80" cy="80" r="60"
                  fill="none"
                  stroke="#f97316"
                  strokeWidth="20"
                  strokeDasharray="181 377"
                  strokeDashoffset="-196"
                />
                {/* Center Badge */}
                <circle cx="80" cy="80" r="48" fill="#ffffff" />
                <text x="80" y="74" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0f172a">1,250</text>
                <text x="80" y="90" textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748b">STUDENTS</text>
              </svg>
            </div>

            <div className="donut-legend-list">
              <div className="donut-legend-item">
                <div className="legend-icon-badge bg-purple"><Users size={14} /></div>
                <div className="legend-info">
                  <span className="legend-title">Male Students (Boys)</span>
                  <span className="legend-val purple-text">650 Students ({boysPct}%)</span>
                </div>
              </div>

              <div className="donut-legend-item">
                <div className="legend-icon-badge bg-orange"><Users size={14} /></div>
                <div className="legend-info">
                  <span className="legend-title">Female Students (Girls)</span>
                  <span className="legend-val orange-text">600 Students ({girlsPct}%)</span>
                </div>
              </div>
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
            <div className="chart-legend-pills">
              <span className="legend-pill purple"><span className="dot bg-purple"></span> Above Target</span>
              <span className="legend-pill orange"><span className="dot bg-orange"></span> Needs Improvement</span>
            </div>
          </div>

          {/* SVG Bar Chart */}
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

                return (
                  <g key={`bar-${idx}`}>
                    {/* Bar Background Track */}
                    <rect x={xPos} y="30" width="28" height="130" rx="6" fill="#f8fafc" />
                    {/* Active Bar Fill */}
                    <rect x={xPos} y={yPos} width="28" height={barHeight} rx="6" fill={b.color} />
                    {/* Value Label */}
                    <text x={xPos + 14} y={yPos - 6} textAnchor="middle" fontSize="10" fontWeight="700" fill={b.color}>{b.avg}%</text>
                    {/* Class Label */}
                    <text x={xPos + 14} y="178" textAnchor="middle" fontSize="10" fontWeight="600" fill="#64748b">C-{idx + 1}</text>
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
            <span className="panel-status-pill bg-purple-pill">24 Active Exams</span>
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
    </div>
  )
}
