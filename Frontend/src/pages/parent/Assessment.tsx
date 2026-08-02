import { useState } from 'react'
import {
  Download,
  X,
  FileText,
  Calendar,
  Clock,
  BookOpen,
  Award,
  GripVertical
} from 'lucide-react'
import '../styles/Assessment.css'

interface SubjectExam {
  subject_name: string
  exam_date: string
  day: string
  duration: string
  time_slot: string
  teacher_name: string
  room_no?: string
  max_marks: number
}

interface AdminAssessment {
  assessment_id: number
  assessment_name: string
  status: 'Completed' | 'Ongoing' | 'Scheduled'
  start_date: string
  end_date: string
  max_marks: number
  badgeBg: string
  badgeColor: string
  subjects: SubjectExam[]
}

interface MarksCardSubject {
  name: string
  marks: number
  total: number
  grade: string
  percentage: number
}

interface AssessmentMarksItem {
  id: string
  name: string
  type: string
  date: string
  totalMarks: number
  totalObtained: number
  percentage: number
  subjects: MarksCardSubject[]
}

export default function ParentAssessment() {
  const [activeTopTab, setActiveTopTab] = useState<'schedule' | 'marks'>('schedule')
  const [showPreviewModal, setShowPreviewModal] = useState(false)

  // Retrieve active student info
  const activeStudentStr = localStorage.getItem('activeStudent')
  const activeStudent = activeStudentStr ? JSON.parse(activeStudentStr) : { name: 'Rohan Kumar', class: '10th Grade', section: 'A' }

  // 1. Hardcoded Scheduled & Upcoming Assessments created by Admin
  const adminAssessments: AdminAssessment[] = [
    {
      assessment_id: 101,
      assessment_name: 'Formative Assessment 1 (FA-1)',
      status: 'Ongoing',
      start_date: 'Aug 01, 2026',
      end_date: 'Aug 05, 2026',
      max_marks: 50,
      badgeBg: '#F3E8FF',
      badgeColor: '#5F3568',
      subjects: [
        { subject_name: 'Mathematics', exam_date: 'Aug 01, 2026', day: 'Saturday', duration: '1 Hr 30 Mins', time_slot: '09:30 AM - 11:00 AM', teacher_name: 'Edward Will', max_marks: 50 },
        { subject_name: 'Science', exam_date: 'Aug 02, 2026', day: 'Sunday', duration: '1 Hr 30 Mins', time_slot: '09:30 AM - 11:00 AM', teacher_name: 'Sam C', max_marks: 50 },
        { subject_name: 'English', exam_date: 'Aug 03, 2026', day: 'Monday', duration: '1 Hr 30 Mins', time_slot: '09:30 AM - 11:00 AM', teacher_name: 'Jane P L', max_marks: 50 },
        { subject_name: 'Social Studies', exam_date: 'Aug 04, 2026', day: 'Tuesday', duration: '1 Hr 30 Mins', time_slot: '09:30 AM - 11:00 AM', teacher_name: 'Kiran M', max_marks: 50 },
        { subject_name: 'Telugu', exam_date: 'Aug 05, 2026', day: 'Wednesday', duration: '1 Hr 30 Mins', time_slot: '09:30 AM - 11:00 AM', teacher_name: 'Ramesh K', max_marks: 50 }
      ]
    },
    {
      assessment_id: 102,
      assessment_name: 'Mid-Term Examinations 2026',
      status: 'Scheduled',
      start_date: 'Aug 15, 2026',
      end_date: 'Aug 22, 2026',
      max_marks: 100,
      badgeBg: '#FEF2F2',
      badgeColor: '#DC2626',
      subjects: [
        { subject_name: 'Mathematics', exam_date: 'Aug 15, 2026', day: 'Saturday', duration: '3 Hours', time_slot: '09:30 AM - 12:30 PM', teacher_name: 'Edward Will', max_marks: 100 },
        { subject_name: 'Physics', exam_date: 'Aug 17, 2026', day: 'Monday', duration: '3 Hours', time_slot: '09:30 AM - 12:30 PM', teacher_name: 'Sam C', max_marks: 100 },
        { subject_name: 'Chemistry', exam_date: 'Aug 18, 2026', day: 'Tuesday', duration: '3 Hours', time_slot: '09:30 AM - 12:30 PM', teacher_name: 'Anita R', max_marks: 100 },
        { subject_name: 'English', exam_date: 'Aug 19, 2026', day: 'Wednesday', duration: '3 Hours', time_slot: '09:30 AM - 12:30 PM', teacher_name: 'Jane P L', max_marks: 100 },
        { subject_name: 'Social Studies', exam_date: 'Aug 20, 2026', day: 'Thursday', duration: '3 Hours', time_slot: '09:30 AM - 12:30 PM', teacher_name: 'Kiran M', max_marks: 100 },
        { subject_name: 'Telugu', exam_date: 'Aug 22, 2026', day: 'Saturday', duration: '3 Hours', time_slot: '09:30 AM - 12:30 PM', teacher_name: 'Ramesh K', max_marks: 100 }
      ]
    },
    {
      assessment_id: 103,
      assessment_name: 'Formative Assessment 2 (FA-2)',
      status: 'Scheduled',
      start_date: 'Aug 27, 2026',
      end_date: 'Aug 30, 2026',
      max_marks: 50,
      badgeBg: '#E0F2FE',
      badgeColor: '#0369A1',
      subjects: [
        { subject_name: 'Mathematics', exam_date: 'Aug 27, 2026', day: 'Thursday', duration: '1 Hr 30 Mins', time_slot: '09:30 AM - 11:00 AM', teacher_name: 'Edward Will', max_marks: 50 },
        { subject_name: 'Science', exam_date: 'Aug 28, 2026', day: 'Friday', duration: '1 Hr 30 Mins', time_slot: '09:30 AM - 11:00 AM', teacher_name: 'Sam C', max_marks: 50 },
        { subject_name: 'English', exam_date: 'Aug 29, 2026', day: 'Saturday', duration: '1 Hr 30 Mins', time_slot: '09:30 AM - 11:00 AM', teacher_name: 'Jane P L', max_marks: 50 },
        { subject_name: 'Telugu', exam_date: 'Aug 30, 2026', day: 'Sunday', duration: '1 Hr 30 Mins', time_slot: '09:30 AM - 11:00 AM', teacher_name: 'Ramesh K', max_marks: 50 }
      ]
    }
  ]

  const [selectedAdminAssessmentId, setSelectedAdminAssessmentId] = useState<number>(101)

  // 2. Hardcoded Assessment Marks & Evaluation Cards
  const marksCards: AssessmentMarksItem[] = [
    {
      id: 'fa1',
      name: 'Formative Assessment 1 (FA-1)',
      type: 'Formative Exam',
      date: 'Aug 01, 2026',
      totalMarks: 250,
      totalObtained: 224,
      percentage: 89.6,
      subjects: [
        { name: 'Mathematics', marks: 45, total: 50, grade: 'A+', percentage: 90 },
        { name: 'Science', marks: 42, total: 50, grade: 'A', percentage: 84 },
        { name: 'English', marks: 48, total: 50, grade: 'A+', percentage: 96 },
        { name: 'Social Studies', marks: 48, total: 50, grade: 'A+', percentage: 96 },
        { name: 'Telugu', marks: 41, total: 50, grade: 'A', percentage: 82 }
      ]
    },
    {
      id: 'unit1',
      name: 'Unit Test 1 - Diagnostic',
      type: 'Class Test',
      date: 'Jul 15, 2026',
      totalMarks: 100,
      totalObtained: 92,
      percentage: 92.0,
      subjects: [
        { name: 'Mathematics', marks: 24, total: 25, grade: 'A+', percentage: 96 },
        { name: 'Science', marks: 23, total: 25, grade: 'A+', percentage: 92 },
        { name: 'English', marks: 23, total: 25, grade: 'A+', percentage: 92 },
        { name: 'Telugu', marks: 22, total: 25, grade: 'A', percentage: 88 }
      ]
    }
  ]

  const [activeMarksTabId, setActiveMarksTabId] = useState<string>('fa1')

  const currentAdminAssessment = adminAssessments.find(a => a.assessment_id === selectedAdminAssessmentId) || adminAssessments[0]
  const currentMarksItem = marksCards.find(m => m.id === activeMarksTabId) || marksCards[0]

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
          
          {/* Admin Created Assessments Strip */}
          <div style={{ display: 'flex', gap: '14px', overflowX: 'auto', paddingBottom: '4px' }}>
            {adminAssessments.map((ass) => {
              const isSelected = ass.assessment_id === selectedAdminAssessmentId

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
                        backgroundColor: ass.badgeBg,
                        color: ass.badgeColor,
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
                    Class: {activeStudent.class || '10th Grade'} • Exam Window: {currentAdminAssessment.start_date} to {currentAdminAssessment.end_date}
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
                    <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1.5px solid #E2E8F0', textAlign: 'left' }}>
                      <th style={{ padding: '14px 20px', fontSize: '14px', fontWeight: 800, color: '#1E1B4B', width: '22%' }}>Date</th>
                      <th style={{ padding: '14px 20px', fontSize: '14px', fontWeight: 800, color: '#1E1B4B', width: '18%' }}>Day</th>
                      <th style={{ padding: '14px 20px', fontSize: '14px', fontWeight: 800, color: '#1E1B4B', width: '28%' }}>Exam Duration</th>
                      <th style={{ padding: '14px 20px', fontSize: '14px', fontWeight: 800, color: '#1E1B4B', width: '32%' }}>Subject Assigned</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentAdminAssessment.subjects.map((sub, idx) => (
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
                        <td style={{ padding: '14px 20px', fontSize: '13.5px', color: '#3B82F6', fontWeight: 700 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Clock size={16} style={{ color: '#5F3568' }} /> {sub.time_slot}
                          </div>
                        </td>

                        {/* Subject Assigned Cell (Clean Text without Container/Dots/Marks) */}
                        <td style={{ padding: '14px 20px', fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <BookOpen size={16} style={{ color: '#5F3568' }} />
                            <span>{sub.subject_name}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Grade Rules Scale Preview */}
              <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px dashed #E2E8F0', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B' }}>Configured Grade Scale:</span>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '11.5px', fontWeight: 700, backgroundColor: '#F3E8FF', color: '#5F3568', padding: '3px 10px', borderRadius: '8px' }}>A+ (90–100%)</span>
                  <span style={{ fontSize: '11.5px', fontWeight: 700, backgroundColor: '#F3E8FF', color: '#5F3568', padding: '3px 10px', borderRadius: '8px' }}>A (80–89%)</span>
                  <span style={{ fontSize: '11.5px', fontWeight: 700, backgroundColor: '#F3E8FF', color: '#5F3568', padding: '3px 10px', borderRadius: '8px' }}>B (70–79%)</span>
                </div>
              </div>

            </div>
          )}

        </div>
      )}

      {/* ── SECTION 2: MARKS CARDS & PERFORMANCE EVALUATION ────────── */}
      {activeTopTab === 'marks' && (
        <>
          {/* Tabs Row */}
          <div className="assessment-controls" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px', marginBottom: '24px' }}>
            <div className="assessment-tabs" style={{ marginBottom: 0, flex: 1 }}>
              {marksCards.map((item) => (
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
                    {currentMarksItem.percentage >= 60 ? 'First Class' : 'Pass'}
                  </div>
                </div>
                <div className="percentage-badge">
                  <div className="percentage-value">{currentMarksItem.percentage}%</div>
                </div>
              </div>
            </div>

            {/* Subjects Grid */}
            <div className="subjects-grid">
              {currentMarksItem.subjects.map((subject, index) => (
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
