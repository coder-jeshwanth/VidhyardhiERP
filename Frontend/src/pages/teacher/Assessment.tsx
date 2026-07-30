import { useState } from 'react'
import { 
  Award, 
  Clock, 
  CheckCircle2, 
  Search, 
  Calendar, 
  X,
  CalendarDays
} from 'lucide-react'

import '../../styles/admin/Assessments.css'

export interface TeacherAssessmentItem {
  id: number
  title: string
  type: string
  academic_year_id: number
  academicYearTitle: string
  school_class_id: number
  className: string
  subject_id: number
  subjectName: string
  startDate: string
  endDate: string
  maxMarks: number
  status: 'Upcoming' | 'Active' | 'Completed'
  timetableSlots: {
    id: string
    date: string
    day: string
    timeSlot: string
    subject: string
    maxMarks: number
    roomNo: string
  }[]
}

const MOCK_ACADEMIC_YEARS = [
  { id: 1, title: '2025 - 2026' },
  { id: 2, title: '2026 - 2027' }
]

const MOCK_CLASSES = [
  { id: 1, name: 'Class 6' },
  { id: 2, name: 'Class 7' },
  { id: 3, name: 'Class 8' }
]

const MOCK_SUBJECTS = [
  { id: 101, name: 'Mathematics' },
  { id: 102, name: 'Science' },
  { id: 104, name: 'Kannada' }
]

const MOCK_TEACHER_ASSESSMENTS: TeacherAssessmentItem[] = [
  {
    id: 1,
    title: 'Mid-Term Examinations 2025',
    type: 'Summative Exam',
    academic_year_id: 1,
    academicYearTitle: '2025 - 2026',
    school_class_id: 1,
    className: 'Class 6',
    subject_id: 101,
    subjectName: 'Mathematics',
    startDate: '2026-08-15',
    endDate: '2026-08-22',
    maxMarks: 100,
    status: 'Upcoming',
    timetableSlots: [
      { id: '1', date: '2026-08-15', day: 'Monday', timeSlot: '09:00 AM - 12:00 PM', subject: 'Mathematics', maxMarks: 100, roomNo: 'Room 101' },
      { id: '2', date: '2026-08-17', day: 'Wednesday', timeSlot: '09:00 AM - 12:00 PM', subject: 'Science', maxMarks: 100, roomNo: 'Room 101' },
      { id: '3', date: '2026-08-19', day: 'Friday', timeSlot: '09:00 AM - 12:00 PM', subject: 'Kannada', maxMarks: 100, roomNo: 'Room 101' },
      { id: '4', date: '2026-08-22', day: 'Monday', timeSlot: '09:00 AM - 12:00 PM', subject: 'English', maxMarks: 100, roomNo: 'Room 101' }
    ]
  },
  {
    id: 2,
    title: 'Monthly Unit Test 1',
    type: 'Unit Test',
    academic_year_id: 1,
    academicYearTitle: '2025 - 2026',
    school_class_id: 1,
    className: 'Class 6',
    subject_id: 104,
    subjectName: 'Kannada',
    startDate: '2026-07-20',
    endDate: '2026-07-20',
    maxMarks: 50,
    status: 'Completed',
    timetableSlots: [
      { id: '1', date: '2026-07-20', day: 'Monday', timeSlot: '10:00 AM - 11:30 AM', subject: 'Kannada', maxMarks: 50, roomNo: 'Room 102' }
    ]
  },
  {
    id: 3,
    title: 'Formative Assessment 2',
    type: 'Quiz',
    academic_year_id: 1,
    academicYearTitle: '2025 - 2026',
    school_class_id: 2,
    className: 'Class 7',
    subject_id: 101,
    subjectName: 'Mathematics',
    startDate: '2026-08-02',
    endDate: '2026-08-02',
    maxMarks: 25,
    status: 'Active',
    timetableSlots: [
      { id: '1', date: '2026-08-02', day: 'Thursday', timeSlot: '11:00 AM - 12:00 PM', subject: 'Mathematics', maxMarks: 25, roomNo: 'Room 201' }
    ]
  }
]

