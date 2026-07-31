import { useState, useEffect } from 'react'
import { 
  Clock, 
  MapPin, 
  Crown, 
  Filter, 
  BookOpen, 
  Layers,
  UserCheck,
  CalendarDays,
  Loader2,
  AlertCircle
} from 'lucide-react'

import { getTeacherAcademicYears } from '../../utils/classesAndSubjects'
import { getUserName } from '../../utils/apiService'
import { 
  getTeacherConsoleTimetable, 
  type TeacherConsoleTimetableResponse,
  type TeacherTimetablePeriod,
  type TeacherTimetableCell
} from '../../utils/timetable'

import '../../styles/admin/ManageUsers.css'
import '../../styles/teacher/Timetable.css'

const dayColumns = [
  { key: 'Mon', full: 'Monday' },
  { key: 'Tue', full: 'Tuesday' },
  { key: 'Wed', full: 'Wednesday' },
  { key: 'Thu', full: 'Thursday' },
  { key: 'Fri', full: 'Friday' },
  { key: 'Sat', full: 'Saturday' }
]

// Helper to check if slot teacher matches logged-in user name
const isLoggedTeacherSlot = (slotTeacherName?: string): boolean => {
  const loggedName = (getUserName() || '').toLowerCase().trim()
  if (!loggedName || !slotTeacherName) return false
  const tName = slotTeacherName.toLowerCase().trim()
  if (tName === 'n/a' || tName === 'unassigned' || !tName) return false
  return tName.includes(loggedName) || loggedName.includes(tName)
}

