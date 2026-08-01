import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Download, X, FileText } from 'lucide-react'
import '../styles/Assessment.css'
import {
  getParentAcademicRecords,
  getParentAssessments,
  type ParentAcademicRecord,
  type ParentAssessmentItem
} from '../../utils/student'

export default function ParentAssessment() {
  const [academicRecords, setAcademicRecords] = useState<ParentAcademicRecord[]>([])
  const [selectedRecord, setSelectedRecord] = useState<ParentAcademicRecord | null>(null)
  
  const [assessments, setAssessments] = useState<ParentAssessmentItem[]>([])
  const [activeTabId, setActiveTabId] = useState<string>('')
  
  const [isClassDropdownOpen, setIsClassDropdownOpen] = useState(false)
  const [showPreviewModal, setShowPreviewModal] = useState(false)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  // Retrieve active student info
  const activeStudentStr = localStorage.getItem('activeStudent')
  const activeStudent = activeStudentStr ? JSON.parse(activeStudentStr) : { name: 'Arjun Kumar', id: 2 }
  const studentId = activeStudent.id || activeStudent.studentId || 2

  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsClassDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  // 1. Fetch Academic Records API: GET /api/v1/parent/academic-records?studentId=...
  useEffect(() => {
    const fetchRecords = async () => {
      try {
        const records = await getParentAcademicRecords(studentId)
        if (Array.isArray(records) && records.length > 0) {
          setAcademicRecords(records)
          // Find matching record or default to first
          const currentRec = records.find(r => String(r.student_id) === String(studentId)) || records[0]
          setSelectedRecord(currentRec)
        }
      } catch (err: any) {
        console.error('Error fetching academic records API:', err)
      }
    }
    fetchRecords()
  }, [studentId])

  // 2. Fetch Assessments API: GET /api/v1/parent/assessments?studentId=...
  useEffect(() => {
    const fetchAssessmentsData = async () => {
      setLoading(true)
      setError(null)
      try {
        const queryStudentId = selectedRecord?.student_id || studentId
        const data = await getParentAssessments(queryStudentId)
        if (Array.isArray(data) && data.length > 0) {
          setAssessments(data)
          setActiveTabId(data[0].id)
        } else {
          setAssessments([])
          setActiveTabId('')
        }
      } catch (err: any) {
        console.error('Error fetching parent assessments API:', err)
        setError(err.message || 'Failed to load assessment details')
      } finally {
        setLoading(false)
      }
    }
    fetchAssessmentsData()
  }, [selectedRecord, studentId])

  const currentAssessment = assessments.find(a => String(a.id) === String(activeTabId)) || assessments[0]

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
          {assessments.map((ass) => (
            <button
              key={ass.id}
              className={`tab-button ${String(activeTabId) === String(ass.id) ? 'active' : ''}`}
              onClick={() => setActiveTabId(ass.id)}
            >
              <span className="tab-label">{ass.name}</span>
              <span className="tab-type">
                {ass.type}
              </span>
            </button>
          ))}
        </div>

        {/* Academic Record Selector */}
        <div className="custom-class-selector" ref={dropdownRef}>
          <span className="selector-label">Academic Record:</span>
          <button 
            className={`class-dropdown-btn ${isClassDropdownOpen ? 'active' : ''}`}
            onClick={() => setIsClassDropdownOpen(!isClassDropdownOpen)}
          >
            <span>
              {selectedRecord 
                ? `${selectedRecord.class_name} (${selectedRecord.academic_year})` 
                : 'Select Academic Record'}
            </span>
            <ChevronDown size={16} className={`chevron-icon ${isClassDropdownOpen ? 'open' : ''}`} />
          </button>
          
          {isClassDropdownOpen && (
            <div className="class-dropdown-menu">
              <div className="dropdown-options">
                {academicRecords.map((rec) => (
                  <button
                    key={`${rec.student_id}-${rec.class_id}`}
                    className={`class-dropdown-item ${selectedRecord?.class_id === rec.class_id ? 'selected' : ''}`}
                    onClick={() => {
                      setSelectedRecord(rec)
                      setIsClassDropdownOpen(false)
                    }}
                  >
                    {rec.class_name} ({rec.academic_year})
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '60px', textAlign: 'center', color: '#64748b', fontSize: '15px' }}>
          Loading assessment details...
        </div>
      ) : error ? (
        <div style={{ padding: '40px', textAlign: 'center', color: '#ef4444' }}>
          {error}
        </div>
      ) : !currentAssessment ? (
        <div style={{ padding: '60px', textAlign: 'center', color: '#94a3b8' }}>
          No assessment records available for this student.
        </div>
      ) : (
        /* Assessment Card */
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
                  {currentAssessment.percentage >= 60 ? 'First Class' : currentAssessment.percentage >= 35 ? 'Pass' : 'Requires Improvement'}
                </div>
              </div>
              <div className="percentage-badge">
                <div className="percentage-value">{currentAssessment.percentage}%</div>
              </div>
            </div>
          </div>

          {/* Subjects Grid */}
          {currentAssessment.subjects && currentAssessment.subjects.length > 0 ? (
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
          ) : (
            <div style={{ padding: '30px', textAlign: 'center', color: '#94a3b8', background: '#f8fafc', borderRadius: '12px', marginBottom: '20px' }}>
              Marks evaluation in progress for this assessment.
            </div>
          )}

          {/* Grade Scale & Download Button */}
          <div className="grade-scale" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', flexWrap: 'wrap', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
              <span className="grade-scale-label">Grade Scale:</span>
              <div className="grades-container">
                {['A+', 'A', 'B+', 'B', 'C'].map((grade) => (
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
      )}

      {/* Marks Card Preview Modal */}
      {showPreviewModal && currentAssessment && (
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
                    <p className="school-sub">Affiliated to CBSE, New Delhi | Code: {selectedRecord?.academic_year || '2026-27'}</p>
                  </div>
                </div>
                
                <div className="report-divider"></div>
                
                {/* Report Card Title */}
                <h2 className="report-title">ACADEMIC REPORT CARD</h2>
                
                {/* Student Info */}
                <div className="report-student-info">
                  <div className="info-col">
                    <p><strong>Student Name:</strong> {activeStudent.name}</p>
                    <p><strong>Standard/Grade:</strong> {selectedRecord?.class_name || '1st Standard'}</p>
                  </div>
                  <div className="info-col">
                    <p><strong>Academic Year:</strong> {selectedRecord?.academic_year || '2026-27'}</p>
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
                    {currentAssessment.subjects && currentAssessment.subjects.length > 0 ? (
                      currentAssessment.subjects.map((sub, idx) => (
                        <tr key={idx}>
                          <td>{sub.name}</td>
                          <td>{sub.marks}</td>
                          <td>{sub.total}</td>
                          <td>{sub.percentage}%</td>
                          <td><span className={`report-grade-badge grade-${sub.grade.replace('+', 'plus')}`}>{sub.grade}</span></td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: '16px', color: '#94a3b8' }}>
                          No marks entered for this assessment yet.
                        </td>
                      </tr>
                    )}
                    <tr className="report-total-row">
                      <td><strong>Total Marks</strong></td>
                      <td><strong>{currentAssessment.totalObtained}</strong></td>
                      <td><strong>{currentAssessment.totalMarks}</strong></td>
                      <td><strong>{currentAssessment.percentage}%</strong></td>
                      <td><strong>{currentAssessment.percentage >= 60 ? 'First Class' : 'Pass'}</strong></td>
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