export default function Assessment() {
  const [assessments] = useState<TeacherAssessmentItem[]>(MOCK_TEACHER_ASSESSMENTS)
  
  // Filters State
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState<number | string>('All')
  const [selectedClassId, setSelectedClassId] = useState<number | string>('All')
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | string>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [hasLoadedData, setHasLoadedData] = useState<boolean>(true)

  // Viewing Timetable Modal State
  const [viewingTimetable, setViewingTimetable] = useState<TeacherAssessmentItem | null>(null)

  // Filtered List
  const filteredAssessments = assessments.filter(a => {
    const matchesAY = selectedAcademicYearId === 'All' || String(a.academic_year_id) === String(selectedAcademicYearId)
    const matchesClass = selectedClassId === 'All' || String(a.school_class_id) === String(selectedClassId)
    const matchesSubject = selectedSubjectId === 'All' || String(a.subject_id) === String(selectedSubjectId)
    const q = searchQuery.toLowerCase().trim()
    const matchesSearch = !q || a.title.toLowerCase().includes(q) || a.className.toLowerCase().includes(q) || a.subjectName.toLowerCase().includes(q)
    return matchesAY && matchesClass && matchesSubject && matchesSearch
  })

  // Handle Load Data
  const handleLoadData = () => {
    // TODO: Replace with Teacher-specific backend API calls when backend endpoint is ready
    setHasLoadedData(true)
  }

  // Stats Calculations
  const totalCount = assessments.length
  const upcomingCount = assessments.filter(a => a.status === 'Upcoming').length
  const completedCount = assessments.filter(a => a.status === 'Completed').length

  return (
    <div className="manage-users-container">
      {/* 3 KPI Stat Cards */}
      <div className="stats-cards-container" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' }}>
        <div className="stat-card" style={{ background: '#ffffff', padding: '20px 24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(95, 53, 104, 0.1)', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Award size={22} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500 }}>Total Scheduled Assessments</span>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#1e293b' }}>{totalCount}</span>
          </div>
        </div>

        <div className="stat-card" style={{ background: '#ffffff', padding: '20px 24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.1)', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Clock size={22} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500 }}>Upcoming Exams</span>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#2563eb' }}>{upcomingCount}</span>
          </div>
        </div>

        <div className="stat-card" style={{ background: '#ffffff', padding: '20px 24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <CheckCircle2 size={22} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500 }}>Completed Assessments</span>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#10b981' }}>{completedCount}</span>
          </div>
        </div>
      </div>

      {/* Top Filter Section Bar (Aligned on Single Row) */}
      <div className="assignments-table-card" style={{ padding: '16px 20px', borderRadius: '12px', background: '#fff', border: '1px solid #e2e8f0', marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '160px' }}>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748b' }}>Academic Year</label>
            <select 
              className="assignments-filter-select" 
              value={selectedAcademicYearId} 
              onChange={e => setSelectedAcademicYearId(e.target.value === 'All' ? 'All' : Number(e.target.value))}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px' }}
            >
              <option value="All">All Years</option>
              {MOCK_ACADEMIC_YEARS.map(ay => (
                <option key={ay.id} value={ay.id}>{ay.title}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '160px' }}>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748b' }}>Class</label>
            <select 
              className="assignments-filter-select" 
              value={selectedClassId} 
              onChange={e => setSelectedClassId(e.target.value === 'All' ? 'All' : Number(e.target.value))}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px' }}
            >
              <option value="All">All Classes</option>
              {MOCK_CLASSES.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '160px' }}>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748b' }}>Subject</label>
            <select 
              className="assignments-filter-select" 
              value={selectedSubjectId} 
              onChange={e => setSelectedSubjectId(e.target.value === 'All' ? 'All' : Number(e.target.value))}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px' }}
            >
              <option value="All">All Subjects</option>
              {MOCK_SUBJECTS.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <button 
            type="button"
            onClick={handleLoadData}
            style={{
              height: '38px',
              padding: '8px 18px',
              fontSize: '13px',
              backgroundColor: '#5F3568',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            Load Data
          </button>
        </div>
      </div>

      {/* Main Table Display (Fit cleanly at 100% zoom without horizontal scroll) */}
      {!hasLoadedData ? (
        <div style={{ textAlign: 'center', padding: '56px 24px', background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <Clock size={36} style={{ color: '#5F3568', marginBottom: '12px', opacity: 0.8 }} />
          <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#1e293b' }}>Assessments Overview</h3>
          <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b' }}>
            Select Academic Year, Class, Subject and click <strong>"Load Data"</strong> to view scheduled assessments.
          </p>
        </div>
      ) : (
        <div className="assignments-table-card" style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>
              Scheduled Assessments List
            </h3>

            <div className="search-box-wrapper" style={{ position: 'relative', width: '260px' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
              <input 
                type="text" 
                className="academic-search-input" 
                placeholder="Search assessment..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13.5px' }}
              />
            </div>
          </div>

          <div style={{ width: '100%', overflowX: 'auto' }}>
            <table className="assignments-table" style={{ width: '100%', minWidth: '0', tableLayout: 'auto' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>Assessment Title</th>
                  <th style={{ textAlign: 'left' }}>Type</th>
                  <th style={{ textAlign: 'left' }}>Class & Subject</th>
                  <th style={{ textAlign: 'left' }}>Date & Schedule</th>
                  <th style={{ textAlign: 'center', width: '90px' }}>Max Marks</th>
                  <th style={{ textAlign: 'center', width: '110px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredAssessments.length > 0 ? (
                  filteredAssessments.map(a => (
                    <tr 
                      key={a.id} 
                      onClick={() => setViewingTimetable(a)}
                      style={{ cursor: 'pointer' }}
                      className="assignment-row-hover"
                      title="Click to view exam timetable"
                    >
                      <td style={{ fontWeight: 600, color: '#1e293b' }}>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span>{a.title}</span>
                          <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 500 }}>{a.academicYearTitle}</span>
                        </div>
                      </td>
                      <td>
                        <span style={{ background: '#f1f5f9', color: '#475569', padding: '3px 8px', borderRadius: '6px', fontSize: '12px', fontWeight: 600 }}>
                          {a.type}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 600, color: '#334155' }}>{a.className}</span>
                          <span style={{ fontSize: '12px', color: '#64748b' }}>{a.subjectName}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#475569' }}>
                          <Calendar size={13} style={{ color: '#64748b' }} />
                          <span>{a.startDate} {a.startDate !== a.endDate ? ` to ${a.endDate}` : ''}</span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 700, color: '#5F3568' }}>
                        {a.maxMarks}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span className={`status-badge ${a.status === 'Completed' ? 'active' : a.status === 'Active' ? 'active' : 'inactive'}`} style={{
                          padding: '4px 10px',
                          borderRadius: '12px',
                          fontSize: '11.5px',
                          fontWeight: 600,
                          background: a.status === 'Completed' ? '#dcfce7' : a.status === 'Active' ? '#e0f2fe' : '#fef3c7',
                          color: a.status === 'Completed' ? '#15803d' : a.status === 'Active' ? '#0369a1' : '#b45309'
                        }}>
                          {a.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                      No assessments scheduled for the selected criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* EXAM TIMETABLE MODAL (Opens on Row Click) */}
      {viewingTimetable && (
        <div className="layout-modal-overlay">
          <div className="layout-modal-card class-modal-card" style={{ maxWidth: '780px' }} onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header">
              <div className="modal-header-title">
                <CalendarDays size={20} className="header-icon" style={{ color: '#5F3568' }} />
                <h3>{viewingTimetable.title} &ndash; Exam Timetable</h3>
              </div>
              <button className="layout-modal-close" onClick={() => setViewingTimetable(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="layout-modal-body" style={{ padding: '24px', maxHeight: '76vh', overflowY: 'auto' }}>
              <div style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '14px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ margin: '0 0 4px 0', fontSize: '17px', color: '#1e293b' }}>{viewingTimetable.className} Assessment Schedule</h4>
                  <span style={{ fontSize: '13px', color: '#64748b' }}>Academic Year: <strong>{viewingTimetable.academicYearTitle}</strong> &bull; Type: <strong>{viewingTimetable.type}</strong></span>
                </div>
                <span className={`status-badge ${viewingTimetable.status === 'Completed' ? 'active' : 'active'}`} style={{
                  padding: '4px 12px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: 600,
                  background: viewingTimetable.status === 'Completed' ? '#dcfce7' : '#e0f2fe',
                  color: viewingTimetable.status === 'Completed' ? '#15803d' : '#0369a1'
                }}>
                  {viewingTimetable.status}
                </span>
              </div>

              {/* Timetable Table Grid */}
              <div className="assignments-table-responsive" style={{ border: '1px solid #cbd5e1', borderRadius: '8px', overflow: 'hidden' }}>
                <table className="assignments-table">
                  <thead style={{ background: '#f8fafc' }}>
                    <tr>
                      <th style={{ textAlign: 'left' }}>Date</th>
                      <th style={{ textAlign: 'left' }}>Day</th>
                      <th style={{ textAlign: 'left' }}>Subject</th>
                      <th style={{ textAlign: 'left' }}>Time Slot</th>
                      <th style={{ textAlign: 'center' }}>Max Marks</th>
                      <th style={{ textAlign: 'center' }}>Room No</th>
                    </tr>
                  </thead>
                  <tbody>
                    {viewingTimetable.timetableSlots.map(slot => (
                      <tr key={slot.id}>
                        <td style={{ fontWeight: 600, color: '#1e293b' }}>{slot.date}</td>
                        <td style={{ color: '#475569', fontSize: '13px' }}>{slot.day}</td>
                        <td style={{ fontWeight: 700, color: '#5F3568' }}>{slot.subject}</td>
                        <td style={{ color: '#475569', fontSize: '13px' }}>{slot.timeSlot}</td>
                        <td style={{ textAlign: 'center', fontWeight: 600 }}>{slot.maxMarks}</td>
                        <td style={{ textAlign: 'center' }}>
                          <span style={{ background: '#f1f5f9', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', color: '#475569', fontWeight: 600 }}>
                            {slot.roomNo}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="layout-modal-footer">
              <button className="modal-cancel-btn" onClick={() => setViewingTimetable(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
