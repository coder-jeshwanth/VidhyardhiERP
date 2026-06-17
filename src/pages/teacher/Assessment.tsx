import { useState, useEffect } from 'react'
import { Save, RotateCcw, FileEdit, Award, Search } from 'lucide-react'
import '../../styles/teacher/Assessment.css'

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

// Generate 32 students with empty marks initially
const dummyStudents = Array.from({ length: 32 }, (_, i) => ({
  id: i + 1,
  rollNo: (101 + i).toString(),
  name: `${firstNames[i % firstNames.length]} ${lastNames[i % lastNames.length]}`,
  marks: '' // String to allow empty input
}))

export default function Assessment() {
  const [academicYear, setAcademicYear] = useState('2025-2026')
  const [selectedClass, setSelectedClass] = useState('')
  const [assessmentType, setAssessmentType] = useState('')
  const [students, setStudents] = useState<{id: number, rollNo: string, name: string, marks: string}[]>([])
  
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  // Auto-mapped values
  const subject = "Mathematics"
  const maxMarks = 100
  const assessmentDate = "25 October 2026"

  // Clear students when filter changes
  useEffect(() => {
    setStudents([])
  }, [academicYear, selectedClass, assessmentType])

  const handleFilterSubmit = () => {
    if (academicYear && selectedClass && assessmentType) {
      setStudents(JSON.parse(JSON.stringify(dummyStudents)))
      setSearchQuery('')
      setCurrentPage(1)
    } else {
      alert("Please select all filter options before submitting.")
    }
  }

  const calculateGrade = (marksStr: string) => {
    if (!marksStr) return '-'
    const marks = Number(marksStr)
    const percentage = (marks / maxMarks) * 100
    if (percentage >= 90) return 'A+'
    if (percentage >= 80) return 'A'
    if (percentage >= 70) return 'B+'
    if (percentage >= 60) return 'B'
    if (percentage >= 50) return 'C+'
    return 'C'
  }

  const getPercentage = (marksStr: string) => {
    if (!marksStr) return 0
    return Math.min(100, Math.max(0, (Number(marksStr) / maxMarks) * 100))
  }

  const getProgressColor = (percentage: number) => {
    if (percentage >= 80) return '#10b981' // Green
    if (percentage >= 60) return '#f59e0b' // Yellow
    if (percentage >= 40) return '#f97316' // Orange
    return '#ef4444' // Red
  }

  const handleMarkChange = (id: number, value: string) => {
    // Only allow numbers and empty string
    if (value !== '' && !/^\d+$/.test(value)) return
    
    // Validate max marks
    if (value !== '' && Number(value) > maxMarks) return

    setStudents(students.map(student => 
      student.id === id ? { ...student, marks: value } : student
    ))
  }

  const handleSave = () => {
    const unmarkedCount = students.filter(s => s.marks === '').length
    if (unmarkedCount > 0) {
      alert(`Please enter marks for all students. ${unmarkedCount} left.`)
      return
    }
    alert('Marks saved successfully!')
  }

  const handleReset = () => {
    if (selectedClass && assessmentType) {
      setStudents(JSON.parse(JSON.stringify(dummyStudents)))
    }
  }

  // Pagination logic
  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.rollNo.includes(searchQuery)
  )

  const studentsPerPage = 8
  const totalPages = Math.ceil(filteredStudents.length / studentsPerPage) || 1
  const safeCurrentPage = Math.min(currentPage, totalPages)
  
  const indexOfLastStudent = safeCurrentPage * studentsPerPage
  const indexOfFirstStudent = indexOfLastStudent - studentsPerPage
  const currentStudents = filteredStudents.slice(indexOfFirstStudent, indexOfLastStudent)

  return (
    <div className="teacher-assessment-container">
      {/* Filters Section */}
      <div className="assessment-filters-card">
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
          <label>Assessment Type</label>
          <select 
            value={assessmentType} 
            onChange={(e) => setAssessmentType(e.target.value)}
            className="filter-input"
          >
            <option value="">Select Assessment</option>
            <option value="FA1">FA1</option>
            <option value="FA2">FA2</option>
            <option value="SA1">SA1</option>
            <option value="SA2">SA2</option>
          </select>
        </div>

        <div className="filter-group submit-group">
          <label>&nbsp;</label>
          <button className="btn-save" style={{ width: '100%', justifyContent: 'center' }} onClick={handleFilterSubmit}>
            Load Data
          </button>
        </div>
      </div>

      {students.length > 0 ? (
        <>
          {/* Assessment Info Header */}
          <div className="assessment-info-header">
            <div className="info-icon-wrapper">
              <Award size={32} className="info-icon" />
            </div>
            <div className="info-content">
              <h2 style={{ color: '#ffffff' }}>{assessmentType} Examination - {subject}</h2>
              <div className="info-badges">
                <span className="info-badge">Class: <strong>{selectedClass.replace('-', ' - ')} Section</strong></span>
                <span className="info-badge">Date: <strong>{assessmentDate}</strong></span>
                <span className="info-badge">Max Marks: <strong>{maxMarks}</strong></span>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="search-and-filter" style={{ marginTop: '20px', marginBottom: '4px' }}>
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

          {/* Table Section */}
          <div className="assessment-table-card">
            <div className="table-responsive">
              <table className="assessment-table">
                <thead>
                  <tr>
                    <th>Roll No</th>
                    <th>Student Name</th>
                    <th>Marks Obtained</th>
                    <th>Max Marks</th>
                    <th>Grade</th>
                    <th>Performance</th>
                  </tr>
                </thead>
                <tbody>
                  {currentStudents.map((student) => {
                    const percentage = getPercentage(student.marks)
                    const grade = calculateGrade(student.marks)
                    
                    return (
                      <tr key={student.id}>
                        <td>{student.rollNo}</td>
                        <td className="student-name-cell">{student.name}</td>
                        <td>
                          <input 
                            type="text" 
                            className="marks-input"
                            value={student.marks}
                            onChange={(e) => handleMarkChange(student.id, e.target.value)}
                            placeholder="-"
                          />
                        </td>
                        <td className="text-gray">{maxMarks}</td>
                        <td>
                          <span className={`grade-pill grade-${grade.replace('+', 'plus')}`}>
                            {grade}
                          </span>
                        </td>
                        <td className="performance-cell">
                          <div className="progress-bar-container">
                            <div 
                              className="progress-bar-fill" 
                              style={{ 
                                width: `${percentage}%`,
                                backgroundColor: getProgressColor(percentage)
                              }}
                            ></div>
                          </div>
                          <span className="percentage-text">{student.marks ? `${Math.round(percentage)}%` : '-'}</span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination inside the card */}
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
            
            <div className="assessment-actions">
              <button className="btn-reset" onClick={handleReset}>
                <RotateCcw size={18} />
                Reset
              </button>
              <button className="btn-save" onClick={handleSave}>
                <Save size={18} />
                Save Marks
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="empty-state">
          <div className="empty-state-icon">
            <FileEdit size={48} />
          </div>
          <h3>Select Filters to Enter Marks</h3>
          <p>Please select a class, section, and assessment type to load the student list.</p>
        </div>
      )}
    </div>
  )
}
