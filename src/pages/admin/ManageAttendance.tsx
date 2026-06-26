import React, { useState } from 'react'
import { Users, UserCheck, UserX, Search } from 'lucide-react'
import '../../styles/admin/Attendance.css'

// Mock Data
const overviewStats = {
  totalStudents: 1250,
  presentToday: 1180,
  absentToday: 70
}

const classBreakdown = [
  { id: 1, name: '1st Standard', total: 100, present: 95 },
  { id: 2, name: '5th Standard', total: 120, present: 118 },
  { id: 3, name: '8th Standard', total: 90, present: 82 },
  { id: 4, name: '10th Standard', total: 150, present: 135 },
]

const dummyStudents = [
  { id: 'STU-001', roll: '101', name: 'Arjun Kumar', status: 'Present' },
  { id: 'STU-002', roll: '102', name: 'Priya Sharma', status: 'Absent' },
  { id: 'STU-003', roll: '103', name: 'Rohan Desai', status: 'Present' },
  { id: 'STU-004', roll: '104', name: 'Ananya Singh', status: 'Late' },
]

export default function ManageAttendance() {
  const [activeTab, setActiveTab] = useState<'overview' | 'record'>('overview')
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [selectedClass, setSelectedClass] = useState('5th Standard')
  const [selectedSection, setSelectedSection] = useState('Section A')
  const [searchQuery, setSearchQuery] = useState('')
  const [isDataLoaded, setIsDataLoaded] = useState(false)

  const handleLoadData = () => {
    setIsDataLoaded(true)
  }

  return (
    <div className="manage-attendance-container">
      <div className="manage-attendance-header">
      </div>

      <div className="attendance-tabs">
        <button 
          className={`attendance-tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          School Overview
        </button>
        <button 
          className={`attendance-tab ${activeTab === 'record' ? 'active' : ''}`}
          onClick={() => setActiveTab('record')}
        >
          Detailed Record
        </button>
      </div>

      {activeTab === 'overview' ? (
        <>
          <div className="overview-stats-grid">
            <div className="stat-card primary">
              <div className="stat-icon-wrapper"><Users size={24} /></div>
              <div className="stat-info">
                <span className="stat-label">Total Students</span>
                <span className="stat-value">{overviewStats.totalStudents}</span>
              </div>
            </div>
            <div className="stat-card success">
              <div className="stat-icon-wrapper"><UserCheck size={24} /></div>
              <div className="stat-info">
                <span className="stat-label">Present Today</span>
                <span className="stat-value">{overviewStats.presentToday}</span>
              </div>
            </div>
            <div className="stat-card danger">
              <div className="stat-icon-wrapper"><UserX size={24} /></div>
              <div className="stat-info">
                <span className="stat-label">Absent Today</span>
                <span className="stat-value">{overviewStats.absentToday}</span>
              </div>
            </div>
          </div>

          <div className="attendance-table-wrapper">
            <table className="attendance-table">
              <thead>
                <tr>
                  <th>Class</th>
                  <th>Total Students</th>
                  <th>Present</th>
                  <th>Attendance %</th>
                </tr>
              </thead>
              <tbody>
                {classBreakdown.map(cls => {
                  const percentage = Math.round((cls.present / cls.total) * 100)
                  let barClass = ''
                  if (percentage < 85) barClass = 'danger'
                  else if (percentage < 95) barClass = 'warning'

                  return (
                    <tr key={cls.id}>
                      <td className="class-name-cell">{cls.name}</td>
                      <td>{cls.total}</td>
                      <td>{cls.present}</td>
                      <td style={{ width: '30%' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <span style={{ fontWeight: 600 }}>{percentage}%</span>
                        </div>
                        <div className="progress-bar-container">
                          <div className={`progress-bar-fill ${barClass}`} style={{ width: `${percentage}%` }}></div>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <>
          <div className="filters-bar">
            <div className="filter-group">
              <span className="filter-label">Date</span>
              <input 
                type="date" 
                className="filter-input" 
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
              />
            </div>
            <div className="filter-group">
              <span className="filter-label">Class</span>
              <select 
                className="filter-select"
                value={selectedClass}
                onChange={e => setSelectedClass(e.target.value)}
              >
                <option>1st Standard</option>
                <option>5th Standard</option>
                <option>8th Standard</option>
              </select>
            </div>
            <div className="filter-group">
              <span className="filter-label">Section</span>
              <select 
                className="filter-select"
                value={selectedSection}
                onChange={e => setSelectedSection(e.target.value)}
              >
                <option>Section A</option>
                <option>Section B</option>
              </select>
            </div>
            <button className="load-btn" onClick={handleLoadData}>
              Load Records
            </button>
          </div>

          {isDataLoaded ? (
            <div className="attendance-table-wrapper">
              <div style={{ padding: '16px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'flex-end' }}>
                 <div className="search-wrapper" style={{ position: 'relative', width: '250px' }}>
                  <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input 
                    type="text" 
                    placeholder="Search student..." 
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid #e5e7eb', outline: 'none' }}
                  />
                </div>
              </div>
              <table className="attendance-table">
                <thead>
                  <tr>
                    <th>Roll No</th>
                    <th>Student Name</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {dummyStudents
                    .filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map(student => (
                    <tr key={student.id}>
                      <td style={{ fontWeight: 500 }}>{student.roll}</td>
                      <td>{student.name}</td>
                      <td>
                        <span className={`attendance-status ${student.status.toLowerCase()}`}>
                          {student.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '64px', backgroundColor: '#fff', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
              <Users size={48} color="#cbd5e1" style={{ marginBottom: '16px' }} />
              <h3 style={{ color: '#475569', marginBottom: '8px' }}>No Records Loaded</h3>
              <p style={{ color: '#94a3b8' }}>Select a date, class, and section, then click "Load Records" to view attendance.</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
