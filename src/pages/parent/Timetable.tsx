import { useState } from 'react'
import { Clock, User, ChevronRight } from 'lucide-react'
import '../styles/Timetable.css'

interface Session {
  subject: string
  teacher: string
  theme: string
}

// Periods configuration matching the school times
const periods = [
  { id: 'p1', time: '08:00 AM - 08:45 AM', name: 'Period 1' },
  { id: 'p2', time: '08:45 AM - 09:30 AM', name: 'Period 2' },
  { id: 'break1', time: '09:30 AM - 09:45 AM', name: 'Break', isBreak: true },
  { id: 'p3', time: '09:45 AM - 10:30 AM', name: 'Period 3' },
  { id: 'p4', time: '10:30 AM - 11:15 AM', name: 'Period 4' },
  { id: 'lunch', time: '11:15 AM - 12:00 PM', name: 'Lunch', isBreak: true },
  { id: 'p5', time: '12:00 PM - 12:45 PM', name: 'Period 5' },
  { id: 'p6', time: '12:45 PM - 01:30 PM', name: 'Period 6' }
]

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

// Class schedules for different standards
const schedules: Record<string, Record<string, Record<string, Session | null>>> = {
  // 5th Standard Schedule (Arjun)
  '5': {
    'Monday': {
      'p1': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p2': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p3': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p4': { subject: 'Social Studies', teacher: 'MR. RAJESH PILLAI', theme: 'theme-social' },
      'p5': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' },
      'p6': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' }
    },
    'Tuesday': {
      'p1': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' },
      'p2': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p3': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p4': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p5': { subject: 'Social Studies', teacher: 'MR. RAJESH PILLAI', theme: 'theme-social' },
      'p6': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' }
    },
    'Wednesday': {
      'p1': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p2': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p3': { subject: 'Social Studies', teacher: 'MR. RAJESH PILLAI', theme: 'theme-social' },
      'p4': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p5': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' },
      'p6': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' }
    },
    'Thursday': {
      'p1': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p2': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p3': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p4': { subject: 'Social Studies', teacher: 'MR. RAJESH PILLAI', theme: 'theme-social' },
      'p5': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' },
      'p6': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' }
    },
    'Friday': {
      'p1': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' },
      'p2': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p3': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p4': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p5': { subject: 'Social Studies', teacher: 'MR. RAJESH PILLAI', theme: 'theme-social' },
      'p6': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' }
    },
    'Saturday': {
      'p1': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p2': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p3': { subject: 'Social Studies', teacher: 'MR. RAJESH PILLAI', theme: 'theme-social' },
      'p4': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p5': null,
      'p6': null
    }
  },
  // 4th Standard Schedule (Rohan)
  '4': {
    'Monday': {
      'p1': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' },
      'p2': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p3': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p4': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p5': { subject: 'EVS', teacher: 'MRS. ANITA RAO', theme: 'theme-science' },
      'p6': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' }
    },
    'Tuesday': {
      'p1': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p2': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p3': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p4': { subject: 'EVS', teacher: 'MRS. ANITA RAO', theme: 'theme-science' },
      'p5': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' },
      'p6': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' }
    },
    'Wednesday': {
      'p1': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' },
      'p2': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p3': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p4': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p5': { subject: 'EVS', teacher: 'MRS. ANITA RAO', theme: 'theme-science' },
      'p6': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' }
    },
    'Thursday': {
      'p1': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p2': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p3': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p4': { subject: 'EVS', teacher: 'MRS. ANITA RAO', theme: 'theme-science' },
      'p5': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' },
      'p6': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' }
    },
    'Friday': {
      'p1': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' },
      'p2': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p3': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p4': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p5': { subject: 'EVS', teacher: 'MRS. ANITA RAO', theme: 'theme-science' },
      'p6': { subject: 'Mathematics', teacher: 'MRS. PRIYA SHARMA', theme: 'theme-math' }
    },
    'Saturday': {
      'p1': { subject: 'Science', teacher: 'MR. SURESH KUMAR', theme: 'theme-science' },
      'p2': { subject: 'Hindi', teacher: 'MRS. KAVITHA NAIR', theme: 'theme-hindi' },
      'p3': { subject: 'EVS', teacher: 'MRS. ANITA RAO', theme: 'theme-science' },
      'p4': { subject: 'English', teacher: 'MRS. ANITA RAO', theme: 'theme-english' },
      'p5': null,
      'p6': null
    }
  }
}

export default function ParentTimetable() {
  const [activeTab, setActiveTab] = useState<'weekly' | 'daily'>('weekly')

  // Load the active student and standard
  const activeStudentStr = localStorage.getItem('activeStudent')
  const activeStudent = activeStudentStr ? JSON.parse(activeStudentStr) : { name: 'Arjun Kumar', standard: '5' }
  const standard = activeStudent.standard || '5'

  // Retrieve current standard schedule, default to standard 5
  const currentSchedule = schedules[standard] || schedules['5']

  const currentDay = new Date().toLocaleDateString('en-US', { weekday: 'long' })
  const validDay = days.includes(currentDay) ? currentDay : 'Monday'
  const todaySchedule = currentSchedule[validDay] || {}

  return (
    <div className="parent-timetable-container">
      {/* Legend & Tabs */}
      <div className="timetable-top-bar">
        <div className="timetable-legend">
          <div className="legend-item"><span className="legend-dot dot-english"></span>English</div>
          <div className="legend-item"><span className="legend-dot dot-math"></span>Mathematics</div>
          <div className="legend-item"><span className="legend-dot dot-science"></span>Science/EVS</div>
          <div className="legend-item"><span className="legend-dot dot-hindi"></span>Hindi</div>
          {standard === '5' ? (
            <div className="legend-item"><span className="legend-dot dot-social"></span>Social Studies</div>
          ) : (
            <div className="legend-item"><span className="legend-dot dot-cs"></span>Computer Science</div>
          )}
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
                      const session = currentSchedule[day]?.[period.id]
                      if (!session) {
                        return <td key={`${day}-${period.id}`} className="empty-cell">—</td>
                      }
                      
                      return (
                        <td key={`${day}-${period.id}`} className="session-td">
                          <div className={`session-block ${session.theme}`}>
                            <div className="session-subj">{session.subject}</div>
                            <div className="session-teacher">{session.teacher}</div>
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
                <p>Today is {validDay}. There are {Object.values(todaySchedule).filter(Boolean).length} periods scheduled.</p>
              </div>
            </div>
          </div>
          
          <div className="premium-timeline">
            {periods.map((period) => {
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

              const session = todaySchedule[period.id]
              
              return (
                <div key={period.id} className="timeline-event">
                  <div className="timeline-time-block">
                    <span className="time-primary">{period.time.split(' - ')[0]}</span>
                    <span className="time-secondary">{period.time.split(' - ')[1]}</span>
                  </div>
                  <div className="timeline-content-block">
                    {session ? (
                      <div className={`timeline-class-card ${session.theme}`}>
                        <div className="card-main-info">
                          <span className="class-pill">{period.name}</span>
                          <h3 className="subject-name">{session.subject}</h3>
                        </div>
                        <div className="card-meta">
                          <div className="meta-item">
                            <Clock size={14} /> {period.time}
                          </div>
                          <div className="meta-item">
                            <User size={14} /> {session.teacher}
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
