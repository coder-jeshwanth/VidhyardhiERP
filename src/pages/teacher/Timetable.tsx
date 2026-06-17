import { useState } from 'react'
import { Calendar, Clock, MapPin, BookOpen, ChevronRight } from 'lucide-react'
import '../../styles/teacher/Timetable.css'

const classColors: Record<string, string> = {
  '6-A': 'theme-6a',
  '7-B': 'theme-7b',
  '8-A': 'theme-8a',
  '9-C': 'theme-9c',
}

const periods = [
  { id: 'p1', time: '9:00-9:45 AM', name: 'Period 1' },
  { id: 'p2', time: '9:45-10:30 AM', name: 'Period 2' },
  { id: 'break1', time: '10:30-10:45 AM', name: 'Break', isBreak: true },
  { id: 'p3', time: '10:45-11:30 AM', name: 'Period 3' },
  { id: 'p4', time: '11:30-12:15 PM', name: 'Period 4' },
  { id: 'lunch', time: '12:15-1:00 PM', name: 'Lunch', isBreak: true },
  { id: 'p5', time: '1:00-1:45 PM', name: 'Period 5' },
  { id: 'p6', time: '1:45-2:30 PM', name: 'Period 6' },
  { id: 'p7', time: '2:30-3:15 PM', name: 'Period 7' }
]

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

// Replicating the exact schedule from the image
const scheduleData: Record<string, Record<string, { class: string, subject: string, room: string } | null>> = {
  'Monday': {
    'p1': { class: '6-A', subject: 'Mathematics', room: 'Room 101' },
    'p2': { class: '7-B', subject: 'Mathematics', room: 'Room 104' },
    'p3': { class: '8-A', subject: 'Mathematics', room: 'Room 205' },
    'p4': null,
    'p5': { class: '9-C', subject: 'Mathematics', room: 'Room 302' },
    'p6': null,
    'p7': null
  },
  'Tuesday': {
    'p1': { class: '8-A', subject: 'Mathematics', room: 'Room 205' },
    'p2': { class: '9-C', subject: 'Mathematics', room: 'Room 302' },
    'p3': { class: '6-A', subject: 'Mathematics', room: 'Room 101' },
    'p4': null,
    'p5': { class: '7-B', subject: 'Mathematics', room: 'Room 104' },
    'p6': null,
    'p7': null
  },
  'Wednesday': {
    'p1': null,
    'p2': { class: '6-A', subject: 'Mathematics', room: 'Room 101' },
    'p3': { class: '7-B', subject: 'Mathematics', room: 'Room 104' },
    'p4': null,
    'p5': { class: '8-A', subject: 'Mathematics', room: 'Room 205' },
    'p6': { class: '9-C', subject: 'Mathematics', room: 'Room 302' },
    'p7': null
  },
  'Thursday': {
    'p1': { class: '7-B', subject: 'Mathematics', room: 'Room 104' },
    'p2': null,
    'p3': { class: '9-C', subject: 'Mathematics', room: 'Room 302' },
    'p4': { class: '8-A', subject: 'Mathematics', room: 'Room 205' },
    'p5': null,
    'p6': { class: '6-A', subject: 'Mathematics', room: 'Room 101' },
    'p7': null
  },
  'Friday': {
    'p1': { class: '9-C', subject: 'Mathematics', room: 'Room 302' },
    'p2': { class: '6-A', subject: 'Mathematics', room: 'Room 101' },
    'p3': null,
    'p4': null,
    'p5': { class: '7-B', subject: 'Mathematics', room: 'Room 104' },
    'p6': { class: '8-A', subject: 'Mathematics', room: 'Room 205' },
    'p7': null
  },
  'Saturday': {
    'p1': { class: '6-A', subject: 'Mathematics', room: 'Room 101' },
    'p2': { class: '8-A', subject: 'Mathematics', room: 'Room 205' },
    'p3': null,
    'p4': null,
    'p5': null,
    'p6': null,
    'p7': null
  }
}

