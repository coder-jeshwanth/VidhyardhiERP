import { useState, useEffect } from 'react'
import { Calendar as CalendarIcon, Save, RotateCcw, Users, UserCheck, UserX, Clock, CheckCircle2, Search } from 'lucide-react'
import '../../styles/teacher/Attendance.css'

// Generate 32 realistic sounding dummy students
const firstNames = [
  'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Krishna', 
  'Ishaan', 'Shaurya', 'Aadhya', 'Diya', 'Ananya', 'Saanvi', 'Priya', 'Riya', 
  'Aarohi', 'Avni', 'Neha', 'Kriti', 'Rahul', 'Karan', 'Vikram', 'Rohan', 
  'Amit', 'Anjali', 'Pooja', 'Sneha', 'Kavya', 'Nisha', 'Ravi', 'Suresh'
]
const lastNames = [
  'Sharma', 'Patel', 'Kumar', 'Singh', 'Reddy', 'Rao', 'Gupta', 'Deshmukh', 
  'Joshi', 'Chauhan', 'Nair', 'Menon', 'Bose', 'Das', 'Sen'
]

const dummyStudents = Array.from({ length: 32 }, (_, i) => ({
  id: i + 1,
  rollNo: (101 + i).toString(),
  name: `${firstNames[i % firstNames.length]} ${lastNames[i % lastNames.length]}`,
  gender: i % 3 === 0 ? 'Female' : 'Male', // Mock gender allocation
  status: '' // Empty by default
}))

