import { useState, useEffect } from 'react'
import { Clock, User, ChevronRight } from 'lucide-react'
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
  if (lower.includes('sci') || lower.includes('bio') || lower.includes('phy') || lower.includes('chem')) return 'theme-science'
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

  // Load active student
  const activeStudentStr = localStorage.getItem('activeStudent')
  const activeStudent = activeStudentStr ? JSON.parse(activeStudentStr) : { name: 'Arjun Kumar', id: 10 }
  const studentId = activeStudent.id || activeStudent.studentId || 10

  // Fetch Parent Timetable from API: GET /api/v1/parent/timetable?studentId=...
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

  const currentDay = new Date().toLocaleDateString('en-US', { weekday: 'long' })
  const validDay = days.includes(currentDay) ? currentDay : 'Monday'

  // Prepare periods to render (API periods sorted by sequence_order, or fallback defaultPeriods)
  const renderPeriods: RenderPeriodItem[] = timetableData?.periods && timetableData.periods.length > 0
    ? [...timetableData.periods].sort((a, b) => a.sequence_order - b.sequence_order).map(p => ({
        id: `period_${p.period_id}`,
        period_id: p.period_id,
        name: p.period_name,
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

  return (
    <div className="parent-timetable-container">
      {/* Top Header info */}
      {timetableData?.class_name && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', padding: '12px 20px', background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#0f172a' }}>
              {timetableData.class_name} {timetableData.section_name ? `- Section ${timetableData.section_name}` : ''} Timetable
            </h3>
            <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#64748b' }}>
              Official class schedule for student: <strong>{activeStudent.name}</strong>
            </p>
          </div>
        </div>
      )}

      {/* Legend & Tabs */}
      <div className="timetable-top-bar">
        <div className="modern-tabs-bg">
          <button 
            className={`modern-tab ${activeTab === 'weekly' ? 'active' : ''}`}
            onClick={() => setActiveTab('weekly')}
          >
            Weekly View
          </button>
          <button 
            className={`modern-tab ${activeTab === 'daily' ? 'active' : ''}`}
            onClick={() => setActiveTab('daily')}
          >
            Daily View
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
          Loading timetable schedule...
        </div>
      ) : error && (!renderPeriods || renderPeriods.length === 0) ? (
        <div style={{ padding: '40px', textAlign: 'center', color: '#ef4444' }}>
          {error}
        </div>
      ) : activeTab === 'weekly' ? (
        <div className="timetable-wrapper">
          <table className="image-table">
            <thead>
              <tr>
                <th className="th-time">Period / Time</th>
                {days.map(day => {
                  const shortDay = day.substring(0, 3)
                  const isActive = day === validDay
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
                      // Search in period.days using uppercase or exact day key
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
        /* Daily View Banner & Timeline Layout */
        <div className="premium-daily-container">
          <div className="daily-overview-banner">
            <div className="banner-content">
              <div className="date-badge">
                <span className="day-name">{validDay}</span>
                <span className="date-number">{new Date().getDate()}</span>
              </div>
              <div className="banner-text">
                <h2>{activeStudent.name}'s Schedule</h2>
                <p>Today is {validDay}. Overview of scheduled periods and timings.</p>
              </div>
            </div>
          </div>
          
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

              const dayUpper = validDay.toUpperCase()
              const daySlot = period.days[dayUpper] || period.days[validDay]
              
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
        </div>
      )}
    </div>
  )
}
