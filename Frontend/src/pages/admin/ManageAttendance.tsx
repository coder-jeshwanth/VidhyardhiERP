import { useState } from 'react'
import { Users, UserCheck, UserX, Search } from 'lucide-react'
import '../../styles/admin/Attendance.css'

const classBreakdown = [
  { id: 1, name: '1st Standard', total: 100, present: 95 },
  { id: 2, name: '2nd Standard', total: 110, present: 102 },
  { id: 3, name: '3rd Standard', total: 105, present: 98 },
  { id: 4, name: '4th Standard', total: 95, present: 88 },
  { id: 5, name: '5th Standard', total: 120, present: 118 },
  { id: 6, name: '6th Standard', total: 115, present: 105 },
  { id: 7, name: '7th Standard', total: 100, present: 91 },
  { id: 8, name: '8th Standard', total: 90, present: 82 },
]

const dummyStudentsByClass: Record<string, { id: string; roll: string; name: string; status: 'Present' | 'Absent' | 'Late' }[]> = {
  '1st Standard': [
    { id: 'STU-101', roll: '101', name: 'Arjun Kumar', status: 'Present' },
    { id: 'STU-102', roll: '102', name: 'Priya Sharma', status: 'Present' },
    { id: 'STU-103', roll: '103', name: 'Rohan Desai', status: 'Absent' },
    { id: 'STU-104', roll: '104', name: 'Ananya Singh', status: 'Present' },
    { id: 'STU-105', roll: '105', name: 'Kabir Verma', status: 'Present' },
    { id: 'STU-106', roll: '106', name: 'Diya Patel', status: 'Absent' },
    { id: 'STU-107', roll: '107', name: 'Aarav Mehta', status: 'Present' },
    { id: 'STU-108', roll: '108', name: 'Sanya Malhotra', status: 'Present' },
    { id: 'STU-109', roll: '109', name: 'Vihaan Reddy', status: 'Present' },
    { id: 'STU-110', roll: '110', name: 'Isha Nair', status: 'Absent' },
  ],
  '5th Standard': [
    { id: 'STU-501', roll: '501', name: 'Aditya Roy', status: 'Present' },
    { id: 'STU-502', roll: '502', name: 'Kavya Joshi', status: 'Present' },
    { id: 'STU-503', roll: '503', name: 'Manish Pandey', status: 'Absent' },
    { id: 'STU-504', roll: '504', name: 'Sneha Kapoor', status: 'Present' },
    { id: 'STU-505', roll: '505', name: 'Siddharth Rao', status: 'Present' },
  ],
  '8th Standard': [
    { id: 'STU-801', roll: '801', name: 'Rahul Bose', status: 'Present' },
    { id: 'STU-802', roll: '802', name: 'Meera Sen', status: 'Absent' },
    { id: 'STU-803', roll: '803', name: 'Varun Dhawan', status: 'Present' },
    { id: 'STU-804', roll: '804', name: 'Tara Sutaria', status: 'Present' },
  ]
}