export default function Attendance() {
  const [activeTab, setActiveTab] = useState<'mark' | 'view'>('mark')
  const [academicYear, setAcademicYear] = useState('2025-2026')
  const [selectedClass, setSelectedClass] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [students, setStudents] = useState<{id: number, rollNo: string, name: string, gender: string, status: string}[]>([])
  
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  // Simulated auto-mapped values
  const subject = "Mathematics"
  const period = "Period 3 (10:30 AM - 11:15 AM)"

  // Clear students when filter changes
  useEffect(() => {
    setStudents([])
  }, [academicYear, selectedClass, date])

  const handleFilterSubmit = () => {
    if (academicYear && selectedClass && date) {
      setStudents(JSON.parse(JSON.stringify(dummyStudents)))
      setSearchQuery('')
      setCurrentPage(1)
    } else {
      alert("Please select all filter options before submitting.")
    }
  }

  const markStatus = (id: number, newStatus: string) => {
    setStudents(students.map(student => {
      if (student.id === id) {
        // Toggle off if clicking the same status, else set to new status
        return { ...student, status: student.status === newStatus ? '' : newStatus }
      }
      return student
    }))
  }

  const handleSave = () => {
    const unmarkedCount = students.filter(s => !s.status).length
    if (unmarkedCount > 0) {
      alert(`Please mark attendance for all students. ${unmarkedCount} left.`)
      return
    }
    // API call would go here
    alert('Attendance saved successfully!')
  }

  const handleReset = () => {
    if (selectedClass && date) {
      setStudents(JSON.parse(JSON.stringify(dummyStudents)))
    }
  }

  // Pagination and filtering logic for the View Record tab
  const filteredViewStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.rollNo.includes(searchQuery)
  )
  const studentsPerPage = 8
  const totalPages = Math.ceil(filteredViewStudents.length / studentsPerPage) || 1
  const safeCurrentPage = Math.min(currentPage, totalPages)
  
  const indexOfLastStudent = safeCurrentPage * studentsPerPage
  const indexOfFirstStudent = indexOfLastStudent - studentsPerPage
  const currentViewStudents = filteredViewStudents.slice(indexOfFirstStudent, indexOfLastStudent)

  return (
    <div className="teacher-attendance-container">
      {/* Tabs */}
      <div className="attendance-tabs-container">
        <button 
          className={`attendance-tab ${activeTab === 'mark' ? 'active' : ''}`}
          onClick={() => { setActiveTab('mark'); setSearchQuery(''); setCurrentPage(1); }}
        >
          Mark Attendance
        </button>
        <button 
          className={`attendance-tab ${activeTab === 'view' ? 'active' : ''}`}
          onClick={() => { setActiveTab('view'); setSearchQuery(''); setCurrentPage(1); }}
        >
          View Record
        </button>
      </div>

      {/* Filters Section (Shared across both tabs) */}
      <div className="attendance-filters-card">
        <div className="filter-group">
          <label>Academic Year</label>
          <select 
            value={academicYear} 
            onChange={(e) => setAcademicYear(e.target.value)}
            className="filter-input"
          >
            <option value="2024-2025">2024-2025</option>
            <option value="2025-2026">2025-2026</option>
            <option value="2026-2027">2026-2027</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Class & Section</label>
          <select 
            value={selectedClass} 
            onChange={(e) => setSelectedClass(e.target.value)}
            className="filter-input"
          >
            <option value="">Select Class</option>
            <option value="10-A">10 - A</option>
            <option value="10-B">10 - B</option>
            <option value="9-A">9 - A</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Subject</label>
          <select disabled className="filter-input disabled">
            <option>{selectedClass ? subject : 'Auto-mapped'}</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Period</label>
          <select disabled className="filter-input disabled">
            <option>{selectedClass ? period : 'Auto-mapped'}</option>
          </select>
        </div>

        <div className="filter-group date-picker-group">
          <label>Date</label>
          <div className="date-input-wrapper">
            <CalendarIcon className="date-icon" size={18} />
            <input 
              type="date" 
              value={date} 
              onChange={(e) => setDate(e.target.value)}
              className="filter-input with-icon"
            />
          </div>
        </div>

        <div className="filter-group submit-group">
          <label>&nbsp;</label>
          <button className="btn-save" style={{ width: '100%', justifyContent: 'center' }} onClick={handleFilterSubmit}>
            Load Data
          </button>
        </div>
      </div>

      {/* Main Content Area based on Tab */}
      {activeTab === 'mark' ? (
        students.length > 0 ? (
          <div className="attendance-table-card">
            <div className="table-responsive">
              <table className="attendance-table">
                <thead>
                  <tr>
                    <th>Roll No</th>
                    <th>Name</th>
                    <th className="action-col">Mark P/A</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id} className={student.status === '' ? 'unmarked-row' : ''}>
                      <td>{student.rollNo}</td>
                      <td>
                        <div className="student-name-cell">
                          <span>{student.name}</span>
                        </div>
                      </td>
                      <td className="action-col">
                        <div className="mark-actions">
                          <button 
                            className={`mark-btn present ${student.status === 'Present' ? 'active' : ''}`}
                            onClick={() => markStatus(student.id, 'Present')}
                          >
                            P
                          </button>
                          <button 
                            className={`mark-btn absent ${student.status === 'Absent' ? 'active' : ''}`}
                            onClick={() => markStatus(student.id, 'Absent')}
                          >
                            A
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="attendance-actions">
              <button className="btn-reset" onClick={handleReset}>
                <RotateCcw size={18} />
                Reset
              </button>
              <button className="btn-save" onClick={handleSave}>
                <Save size={18} />
                Save Attendance
              </button>
            </div>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">
              <CalendarIcon size={48} />
            </div>
            <h3>No Class Selected</h3>
            <p>Please select a class and section to view and mark attendance.</p>
          </div>
        )
      ) : (
        /* View Record Analysis Tab */
        selectedClass && date ? (
          <div className="attendance-analysis-container">
            <div className="analysis-stats-grid">
              <div className="stat-card primary">
                <div className="stat-icon"><Users size={24} /></div>
                <div className="stat-info">
                  <span className="stat-label">Total Students</span>
                  <span className="stat-value">32</span>
                </div>
              </div>
              <div className="stat-card success">
                <div className="stat-icon"><UserCheck size={24} /></div>
                <div className="stat-info">
                  <span className="stat-label">Present</span>
                  <span className="stat-value">28</span>
                </div>
              </div>
              <div className="stat-card danger">
                <div className="stat-icon"><UserX size={24} /></div>
                <div className="stat-info">
                  <span className="stat-label">Absent</span>
                  <span className="stat-value">4</span>
                </div>
              </div>
            </div>

            <div className="view-record-table-section">
              <div className="search-and-filter">
                <div className="search-container">
                  <Search size={18} className="search-icon" />
                  <input 
                    type="text" 
                    placeholder="Search by name or roll no..." 
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="search-input"
                  />
                </div>
              </div>

              <div className="attendance-table-card" style={{ marginTop: '0' }}>
                <div className="table-responsive">
                  <table className="attendance-table view-record-table">
                    <thead>
                      <tr>
                        <th>Roll No</th>
                        <th>Name</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentViewStudents.map((student) => (
                        <tr key={student.id}>
                          <td>{student.rollNo}</td>
                          <td>
                            <div className="student-name-cell">
                              <span>{student.name}</span>
                            </div>
                          </td>
                          <td>
                            <span className={`status-badge ${student.status ? student.status.toLowerCase() : 'unmarked'}`}>
                              {student.status || 'Unmarked'}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {currentViewStudents.length === 0 && (
                        <tr>
                          <td colSpan={3} style={{ textAlign: 'center', padding: '30px', color: '#888' }}>
                            No students found matching the criteria.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {totalPages > 1 && (
                <div className="pagination-container">
                  <button 
                    className="page-btn" 
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={safeCurrentPage === 1}
                  >
                    Previous
                  </button>
                  <span className="page-info">
                    Page {safeCurrentPage} of {totalPages}
                  </span>
                  <button 
                    className="page-btn" 
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={safeCurrentPage === totalPages}
                  >
                    Next
                  </button>
                </div>
              )}
            </div>

            <div className="analysis-watermark">
              <Clock size={14} /> 
              Attendance marked on {new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} at 09:15 AM
            </div>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">
              <CalendarIcon size={48} />
            </div>
            <h3>No Class Selected</h3>
            <p>Please select a class and section to view attendance analysis.</p>
          </div>
        )
      )}
    </div>
  )
}
