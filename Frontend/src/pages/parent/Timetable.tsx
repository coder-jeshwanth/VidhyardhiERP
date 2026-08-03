import { useState, useEffect, useMemo } from 'react'
import { Clock, User, ChevronRight, BookOpen, AlertCircle, X } from 'lucide-react'
import '../styles/Timetable.css'
import { getParentTimetable } from '../../utils/timetable'

interface DaySlot {
  slot_id?: number
  class_section_subject_id?: number
  subject_id?: number
  subject_name?: string
  teacher_id?: number | null
  teacher_name?: string | null
}

interface ApiPeriodItem {
  period_id: number
  period_name: string
  start_time: string
  end_time: string
  is_break: boolean
  sequence_order: number
  days?: Record<string, DaySlot>
}

interface ApiTimetableData {
  class_id?: number
  class_name?: string
  section_id?: number | null
  section_name?: string | null
  periods?: ApiPeriodItem[]
}

interface RenderPeriodItem {
  id: string
  period_id: number
  name: string
  time: string
  isBreak: boolean
  days: Record<string, DaySlot>
}

// Fallback 12 Periods configuration matching exact user requested timings
const defaultPeriods = [
  { id: 'p1', time: '09:15 AM - 09:55 AM', name: 'Period 1' },
  { id: 'p2', time: '09:55 AM - 10:35 AM', name: 'Period 2' },
  { id: 'snacks', time: '10:35 AM - 10:45 AM', name: 'Snacks Break', isBreak: true },
  { id: 'p3', time: '10:45 AM - 11:25 AM', name: 'Period 3' },
  { id: 'p4', time: '11:25 AM - 12:05 PM', name: 'Period 4' },
  { id: 'p5', time: '12:05 PM - 12:45 PM', name: 'Period 5' },
  { id: 'lunch', time: '12:45 PM - 01:15 PM', name: 'Lunch Break', isBreak: true },
  { id: 'p6', time: '01:15 PM - 01:55 PM', name: 'Period 6' },
  { id: 'p7', time: '01:55 PM - 02:35 PM', name: 'Period 7' },
  { id: 'p8', time: '02:35 PM - 03:15 PM', name: 'Period 8' },
  { id: 'p9', time: '03:15 PM - 03:55 PM', name: 'Period 9' },
  { id: 'activity', time: '03:55 PM - 04:30 PM', name: 'Activity' }
]

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const getSubjectTheme = (subjectName: string = ''): string => {
  const lower = subjectName.toLowerCase()
  if (lower.includes('math')) return 'theme-math'
  if (lower.includes('sci') || lower.includes('bio') || lower.includes('phy') || lower.includes('chem') || lower.includes('evs')) return 'theme-science'
  if (lower.includes('eng')) return 'theme-english'
  if (lower.includes('soc') || lower.includes('his') || lower.includes('geo')) return 'theme-social'
  if (lower.includes('hin') || lower.includes('tel') || lower.includes('tam') || lower.includes('kan') || lower.includes('lan')) return 'theme-hindi'
  return 'theme-science'
}

const formatTimeStr = (timeStr?: string): string => {
  if (!timeStr) return ''
  const parts = timeStr.split(':')
  if (parts.length < 2) return timeStr
  let h = parseInt(parts[0], 10)
  const m = parts[1]
  const ampm = h >= 12 ? 'PM' : 'AM'
  h = h % 12
  if (h === 0) h = 12
  const hStr = h < 10 ? `0${h}` : `${h}`
  return `${hStr}:${m} ${ampm}`
}

