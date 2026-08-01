import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Download, X, FileText } from 'lucide-react'
import '../styles/Assessment.css'

interface Subject {
  name: string
  marks: number
  total: number
  grade: string
  percentage: number
}

interface Assessment {
  id: string
  name: string
  type: string
  date: string
  isRecent: boolean
  totalMarks: number
  totalObtained: number
  percentage: number
  subjects: Subject[]
}

const standardsData: Record<string, { label: string, academicYear: string }> = {
  '5': { label: '10th Standard', academicYear: '2026-27' },
  '4': { label: '9th Standard', academicYear: '2025-26' },
  '3': { label: '8th Standard', academicYear: '2024-25' },
  '2': { label: '7th Standard', academicYear: '2023-24' },
  '1': { label: '6th Standard', academicYear: '2022-23' },
}

export default function ParentAssessment() {
  const [activeTab, setActiveTab] = useState('FA 1')
  const [selectedStandard, setSelectedStandard] = useState<'1' | '2' | '3' | '4' | '5'>(() => {
    const saved = localStorage.getItem('selectedStandard')
    if (saved && ['1', '2', '3', '4', '5'].includes(saved)) {
      return saved as '1' | '2' | '3' | '4' | '5'
    }
    return '5'
  })
  const [isClassDropdownOpen, setIsClassDropdownOpen] = useState(false)
  const [showPreviewModal, setShowPreviewModal] = useState(false)
  const [studentName] = useState(() => {
    const saved = localStorage.getItem('activeStudent')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        return parsed.name
      } catch (e) {
        console.error(e)
      }
    }
    return 'Rohan Kumar'
  })
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsClassDropdownOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  const assessmentData: Record<string, Assessment> = {
    'FA 1': {
      id: 'fa1',
      name: 'Formative Assessment 1',
      type: 'Formative',
      date: 'February 2026',
      isRecent: false,
      totalMarks: 700,
      totalObtained: 580,
      percentage: 83,
      subjects: [
        { name: 'Mathematics', marks: 85, total: 100, grade: 'A', percentage: 85 },
        { name: 'Physics', marks: 74, total: 100, grade: 'B+', percentage: 74 },
        { name: 'Chemistry', marks: 80, total: 100, grade: 'A', percentage: 80 },
        { name: 'English', marks: 89, total: 100, grade: 'A+', percentage: 89 },
        { name: 'Biology', marks: 76, total: 100, grade: 'B+', percentage: 76 },
        { name: 'Computer Science', marks: 93, total: 100, grade: 'A+', percentage: 93 },
        { name: 'Hindi', marks: 83, total: 100, grade: 'A', percentage: 83 },
      ]
    },
    'FA 2': {
      id: 'fa2',
      name: 'Formative Assessment 2',
      type: 'Formative',
      date: 'January 2026',
      isRecent: false,
      totalMarks: 700,
      totalObtained: 570,
      percentage: 81,
      subjects: [
        { name: 'Mathematics', marks: 83, total: 100, grade: 'A', percentage: 83 },
        { name: 'Physics', marks: 72, total: 100, grade: 'B+', percentage: 72 },
        { name: 'Chemistry', marks: 78, total: 100, grade: 'B+', percentage: 78 },
        { name: 'English', marks: 87, total: 100, grade: 'A+', percentage: 87 },
        { name: 'Biology', marks: 74, total: 100, grade: 'B+', percentage: 74 },
        { name: 'Computer Science', marks: 91, total: 100, grade: 'A+', percentage: 91 },
        { name: 'Hindi', marks: 81, total: 100, grade: 'A', percentage: 81 },
      ]
    },
    'SA 1': {
      id: 'sa1',
      name: 'Summative Assessment 1',
      type: 'Summative',
      date: 'March 2026',
      isRecent: true,
      totalMarks: 700,
      totalObtained: 595,
      percentage: 85,
      subjects: [
        { name: 'Mathematics', marks: 88, total: 100, grade: 'A', percentage: 88 },
        { name: 'Physics', marks: 76, total: 100, grade: 'B+', percentage: 76 },
        { name: 'Chemistry', marks: 82, total: 100, grade: 'A', percentage: 82 },
        { name: 'English', marks: 91, total: 100, grade: 'A+', percentage: 91 },
        { name: 'Biology', marks: 78, total: 100, grade: 'B+', percentage: 78 },
        { name: 'Computer Science', marks: 95, total: 100, grade: 'A+', percentage: 95 },
        { name: 'Hindi', marks: 85, total: 100, grade: 'A', percentage: 85 },
      ]
    }
  }

  const currentAssessment = assessmentData[activeTab]

  const getGradeColor = (grade: string): string => {
    const gradeColors: Record<string, string> = {
      'A+': '#22c55e',
      'A': '#8b5cf6',
      'B+': '#3b82f6',
      'B': '#f59e0b',
      'C': '#ef4444'
    }
    return gradeColors[grade] || '#6b7280'
  }

  const getGradeBackgroundColor = (grade: string): string => {
    const gradeColors: Record<string, string> = {
      'A+': '#dcfce7',
      'A': '#ede9fe',
      'B+': '#dbeafe',
      'B': '#fef3c7',
      'C': '#fee2e2'
    }
    return gradeColors[grade] || '#f3f4f6'
  }

  const handleDownloadMarksCard = (assessmentName: string) => {
    alert(`Downloading Marks Card for ${assessmentName}...`)
  }

  return (
    <div className="assessment-container">
      {/* Tabs and Class Selector Row */}
      <div className="assessment-controls" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px', marginBottom: '30px' }}>
        
        {/* Tabs */}
        <div className="assessment-tabs" style={{ marginBottom: 0, flex: 1 }}>
          {Object.keys(assessmentData).map((tab) => (
            <button
              key={tab}
              className={`tab-button ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              <span className="tab-label">{tab}</span>
              <span className="tab-type">
                {assessmentData[tab].type}
              </span>
            </button>
          ))}
        </div>

        {/* Class Selector */}
        <div className="custom-class-selector" ref={dropdownRef}>
          <span className="selector-label">Academic Record:</span>
          <button 
            className={`class-dropdown-btn ${isClassDropdownOpen ? 'active' : ''}`}
            onClick={() => setIsClassDropdownOpen(!isClassDropdownOpen)}
          >
            <span>{standardsData[selectedStandard].label} ({standardsData[selectedStandard].academicYear})</span>
            <ChevronDown size={16} className={`chevron-icon ${isClassDropdownOpen ? 'open' : ''}`} />
          </button>
          
          {isClassDropdownOpen && (
            <div className="class-dropdown-menu">
              <div className="dropdown-options">
                {Object.keys(standardsData).sort((a, b) => Number(b) - Number(a)).map((key) => (
                  <button
                    key={key}
                    className={`class-dropdown-item ${selectedStandard === key ? 'selected' : ''}`}
                    onClick={() => {
                      setSelectedStandard(key as any)
                      localStorage.setItem('selectedStandard', key)
                      setIsClassDropdownOpen(false)
                    }}
                  >
                    {standardsData[key].label} ({standardsData[key].academicYear}) {key === '5' ? ' - Current' : ''}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Assessment Card */}
      <div className="assessment-card">
        <div className="card-header">
          <div className="card-title-section">
            <div>
              <h2>{currentAssessment.name}</h2>
              <p className="assessment-date">Conducted: {currentAssessment.date}</p>
            </div>
          </div>
          <div className="score-section">
            <div className="score-details" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
              <div className="total-score">
                <div className="score-value">{currentAssessment.totalObtained}</div>
                <div className="score-total">/{currentAssessment.totalMarks}</div>
              </div>
              <div className="assessment-class" style={{ color: '#5F3568', fontWeight: 600, fontSize: '15px', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                First Class
              </div>
            </div>
            <div className="percentage-badge">
              <div className="percentage-value">{currentAssessment.percentage}%</div>
            </div>
          </div>
        </div>

        {/* Subjects Grid */}
        <div className="subjects-grid">
          {currentAssessment.subjects.map((subject, index) => (
            <div key={index} className="subject-card">
              <div className="subject-header">
                <h3 className="subject-name">{subject.name}</h3>
                <div
                  className="grade-badge"
                  style={{
                    backgroundColor: getGradeBackgroundColor(subject.grade),
                  }}
                >
                  <span
                    className="grade-text"
                    style={{ color: getGradeColor(subject.grade) }}
                  >
                    {subject.grade}
                  </span>
                </div>
              </div>
              <div className="marks-row">
                <p className="subject-marks">
                  {subject.marks} / {subject.total} marks
                </p>
                <span className="percentage-text">{subject.percentage}%</span>
              </div>
              <div className="progress-container">
                <div className="progress-bar-background">
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${subject.percentage}%`,
                      backgroundColor: getGradeColor(subject.grade),
                    }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Grade Scale */}
        <div className="grade-scale" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', flexWrap: 'wrap', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
            <span className="grade-scale-label">Grade Scale:</span>
            <div className="grades-container">
              {['A+', 'A', 'B+', 'B'].map((grade) => (
                <div key={grade} className="grade-item">
                  <span
                    className="grade-dot"
                    style={{ backgroundColor: getGradeColor(grade) }}
                  ></span>
                  <span className="grade-name">{grade}</span>
                </div>
              ))}
            </div>
          </div>
          <button className="download-cert-btn" onClick={() => setShowPreviewModal(true)}>
            <Download size={14} /> Download Marks Card
          </button>
        </div>
      </div>

      {/* Marks Card Preview Modal */}
      {showPreviewModal && (
        <div className="preview-modal-overlay" onClick={() => setShowPreviewModal(false)}>
          <div className="preview-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="preview-modal-header">
              <div className="header-left" style={{ display: 'flex', alignItems: 'center' }}>
                <FileText className="preview-header-icon" size={20} style={{ color: '#5F3568', marginRight: '8px' }} />
                <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#1f2937', fontWeight: 700 }}>Marks Card Preview</h3>
              </div>
              <button className="preview-modal-close" onClick={() => setShowPreviewModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', display: 'flex', alignItems: 'center' }}>
                <X size={18} />
              </button>
            </div>
            
            <div className="preview-modal-body">
              <div className="report-card-container">
                {/* School Branding */}
                <div className="report-school-header">
                  <img src="/logo.png" alt="Vidhyardhi School Logo" className="report-logo" />
                  <div className="school-details">
                    <h1>VIDHYARDHI SCHOOL</h1>
                    <p className="school-sub">Affiliated to CBSE, New Delhi | Code: 2026-27</p>
                  </div>
                </div>
                
                <div className="report-divider"></div>
                
                {/* Report Card Title */}
                <h2 className="report-title">ACADEMIC REPORT CARD</h2>
                
                {/* Student Info */}
                <div className="report-student-info">
                  <div className="info-col">
                    <p><strong>Student Name:</strong> {studentName}</p>
                    <p><strong>Standard/Grade:</strong> {standardsData[selectedStandard].label}</p>
                  </div>
                  <div className="info-col">
                    <p><strong>Academic Year:</strong> {standardsData[selectedStandard].academicYear}</p>
                    <p><strong>Assessment:</strong> {currentAssessment.name} ({currentAssessment.type})</p>
                  </div>
                </div>
                
                {/* Report Table */}
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Marks Obtained</th>
                      <th>Max Marks</th>
                      <th>Percentage</th>
                      <th>Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentAssessment.subjects.map((sub, idx) => (
                      <tr key={idx}>
                        <td>{sub.name}</td>
                        <td>{sub.marks}</td>
                        <td>{sub.total}</td>
                        <td>{sub.percentage}%</td>
                        <td><span className={`report-grade-badge grade-${sub.grade.replace('+', 'plus')}`}>{sub.grade}</span></td>
                      </tr>
                    ))}
                    <tr className="report-total-row">
                      <td><strong>Total Marks</strong></td>
                      <td><strong>{currentAssessment.totalObtained}</strong></td>
                      <td><strong>{currentAssessment.totalMarks}</strong></td>
                      <td><strong>{currentAssessment.percentage}%</strong></td>
                      <td><strong>First Class</strong></td>
                    </tr>
                  </tbody>
                </table>
                
                {/* Signatures */}
                <div className="report-signatures">
                  <div className="sig-block">
                    <div className="sig-line"></div>
                    <p>Class Teacher</p>
                  </div>
                  <div className="sig-block">
                    <div className="sig-line-stamp">
                      <span className="school-stamp">VIDHYARDHI SCHOOL</span>
                    </div>
                    <p>Principal Signature</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="preview-modal-footer">
              <button className="preview-btn-cancel" onClick={() => setShowPreviewModal(false)}>
                Close Preview
              </button>
              <button 
                className="preview-btn-download" 
                onClick={() => {
                  handleDownloadMarksCard(currentAssessment.name)
                  setShowPreviewModal(false)
                }}
              >
                <Download size={14} /> Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