export default function Timetable() {
  const [activeTab, setActiveTab] = useState<'weekly' | 'daily'>('weekly')

  const currentDay = new Date().toLocaleDateString('en-US', { weekday: 'long' })
  // Force Wednesday if the user is looking at the screenshot's exact state, else use today. 
  // Let's use today dynamically but fallback to Wednesday if Sunday.
  const validDay = days.includes(currentDay) ? currentDay : 'Wednesday'
  const todaySchedule = scheduleData[validDay]

  return (
    <div className="teacher-timetable-container">
      {/* Legend & Tabs */}
      <div className="timetable-top-bar">
        <div className="timetable-legend">
          <div className="legend-item"><span className="legend-dot dot-6a"></span>Class 6-A</div>
          <div className="legend-item"><span className="legend-dot dot-7b"></span>Class 7-B</div>
          <div className="legend-item"><span className="legend-dot dot-8a"></span>Class 8-A</div>
          <div className="legend-item"><span className="legend-dot dot-9c"></span>Class 9-C</div>
        </div>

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

      {activeTab === 'weekly' ? (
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
              {periods.map(period => (
                <tr key={period.id}>
                  <td className="time-col">
                    <div className="period-title">{period.name}</div>
                    <div className="period-time">{period.time}</div>
                  </td>
                  
                  {period.isBreak ? (
                    days.map(d => (
                      <td key={`${d}-break`} className="break-cell">
                        <span className="break-text">{period.name.split(' ')[0]}</span>
                      </td>
                    ))
                  ) : (
                    days.map(day => {
                      const session = scheduleData[day][period.id]
                      if (!session) {
                        return <td key={`${day}-${period.id}`} className="empty-cell">—</td>
                      }
                      
                      const themeClass = classColors[session.class]
                      return (
                        <td key={`${day}-${period.id}`} className="session-td">
                          <div className={`session-block ${themeClass}`}>
                            <div className="session-class">{session.class}</div>
                            <div className="session-subj">{session.subject}</div>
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
        /* Daily Timeline View (Kept Premium style but simplified) */
        <div className="premium-daily-container">
          <div className="daily-overview-banner">
            <div className="banner-content">
              <div className="date-badge">
                <span className="day-name">{validDay}</span>
                <span className="date-number">{new Date().getDate()}</span>
              </div>
              <div className="banner-text">
                <h2>Your Schedule for Today</h2>
                <p>You have {Object.values(todaySchedule).filter(Boolean).length} classes scheduled.</p>
              </div>
            </div>
          </div>
          
          <div className="premium-timeline">
            {periods.map((period, index) => {
              if (period.isBreak) {
                return (
                  <div key={period.id} className="timeline-event break-event">
                    <div className="timeline-time-block">
                      <span className="time-primary">{period.time.split('-')[0]}</span>
                    </div>
                    <div className="timeline-node-wrapper">
                      <div className="node-line top-line"></div>
                      <div className="node-circle break-circle"></div>
                      <div className="node-line bottom-line"></div>
                    </div>
                    <div className="timeline-content-block break-content-block">
                      <span>{period.name}</span>
                    </div>
                  </div>
                )
              }

              const session = todaySchedule[period.id]
              const themeClass = session ? classColors[session.class] : 'theme-free'
              
              return (
                <div key={period.id} className="timeline-event">
                  <div className="timeline-time-block">
                    <span className="time-primary">{period.time.split('-')[0]}</span>
                    <span className="time-secondary">{period.time.split('-')[1]}</span>
                  </div>
                  <div className="timeline-node-wrapper">
                    <div className={`node-line top-line ${index === 0 ? 'hidden' : ''}`}></div>
                    <div className={`node-circle ${themeClass} ${!session ? 'empty-circle' : ''}`}></div>
                    <div className={`node-line bottom-line ${index === periods.length - 1 ? 'hidden' : ''}`}></div>
                  </div>
                  <div className="timeline-content-block">
                    {session ? (
                      <div className={`timeline-class-card ${themeClass}`}>
                        <div className="card-main-info">
                          <span className="class-pill">{session.class}</span>
                          <h3 className="subject-name">{session.subject}</h3>
                        </div>
                        <div className="card-meta">
                          <div className="meta-item">
                            <Clock size={14} /> {period.time}
                          </div>
                          <div className="meta-item">
                            <MapPin size={14} /> {session.room}
                          </div>
                        </div>
                        <ChevronRight className="card-arrow" size={20} />
                      </div>
                    ) : (
                      <div className="timeline-free-card">
                        <div className="free-text">Free Period</div>
                        <div className="free-subtext">No classes assigned</div>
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