export default function ParentTimetable() {
  const [activeTab, setActiveTab] = useState<'weekly' | 'daily'>('weekly')
  const [timetableData, setTimetableData] = useState<ApiTimetableData | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [showTeachersModal, setShowTeachersModal] = useState<boolean>(false)

  // Load active student
  const activeStudentStr = localStorage.getItem('activeStudent')
  const activeStudent = activeStudentStr ? JSON.parse(activeStudentStr) : { name: 'Arjun Kumar', id: 10 }
  const studentId = activeStudent.id || activeStudent.studentId || 10

  // Fetch Parent Timetable from API
  useEffect(() => {
    const fetchTimetable = async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await getParentTimetable(studentId)
        const d = res.data || res.message || res
        if (d && typeof d === 'object') {
          setTimetableData(d)
        }
      } catch (err: any) {
        console.error('Error fetching parent timetable API:', err)
        setError(err.message || 'Failed to fetch timetable')
      } finally {
        setLoading(false)
      }
    }
    fetchTimetable()
  }, [studentId])

  const rawWeekday = new Date().toLocaleDateString('en-US', { weekday: 'long' })
  const [selectedDailyDay, setSelectedDailyDay] = useState<string>(rawWeekday)

  // Helper to parse time string to total minutes from midnight for robust chronological sorting
  const timeToMinutes = (timeStr: string | null | undefined): number => {
    if (!timeStr) return 0
    const parts = String(timeStr).split(':')
    const hours = parseInt(parts[0] || '0', 10)
    const minutes = parseInt(parts[1] || '0', 10)
    return hours * 60 + minutes
  }

  // Prepare periods to render (sorted chronologically by start_time, exactly matching admin/teacher views)
  const renderPeriods: RenderPeriodItem[] = timetableData?.periods && timetableData.periods.length > 0
    ? [...timetableData.periods]
        .sort((a, b) => {
          const minsA = timeToMinutes(a.start_time)
          const minsB = timeToMinutes(b.start_time)
          if (minsA !== minsB) {
            return minsA - minsB
          }
          return (a.sequence_order || a.period_id || 0) - (b.sequence_order || b.period_id || 0)
        })
        .map(p => ({
          id: `period_${p.period_id}`,
          period_id: p.period_id,
          name: p.period_name,
          start_time: p.start_time,
          end_time: p.end_time,
          time: `${formatTimeStr(p.start_time)} - ${formatTimeStr(p.end_time)}`,
          isBreak: Boolean(p.is_break),
          days: (p.days || {}) as Record<string, DaySlot>
        }))
    : defaultPeriods.map(p => ({
        id: p.id,
        period_id: 0,
        name: p.name,
        time: p.time,
        isBreak: Boolean(p.isBreak),
        days: {} as Record<string, DaySlot>
      }))

  // Dynamic Daily KPI Metrics Calculation based on selected day / current time
  const dynamicMetrics = useMemo(() => {
    if (selectedDailyDay === 'Sunday') {
      return {
        todayClasses: 0,
        totalPeriods: 0,
        subjectsToday: [],
        teachersToday: [],
        teacherDisplay: 'Sunday Holiday',
        firstClass: 'No Classes',
        statusText: 'Sunday Holiday',
        scheduledSlots: []
      }
    }

    const dayUpper = selectedDailyDay.toUpperCase()
    const scheduledSlots: { periodName: string; time: string; subjectName: string; teacherName: string }[] = []
    let totalAcademicToday = 0

    renderPeriods.forEach(p => {
      if (!p.isBreak) {
        totalAcademicToday++
        const daySlot = p.days[dayUpper] || p.days[selectedDailyDay]
        if (daySlot?.subject_name) {
          scheduledSlots.push({
            periodName: p.name,
            time: p.time,
            subjectName: daySlot.subject_name,
            teacherName: daySlot.teacher_name || 'Subject Teacher'
          })
        }
      }
    })

    const uniqueSubjectsToday = Array.from(new Set(scheduledSlots.map(s => s.subjectName)))
    const uniqueTeachersToday = Array.from(new Set(scheduledSlots.map(s => s.teacherName).filter(t => t && t !== 'Subject Teacher')))
    const firstClassStr = scheduledSlots.length > 0 ? `${scheduledSlots[0].subjectName} (${scheduledSlots[0].time.split(' - ')[0]})` : 'None Scheduled'
    
    // Primary teacher or list of teachers scheduled
    const teacherDisplay = uniqueTeachersToday.length > 0 
      ? uniqueTeachersToday.join(', ')
      : scheduledSlots.length > 0 ? scheduledSlots[0].teacherName : 'Not Assigned'

    return {
      todayClasses: scheduledSlots.length,
      totalPeriods: totalAcademicToday,
      subjectsToday: uniqueSubjectsToday,
      teachersToday: uniqueTeachersToday,
      teacherDisplay,
      firstClass: firstClassStr,
      scheduledSlots
    }
  }, [renderPeriods, selectedDailyDay])

  return (
    <div className="parent-timetable-container">
      
      {/* ── Dynamic Daily KPI Cards Row (Real-time Day Schedule Snapshot) ── */}
      <div className="asgn-kpi-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' }}>
        
        {/* KPI Card 1: Dynamic Today's Class Count & Selected Day Status */}
        <div className="asgn-kpi-card">
          <div className="asgn-kpi-icon asgn-kpi-purple">
            <BookOpen size={22} />
          </div>
          <div className="asgn-kpi-info">
            <span className="asgn-kpi-label">{selectedDailyDay}'s Classes</span>
            <span className="asgn-kpi-value">
              {dynamicMetrics.todayClasses} <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Scheduled ({timetableData?.class_name || 'Class'})</span>
            </span>
          </div>
        </div>

        {/* KPI Card 2: Teachers List (Display 2-3 teachers + '...' click to open modal) */}
        <div 
          className="asgn-kpi-card" 
          onClick={() => setShowTeachersModal(true)}
          style={{ cursor: 'pointer', transition: 'all 0.2s ease', position: 'relative' }}
          title="Click to view all teachers scheduled for today"
        >
          <div className="asgn-kpi-icon asgn-kpi-orange">
            <User size={22} />
          </div>
          <div className="asgn-kpi-info" style={{ width: '100%', minWidth: 0 }}>
            <span className="asgn-kpi-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Teachers List</span>
              <span style={{ fontSize: '11px', color: '#5F3568', fontWeight: 700, backgroundColor: '#F3E8FF', padding: '1px 7px', borderRadius: '10px' }}>
                {dynamicMetrics.teachersToday.length} Teachers
              </span>
            </span>
            <div className="asgn-kpi-value" style={{ fontSize: '14.5px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px', color: '#0F172A' }}>
              <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                {dynamicMetrics.teachersToday.length > 0
                  ? dynamicMetrics.teachersToday.slice(0, 2).join(', ')
                  : 'Subject Teachers'}
              </span>
              {dynamicMetrics.teachersToday.length > 2 && (
                <span style={{ backgroundColor: '#FAF5FF', color: '#5F3568', padding: '2px 8px', borderRadius: '6px', border: '1px solid #D8B4FE', fontSize: '13px', fontWeight: 800, flexShrink: 0 }}>
                  ...
                </span>
              )}
            </div>
          </div>
        </div>

        {/* KPI Card 3: Morning Starter Class */}
        <div className="asgn-kpi-card">
          <div className="asgn-kpi-icon asgn-kpi-green">
            <Clock size={22} />
          </div>
          <div className="asgn-kpi-info">
            <span className="asgn-kpi-label">Opening Class</span>
            <span className="asgn-kpi-value" style={{ fontSize: '16px' }}>
              {dynamicMetrics.firstClass}
            </span>
          </div>
        </div>

      </div>

      {/* View Mode Bar */}
      <div className="timetable-top-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#0f172a' }}>
            Timetable Schedule
          </h3>
          <span style={{ fontSize: '12px', color: '#64748b', background: '#f1f5f9', padding: '2px 10px', borderRadius: '12px', fontWeight: 600 }}>
            {activeStudent.name}
          </span>
        </div>

        <div className="modern-tabs-bg">
          <button 
            className={`modern-tab ${activeTab === 'weekly' ? 'active' : ''}`}
            onClick={() => setActiveTab('weekly')}
          >
            Weekly Grid View
          </button>
          <button 
            className={`modern-tab ${activeTab === 'daily' ? 'active' : ''}`}
            onClick={() => setActiveTab('daily')}
          >
            Daily Timeline View
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
          <div className="assignments-loading-state">
            <div className="assignments-shimmer" style={{ width: '100%', height: '40px', borderRadius: '8px' }} />
            <div className="assignments-shimmer" style={{ width: '100%', height: '200px', borderRadius: '12px', marginTop: '12px' }} />
          </div>
        </div>
      ) : error && (!renderPeriods || renderPeriods.length === 0) ? (
        <div className="assignments-error-state">
          <AlertCircle size={32} className="error-icon" />
          <p>{error}</p>
        </div>
      ) : activeTab === 'weekly' ? (
        /* ── Weekly View Grid ── */
        <div className="timetable-wrapper">
          <table className="image-table">
            <thead>
              <tr>
                <th className="th-time">Period / Time</th>
                {days.map(day => {
                  const shortDay = day.substring(0, 3)
                  const isActive = day === rawWeekday
                  return (
                    <th key={day} className={isActive ? 'active-day-header' : ''}>
                      {shortDay} {isActive && <span className="active-dot"></span>}
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {renderPeriods.map(period => (
                <tr key={period.id}>
                  <td className="time-col">
                    <div className="period-title">{period.name}</div>
                    <div className="period-time">{period.time}</div>
                  </td>
                  
                  {period.isBreak ? (
                    days.map(d => (
                      <td key={`${d}-${period.id}`} className="break-cell">
                        <span className="break-text">{period.name}</span>
                      </td>
                    ))
                  ) : (
                    days.map(day => {
                      const dayUpper = day.toUpperCase()
                      const daySlot = period.days[dayUpper] || period.days[day]
                      if (!daySlot || !daySlot.subject_name) {
                        return <td key={`${day}-${period.id}`} className="empty-cell">—</td>
                      }
                      
                      const theme = getSubjectTheme(daySlot.subject_name)
                      return (
                        <td key={`${day}-${period.id}`} className="session-td">
                          <div className={`session-block ${theme}`}>
                            <div className="session-subj">{daySlot.subject_name}</div>
                            <div className="session-teacher">{daySlot.teacher_name || 'Teacher'}</div>
                          </div>
                        </td>
                      )
                    })
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* ── Daily Timeline View ── */
        <div className="premium-daily-container">
          {/* Day Selection Pills */}
          <div className="day-pills-row" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', overflowX: 'auto', paddingBottom: '6px' }}>
            {['Sunday', ...days].map(dayName => {
              const isToday = dayName === rawWeekday
              const isSelected = dayName === selectedDailyDay
              return (
                <button
                  key={dayName}
                  onClick={() => setSelectedDailyDay(dayName)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: isSelected ? '1px solid #5F3568' : '1px solid #e2e8f0',
                    background: isSelected ? '#5F3568' : '#ffffff',
                    color: isSelected ? '#ffffff' : '#475569',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    whiteSpace: 'nowrap',
                    boxShadow: isSelected ? '0 4px 12px rgba(95, 53, 104, 0.2)' : '0 1px 2px rgba(0,0,0,0.03)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {dayName}
                  {isToday && (
                    <span style={{
                      fontSize: '9.5px',
                      fontWeight: 800,
                      padding: '2px 6px',
                      borderRadius: '10px',
                      background: isSelected ? 'rgba(255,255,255,0.25)' : '#e0e7ff',
                      color: isSelected ? '#ffffff' : '#3730a3'
                    }}>
                      Today
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {/* Daily Header Banner */}
          <div className="daily-overview-banner">
            <div className="banner-content">
              <div className="date-badge">
                <span className="day-name">{selectedDailyDay.substring(0, 3)}</span>
                <span className="date-number">{new Date().getDate()}</span>
              </div>
              <div className="banner-text">
                <h2>{activeStudent.name}'s Schedule</h2>
                <p>
                  {selectedDailyDay === 'Sunday'
                    ? 'Sunday is a weekly holiday. No classes scheduled.'
                    : `Viewing timeline schedule for ${selectedDailyDay}${selectedDailyDay === rawWeekday ? ' (Today)' : ''}.`}
                </p>
              </div>
            </div>
          </div>

          {/* Sunday Holiday Screen vs Periods Timeline */}
          {selectedDailyDay === 'Sunday' ? (
            <div style={{
              background: '#ffffff',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
              padding: '48px 24px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '14px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.03)'
            }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: '#fef3c7',
                color: '#d97706',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '28px'
              }}>
                ☀️
              </div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>Sunday Holiday</h3>
              <p style={{ margin: 0, fontSize: '13px', color: '#64748b', maxWidth: '380px', lineHeight: 1.5 }}>
                There are no academic classes scheduled on Sunday. Enjoy your holiday!
              </p>
            </div>
          ) : (
            <div className="premium-timeline">
              {renderPeriods.map((period) => {
                if (period.isBreak) {
                  return (
                    <div key={period.id} className="timeline-event">
                      <div className="timeline-time-block">
                        <span className="time-primary">{period.time.split(' - ')[0]}</span>
                        <span className="time-secondary">{period.time.split(' - ')[1]}</span>
                      </div>
                      <div className="timeline-content-block break-content-block">
                        <span>{period.name}</span>
                      </div>
                    </div>
                  )
                }

                const dayUpper = selectedDailyDay.toUpperCase()
                const daySlot = period.days[dayUpper] || period.days[selectedDailyDay]
                
                return (
                  <div key={period.id} className="timeline-event">
                    <div className="timeline-time-block">
                      <span className="time-primary">{period.time.split(' - ')[0]}</span>
                      <span className="time-secondary">{period.time.split(' - ')[1]}</span>
                    </div>
                    <div className="timeline-content-block">
                      {daySlot && daySlot.subject_name ? (
                        <div className={`timeline-class-card ${getSubjectTheme(daySlot.subject_name)}`}>
                          <div className="card-main-info">
                            <span className="class-pill">{period.name}</span>
                            <h3 className="subject-name">{daySlot.subject_name}</h3>
                          </div>
                          <div className="card-meta">
                            <div className="meta-item">
                              <Clock size={14} /> {period.time}
                            </div>
                            <div className="meta-item">
                              <User size={14} /> {daySlot.teacher_name || 'Subject Teacher'}
                            </div>
                          </div>
                          <ChevronRight className="card-arrow" size={20} />
                        </div>
                      ) : (
                        <div className="timeline-free-card">
                          <div className="free-text">No Class</div>
                          <div className="free-subtext">No class scheduled for this period</div>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ── TEACHERS LIST DETAILED MODAL ── */}
      {showTeachersModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }} onClick={() => setShowTeachersModal(false)}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', maxWidth: '540px', width: '100%', border: '1px solid #E2E8F0', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
            
            <div style={{ padding: '20px 24px', backgroundColor: '#FAF5FF', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: '#F3E8FF', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <User size={20} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>
                    {selectedDailyDay}'s Faculty Roster
                  </h3>
                  <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>
                    Subject teachers taking classes today ({timetableData?.class_name || 'Class'})
                  </span>
                </div>
              </div>
              <button onClick={() => setShowTeachersModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', padding: '4px' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '20px 24px', maxHeight: '450px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {dynamicMetrics.scheduledSlots.length === 0 ? (
                <div style={{ padding: '30px 10px', textAlign: 'center', color: '#94A3B8', fontSize: '13px' }}>
                  No teachers scheduled for {selectedDailyDay}.
                </div>
              ) : (
                dynamicMetrics.scheduledSlots.map((slot, index) => (
                  <div 
                    key={index}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      borderRadius: '12px',
                      backgroundColor: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      gap: '12px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#E0E7FF', color: '#4338CA', fontSize: '12px', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {index + 1}
                      </div>
                      <div>
                        <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                          {slot.teacherName}
                        </h4>
                        <span style={{ fontSize: '12px', color: '#5F3568', fontWeight: 600 }}>
                          {slot.subjectName}
                        </span>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#475569', backgroundColor: '#FFFFFF', padding: '3px 9px', borderRadius: '8px', border: '1px solid #CBD5E1' }}>
                        {slot.periodName} ({slot.time.split(' - ')[0]})
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div style={{ padding: '14px 24px', borderTop: '1px solid #E2E8F0', backgroundColor: '#FAFAFA', display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setShowTeachersModal(false)}
                style={{ padding: '8px 18px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', color: '#334155', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
              >
                Close Roster
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  )
}
