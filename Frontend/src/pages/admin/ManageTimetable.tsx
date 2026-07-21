import { useState } from 'react'
import { Edit3, Check, X } from 'lucide-react'
import '../../styles/admin/Timetable.css'

const classesList = ['1st Standard', '5th Standard', '8th Standard']
const sectionsList = ['Section A', 'Section B', 'Section C']
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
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

// Mock data: class -> section -> day -> period -> session data
const initialSchedule: any = {
  '5th Standard': {
    'Section A': {
      'Monday': {
        'p1': { subject: 'Mathematics', teacher: 'Jane Smith' },
        'p2': { subject: 'English', teacher: 'Mary Johnson' },
        'p3': { subject: 'Science', teacher: 'Robert Lee' },
        'p4': { subject: 'Social Studies', teacher: 'Alice Brown' },
        'p5': { subject: 'Hindi', teacher: 'Kavitha Nair' },
        'p6': null // Empty session
      },
      'Tuesday': {
        'p1': { subject: 'English', teacher: 'Mary Johnson' },
        'p2': { subject: 'Science', teacher: 'Robert Lee' },
        'p3': { subject: 'Mathematics', teacher: 'Jane Smith' },
      }
    }
  }
}

const getSubjectColors = (subject: string) => {
  const normalized = subject.toLowerCase()
  if (normalized.includes('math')) return { bg: '#e0f2fe', text: '#0369a1', border: '#7dd3fc' } // Light Blue
  if (normalized.includes('english')) return { bg: '#fae8ff', text: '#a21caf', border: '#f0abfc' } // Light Purple
  if (normalized.includes('science')) return { bg: '#dcfce7', text: '#15803d', border: '#86efac' } // Light Green
  if (normalized.includes('social')) return { bg: '#fef3c7', text: '#b45309', border: '#fcd34d' } // Light Yellow/Amber
  if (normalized.includes('hindi')) return { bg: '#ffe4e6', text: '#be123c', border: '#fda4af' } // Light Rose/Pink
  return { bg: '#f3f4f6', text: '#374151', border: '#cbd5e1' } // Default Gray
}

export default function ManageTimetable() {
  const [selectedClass, setSelectedClass] = useState('5th Standard')
  const [selectedSection, setSelectedSection] = useState('Section A')
  const [isEditMode, setIsEditMode] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editingCell, setEditingCell] = useState<{ day: string, period: string } | null>(null)

  const handleCellClick = (day: string, periodId: string) => {
    if (!isEditMode) return
    setEditingCell({ day, period: periodId })
    setShowModal(true)
  }

  // Get current schedule slice safely
  const currentSchedule = initialSchedule[selectedClass]?.[selectedSection] || {}

  return (
    <div className="manage-timetable-container">
      <div className="manage-timetable-header">
        <div className="manage-timetable-controls">
          <div className="class-selector-wrapper">
            <select 
              className="custom-select"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
            >
              {classesList.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select 
              className="custom-select"
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
            >
              {sectionsList.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <button 
            className={`edit-mode-btn ${isEditMode ? 'active' : ''}`}
            onClick={() => setIsEditMode(!isEditMode)}
          >
            {isEditMode ? <><Check size={16} /> Finish Editing</> : <><Edit3 size={16} /> Edit Schedule</>}
          </button>
        </div>
      </div>

      <div className="timetable-grid-wrapper">
        <table className="timetable-grid">
          <thead>
            <tr>
              <th style={{ width: '200px' }}>Time</th>
              {days.map(day => <th key={day}>{day}</th>)}
            </tr>
          </thead>
          <tbody>
            {periods.map(period => (
              <tr key={period.id}>
                <td>
                  <div className="time-col-content">
                    <span className="period-name">{period.name}</span>
                    <span className="period-time">{period.time}</span>
                  </div>
                </td>
                
                {period.isBreak ? (
                  <td colSpan={6} className="break-cell">
                    {period.name}
                  </td>
                ) : (
                  days.map(day => {
                    const session = currentSchedule[day]?.[period.id]
                    return (
                      <td key={`${day}-${period.id}`} style={{ padding: '8px' }}>
                        {session ? (() => {
                          const colors = getSubjectColors(session.subject)
                          return (
                            <div 
                              className={`session-cell ${isEditMode ? 'edit-mode' : ''}`}
                              onClick={() => handleCellClick(day, period.id)}
                              title={isEditMode ? "Click to edit" : ""}
                              style={{ 
                                backgroundColor: colors.bg, 
                                borderLeft: `4px solid ${colors.border}`,
                                borderColor: isEditMode ? 'var(--primary-light)' : colors.border
                              }}
                            >
                              <span className="session-subject" style={{ color: colors.text }}>{session.subject}</span>
                              <span className="session-teacher">{session.teacher}</span>
                            </div>
                          )
                        })() : (
                          <div 
                            className={`empty-session-cell ${isEditMode ? 'edit-mode' : ''}`}
                            onClick={() => handleCellClick(day, period.id)}
                            title={isEditMode ? "Click to assign" : ""}
                          >
                            {isEditMode ? '+' : '-'}
                          </div>
                        )}
                      </td>
                    )
                  })
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Assign Session Modal */}
      {showModal && editingCell && (
        <div className="layout-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="layout-modal-card" onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header">
              <h3>Assign Subject ({editingCell.day}, {periods.find(p => p.id === editingCell.period)?.name})</h3>
              <button className="layout-modal-close" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="layout-modal-body">
              <div className="modal-form-group">
                <label>Subject</label>
                <select className="custom-select" style={{ width: '100%' }}>
                  <option>Mathematics</option>
                  <option>English</option>
                  <option>Science</option>
                  <option>Social Studies</option>
                  <option>Hindi</option>
                </select>
              </div>
              <div className="modal-form-group" style={{ marginTop: '16px' }}>
                <label>Teacher</label>
                <select className="custom-select" style={{ width: '100%' }}>
                  <option>Jane Smith</option>
                  <option>Mary Johnson</option>
                  <option>Robert Lee</option>
                  <option>Alice Brown</option>
                  <option>Kavitha Nair</option>
                </select>
              </div>
            </div>
            <div className="layout-modal-footer">
              <button className="modal-cancel-btn" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="modal-submit-btn" onClick={() => setShowModal(false)}>Save Assignment</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