// Subject-based color palette for period cards
const getSubjectCardStyle = (subjectName?: string) => {
  if (!subjectName) return { background: '#f8fafc', color: '#334155', border: '1px solid #e2e8f0' }
  const s = subjectName.toLowerCase().trim()

  if (s.includes('math')) {
    // Mathematics - Blue
    return { background: '#eff6ff', color: '#1e40af', border: '1px solid #bfdbfe' }
  }
  if (s.includes('eng')) {
    // English - Orange / Amber
    return { background: '#fff7ed', color: '#c2410c', border: '1px solid #fed7aa' }
  }
  if (s.includes('sci') || s.includes('bio') || s.includes('bot') || s.includes('zoo')) {
    // Science - Green
    return { background: '#f0fdf4', color: '#15803d', border: '1px solid #bbf7d0' }
  }
  if (s.includes('soc') || s.includes('his') || s.includes('geo') || s.includes('civ')) {
    // Social Science - Purple / Violet
    return { background: '#f5f3ff', color: '#6d28d9', border: '1px solid #ddd6fe' }
  }
  if (s.includes('kan') || s.includes('san') || s.includes('hin')) {
    // Kannada / Languages - Rose / Pink
    return { background: '#fff1f2', color: '#be123c', border: '1px solid #fecdd3' }
  }
  if (s.includes('tel') || s.includes('tam') || s.includes('lan')) {
    // Telugu / Languages - Cyan
    return { background: '#ecfeff', color: '#0e7490', border: '1px solid #a5f3fc' }
  }
  if (s.includes('phy') || s.includes('chem')) {
    // Physics / Chemistry - Indigo
    return { background: '#eef2ff', color: '#3730a3', border: '1px solid #c7d2fe' }
  }
  if (s.includes('comp') || s.includes('it') || s.includes('cs')) {
    // Computer / IT - Emerald
    return { background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0' }
  }

  // Default fallback
  return { background: '#f8fafc', color: '#334155', border: '1px solid #e2e8f0' }
}

export default function Timetable() {
  // Mode Selector: 'teacher' (My Teacher Schedule) vs 'class' (Class Timetable)
  const [scheduleType, setScheduleType] = useState<'teacher' | 'class'>('teacher')
  const [activeTab, setActiveTab] = useState<'weekly' | 'daily'>('weekly')

  const [academicYears, setAcademicYears] = useState<{ id: string | number; title: string }[]>([])
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState<string | number>('1')

  const [timetableData, setTimetableData] = useState<TeacherConsoleTimetableResponse | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  // Calculate current day short key (Mon, Tue, etc.)
  const todayDayName = new Date().toLocaleDateString('en-US', { weekday: 'short' }) // e.g. "Mon"
  const currentDayKey = dayColumns.some(d => d.key === todayDayName) ? todayDayName : 'Wed'
  const currentDayFull = dayColumns.find(d => d.key === currentDayKey)?.full || 'Wednesday'

  // 1. Initial Load: Fetch Academic Years
  useEffect(() => {
    const fetchAYs = async () => {
      try {
        const ayRes = await getTeacherAcademicYears()
        const ayList = Array.isArray(ayRes) ? ayRes : (ayRes.data || [])
        if (Array.isArray(ayList) && ayList.length > 0) {
          const mapped = ayList.map((ay: any) => ({
            id: ay.id,
            title: ay.academic_year || ay.title || ay.name || `Year ${ay.id}`
          }))
          setAcademicYears(mapped)
          // Default to active year ID
          if (mapped.length > 0) {
            setSelectedAcademicYearId(mapped[0].id)
          }
        } else {
          setAcademicYears([{ id: '1', title: '2025 - 2026' }])
        }
      } catch (e) {
        console.warn('Could not fetch academic years for timetable:', e)
        setAcademicYears([{ id: '1', title: '2025 - 2026' }])
      }
    }
    fetchAYs()
  }, [])

  // 2. Fetch Timetable Data from Backend whenever academicYearId or scheduleType changes
  const loadTimetable = async () => {
    if (!selectedAcademicYearId) return
    setLoading(true)
    setError(null)
    try {
      const res = await getTeacherConsoleTimetable(selectedAcademicYearId, scheduleType)
      setTimetableData(res)
    } catch (err: any) {
      console.error('Error fetching teacher console timetable:', err)
      setError(err.message || 'Failed to fetch timetable schedule.')
      setTimetableData(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTimetable()
  }, [selectedAcademicYearId, scheduleType])

  const weeklyWorkload = timetableData?.weekly_workload || timetableData?.weeklyWorkload || '0 Periods'
  const todayPeriods = timetableData?.today_periods || timetableData?.todayPeriods || '0 Periods'
  const classTeacherRole = timetableData?.class_teacher_role || timetableData?.classTeacherRole || 'Subject Teacher'
  const rawPeriodsList: TeacherTimetablePeriod[] = timetableData?.periods || []

  // Helper to parse start time in minutes from midnight for ascending sorting (AM to PM)
  const parseStartMinutes = (timeStr?: string, periodName?: string): number => {
    if (!timeStr && periodName) {
      const numMatch = periodName.match(/\d+/)
      if (numMatch) return parseInt(numMatch[0], 10) * 60
      return 9999
    }
    if (!timeStr) return 9999

    const startPart = timeStr.split('-')[0].trim().toUpperCase()
    const isPM = startPart.includes('PM')
    const isAM = startPart.includes('AM')
    const cleanStr = startPart.replace(/AM|PM/g, '').trim()
    const parts = cleanStr.split(':').map(n => parseInt(n, 10))

    if (parts.length > 0 && !isNaN(parts[0])) {
      let hours = parts[0]
      const minutes = parts.length > 1 && !isNaN(parts[1]) ? parts[1] : 0
      if (isPM && hours < 12) hours += 12
      if (isAM && hours === 12) hours = 0
      return hours * 60 + minutes
    }

    if (periodName) {
      const numMatch = periodName.match(/\d+/)
      if (numMatch) return parseInt(numMatch[0], 10) * 60
    }
    return 9999
  }

  // Sort periods in ascending order (Period 1 -> Period 2 -> ... and AM -> PM)
  const periodsList = [...rawPeriodsList].sort((a, b) => {
    const nameA = a.period_name || a.periodName || ''
    const nameB = b.period_name || b.periodName || ''

    const timeA = parseStartMinutes(a.time_label || a.timeLabel, nameA)
    const timeB = parseStartMinutes(b.time_label || b.timeLabel, nameB)

    if (timeA !== timeB) {
      return timeA - timeB
    }

    const numA = nameA.match(/\d+/) ? parseInt(nameA.match(/\d+/)![0], 10) : null
    const numB = nameB.match(/\d+/) ? parseInt(nameB.match(/\d+/)![0], 10) : null
    if (numA !== null && numB !== null) {
      return numA - numB
    }

    return nameA.localeCompare(nameB)
  })

  // Deduplicate and filter out empty period rows (rows where all days Mon-Sat have no assigned slots)
  const filteredPeriodsList = (() => {
    const periodMap = new Map<string, TeacherTimetablePeriod>()

    periodsList.forEach((period) => {
      const pName = (period.period_name || period.periodName || '').toLowerCase().trim()
      const pTime = (period.time_label || period.timeLabel || '').toLowerCase().trim()
      const key = period.period_id ? String(period.period_id) : `${pName}_${pTime}`

      if (!periodMap.has(key)) {
        periodMap.set(key, period)
      } else {
        const existing = periodMap.get(key)!
        if (period.days) {
          const mergedDays = { ...(existing.days || {}) }
          Object.keys(period.days).forEach((dayKey) => {
            const cell = period.days![dayKey]
            if (cell && !mergedDays[dayKey]) {
              mergedDays[dayKey] = cell
            }
          })
          periodMap.set(key, { ...existing, days: mergedDays })
        }
      }
    })

    const uniquePeriods = Array.from(periodMap.values())

    // Check if there is at least one real assigned subject class slot in the entire timetable
    const hasAnyRealClassesInSchedule = uniquePeriods.some((period) => {
      if (!period.days) return false
      return dayColumns.some((col) => {
        const cell = period.days ? period.days[col.key] : null
        if (!cell) return false
        if (cell.is_break || cell.isBreak) return false
        const sub = cell.subject_name || cell.subjectName
        const cls = cell.class_name || cell.className
        return Boolean(sub || cls)
      })
    })

    // If NO real subject classes are assigned in this timetable, hide all rows and trigger empty state
    if (!hasAnyRealClassesInSchedule) {
      return []
    }

    // Helper to check if a break is a genuine named break (e.g. "Lunch Break", "Interval", "Recess")
    const isGenuineBreak = (name?: string, label?: string) => {
      const text = `${name || ''} ${label || ''}`.toLowerCase().trim()
      if (!text) return false
      if (text.includes('lunch') || text.includes('recess') || text.includes('tea') || text.includes('interval')) {
        return true
      }
      if (text.includes('break') && !text.match(/period\s*\d+/i)) {
        return true
      }
      return false
    }

    // Filter to keep only periods with real assigned classes (or genuine named break periods like Lunch Break)
    return uniquePeriods.filter((period) => {
      const pName = period.period_name || period.periodName || ''

      const hasClassInRow = dayColumns.some((col) => {
        const cell = period.days ? period.days[col.key] : null
        if (!cell) return false
        if (cell.is_break || cell.isBreak) return false
        const sub = cell.subject_name || cell.subjectName
        const cls = cell.class_name || cell.className
        return Boolean(sub || cls)
      })

      if (hasClassInRow) return true

      // If it's marked as break, keep ONLY if it is a genuine named break (e.g., Lunch Break)
      const isBreakFlag = Boolean(period.is_break || period.isBreak)
      if (isBreakFlag && isGenuineBreak(pName)) {
        return true
      }

      return false
    })
  })()

  return (
    <div className="manage-users-container teacher-timetable-page">
      {/* SECTION SELECTOR MODE TABS: My Teacher Timetable vs Class Timetable */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
        <button
          type="button"
          onClick={() => setScheduleType('teacher')}
          style={{
            padding: '10px 20px',
            borderRadius: '10px',
            border: scheduleType === 'teacher' ? 'none' : '1px solid #cbd5e1',
            background: scheduleType === 'teacher' ? '#5F3568' : '#ffffff',
            color: scheduleType === 'teacher' ? '#ffffff' : '#475569',
            fontWeight: 700,
            fontSize: '13.5px',
            cursor: 'pointer',
            boxShadow: scheduleType === 'teacher' ? '0 4px 12px rgba(95, 53, 104, 0.2)' : 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s ease'
          }}
        >
          <UserCheck size={17} />
          <span>My Teacher Timetable</span>
        </button>

        <button
          type="button"
          onClick={() => setScheduleType('class')}
          style={{
            padding: '10px 20px',
            borderRadius: '10px',
            border: scheduleType === 'class' ? 'none' : '1px solid #cbd5e1',
            background: scheduleType === 'class' ? '#5F3568' : '#ffffff',
            color: scheduleType === 'class' ? '#ffffff' : '#475569',
            fontWeight: 700,
            fontSize: '13.5px',
            cursor: 'pointer',
            boxShadow: scheduleType === 'class' ? '0 4px 12px rgba(95, 53, 104, 0.2)' : 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s ease'
          }}
        >
          <Crown size={17} />
          <span>Class Timetable (Class Teacher Mode)</span>
        </button>
      </div>

      {/* ERROR ALERT BOX */}
      {error && (
        <div style={{ 
          padding: '12px 16px', 
          borderRadius: '10px', 
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontSize: '13.5px',
          fontWeight: 600,
          background: '#fee2e2',
          color: '#b91c1c',
          border: '1px solid #fca5a5'
        }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* 3 TOP KPI SUMMARY CARDS (COMPACT SIZE) */}
      <div className="stats-cards-container" style={{ marginBottom: '14px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
        <div className="stat-card" style={{ background: '#ffffff', padding: '14px 18px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(95, 53, 104, 0.1)', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Layers size={18} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600, lineHeight: 1.2 }}>
              {scheduleType === 'teacher' ? 'Weekly Workload' : 'Weekly Class Periods'}
            </span>
            <span style={{ fontSize: '18px', fontWeight: 700, color: '#1e293b', lineHeight: 1.1 }}>
              {weeklyWorkload}
            </span>
          </div>
        </div>

        <div className="stat-card" style={{ background: '#ffffff', padding: '14px 18px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <BookOpen size={18} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600, lineHeight: 1.2 }}>
              Scheduled Today ({currentDayFull})
            </span>
            <span style={{ fontSize: '18px', fontWeight: 700, color: '#10b981', lineHeight: 1.1 }}>
              {todayPeriods}
            </span>
          </div>
        </div>

        <div className="stat-card" style={{ background: '#ffffff', padding: '14px 18px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Crown size={18} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600, lineHeight: 1.2 }}>
              Class Teacher Assignment
            </span>
            <span style={{ fontSize: '16px', fontWeight: 700, color: '#5F3568', lineHeight: 1.1 }}>
              {classTeacherRole}
            </span>
          </div>
        </div>
      </div>

      {/* SINGLE ROW TOOLBAR & CONTROLS */}
      <div className="manage-users-header" style={{ margin: '0 0 14px' }}>
        {scheduleType === 'teacher' ? (
          <div className="manage-users-actions" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', flexWrap: 'nowrap', gap: '16px' }}>
            <div className="modern-tabs-bg" style={{ background: '#f1f5f9', padding: '4px', borderRadius: '10px', display: 'flex', gap: '4px' }}>
              <button 
                type="button"
                className={`modern-tab ${activeTab === 'weekly' ? 'active' : ''}`}
                onClick={() => setActiveTab('weekly')}
                style={{
                  padding: '8px 18px',
                  borderRadius: '8px',
                  border: 'none',
                  background: activeTab === 'weekly' ? '#5F3568' : 'transparent',
                  color: activeTab === 'weekly' ? '#ffffff' : '#64748b',
                  fontWeight: 600,
                  fontSize: '13.5px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                Weekly Schedule View
              </button>
              <button 
                type="button"
                className={`modern-tab ${activeTab === 'daily' ? 'active' : ''}`}
                onClick={() => setActiveTab('daily')}
                style={{
                  padding: '8px 18px',
                  borderRadius: '8px',
                  border: 'none',
                  background: activeTab === 'daily' ? '#5F3568' : 'transparent',
                  color: activeTab === 'daily' ? '#ffffff' : '#64748b',
                  fontWeight: 600,
                  fontSize: '13.5px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                Daily Timeline View
              </button>
            </div>

            <div className="academic-filter-wrapper" style={{ marginLeft: 'auto' }}>
              <Filter size={16} className="filter-icon" />
              <select 
                value={selectedAcademicYearId}
                onChange={(e) => setSelectedAcademicYearId(e.target.value)}
                className="academic-filter-select"
              >
                {academicYears.map(ay => (
                  <option key={ay.id} value={ay.id}>{ay.title}</option>
                ))}
              </select>
            </div>
          </div>
        ) : (
          <div className="manage-users-actions" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', flexWrap: 'nowrap', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(95,53,104,0.1)', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CalendarDays size={18} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>
                  {classTeacherRole} — Weekly Timetable
                </h3>
                <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 500 }}>
                  Showing complete class timetable schedule
                </span>
              </div>
            </div>

            <div className="academic-filter-wrapper" style={{ marginLeft: 'auto' }}>
              <Filter size={16} className="filter-icon" />
              <select 
                value={selectedAcademicYearId}
                onChange={(e) => setSelectedAcademicYearId(e.target.value)}
                className="academic-filter-select"
              >
                {academicYears.map(ay => (
                  <option key={ay.id} value={ay.id}>{ay.title}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* RENDER VIEW: Weekly Table Grid vs Daily Timeline */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '64px', background: '#fff', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
          <Loader2 size={36} style={{ animation: 'spin 1s linear infinite', color: '#5F3568', marginBottom: '14px' }} />
          <p style={{ margin: 0, color: '#64748b', fontSize: '14px', fontWeight: 500 }}>Loading live timetable schedule from database...</p>
        </div>
      ) : filteredPeriodsList.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '56px 24px', background: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
          <CalendarDays size={36} style={{ color: '#5F3568', marginBottom: '12px', opacity: 0.8 }} />
          <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>
            No Timetable Schedule Available
          </h3>
          <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b' }}>
            No scheduled classes or time periods were found for this academic year ({scheduleType === 'teacher' ? 'My Teacher Timetable' : classTeacherRole}).
          </p>
        </div>
      ) : (scheduleType === 'class' || activeTab === 'weekly') ? (
        <div className="timetable-wrapper" style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflowX: 'auto', marginTop: '0px' }}>
          <table className="image-table" style={{ width: '100%', minWidth: '950px', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#5F3568', color: '#ffffff' }}>
                <th className="th-time" style={{ textAlign: 'left', padding: '14px 18px', fontSize: '13.5px', fontWeight: 700, width: '180px' }}>
                  Period / Time
                </th>
                {dayColumns.map(col => {
                  const isActive = col.key === currentDayKey
                  return (
                    <th key={col.key} style={{ padding: '14px 12px', textAlign: 'center', fontSize: '13.5px', fontWeight: isActive ? 700 : 600, background: isActive ? 'rgba(255,255,255,0.15)' : 'transparent' }}>
                      {col.key} {isActive && <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#f472b6', display: 'inline-block', marginLeft: '4px' }} />}
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {filteredPeriodsList.map((period, pIdx) => {
                const isBreakPeriod = Boolean(period.is_break || period.isBreak)
                const pName = period.period_name || period.periodName || `Period ${pIdx + 1}`
                const pTime = period.time_label || period.timeLabel || 'Scheduled Time'

                return (
                  <tr key={period.period_id || period.periodId || pIdx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td className="time-col" style={{ padding: '12px 18px', textAlign: 'left', background: '#f8fafc', borderRight: '1px solid #e2e8f0' }}>
                      <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '13.5px' }}>{pName}</div>
                      <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{pTime}</div>
                    </td>

                    {isBreakPeriod ? (
                      dayColumns.map(col => (
                        <td key={`${col.key}-break`} style={{ padding: '8px', background: '#f5f3ff', textAlign: 'center', borderRight: '1px solid #e2e8f0' }}>
                          <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#8c6a9e', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                            {pName}
                          </span>
                        </td>
                      ))
                    ) : (
                      dayColumns.map(col => {
                        const cell: TeacherTimetableCell | null | undefined = period.days ? period.days[col.key] : null
                        if (!cell) {
                          return <td key={`${col.key}-${pIdx}`} style={{ padding: '8px', textAlign: 'center', color: '#cbd5e1', borderRight: '1px solid #f1f5f9', fontSize: '13px' }}>—</td>
                        }

                        if (cell.is_break || cell.isBreak) {
                          return (
                            <td key={`${col.key}-${pIdx}`} style={{ padding: '8px', background: '#f5f3ff', textAlign: 'center', borderRight: '1px solid #e2e8f0' }}>
                              <span style={{ fontSize: '12px', fontWeight: 600, color: '#8c6a9e', textTransform: 'uppercase' }}>
                                {cell.label || 'BREAK'}
                              </span>
                            </td>
                          )
                        }

                        const clsName = cell.class_name || cell.className || 'Class'
                        const subName = cell.subject_name || cell.subjectName || 'Subject'
                        const tchName = cell.teacher_name || cell.teacherName || ''
                        const isCtr = Boolean(cell.is_class_teacher_role || cell.isClassTeacherRole)

                        // Show Crown Badge ONLY if isCtr is true AND slot is assigned to the logged-in teacher
                        const isLoggedUser = isLoggedTeacherSlot(tchName)
                        const showCrown = isCtr && (scheduleType === 'teacher' || isLoggedUser)
                        const subjectStyle = getSubjectCardStyle(subName)

                        return (
                          <td key={`${col.key}-${pIdx}`} style={{ padding: '6px', borderRight: '1px solid #f1f5f9', verticalAlign: 'middle' }}>
                            <div style={{
                              padding: '10px 8px',
                              borderRadius: '8px',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px',
                              minHeight: '62px',
                              position: 'relative',
                              boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                              transition: 'all 0.2s ease',
                              ...subjectStyle
                            }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 700, fontSize: '13px' }}>
                                {scheduleType === 'teacher' ? clsName : subName}
                                {showCrown && (
                                  <span title="Class Teacher Role" style={{ background: '#5F3568', color: '#fff', padding: '1px 5px', borderRadius: '6px', fontSize: '10px', display: 'inline-flex', alignItems: 'center' }}>
                                    <Crown size={10} />
                                  </span>
                                )}
                              </div>
                              <div style={{ fontSize: '11.5px', fontWeight: 600, opacity: 0.9 }}>
                                {scheduleType === 'teacher' ? subName : (tchName || subName)}
                              </div>
                            </div>
                          </td>
                        )
                      })
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* TAB 2: DAILY TIMELINE VIEW (Teacher Timetable mode only) */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '0px' }}>
          {/* Banner */}
          <div className="daily-overview-banner" style={{ background: 'linear-gradient(135deg, #5F3568, #3b1b42)', borderRadius: '16px', padding: '24px 32px', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h2 style={{ margin: '0 0 4px', fontSize: '20px', fontWeight: 700, color: '#ffffff' }}>
                Your Daily Schedule ({currentDayFull})
              </h2>
              <p style={{ margin: 0, fontSize: '13.5px', opacity: 0.85, color: '#ffffff' }}>
                You have {todayPeriods} assigned for today in the selected Academic Year.
              </p>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.15)', padding: '10px 18px', borderRadius: '12px', textAlign: 'center' }}>
              <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700 }}>Today</span>
              <div style={{ fontSize: '22px', fontWeight: 800 }}>{currentDayKey}</div>
            </div>
          </div>

          {/* Timeline Events */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {filteredPeriodsList.map((period, pIdx) => {
              const isBreakPeriod = Boolean(period.is_break || period.isBreak)
              const pName = period.period_name || period.periodName || `Period ${pIdx + 1}`
              const pTime = period.time_label || period.timeLabel || ''
              const cell: TeacherTimetableCell | null | undefined = period.days ? period.days[currentDayKey] : null

              if (isBreakPeriod || (cell && (cell.is_break || cell.isBreak))) {
                return (
                  <div key={period.period_id || period.periodId || pIdx} style={{ display: 'flex', alignItems: 'center', gap: '16px', background: '#f5f3ff', padding: '12px 18px', borderRadius: '10px', border: '1px dashed #d8b4fe' }}>
                    <Clock size={16} style={{ color: '#8c6a9e' }} />
                    <span style={{ fontWeight: 700, color: '#8c6a9e', fontSize: '13.5px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      {cell?.label || pName} ({pTime})
                    </span>
                  </div>
                )
              }

              const clsName = cell?.class_name || cell?.className
              const subName = cell?.subject_name || cell?.subjectName
              const tchName = cell?.teacher_name || cell?.teacherName
              const isCtr = Boolean(cell?.is_class_teacher_role || cell?.isClassTeacherRole)
              
              const isLoggedUser = isLoggedTeacherSlot(tchName)
              const showCrown = isCtr && (scheduleType === 'teacher' || isLoggedUser)
              const subjectStyle = getSubjectCardStyle(subName)

              return (
                <div key={period.period_id || period.periodId || pIdx} style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  {/* Time Block */}
                  <div style={{ width: '160px', background: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #e2e8f0', textAlign: 'center', flexShrink: 0 }}>
                    <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '13.5px' }}>{pName}</div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{pTime}</div>
                  </div>

                  {/* Card Block */}
                  <div style={{ flex: 1 }}>
                    {cell ? (
                      <div style={{
                        padding: '14px 20px',
                        borderRadius: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                        ...subjectStyle
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                          <span style={{ fontWeight: 700, fontSize: '14.5px' }}>{clsName}</span>
                          {showCrown && (
                            <span style={{ background: '#5F3568', color: '#fff', fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '10px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              <Crown size={12} /> Class Teacher
                            </span>
                          )}
                          <span style={{ fontSize: '14px', fontWeight: 600 }}>
                            — {subName} {tchName ? `(${tchName})` : ''}
                          </span>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '13px' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                            <MapPin size={14} style={{ color: subjectStyle.color }} /> Classroom
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div style={{ padding: '14px 20px', background: '#f8fafc', borderRadius: '10px', border: '1px dashed #cbd5e1', color: '#94a3b8', fontSize: '13px', fontWeight: 500 }}>
                        Free Period — No class scheduled
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