export default function ManageAttendance() {
  const [activeTab, setActiveTab] = useState<'overview' | 'record'>('overview')
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [selectedClass, setSelectedClass] = useState('1st Standard')
  const [searchQuery, setSearchQuery] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [isDataLoaded, setIsDataLoaded] = useState(true)

  // Calculate dynamic KPI Stats
  const totalSchoolStudents = classBreakdown.reduce((acc, c) => acc + c.total, 0)
  const totalSchoolPresent = classBreakdown.reduce((acc, c) => acc + c.present, 0)
  const totalSchoolAbsent = totalSchoolStudents - totalSchoolPresent

  const selectedClassInfo = classBreakdown.find(c => c.name === selectedClass) || classBreakdown[0]
  const currentClassTotal = selectedClassInfo.total
  const currentClassPresent = selectedClassInfo.present
  const currentClassAbsent = currentClassTotal - currentClassPresent

  // Determine current display stats based on active tab / selection
  const kpiTotal = activeTab === 'overview' ? totalSchoolStudents : currentClassTotal
  const kpiPresent = activeTab === 'overview' ? totalSchoolPresent : currentClassPresent
  const kpiAbsent = activeTab === 'overview' ? totalSchoolAbsent : currentClassAbsent
  const kpiSubtext = activeTab === 'overview' ? 'All Standards Combined' : `${selectedClass} Record`

  const handleRowClick = (className: string) => {
    setSelectedClass(className)
    setActiveTab('record')
    setIsDataLoaded(true)
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setAppliedSearch(searchQuery.trim())
  }

  const currentStudentsList = dummyStudentsByClass[selectedClass] || [
    { id: 'STU-001', roll: '101', name: 'Student 1', status: 'Present' },
    { id: 'STU-002', roll: '102', name: 'Student 2', status: 'Present' },
    { id: 'STU-003', roll: '103', name: 'Student 3', status: 'Absent' },
  ]

  const filteredStudents = currentStudentsList.filter(s => 
    !appliedSearch || s.name.toLowerCase().includes(appliedSearch.toLowerCase()) || s.roll.toLowerCase().includes(appliedSearch.toLowerCase())
  )

  return (
    <div className="manage-attendance-container">
      {/* ===== TOP KPI CARDS (ALWAYS AT THE VERY TOP) ===== */}
      <div className="overview-stats-grid">
        <div className="stat-card primary">
          <div className="stat-icon-wrapper"><Users size={24} /></div>
          <div className="stat-info">
            <span className="stat-label">Total Students</span>
            <span className="stat-value">{kpiTotal}</span>
            <span className="stat-subtext" style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>{kpiSubtext}</span>
          </div>
        </div>
        <div className="stat-card success">
          <div className="stat-icon-wrapper"><UserCheck size={24} /></div>
          <div className="stat-info">
            <span className="stat-label">Present Today</span>
            <span className="stat-value">{kpiPresent}</span>
            <span className="stat-subtext" style={{ fontSize: '11.5px', color: '#16a34a', marginTop: '2px' }}>{Math.round((kpiPresent / (kpiTotal || 1)) * 100)}% Attendance</span>
          </div>
        </div>
        <div className="stat-card danger">
          <div className="stat-icon-wrapper"><UserX size={24} /></div>
          <div className="stat-info">
            <span className="stat-label">Absent Today</span>
            <span className="stat-value">{kpiAbsent}</span>
            <span className="stat-subtext" style={{ fontSize: '11.5px', color: '#dc2626', marginTop: '2px' }}>Requires Attention</span>
          </div>
        </div>
      </div>

      {/* ===== TABS FOR SCHOOL OVERVIEW & DETAILED RECORD (BELOW KPI CARDS) ===== */}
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
        /* SCHOOL OVERVIEW TAB */
        <div className="attendance-table-wrapper">
          <table className="attendance-table">
            <thead>
              <tr>
                <th>Class / Standard</th>
                <th>Total Students</th>
                <th>Present</th>
                <th>Absent</th>
                <th>Attendance %</th>
              </tr>
            </thead>
            <tbody>
              {classBreakdown.map(cls => {
                const absent = cls.total - cls.present
                const percentage = Math.round((cls.present / cls.total) * 100)
                let barClass = ''
                if (percentage < 85) barClass = 'danger'
                else if (percentage < 95) barClass = 'warning'

                return (
                  <tr 
                    key={cls.id} 
                    className="clickable-class-row"
                    onClick={() => handleRowClick(cls.name)}
                    title="Click to view detailed student attendance"
                  >
                    <td className="class-name-cell">{cls.name}</td>
                    <td>{cls.total}</td>
                    <td style={{ color: '#16a34a', fontWeight: 600 }}>{cls.present}</td>
                    <td style={{ color: '#dc2626', fontWeight: 600 }}>{absent}</td>
                    <td style={{ width: '28%' }}>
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
      ) : (
        /* DETAILED RECORD TAB */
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
                onChange={e => {
                  setSelectedClass(e.target.value)
                  setIsDataLoaded(true)
                }}
              >
                {classBreakdown.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
            </div>
            <button className="load-btn" onClick={() => setIsDataLoaded(true)}>
              Load Records
            </button>
          </div>

          {isDataLoaded ? (
            <div className="attendance-table-wrapper">
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-dark)' }}>
                  {selectedClass} Student Attendance ({selectedDate})
                </h3>
                <form onSubmit={handleSearchSubmit} className="search-form-group" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <div className="search-wrapper" style={{ position: 'relative', width: '240px' }}>
                    <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                    <input 
                      type="text" 
                      placeholder="Search student..." 
                      value={searchQuery}
                      onChange={e => {
                        setSearchQuery(e.target.value)
                        setAppliedSearch(e.target.value)
                      }}
                      style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid #e5e7eb', outline: 'none', fontSize: '13.5px' }}
                    />
                  </div>
                  <button type="submit" className="search-submit-btn" style={{ padding: '8px 16px', borderRadius: '8px', background: 'var(--primary-color)', color: '#fff', border: 'none', fontWeight: 600, fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Search size={14} /> Search
                  </button>
                </form>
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
                  {filteredStudents.length > 0 ? (
                    filteredStudents.map(student => (
                      <tr key={student.id}>
                        <td style={{ fontWeight: 600 }}>{student.roll}</td>
                        <td>{student.name}</td>
                        <td>
                          <span className={`attendance-status ${student.status.toLowerCase()}`}>
                            {student.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                        No matching students found for "{appliedSearch}".
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '64px', backgroundColor: '#fff', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
              <Users size={48} color="#cbd5e1" style={{ marginBottom: '16px' }} />
              <h3 style={{ color: '#475569', marginBottom: '8px' }}>No Records Loaded</h3>
              <p style={{ color: '#94a3b8' }}>Select a date and class, then click "Load Records" to view attendance.</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
