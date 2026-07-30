import { useState } from 'react'
import { 
  Users, 
  UserCheck, 
  Search, 
  Check, 
  X,
  FileText,
  Clock,
  Edit3
} from 'lucide-react'

import '../../styles/admin/Assessments.css'

export interface StudentMarksEntry {
  student_id: number
  roll_no: string
  student_name: string
  gender: string
  marks_obtained: number | ''
  max_marks: number
  grade?: string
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

const MOCK_ASSESSMENTS = [
  { id: 1, title: 'Mid-Term Examinations 2025', max_marks: 100 },
  { id: 2, title: 'Monthly Unit Test 1', max_marks: 50 },
  { id: 3, title: 'Formative Assessment 2', max_marks: 25 }
]

const MOCK_STUDENT_MARKS: StudentMarksEntry[] = [
  { student_id: 101, roll_no: 'STD-601', student_name: 'Aarav Patel', gender: 'Male', marks_obtained: 45, max_marks: 50, grade: 'A+' },
  { student_id: 102, roll_no: 'STD-602', student_name: 'Ananya Sharma', gender: 'Female', marks_obtained: 42, max_marks: 50, grade: 'A' },
  { student_id: 103, roll_no: 'STD-603', student_name: 'Arjun Singh', gender: 'Male', marks_obtained: 31, max_marks: 50, grade: 'B' },
  { student_id: 104, roll_no: 'STD-604', student_name: 'Bhavya Reddy', gender: 'Female', marks_obtained: 48, max_marks: 50, grade: 'O' },
  { student_id: 105, roll_no: 'STD-605', student_name: 'Chetan Kumar', gender: 'Male', marks_obtained: 22, max_marks: 50, grade: 'C' },
  { student_id: 106, roll_no: 'STD-606', student_name: 'Deepika Nair', gender: 'Female', marks_obtained: '', max_marks: 50, grade: '' },
  { student_id: 107, roll_no: 'STD-607', student_name: 'Eshan Verma', gender: 'Male', marks_obtained: '', max_marks: 50, grade: '' }
]

const calculateGrade = (marks: number | '', maxMarks: number): string => {
  if (marks === '' || isNaN(Number(marks))) return '-'
  const pct = (Number(marks) / maxMarks) * 100
  if (pct >= 90) return 'O'
  if (pct >= 80) return 'A+'
  if (pct >= 70) return 'A'
  if (pct >= 60) return 'B+'
  if (pct >= 50) return 'B'
  if (pct >= 40) return 'C'
  return 'F'
}

export default function Marks() {
  // Filters State
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState<number | string>(1)
  const [selectedClassId, setSelectedClassId] = useState<number | string>(1)
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | string>(101)
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<number | string>(2)
  const [searchQuery, setSearchQuery] = useState('')
  const [hasLoadedData, setHasLoadedData] = useState<boolean>(true)

  // Student Marks List State
  const [studentMarksList, setStudentMarksList] = useState<StudentMarksEntry[]>(MOCK_STUDENT_MARKS)
  
  // Row Editing & Batch Editing State
  const [editingStudentId, setEditingStudentId] = useState<number | null>(null)
  const [tempMarks, setTempMarks] = useState<number | ''>('')
  
  const [isEditingAll, setIsEditingAll] = useState<boolean>(false)
  const [batchMarks, setBatchMarks] = useState<{ [key: number]: number | '' }>({})

  // Selected Assessment Details
  const selectedAssessment = MOCK_ASSESSMENTS.find(a => String(a.id) === String(selectedAssessmentId)) || MOCK_ASSESSMENTS[1]

  // Filtered List
  const filteredStudents = studentMarksList.filter(s => {
    const q = searchQuery.toLowerCase().trim()
    if (!q) return true
    return s.student_name.toLowerCase().includes(q) || s.roll_no.toLowerCase().includes(q)
  })

  // Handle Load Data
  const handleLoadData = () => {
    // TODO: Replace with Teacher-specific backend API calls when backend endpoint is ready
    setHasLoadedData(true)
    setEditingStudentId(null)
    setIsEditingAll(false)
  }

  // Single Row Edit Trigger
  const handleStartEditRow = (student: StudentMarksEntry) => {
    setEditingStudentId(student.student_id)
    setTempMarks(student.marks_obtained)
  }

  // Save Single Row Marks
  const handleSaveRowMarks = (studentId: number) => {
    setStudentMarksList(prev => prev.map(s => {
      if (s.student_id === studentId) {
        const grade = calculateGrade(tempMarks, selectedAssessment.max_marks)
        return {
          ...s,
          marks_obtained: tempMarks,
          max_marks: selectedAssessment.max_marks,
          grade
        }
      }
      return s
    }))
    setEditingStudentId(null)
  }

  // Cancel Single Row Edit
  const handleCancelRowEdit = () => {
    setEditingStudentId(null)
  }

  // Edit All Marks Handler
  const handleStartEditAll = () => {
    const initial: { [key: number]: number | '' } = {}
    studentMarksList.forEach(s => {
      initial[s.student_id] = s.marks_obtained
    })
    setBatchMarks(initial)
    setIsEditingAll(true)
    setEditingStudentId(null)
  }

  // Save All Marks Handler
  const handleSaveAllMarks = () => {
    setStudentMarksList(prev => prev.map(s => {
      const updatedMark = batchMarks[s.student_id] !== undefined ? batchMarks[s.student_id] : s.marks_obtained
      return {
        ...s,
        marks_obtained: updatedMark,
        grade: calculateGrade(updatedMark, selectedAssessment.max_marks)
      }
    }))
    setIsEditingAll(false)
    alert('All student marks updated successfully!')
  }

  // Cancel Edit All Mode
  const handleCancelEditAll = () => {
    setIsEditingAll(false)
    setBatchMarks({})
  }

  // Stats Calculations
  const totalEnrolled = studentMarksList.length
  const evaluatedCount = studentMarksList.filter(s => (isEditingAll ? batchMarks[s.student_id] !== '' : s.marks_obtained !== '')).length
  const totalMarksSum = studentMarksList.reduce((acc, curr) => {
    const val = isEditingAll ? batchMarks[curr.student_id] : curr.marks_obtained
    return acc + (typeof val === 'number' ? val : 0)
  }, 0)
  const averagePct = evaluatedCount > 0 ? Math.round((totalMarksSum / (evaluatedCount * selectedAssessment.max_marks)) * 100) : 0

  return (
    <div className="manage-users-container">
      {/* 3 KPI Metric Cards */}
      <div className="stats-cards-container" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' }}>
        <div className="stat-card" style={{ background: '#ffffff', padding: '20px 24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(95, 53, 104, 0.1)', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Users size={22} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500 }}>Total Students Enrolled</span>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#1e293b' }}>{totalEnrolled}</span>
          </div>
        </div>

        <div className="stat-card" style={{ background: '#ffffff', padding: '20px 24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <UserCheck size={22} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500 }}>Evaluated Students</span>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#10b981' }}>{evaluatedCount} / {totalEnrolled}</span>
          </div>
        </div>

        <div className="stat-card" style={{ background: '#ffffff', padding: '20px 24px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.1)', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <FileText size={22} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500 }}>Class Average Score</span>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#2563eb' }}>{averagePct}%</span>
          </div>
        </div>
      </div>

      {/* Top Filter Section Bar (Aligned on Single Row) */}
      <div className="assignments-table-card" style={{ padding: '16px 20px', borderRadius: '12px', background: '#fff', border: '1px solid #e2e8f0', marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '140px' }}>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748b' }}>Academic Year</label>
            <select 
              className="assignments-filter-select" 
              value={selectedAcademicYearId} 
              onChange={e => setSelectedAcademicYearId(e.target.value ? Number(e.target.value) : '')}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px' }}
            >
              {MOCK_ACADEMIC_YEARS.map(ay => (
                <option key={ay.id} value={ay.id}>{ay.title}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '140px' }}>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748b' }}>Class</label>
            <select 
              className="assignments-filter-select" 
              value={selectedClassId} 
              onChange={e => setSelectedClassId(Number(e.target.value))}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px' }}
            >
              {MOCK_CLASSES.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '140px' }}>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748b' }}>Subject</label>
            <select 
              className="assignments-filter-select" 
              value={selectedSubjectId} 
              onChange={e => setSelectedSubjectId(Number(e.target.value))}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px' }}
            >
              {MOCK_SUBJECTS.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '160px' }}>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748b' }}>Assessment</label>
            <select 
              className="assignments-filter-select" 
              value={selectedAssessmentId} 
              onChange={e => setSelectedAssessmentId(Number(e.target.value))}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px' }}
            >
              {MOCK_ASSESSMENTS.map(a => (
                <option key={a.id} value={a.id}>{a.title} ({a.max_marks} M)</option>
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

      {/* Main Table Display */}
      {!hasLoadedData ? (
        <div style={{ textAlign: 'center', padding: '56px 24px', background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <Clock size={36} style={{ color: '#5F3568', marginBottom: '12px', opacity: 0.8 }} />
          <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#1e293b' }}>Student Marks Entry</h3>
          <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b' }}>
            Select Academic Year, Class, Subject, Assessment and click <strong>"Load Data"</strong> to add or edit student marks.
          </p>
        </div>
      ) : (
        <div className="assignments-table-card" style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
            <div>
              <h3 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>
                {selectedAssessment.title} &ndash; Student Marks Evaluation
              </h3>
              <span style={{ fontSize: '12.5px', color: '#64748b' }}>Max Marks: <strong>{selectedAssessment.max_marks}</strong></span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="search-box-wrapper" style={{ position: 'relative', width: '260px' }}>
                <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                <input 
                  type="text" 
                  className="academic-search-input" 
                  placeholder="Search student..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13.5px' }}
                />
              </div>

              {/* Edit All Marks / Save All Marks Controls */}
              {isEditingAll ? (
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={handleSaveAllMarks}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '8px',
                      background: '#16a34a',
                      color: '#fff',
                      border: 'none',
                      fontWeight: 600,
                      fontSize: '13px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <Check size={14} /> Save All Marks
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelEditAll}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '8px',
                      background: '#f1f5f9',
                      color: '#475569',
                      border: '1px solid #cbd5e1',
                      fontWeight: 600,
                      fontSize: '13px',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleStartEditAll}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    background: 'rgba(95, 53, 104, 0.1)',
                    color: '#5F3568',
                    border: '1px solid rgba(95, 53, 104, 0.3)',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Edit3 size={14} /> Edit All Marks
                </button>
              )}
            </div>
          </div>

          <div className="assignments-table-responsive">
            <table className="assignments-table">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', width: '120px' }}>Roll No</th>
                  <th style={{ textAlign: 'left' }}>Student Name</th>
                  <th style={{ textAlign: 'center', width: '220px' }}>Marks Obtained / {selectedAssessment.max_marks}</th>
                  <th style={{ textAlign: 'center', width: '110px' }}>Grade</th>
                  <th style={{ textAlign: 'center', width: '100px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.length > 0 ? (
                  filteredStudents.map(student => {
                    const isRowEditing = editingStudentId === student.student_id
                    const currentMarksVal = isEditingAll 
                      ? (batchMarks[student.student_id] !== undefined ? batchMarks[student.student_id] : student.marks_obtained)
                      : (isRowEditing ? tempMarks : student.marks_obtained)

                    const displayedGrade = calculateGrade(currentMarksVal, selectedAssessment.max_marks)

                    return (
                      <tr key={student.student_id}>
                        <td style={{ textAlign: 'left', fontWeight: 600, color: '#475569' }}>{student.roll_no}</td>
                        <td style={{ textAlign: 'left', fontWeight: 600, color: '#1e293b' }}>{student.student_name}</td>
                        <td style={{ textAlign: 'center' }}>
                          {isEditingAll ? (
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                              <input 
                                type="number" 
                                value={batchMarks[student.student_id] ?? ''} 
                                onChange={e => {
                                  const val = e.target.value === '' ? '' : Number(e.target.value)
                                  if (val === '' || (val >= 0 && val <= selectedAssessment.max_marks)) {
                                    setBatchMarks(prev => ({ ...prev, [student.student_id]: val }))
                                  }
                                }}
                                style={{ width: '70px', padding: '6px', borderRadius: '6px', border: '1px solid #cbd5e1', textAlign: 'center', fontWeight: 700, fontSize: '13.5px' }}
                                min={0}
                                max={selectedAssessment.max_marks}
                              />
                              <span style={{ color: '#64748b', fontSize: '13px' }}>/ {selectedAssessment.max_marks}</span>
                            </div>
                          ) : isRowEditing ? (
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                              <input 
                                type="number" 
                                value={tempMarks} 
                                onChange={e => {
                                  const val = e.target.value === '' ? '' : Number(e.target.value)
                                  if (val === '' || (val >= 0 && val <= selectedAssessment.max_marks)) {
                                    setTempMarks(val)
                                  }
                                }}
                                style={{ width: '70px', padding: '6px', borderRadius: '6px', border: '1px solid #cbd5e1', textAlign: 'center', fontWeight: 700, fontSize: '13.5px' }}
                                min={0}
                                max={selectedAssessment.max_marks}
                                autoFocus
                              />
                              <span style={{ color: '#64748b', fontSize: '13px' }}>/ {selectedAssessment.max_marks}</span>
                            </div>
                          ) : (
                            <span style={{ fontWeight: 700, color: student.marks_obtained !== '' ? '#0f172a' : '#94a3b8', fontSize: '14px' }}>
                              {student.marks_obtained !== '' ? `${student.marks_obtained} / ${selectedAssessment.max_marks}` : 'Not Entered'}
                            </span>
                          )}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <span style={{
                            padding: '3px 10px',
                            borderRadius: '12px',
                            fontSize: '12px',
                            fontWeight: 700,
                            background: displayedGrade === 'O' || displayedGrade === 'A+' ? '#dcfce7' : displayedGrade === 'F' ? '#fee2e2' : '#e0f2fe',
                            color: displayedGrade === 'O' || displayedGrade === 'A+' ? '#15803d' : displayedGrade === 'F' ? '#b91c1c' : '#0369a1'
                          }}>
                            {displayedGrade}
                          </span>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          {!isEditingAll && (
                            isRowEditing ? (
                              <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                                <button
                                  type="button"
                                  onClick={() => handleSaveRowMarks(student.student_id)}
                                  style={{ padding: '5px 10px', borderRadius: '6px', background: '#16a34a', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '12px' }}
                                >
                                  <Check size={14} />
                                </button>
                                <button
                                  type="button"
                                  onClick={handleCancelRowEdit}
                                  style={{ padding: '5px 10px', borderRadius: '6px', background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', cursor: 'pointer', fontSize: '12px' }}
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleStartEditRow(student)}
                                style={{ padding: '6px 10px', borderRadius: '6px', background: 'rgba(95, 53, 104, 0.1)', color: '#5F3568', border: 'none', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                                title="Edit Marks"
                              >
                                <Edit3 size={15} />
                              </button>
                            )
                          )}
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                      No student records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
