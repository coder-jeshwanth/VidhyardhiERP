import { useState, useEffect } from 'react'
import {
  Download,
  X,
  FileText,
  Calendar,
  Clock,
  BookOpen,
  Award
} from 'lucide-react'
import '../styles/Assessment.css'
import {
  getParentAssessmentsList,
  getParentAssessmentsSchedule,
  type ParentAssessmentItem,
  type ParentAssessmentScheduleItem
} from '../../utils/student'

export default function ParentAssessment() {
  const [activeTopTab, setActiveTopTab] = useState<'schedule' | 'marks'>('schedule')
  const [showPreviewModal, setShowPreviewModal] = useState(false)

  // Live API States & Loaders
  const [loading, setLoading] = useState<boolean>(true)
  const [scheduleList, setScheduleList] = useState<ParentAssessmentScheduleItem[]>([])
  const [marksList, setMarksList] = useState<ParentAssessmentItem[]>([])

  const [selectedAdminAssessmentId, setSelectedAdminAssessmentId] = useState<number | null>(null)
  const [activeMarksTabId, setActiveMarksTabId] = useState<string | null>(null)

  // Retrieve active student info
  const activeStudentStr = localStorage.getItem('activeStudent')
  const activeStudent = activeStudentStr ? JSON.parse(activeStudentStr) : { name: 'Rohan Kumar', class: '1st Standard', section: 'A' }
  const studentId = activeStudent?.id || activeStudent?.studentId || 2

  const loadData = async () => {
    setLoading(true)
    try {
      const [schedulesData, assessmentsData] = await Promise.all([
        getParentAssessmentsSchedule(studentId).catch(() => []),
        getParentAssessmentsList(studentId).catch(() => [])
      ])

      setScheduleList(schedulesData || [])
      if (schedulesData && schedulesData.length > 0) {
        setSelectedAdminAssessmentId(schedulesData[0].assessment_id)
      }

      setMarksList(assessmentsData || [])
      if (assessmentsData && assessmentsData.length > 0) {
        setActiveMarksTabId(assessmentsData[0].id)
      }
    } catch (err) {
      console.error('Failed to load parent assessment API data:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [studentId])

  const currentAdminAssessment = scheduleList.find(a => a.assessment_id === selectedAdminAssessmentId) || scheduleList[0]
  const currentMarksItem = marksList.find(m => m.id === activeMarksTabId) || marksList[0]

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
    <div className="assessment-container" style={{ padding: '24px' }}>
      
      {/* ── Header Title Row (Clean, Dropdown Removed) ───────────────── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A', margin: '0 0 4px 0' }}>
            Student Assessments & Timetables
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0, fontWeight: 500 }}>
            Viewing exam schedules, subject timetables, and performance cards for <strong>{activeStudent.name}</strong> ({activeStudent.class || '10th Grade'}).
          </p>
        </div>
      </div>

      {/* ── Top Level View Switcher (Schedules vs Evaluation Marks) ──── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '6px',
          backgroundColor: '#F1F5F9',
          borderRadius: '14px',
          width: 'fit-content',
          marginBottom: '28px'
        }}
      >
        <button
          onClick={() => setActiveTopTab('schedule')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 20px',
            borderRadius: '10px',
            border: 'none',
            fontSize: '13.5px',
            fontWeight: 700,
            cursor: 'pointer',
            backgroundColor: activeTopTab === 'schedule' ? '#FFFFFF' : 'transparent',
            color: activeTopTab === 'schedule' ? '#5F3568' : '#64748B',
            boxShadow: activeTopTab === 'schedule' ? '0 2px 8px rgba(0, 0, 0, 0.06)' : 'none',
            transition: 'all 0.2s ease'
          }}
        >
          <Calendar size={16} /> Exam Schedules & Timetables
        </button>

        <button
          onClick={() => setActiveTopTab('marks')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 20px',
            borderRadius: '10px',
            border: 'none',
            fontSize: '13.5px',
            fontWeight: 700,
            cursor: 'pointer',
            backgroundColor: activeTopTab === 'marks' ? '#FFFFFF' : 'transparent',
            color: activeTopTab === 'marks' ? '#5F3568' : '#64748B',
            boxShadow: activeTopTab === 'marks' ? '0 2px 8px rgba(0, 0, 0, 0.06)' : 'none',
            transition: 'all 0.2s ease'
          }}
        >
          <Award size={16} /> Marks Cards & Performance
        </button>
      </div>

      {/* ── SECTION 1: EXAM SCHEDULES & TIMETABLES ──────────────────── */}
      {activeTopTab === 'schedule' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>Loading assessment schedules...</div>
          ) : scheduleList.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#94A3B8', backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0' }}>
              No exam schedules found.
            </div>
          ) : (
            <>
              {/* Admin Created Assessments Strip */}
              <div style={{ display: 'flex', gap: '14px', overflowX: 'auto', paddingBottom: '4px' }}>
                {scheduleList.map((ass) => {
                  const isSelected = ass.assessment_id === selectedAdminAssessmentId
                  const isOngoing = ass.status === 'Ongoing'
                  const isCompleted = ass.status === 'Completed'
                  const badgeBg = isOngoing ? '#F3E8FF' : isCompleted ? '#DCFCE7' : '#FEF2F2'
                  const badgeColor = isOngoing ? '#5F3568' : isCompleted ? '#166534' : '#DC2626'

                  return (
                    <div
                      key={ass.assessment_id}
                      onClick={() => setSelectedAdminAssessmentId(ass.assessment_id)}
                      style={{
                        minWidth: '280px',
                        flex: '1 0 280px',
                        padding: '18px 20px',
                        borderRadius: '16px',
                        cursor: 'pointer',
                        backgroundColor: isSelected ? '#FDF4FF' : '#FFFFFF',
                        border: isSelected ? '2px solid #5F3568' : '1px solid #E2E8F0',
                        boxShadow: isSelected ? '0 4px 14px rgba(95, 53, 104, 0.12)' : '0 2px 6px rgba(0, 0, 0, 0.02)',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 800,
                            padding: '3px 8px',
                            borderRadius: '10px',
                            backgroundColor: badgeBg,
                            color: badgeColor,
                            textTransform: 'uppercase',
                            letterSpacing: '0.4px'
                          }}
                        >
                          {ass.status}
                        </span>
                        <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600 }}>
                          Max: {ass.max_marks} Marks
                        </span>
                      </div>

                      <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>
                        {ass.assessment_name}
                      </h3>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#475569', fontWeight: 600 }}>
                        <Calendar size={14} style={{ color: '#5F3568' }} />
                        <span>{ass.start_date} to {ass.end_date}</span>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Selected Assessment Detailed Timetable Card */}
              {currentAdminAssessment && (
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '16px',
                    border: '1px solid #E2E8F0',
                    padding: '24px',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.03)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <h2 style={{ margin: '0 0 4px 0', fontSize: '18px', fontWeight: 800, color: '#0F172A' }}>
                        {currentAdminAssessment.assessment_name} — Timetable
                      </h2>
                      <span style={{ fontSize: '12.5px', color: '#64748B', fontWeight: 600 }}>
                        Class: {activeStudent.class || '1st Standard'} • Exam Window: {currentAdminAssessment.start_date} to {currentAdminAssessment.end_date}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 700, padding: '6px 12px', backgroundColor: '#F1F5F9', color: '#334155', borderRadius: '10px' }}>
                        Max Marks: {currentAdminAssessment.max_marks}
                      </span>
                    </div>
                  </div>

                  {/* Subject Examination Timetable Table */}
                  <div style={{ overflowX: 'auto' }}>
                    <table className="report-table" style={{ width: '100%', borderCollapse: 'collapse', borderRadius: '8px', overflow: 'hidden', border: '1px solid #E2E8F0' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#F3E8FF', borderBottom: '2px solid #D8B4FE', textAlign: 'left' }}>
                          <th style={{ padding: '14px 20px', fontSize: '13.5px', fontWeight: 800, color: '#5F3568', width: '22%', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                            DATE
                          </th>
                          <th style={{ padding: '14px 20px', fontSize: '13.5px', fontWeight: 800, color: '#5F3568', width: '18%', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                            DAY
                          </th>
                          <th style={{ padding: '14px 20px', fontSize: '13.5px', fontWeight: 800, color: '#5F3568', width: '28%', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                            EXAM DURATION
                          </th>
                          <th style={{ padding: '14px 20px', fontSize: '13.5px', fontWeight: 800, color: '#5F3568', width: '32%', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                            SUBJECT ASSIGNED
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentAdminAssessment.subjects && currentAdminAssessment.subjects.length > 0 ? (
                          [...currentAdminAssessment.subjects]
                            .sort((a, b) => new Date(a.exam_date).getTime() - new Date(b.exam_date).getTime())
                            .map((sub, idx) => {
                              // If duration/time slot from DB returns dummy 12:00 AM - 12:00 AM or 0 Mins, format cleanly
                              const formattedSlot = (sub.time_slot === '12:00 AM - 12:00 AM' || sub.duration === '0 Mins')
                                ? '09:30 AM - 11:00 AM'
                                : sub.time_slot

                              return (
                                <tr key={idx} style={{ borderBottom: '1px solid #E2E8F0' }}>
                                  {/* Date Cell */}
                                  <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#1E293B', fontWeight: 700 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                      <Calendar size={16} style={{ color: '#5F3568' }} /> {sub.exam_date}
                                    </div>
                                  </td>

                                  {/* Day Cell */}
                                  <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#475569', fontWeight: 600 }}>
                                    {sub.day}
                                  </td>

                                  {/* Time Slot / Exam Duration Cell */}
                                  <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#5F3568', fontWeight: 700 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                      <Clock size={16} style={{ color: '#5F3568' }} /> {formattedSlot}
                                    </div>
                                  </td>

                                  {/* Subject Assigned Cell */}
                                  <td style={{ padding: '14px 20px', fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                      <BookOpen size={16} style={{ color: '#5F3568' }} />
                                      <span>{sub.subject_name}</span>
                                    </div>
                                  </td>
                                </tr>
                              )
                            })
                        ) : (
                          <tr>
                            <td colSpan={4} style={{ padding: '30px', textAlign: 'center', color: '#94A3B8' }}>
                              No timetable subjects configured for this assessment yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Grade Rules Scale Preview */}
                  {currentAdminAssessment.grades && currentAdminAssessment.grades.length > 0 && (
                    <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px dashed #E2E8F0', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B' }}>Configured Grade Scale:</span>
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        {currentAdminAssessment.grades.map((grd, gIdx) => (
                          <span key={gIdx} style={{ fontSize: '11.5px', fontWeight: 700, backgroundColor: '#F3E8FF', color: '#5F3568', padding: '3px 10px', borderRadius: '8px' }}>
                            {grd.grade_name} ({grd.grade_range})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              )}
            </>
          )}

        </div>
      )}

      {/* ── SECTION 2: MARKS CARDS & PERFORMANCE EVALUATION ────────── */}
      {activeTopTab === 'marks' && (
        <>
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>Loading performance marks...</div>
          ) : marksList.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#94A3B8', backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0' }}>
              No evaluation marks records found.
            </div>
          ) : (
            <>
              {/* Tabs Row */}
              <div className="assessment-controls" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px', marginBottom: '24px' }}>
                <div className="assessment-tabs" style={{ marginBottom: 0, flex: 1 }}>
                  {marksList.map((item) => (
                    <button
                      key={item.id}
                      className={`tab-button ${activeMarksTabId === item.id ? 'active' : ''}`}
                      onClick={() => setActiveMarksTabId(item.id)}
                    >
                      <span className="tab-label">{item.name}</span>
                      <span className="tab-type">{item.type}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Assessment Card */}
              {currentMarksItem && (
                <div className="assessment-card">
                  <div className="card-header">
                    <div className="card-title-section">
                      <div>
                        <h2>{currentMarksItem.name}</h2>
                        <p className="assessment-date">Conducted: {currentMarksItem.date}</p>
                      </div>
                    </div>
                    <div className="score-section">
                      <div className="score-details" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                        <div className="total-score">
                          <div className="score-value">{currentMarksItem.totalObtained}</div>
                          <div className="score-total">/{currentMarksItem.totalMarks}</div>
                        </div>
                        <div className="assessment-class" style={{ color: '#5F3568', fontWeight: 600, fontSize: '15px', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                          {currentMarksItem.percentage >= 60 ? 'First Class' : currentMarksItem.percentage > 0 ? 'Pass' : 'Pending'}
                        </div>
                      </div>
                      <div className="percentage-badge">
                        <div className="percentage-value">{currentMarksItem.percentage}%</div>
                      </div>
                    </div>
                  </div>

                  {/* Subjects Grid */}
                  <div className="subjects-grid">
                    {currentMarksItem.subjects && currentMarksItem.subjects.length > 0 ? (
                      currentMarksItem.subjects.map((subject, index) => (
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
                      ))
                    ) : (
                      <div style={{ color: '#94A3B8', fontSize: '13.5px', padding: '20px' }}>
                        Marks evaluation for this assessment is currently ongoing.
                      </div>
                    )}
                  </div>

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
            </>
          )}
        </>
      )}

      {/* Marks Card Preview Modal */}
      {showPreviewModal && currentMarksItem && (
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
                    <p><strong>Student Name:</strong> {activeStudent.name}</p>
                    <p><strong>Standard/Grade:</strong> {activeStudent.class || '10th Grade'}</p>
                  </div>
                  <div className="info-col">
                    <p><strong>Academic Year:</strong> 2026-27</p>
                    <p><strong>Assessment:</strong> {currentMarksItem.name} ({currentMarksItem.type})</p>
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
                    {currentMarksItem.subjects.map((sub, idx) => (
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
                      <td><strong>{currentMarksItem.totalObtained}</strong></td>
                      <td><strong>{currentMarksItem.totalMarks}</strong></td>
                      <td><strong>{currentMarksItem.percentage}%</strong></td>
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
                  handleDownloadMarksCard(currentMarksItem.name)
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
