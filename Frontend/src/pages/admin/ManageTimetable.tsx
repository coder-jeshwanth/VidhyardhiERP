import { useState } from 'react'
import { Edit3, Check, X } from 'lucide-react'
import '../../styles/admin/Timetable.css'

const classesList = ['1st Standard', '2nd Standard', '3rd Standard', '4th Standard', '5th Standard', '6th Standard', '7th Standard', '8th Standard']
const sectionsList = ['Section A', 'Section B', 'Section C']
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const periods = [
  { id: 'p1', time: '9:15 - 9:55', name: 'Period I' },
  { id: 'p2', time: '9:55 - 10:35', name: 'Period II' },
  { id: 'snack', time: '10:35 - 10:45', name: 'SNACK BREAK', isBreak: true },
  { id: 'p3', time: '10:45 - 11:25', name: 'Period III' },
  { id: 'p4', time: '11:25 - 12:05', name: 'Period IV' },
  { id: 'p5', time: '12:05 - 12:45', name: 'Period V' },
  { id: 'lunch', time: '12:45 - 1:15', name: 'LUNCH BREAK', isBreak: true },
  { id: 'p6', time: '1:15 - 1:55', name: 'Period VI' },
  { id: 'p7', time: '1:55 - 2:35', name: 'Period VII' },
  { id: 'p8', time: '2:35 - 3:15', name: 'Period VIII' },
  { id: 'p9', time: '3:15 - 3:55', name: 'Period IX' },
  { id: 'activity', time: '3:55 - 4:30', name: 'ACTIVITY', isActivity: true }
]

// Default Schedule matching the official Vidhyardhi School Timetable
const initialSchedule: any = {
  '1st Standard': {
    'Section A': {
      'Monday': {
        'p1': { subject: 'ELGA02', teacher: 'Ms. Anitha' },
        'p2': { subject: 'ELGA02', teacher: 'Ms. Anitha' },
        'p3': { subject: 'ELGA02', teacher: 'Ms. Anitha' },
        'p4': { subject: 'HIN', teacher: 'Mrs. Sharma' },
        'p5': { subject: 'TEL', teacher: 'Mr. Rao' },
        'p6': { subject: 'EVS', teacher: 'Mrs. Green' },
        'p7': { subject: 'MATH', teacher: 'Mr. Kumar' },
        'p8': { subject: 'COM/ROBOTICS', teacher: 'Mr. Tech' },
        'p9': { subject: 'CLASSICAL', teacher: 'Ms. Swathi' },
        'activity': { subject: 'YOGA', teacher: 'Guru Dev' }
      },
      'Tuesday': {
        'p1': { subject: 'ELGA02', teacher: 'Ms. Anitha' },
        'p2': { subject: 'ELGA02', teacher: 'Ms. Anitha' },
        'p3': { subject: 'ELGA02', teacher: 'Ms. Anitha' },
        'p4': { subject: 'HIN', teacher: 'Mrs. Sharma' },
        'p5': { subject: 'TEL', teacher: 'Mr. Rao' },
        'p6': { subject: 'EVS', teacher: 'Mrs. Green' },
        'p7': { subject: 'MATH', teacher: 'Mr. Kumar' },
        'p8': { subject: 'PET', teacher: 'Coach Ryan' },
        'p9': { subject: 'DRILL', teacher: 'Coach Ryan' },
        'activity': { subject: 'CLASSICAL', teacher: 'Ms. Swathi' }
      },
      'Wednesday': {
        'p1': { subject: 'ELGA02', teacher: 'Ms. Anitha' },
        'p2': { subject: 'ELGA02', teacher: 'Ms. Anitha' },
        'p3': { subject: 'ELGA02', teacher: 'Ms. Anitha' },
        'p4': { subject: 'HIN', teacher: 'Mrs. Sharma' },
        'p5': { subject: 'TEL', teacher: 'Mr. Rao' },
        'p6': { subject: 'EVS', teacher: 'Mrs. Green' },
        'p7': { subject: 'MATH', teacher: 'Mr. Kumar' },
        'p8': { subject: 'COM/ROBOTICS', teacher: 'Mr. Tech' },
        'p9': { subject: 'WESTERN', teacher: 'Mr. David' },
        'activity': { subject: 'DRILL', teacher: 'Coach Ryan' }
      },
      'Thursday': {
        'p1': { subject: 'ELGA02', teacher: 'Ms. Anitha' },
        'p2': { subject: 'ELGA02', teacher: 'Ms. Anitha' },
        'p3': { subject: 'ELGA02', teacher: 'Ms. Anitha' },
        'p4': { subject: 'HIN', teacher: 'Mrs. Sharma' },
        'p5': { subject: 'TEL', teacher: 'Mr. Rao' },
        'p6': { subject: 'EVS', teacher: 'Mrs. Green' },
        'p7': { subject: 'MATH', teacher: 'Mr. Kumar' },
        'p8': { subject: 'PET', teacher: 'Coach Ryan' },
        'p9': { subject: 'DRILL', teacher: 'Coach Ryan' },
        'activity': { subject: 'WESTERN', teacher: 'Mr. David' }
      },
      'Friday': {
        'p1': { subject: 'ELGA02', teacher: 'Ms. Anitha' },
        'p2': { subject: 'ELGA02', teacher: 'Ms. Anitha' },
        'p3': { subject: 'ELGA02', teacher: 'Ms. Anitha' },
        'p4': { subject: 'HIN', teacher: 'Mrs. Sharma' },
        'p5': { subject: 'TEL', teacher: 'Mr. Rao' },
        'p6': { subject: 'EVS', teacher: 'Mrs. Green' },
        'p7': { subject: 'MATH', teacher: 'Mr. Kumar' },
        'p8': { subject: 'COM/ROBOTICS', teacher: 'Mr. Tech' },
        'p9': { subject: 'YOGA', teacher: 'Guru Dev' },
        'activity': { subject: 'DRILL', teacher: 'Coach Ryan' }
      },
      'Saturday': {
        'p1': { subject: 'ROBOTICS', teacher: 'Mr. Tech' },
        'p2': { subject: 'ROBOTICS', teacher: 'Mr. Tech' },
        'p3': { subject: 'STICK FENCING', teacher: 'Master Lee' },
        'p4': { subject: 'STICK FENCING', teacher: 'Master Lee' },
        'p5': { subject: 'STICK FENCING', teacher: 'Master Lee' },
        'p6': { subject: 'KARATE', teacher: 'Sensei Dan' },
        'p7': { subject: 'KARATE', teacher: 'Sensei Dan' },
        'p8': { subject: 'KARATE', teacher: 'Sensei Dan' },
        'p9': { subject: 'KARATE', teacher: 'Sensei Dan' },
        'activity': { subject: 'KARATE', teacher: 'Sensei Dan' }
      }
    }
  }
}

