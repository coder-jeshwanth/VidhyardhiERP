import { useState } from 'react'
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

export default function TeacherDashboard() {
  // Birthday List Modal State
  const [showBirthdayModal, setShowBirthdayModal] = useState<boolean>(false)

  // My Class Birthday Celebrants State & Navigation (No Sections like A/B)
  const classBirthdayCelebrants = [
    { 
      id: 1, 
      name: 'Ananya Sharma', 
      role: 'Student', 
      className: 'Class 8', 
      date: 'Aug 1, 2012', 
      age: 14, 
      avatarBg: '#5F3568', 
      statusTag: 'Celebrated Today', 
      statusBg: '#dcfce7', 
      statusColor: '#15803d', 
      statusBorder: '#bbf7d0'
    },
    { 
      id: 2, 
      name: 'SK Sajid', 
      role: 'Student', 
      className: 'Class 10', 
      date: 'Aug 2, 2010', 
      age: 16, 
      avatarBg: '#10b981', 
      statusTag: 'Upcoming Tomorrow', 
      statusBg: '#eff6ff', 
      statusColor: '#1d4ed8', 
      statusBorder: '#bfdbfe'
    },
    { 
      id: 3, 
      name: 'Sravani K', 
      role: 'Student', 
      className: 'Class 8', 
      date: 'Aug 5, 2011', 
      age: 15, 
      avatarBg: '#f97316', 
      statusTag: 'Upcoming This Week', 
      statusBg: '#faf5ff', 
      statusColor: '#7e22ce', 
      statusBorder: '#e9d5ff'
    },
    { 
      id: 4, 
      name: 'Kavitha R', 
      role: 'Student', 
      className: 'Class 9', 
      date: 'Aug 10, 2012', 
      age: 14, 
      avatarBg: '#2563eb', 
      statusTag: 'Upcoming This Month', 
      statusBg: '#f0fdf4', 
      statusColor: '#15803d', 
      statusBorder: '#bbf7d0'
    }
  ]

  const fullClassBirthdayList = [
    { id: 1, name: 'Ananya Sharma', role: 'Student', className: 'Class 8', dob: 'Aug 1, 2012', age: 14, status: 'Celebrated Today' },
    { id: 2, name: 'SK Sajid', role: 'Student', className: 'Class 10', dob: 'Aug 2, 2010', age: 16, status: 'Upcoming Tomorrow' },
    { id: 3, name: 'Sravani K', role: 'Student', className: 'Class 8', dob: 'Aug 5, 2011', age: 15, status: 'Upcoming' },
    { id: 4, name: 'Kavitha R', role: 'Student', className: 'Class 9', dob: 'Aug 10, 2012', age: 14, status: 'Upcoming' },
    { id: 5, name: 'V. Hemanth', role: 'Student', className: 'Class 10', dob: 'Aug 14, 2010', age: 16, status: 'Upcoming' },
    { id: 6, name: 'P. Deepa', role: 'Student', className: 'Class 10', dob: 'Aug 18, 2010', age: 16, status: 'Upcoming' },
    { id: 7, name: 'B. Varun', role: 'Student', className: 'Class 8', dob: 'Aug 22, 2012', age: 14, status: 'Upcoming' }
  ]

  const [activeBirthdayIndex, setActiveBirthdayIndex] = useState(0)
  const currentCelebrant = classBirthdayCelebrants[activeBirthdayIndex]

  const handleNextBirthday = (e: React.MouseEvent) => {
    e.stopPropagation()
    setActiveBirthdayIndex((prev) => (prev + 1) % classBirthdayCelebrants.length)
  }

  const handlePrevBirthday = (e: React.MouseEvent) => {
    e.stopPropagation()
    setActiveBirthdayIndex((prev) => (prev - 1 + classBirthdayCelebrants.length) % classBirthdayCelebrants.length)
  }

  // 10 Period Timeline Stops Data (Horizontal Nodes)
  const tenPeriodsTimeline = [
    { period: 1, time: '08:30 AM', subject: 'Mathematics', status: 'COMPLETED' },
    { period: 2, time: '09:15 AM', subject: 'Physics', status: 'COMPLETED' },
    { period: 3, time: '10:00 AM', subject: 'Algebra', status: 'ONGOING', isCurrent: true },
    { period: 4, time: '10:45 AM', subject: 'Free Break', status: 'FREE' },
    { period: 5, time: '11:30 AM', subject: 'Geometry', status: 'UPCOMING' },
    { period: 6, time: '12:15 PM', subject: 'English', status: 'UPCOMING' },
    { period: 7, time: '01:00 PM', subject: 'Lunch Break', status: 'FREE' },
    { period: 8, time: '01:45 PM', subject: 'Chemistry', status: 'UPCOMING' },
    { period: 9, time: '02:30 PM', subject: 'Biology Lab', status: 'UPCOMING' },
    { period: 10, time: '03:15 PM', subject: 'Doubt Session', status: 'UPCOMING' }
  ]

  // Teacher Assignments (No Section Letters)
  const teacherAssignments = [
    { id: 1, title: 'Mathematics HW #4', className: 'Class 10', submitted: 24, total: 30, pending: 6, dueDate: 'Aug 3, 2026', color: '#10b981' },
    { id: 2, title: 'Physics Lab Report #2', className: 'Class 9', submitted: 20, total: 28, pending: 8, dueDate: 'Aug 4, 2026', color: '#5F3568' },
    { id: 3, title: 'Algebra Problem Set', className: 'Class 8', submitted: 28, total: 32, pending: 4, dueDate: 'Aug 5, 2026', color: '#f97316' },
    { id: 4, title: 'Geometry Quiz Prep', className: 'Class 10', submitted: 18, total: 25, pending: 7, dueDate: 'Aug 6, 2026', color: '#2563eb' }
  ]

  return (
    <div className="admin-dashboard-container" style={{ padding: '24px 32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Row 1: Top 3 Primary KPI Cards (Thin Grayish All-Around Borders by Default) */}
      <div className="dashboard-kpi-grid-container">
        
        {/* KPI 1: Assigned Classes (Purple Theme) */}
        <div className="kpi-glass-card kpi-purple" style={{ border: '1px solid #cbd5e1' }}>
          <div className="kpi-top-row">
            <div className="kpi-meta-info">
              <span className="kpi-card-tag">ASSIGNED CLASSES</span>
              <h2 className="kpi-card-value">4</h2>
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
                {['Class 7', 'Class 8', 'Class 9', 'Class 10'].map(cls => (
                  <span key={cls} style={{ fontSize: '11px', fontWeight: 700, background: 'rgba(95, 53, 104, 0.1)', color: '#5F3568', padding: '2px 8px', borderRadius: '6px', border: '1px solid rgba(95, 53, 104, 0.2)' }}>
                    {cls}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* KPI 2: Total Subjects (Orange Theme) */}
        <div className="kpi-glass-card kpi-orange" style={{ border: '1px solid #cbd5e1' }}>
          <div className="kpi-top-row">
            <div className="kpi-meta-info">
              <span className="kpi-card-tag">SUBJECTS HANDLED</span>
              <h2 className="kpi-card-value">6</h2>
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
                {['Maths', 'Physics', 'Algebra', 'Geometry', 'Science', 'English'].map(sbj => (
                  <span key={sbj} style={{ fontSize: '10.5px', fontWeight: 700, background: 'rgba(249, 115, 22, 0.1)', color: '#ea580c', padding: '2px 7px', borderRadius: '6px', border: '1px solid rgba(249, 115, 22, 0.2)' }}>
                    {sbj}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* KPI 3: Total Students (4-Class Colored Segmented Split) */}
        <div className="kpi-glass-card kpi-green" style={{ border: '1px solid #cbd5e1' }}>
          <div className="kpi-top-row">
            <div className="kpi-meta-info">
              <span className="kpi-card-tag">TOTAL STUDENTS</span>
              <h2 className="kpi-card-value">148</h2>
            </div>
            <div className="kpi-icon-circle-new bg-green">
              <Users size={22} />
            </div>
          </div>
          <div className="kpi-split-bar-section">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', marginBottom: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10.5px' }}>
                <span style={{ color: '#64748b', fontWeight: 600 }}>Class 7:</span>
                <span style={{ color: '#5F3568', fontWeight: 700 }}>34 (23%)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10.5px' }}>
                <span style={{ color: '#64748b', fontWeight: 600 }}>Class 8:</span>
                <span style={{ color: '#ea580c', fontWeight: 700 }}>34 (23%)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10.5px' }}>
                <span style={{ color: '#64748b', fontWeight: 600 }}>Class 9:</span>
                <span style={{ color: '#2563eb', fontWeight: 700 }}>40 (27%)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10.5px' }}>
                <span style={{ color: '#64748b', fontWeight: 600 }}>Class 10:</span>
                <span style={{ color: '#10b981', fontWeight: 700 }}>40 (27%)</span>
              </div>
            </div>
            <div className="kpi-split-track" style={{ display: 'flex' }}>
              <div style={{ width: '23%', height: '100%', background: '#5F3568' }}></div>
              <div style={{ width: '23%', height: '100%', background: '#f97316' }}></div>
              <div style={{ width: '27%', height: '100%', background: '#2563eb' }}></div>
              <div style={{ width: '27%', height: '100%', background: '#10b981' }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Interactive Horizontal Timeline Stop Node View (Full 100% Width for 10 Periods) */}
      <div className="dashboard-content-panel" style={{ padding: '20px 24px', background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(95, 53, 104, 0.08)', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Clock size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 700, color: '#0f172a' }}>
                Daily View Timetable (10 Period Timeline)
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
            Saturday, 1 Aug 2026 | 11:45 AM IST (P-3 Active)
          </span>
        </div>

        {/* Timeline Axis Line & 10 Stops Layout */}
        <div style={{ position: 'relative', padding: '16px 10px 10px 10px' }}>
          {/* Horizontal Connecting Timeline Axis Line */}
          <div style={{
            position: 'absolute',
            top: '56px',
            left: '40px',
            right: '40px',
            height: '3px',
            background: 'linear-gradient(90deg, #10b981 0%, #10b981 25%, #5F3568 30%, #e2e8f0 35%, #e2e8f0 100%)',
            zIndex: 1
          }}></div>

          {/* 10 Stop Nodes Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: '6px', position: 'relative', zIndex: 2 }}>
            {tenPeriodsTimeline.map((slot) => (
              <div 
                key={slot.period}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: '8px'
                }}
              >
                {/* Top Time Badge */}
                <span style={{ fontSize: '10.5px', fontWeight: 600, color: slot.isCurrent ? '#5F3568' : '#64748b', whiteSpace: 'nowrap' }}>
                  {slot.time}
                </span>

                {/* Timeline Stop Circular Node */}
                <div style={{
                  width: slot.isCurrent ? '34px' : '28px',
                  height: slot.isCurrent ? '34px' : '28px',
                  borderRadius: '50%',
                  background: slot.status === 'COMPLETED' ? '#10b981' : slot.isCurrent ? '#5F3568' : '#ffffff',
                  color: slot.status === 'COMPLETED' || slot.isCurrent ? '#ffffff' : '#64748b',
                  border: slot.isCurrent ? '3px solid #e9d5ff' : slot.status === 'COMPLETED' ? 'none' : '2px solid #cbd5e1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '11px',
                  fontWeight: 700,
                  boxShadow: slot.isCurrent ? '0 0 12px rgba(95, 53, 104, 0.4)' : 'none',
                  transition: 'all 0.2s ease'
                }}>
                  {slot.status === 'COMPLETED' ? (
                    <Check size={14} />
                  ) : (
                    <span>P{slot.period}</span>
                  )}
                </div>

                {/* Bottom Details Stack */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: slot.isCurrent ? '#5F3568' : '#0f172a', whiteSpace: 'nowrap' }}>
                    {slot.subject}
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
            ))}
          </div>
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
            {/* Top Status Tag */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{
                background: currentCelebrant.statusBg,
                color: currentCelebrant.statusColor,
                border: `1px solid ${currentCelebrant.statusBorder}`,
                fontSize: '11px',
                fontWeight: 700,
                padding: '2px 10px',
                borderRadius: '16px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}>
                <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: currentCelebrant.statusColor }}></span>
                {currentCelebrant.statusTag}
              </span>

              <span style={{ fontSize: '10.5px', fontWeight: 600, color: '#94a3b8' }}>
                {activeBirthdayIndex + 1} of {classBirthdayCelebrants.length}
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
                  background: currentCelebrant.avatarBg,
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
                      {currentCelebrant.className}
                    </span>
                  </div>

                  <span style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <CalendarRange size={12} style={{ color: '#5F3568' }} /> {currentCelebrant.date}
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
          </div>

          {/* 2x2 Grid Stat Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div style={{ background: '#fefce8', border: '1px solid #fef08a', borderRadius: '10px', padding: '8px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#ca8a04' }}>TODAY</span>
              <span style={{ fontSize: '18px', fontWeight: 800, color: '#eab308' }}>1</span>
            </div>
            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '8px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#1d4ed8' }}>TOMORROW</span>
              <span style={{ fontSize: '18px', fontWeight: 800, color: '#2563eb' }}>1</span>
            </div>
            <div style={{ background: '#faf5ff', border: '1px solid #e9d5ff', borderRadius: '10px', padding: '8px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#7e22ce' }}>THIS WEEK</span>
              <span style={{ fontSize: '18px', fontWeight: 800, color: '#5F3568' }}>3</span>
            </div>
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '8px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#15803d' }}>THIS MONTH</span>
              <span style={{ fontSize: '18px', fontWeight: 800, color: '#10b981' }}>7</span>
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
                  <text x="80" y="75" textAnchor="middle" fontSize="20" fontWeight="800" fill="#0f172a">8</text>
                  <text x="80" y="92" textAnchor="middle" fontSize="9" fontWeight="700" fill="#64748b">TOTAL EXAMS</text>
                </svg>
              </div>

              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', fontWeight: 600, color: '#475569', marginBottom: '2px' }}>
                    <span>Completed (4)</span>
                    <span style={{ color: '#10b981', fontWeight: 700 }}>50%</span>
                  </div>
                  <div style={{ height: '6px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: '50%', height: '100%', background: '#10b981' }}></div>
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', fontWeight: 600, color: '#475569', marginBottom: '2px' }}>
                    <span>On-Going (2)</span>
                    <span style={{ color: '#ea580c', fontWeight: 700 }}>25%</span>
                  </div>
                  <div style={{ height: '6px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: '25%', height: '100%', background: '#f97316' }}></div>
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', fontWeight: 600, color: '#475569', marginBottom: '2px' }}>
                    <span>Upcoming (2)</span>
                    <span style={{ color: '#5F3568', fontWeight: 700 }}>25%</span>
                  </div>
                  <div style={{ height: '6px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: '25%', height: '100%', background: '#5F3568' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Pending Marks Warning Banner */}
          <div style={{ background: '#fff7ed', border: '1px solid #ffedd5', borderRadius: '10px', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <AlertTriangle size={18} style={{ color: '#ea580c', flexShrink: 0 }} />
            <div>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#c2410c' }}>32 Marks Pending Entry</span>
              <p style={{ margin: 0, fontSize: '11px', color: '#7c2d12', fontWeight: 500 }}>Class 10 Mathematics Midterm marks unentered.</p>
            </div>
          </div>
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
            4 Active Assignments
          </span>
        </div>

        {/* 4 Assignment Cards Grid across the full row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px' }}>
          {teacherAssignments.map(asg => {
            const pct = Math.round((asg.submitted / asg.total) * 100)
            return (
              <div key={asg.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '10px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#475569', background: '#ffffff', border: '1px solid #cbd5e1', padding: '2px 8px', borderRadius: '6px' }}>
                      {asg.className}
                    </span>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: asg.color }}>
                      {pct}% Done
                    </span>
                  </div>

                  <h4 style={{ margin: '0 0 4px 0', fontSize: '13.5px', fontWeight: 700, color: '#0f172a' }}>{asg.title}</h4>
                  <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 500 }}>Due: {asg.dueDate}</span>
                </div>

                {/* Progress Track */}
                <div>
                  <div style={{ width: '100%', height: '6px', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden', marginBottom: '6px' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: asg.color, borderRadius: '3px' }}></div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10.5px', color: '#64748b', fontWeight: 600 }}>
                    <span>{asg.submitted}/{asg.total} Submitted</span>
                    <span style={{ color: '#ef4444' }}>{asg.pending} Pending</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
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
                  {fullClassBirthdayList.map((item) => (
                    <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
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
                          {item.className}
                        </span>
                      </td>
                      <td style={{ textAlign: 'left', padding: '14px 12px', color: '#475569', fontSize: '12.5px' }}>{item.dob}</td>
                      <td style={{ textAlign: 'center', padding: '14px 12px', fontWeight: 700, color: '#5F3568', fontSize: '13px' }}>{item.age}</td>
                      <td style={{ textAlign: 'right', padding: '14px 12px' }}>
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