const getSubjectColors = (subject: string) => {
  const normalized = subject.toLowerCase()
  if (normalized.includes('elga')) return { bg: '#e0f2fe', text: '#0369a1', border: '#38bdf8' }
  if (normalized.includes('hin')) return { bg: '#ffedd5', text: '#c2410c', border: '#fb923c' }
  if (normalized.includes('tel')) return { bg: '#fef3c7', text: '#b45309', border: '#fcd34d' }
  if (normalized.includes('evs')) return { bg: '#dcfce7', text: '#15803d', border: '#4ade80' }
  if (normalized.includes('math')) return { bg: '#fae8ff', text: '#86198f', border: '#e879f9' }
  if (normalized.includes('com') || normalized.includes('robot')) return { bg: '#e0e7ff', text: '#3730a3', border: '#818cf8' }
  if (normalized.includes('classic') || normalized.includes('music')) return { bg: '#fce7f3', text: '#be185d', border: '#f472b6' }
  if (normalized.includes('yoga')) return { bg: '#ccfbf1', text: '#0f766e', border: '#2dd4bf' }
  if (normalized.includes('drill') || normalized.includes('pet')) return { bg: '#fee2e2', text: '#b91c1c', border: '#f87171' }
  if (normalized.includes('western')) return { bg: '#dbeafe', text: '#1d4ed8', border: '#60a5fa' }
  if (normalized.includes('stick') || normalized.includes('fenc')) return { bg: '#ffedd5', text: '#9a3412', border: '#fb923c' }
  if (normalized.includes('karate')) return { bg: '#fef08a', text: '#854d0e', border: '#facc15' }
  return { bg: '#f3f4f6', text: '#374151', border: '#cbd5e1' }
}

export default function ManageTimetable() {
  const [selectedClass, setSelectedClass] = useState('1st Standard')
  const [selectedSection, setSelectedSection] = useState('Section A')
  const [isEditMode, setIsEditMode] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editingCell, setEditingCell] = useState<{ day: string; period: string } | null>(null)
  const [scheduleState] = useState<any>(initialSchedule)


  const handleCellClick = (day: string, periodId: string) => {
    if (!isEditMode) return
    setEditingCell({ day, period: periodId })
    setShowModal(true)
  }

  const currentSchedule = scheduleState[selectedClass]?.[selectedSection] || initialSchedule['1st Standard']['Section A']

  return (
    <div className="manage-timetable-container">
      <div className="manage-timetable-header">
        <h2 className="manage-timetable-title">School Timetable</h2>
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
              <th style={{ width: '180px' }}>Period & Time</th>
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
                    <span className="break-badge">{period.name} ({period.time})</span>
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
                  <option>ELGA02</option>
                  <option>HIN</option>
                  <option>TEL</option>
                  <option>EVS</option>
                  <option>MATH</option>
                  <option>COM/ROBOTICS</option>
                  <option>CLASSICAL</option>
                  <option>WESTERN</option>
                  <option>YOGA</option>
                  <option>DRILL</option>
                  <option>PET</option>
                  <option>ROBOTICS</option>
                  <option>STICK FENCING</option>
                  <option>KARATE</option>
                </select>
              </div>
              <div className="modal-form-group" style={{ marginTop: '16px' }}>
                <label>Teacher</label>
                <select className="custom-select" style={{ width: '100%' }}>
                  <option>Ms. Anitha</option>
                  <option>Mrs. Sharma</option>
                  <option>Mr. Rao</option>
                  <option>Mrs. Green</option>
                  <option>Mr. Kumar</option>
                  <option>Mr. Tech</option>
                  <option>Ms. Swathi</option>
                  <option>Mr. David</option>
                  <option>Guru Dev</option>
                  <option>Coach Ryan</option>
                  <option>Master Lee</option>
                  <option>Sensei Dan</option>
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
