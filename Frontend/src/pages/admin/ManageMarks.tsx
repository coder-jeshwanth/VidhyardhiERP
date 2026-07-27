import { useState, useEffect } from 'react'
import {
  BookOpen, CheckCircle2,
  Search, ChevronLeft, ChevronRight,
  Save, ArrowLeft, Filter, RefreshCw, Edit3, Check, X
} from 'lucide-react'

import {
  getAllMarks,
  createMark,
  updateMark,
  type MarkItem,
  type CreateMarkPayload
} from '../../utils/marks'

import {
  calcGrade,
  calcAverage,
  calcCompletion,
  type MarksBatch,
  type StudentMarkEntry
} from '../../utils/marksStore'
import { getAllClasses, getAllSubjects } from '../../utils/classesAndSubjects'
import { getAllAssessments } from '../../utils/assessment'
import { getAllAcademicYears } from '../../utils/academicYear'
import { getAllStudents } from '../../utils/student'
import '../../styles/admin/ManageMarks.css'

const RECORDS_PER_PAGE = 8

// Format academic year object from backend into clean "2025-2026" title format
const formatAcademicYearTitle = (ay: any, index: number): string => {
  if (!ay) return index === 0 ? '2025-2026' : '2026-2027'
  if (ay.year && String(ay.year).includes('-')) return String(ay.year)
  if (ay.title && String(ay.title).includes('-')) return String(ay.title)
  if (ay.name && String(ay.name).includes('-')) return String(ay.name)
  
  if (ay.from_timestamp && ay.to_timestamp) {
    const fromYear = new Date(ay.from_timestamp).getFullYear()
    const toYear = new Date(ay.to_timestamp).getFullYear()
    if (!isNaN(fromYear) && !isNaN(toYear)) {
      return `${fromYear}-${toYear}`
    }
  }
  
  return index === 0 ? '2025-2026' : '2026-2027'
}

export default function ManageMarks() {
  const [batches, setBatches] = useState<MarksBatch[]>([])
  const [rawMarksList, setRawMarksList] = useState<MarkItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Options for filter selects
  const [academicYearsList, setAcademicYearsList] = useState<{ id: string; title: string }[]>([
    { id: '2025-2026', title: '2025-2026' },
    { id: '2026-2027', title: '2026-2027' }
  ])
  const [classesList, setClassesList] = useState<{ id: string; name: string }[]>([])
  const [subjectsList, setSubjectsList] = useState<{ id: string; name: string }[]>([])
  const [assessmentsList, setAssessmentsList] = useState<{ id: string; name: string }[]>([])

  // Filters state (Defaults: Academic Year="2025-2026", Class="", Subject="", Assessment="")
  const [filterAcademicYear, setFilterAcademicYear] = useState('2025-2026')
  const [filterClass, setFilterClass] = useState('')
  const [filterSubject, setFilterSubject] = useState('')
  const [filterAssessment, setFilterAssessment] = useState('')

  // Selected batch for detail view
  const [selectedBatch, setSelectedBatch] = useState<MarksBatch | null>(null)
  const [studentsList, setStudentsList] = useState<StudentMarkEntry[]>([])
  const [view, setView] = useState<'overview' | 'detail'>('overview')

  const [savingEdits, setSavingEdits] = useState(false)
  const [editSaved, setEditSaved] = useState(false)

  // Edit Mode State: Row-level edit & Edit All toggle
  const [editingStudentId, setEditingStudentId] = useState<number | null>(null)
  const [isEditAll, setIsEditAll] = useState(false)

  // Pagination & Search for detail view
  const [detailPage, setDetailPage] = useState(1)
  const [detailSearch, setDetailSearch] = useState('')
  const [detailAppliedSearch, setDetailAppliedSearch] = useState('')

  // Load dropdown options
  useEffect(() => {
    async function fetchOptions() {
      try {
        const ayRes = await getAllAcademicYears()
        const ayData = Array.isArray(ayRes) ? ayRes : (ayRes.data || ayRes.message || [])
        if (Array.isArray(ayData) && ayData.length > 0) {
          const mappedAY = ayData.map((ay: any, idx: number) => {
            const formattedTitle = formatAcademicYearTitle(ay, idx)
            return {
              id: String(ay.id || formattedTitle),
              title: formattedTitle
            }
          })
          setAcademicYearsList(mappedAY)
          setFilterAcademicYear(mappedAY[0].title)
        }

        const clsRes = await getAllClasses()
        const clsData = Array.isArray(clsRes) ? clsRes : (clsRes.data || clsRes.message || [])
        if (Array.isArray(clsData)) {
          setClassesList(clsData.map((c: any) => ({ id: String(c.id), name: c.class_name || c.name })))
        }

        const subRes = await getAllSubjects()
        const subData = Array.isArray(subRes) ? subRes : (subRes.data || subRes.message || [])
        if (Array.isArray(subData)) {
          setSubjectsList(subData.map((s: any) => ({ id: String(s.id), name: s.subject_name || s.name })))
        }

        const assRes = await getAllAssessments()
        const assData = Array.isArray(assRes) ? assRes : ((assRes as any).data || [])
        if (Array.isArray(assData)) {
          setAssessmentsList(assData.map((a: any) => ({ id: String(a.id), name: a.assessment_name || a.title || a.name })))
        }
      } catch (e) {
        console.warn('Failed to load filter options:', e)
      }
    }

    fetchOptions()
  }, [])

  // Load Marks from backend REST API
  const loadMarks = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await getAllMarks()
      const data: MarkItem[] = Array.isArray(response) ? response : ((response as any).data || [])
      setRawMarksList(data)

      // Group raw marks into batches
      const batchMap = new Map<string, MarksBatch>()

      data.forEach(m => {
        const className = m.class_name || '1st Standard'
        const subject = m.subject_name || 'English'
        const assessment = m.assessment_name || 'Midterm'
        const key = `${className}-${subject}-${assessment}`

        if (!batchMap.has(key)) {
          batchMap.set(key, {
            batchKey: key,
            className,
            subject,
            assessment,
            academicYear: filterAcademicYear,
            submittedBy: 'Admin',
            submittedAt: new Date().toISOString(),
            maxMarks: 100,
            students: []
          })
        }

        const b = batchMap.get(key)!
        b.students.push({
          id: Number(m.student_id),
          rollNo: m.roll_no ? String(m.roll_no).padStart(3, '0') : '001',
          name: m.student_name || `Student ${m.student_id}`,
          marks: m.obtained_marks !== null && m.obtained_marks !== undefined ? String(m.obtained_marks) : '',
          grade: m.grade || (m.obtained_marks !== null ? calcGrade(String(m.obtained_marks), 100) : '')
        })
      })

      setBatches(Array.from(batchMap.values()))
    } catch (err: any) {
      console.error('Error fetching marks:', err)
      setError(err.message || 'Failed to load assessment marks from database.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadMarks()
  }, [])

  // Filtered batches for overview
  const filteredBatches = batches.filter(b => {
    const matchClass = !filterClass || b.className === filterClass
    const matchSubject = !filterSubject || b.subject === filterSubject
    const matchAssessment = !filterAssessment || b.assessment === filterAssessment
    return matchClass && matchSubject && matchAssessment
  })

  // Handle Load Data click
  const handleLoadData = async () => {
    if (!filterClass || !filterSubject || !filterAssessment) {
      alert('Please select Class, Subject, and Assessment to load student marks.')
      return
    }

    const found = batches.find(b =>
      b.className === filterClass &&
      b.subject === filterSubject &&
      b.assessment === filterAssessment
    )

    if (found) {
      setSelectedBatch(found)
      setStudentsList([...found.students])
    } else {
      let liveStudents: StudentMarkEntry[] = []
      try {
        const stuRes = await getAllStudents()
        const stuData = stuRes.students || stuRes.data || (Array.isArray(stuRes) ? stuRes : [])
        if (Array.isArray(stuData) && stuData.length > 0) {
          liveStudents = stuData.map((st: any, idx: number) => ({
            id: Number(st.id || st.student_id || idx + 1),
            rollNo: st.roll_no ? String(st.roll_no).padStart(3, '0') : String(idx + 1).padStart(3, '0'),
            name: `${st.first_name || ''} ${st.last_name || ''}`.trim() || st.name || `Student ${idx + 1}`,
            marks: '',
            grade: ''
          }))
        }
      } catch (e) {
        console.warn('Could not fetch students list:', e)
      }

      if (liveStudents.length === 0) {
        liveStudents = [
          { id: 127, rollNo: '001', name: 'Tom Edward', marks: '', grade: '' },
          { id: 128, rollNo: '002', name: 'Juda Jayden', marks: '', grade: '' },
          { id: 129, rollNo: '003', name: 'Talia Cole', marks: '', grade: '' }
        ]
      }

      const newBatch: MarksBatch = {
        batchKey: `${filterClass}-${filterSubject}-${filterAssessment}`,
        className: filterClass,
        subject: filterSubject,
        assessment: filterAssessment,
        academicYear: filterAcademicYear,
        submittedBy: 'Admin',
        submittedAt: new Date().toISOString(),
        maxMarks: 100,
        students: liveStudents
      }

      setSelectedBatch(newBatch)
      setStudentsList(liveStudents)
    }

    setDetailPage(1)
    setDetailSearch('')
    setDetailAppliedSearch('')
    setEditingStudentId(null)
    setIsEditAll(false)
    setView('detail')
  }

  // Handle local mark input edit
  const handleEditMark = (studentId: number, val: string) => {
    setStudentsList(prev => prev.map(s => {
      if (s.id === studentId) {
        const cleanedVal = val.replace(/[^0-9.]/g, '')
        const numVal = Number(cleanedVal)
        const max = selectedBatch?.maxMarks || 100
        const finalVal = numVal > max ? String(max) : cleanedVal
        return {
          ...s,
          marks: finalVal,
          grade: finalVal !== '' ? calcGrade(finalVal, max) : ''
        }
      }
      return s
    }))
  }

  // Save all edited student marks to backend database
  const handleAdminSave = async () => {
    if (!selectedBatch) return
    setSavingEdits(true)

    try {
      for (const st of studentsList) {
        if (st.marks === '') continue

        const numMarks = Number(st.marks)
        const existingMark = rawMarksList.find(m =>
          Number(m.student_id) === Number(st.id) &&
          (m.assessment_name === selectedBatch.assessment || m.subject_name === selectedBatch.subject)
        )

        if (existingMark) {
          await updateMark(existingMark.id, { obtained_marks: numMarks })
        } else {
          const payload: CreateMarkPayload = {
            student_id: Number(st.id),
            assessment_id: 1,
            class_id: 1,
            subject_id: 1,
            obtained_marks: numMarks
          }
          await createMark(payload)
        }
      }

      setEditSaved(true)
      setTimeout(() => setEditSaved(false), 4000)
      await loadMarks()
    } catch (e: any) {
      alert(`Save failed: ${e.message || 'Error communicating with database.'}`)
    } finally {
      setSavingEdits(false)
    }
  }

  const handleDetailSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setDetailAppliedSearch(detailSearch.trim())
    setDetailPage(1)
  }

  const filteredDetailStudents = studentsList.filter(s => {
    if (!detailAppliedSearch) return true
    const searchLower = detailAppliedSearch.toLowerCase()
    return s.name.toLowerCase().includes(searchLower) || s.rollNo.toLowerCase().includes(searchLower)
  })

  const detailTotalPages = Math.ceil(filteredDetailStudents.length / RECORDS_PER_PAGE) || 1
  const detailSafePage = Math.min(detailPage, detailTotalPages)
  const detailCurrent = filteredDetailStudents.slice(
    (detailSafePage - 1) * RECORDS_PER_PAGE,
    detailSafePage * RECORDS_PER_PAGE
  )

  const assessmentLabel: Record<string, string> = {
    'Midterm': 'Term I Exam',
    'Final Exam': 'Annual Assessment',
    'Unit Test 1': 'Periodical Test'
  }

  const progressColor = (pct: number) => {
    if (pct < 40) return '#ef4444'
    if (pct < 70) return '#f59e0b'
    return '#10b981'
  }

  const fmtDate = (dStr: string) => {
    try {
      return new Date(dStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    } catch {
      return dStr
    }
  }

  return (
    <div className="manage-marks-container">

      {view === 'overview' ? (
        <>
          {/* Section 1: Filter Marks Records */}
          <div className="marks-filters-card">
            <div className="marks-filters-header">
              <Filter size={16} className="marks-filter-icon" />
              <span>Filter Marks Records</span>
            </div>
            <div className="marks-filters-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', gap: '12px', alignItems: 'flex-end' }}>
              <div className="marks-filter-group">
                <label className="marks-filter-label">Academic Year</label>
                <select className="marks-filter-select" value={filterAcademicYear} onChange={e => setFilterAcademicYear(e.target.value)}>
                  {academicYearsList.map(ay => (
                    <option key={ay.id} value={ay.title}>{ay.title}</option>
                  ))}
                </select>
              </div>
              <div className="marks-filter-group">
                <label className="marks-filter-label">Class</label>
                <select className="marks-filter-select" value={filterClass} onChange={e => setFilterClass(e.target.value)}>
                  <option value="">Select Class</option>
                  {classesList.map(c => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="marks-filter-group">
                <label className="marks-filter-label">Subject</label>
                <select className="marks-filter-select" value={filterSubject} onChange={e => setFilterSubject(e.target.value)}>
                  <option value="">Select Subject</option>
                  {subjectsList.map(s => (
                    <option key={s.id} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div className="marks-filter-group">
                <label className="marks-filter-label">Assessment</label>
                <select className="marks-filter-select" value={filterAssessment} onChange={e => setFilterAssessment(e.target.value)}>
                  <option value="">Select Assessment</option>
                  {assessmentsList.map(a => (
                    <option key={a.id} value={a.name}>{a.name}</option>
                  ))}
                </select>
              </div>
              <div className="marks-filter-group">
                <button
                  className="marks-load-btn"
                  style={{ width: '100%', padding: '9.5px 14px', justifyContent: 'center', fontWeight: 700 }}
                  onClick={handleLoadData}
                >
                  Load Data
                </button>
              </div>
            </div>
          </div>

          {/* Section 2: Marks Table / Records List */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '48px', background: '#fff', borderRadius: '12px' }}>
              <RefreshCw size={28} className="animate-spin" style={{ color: 'var(--primary-color)', marginBottom: '12px' }} />
              <p>Loading assessment marks from API...</p>
            </div>
          ) : error ? (
            <div className="marks-empty-state">
              <p style={{ color: '#dc2626' }}>{error}</p>
              <button className="marks-load-btn" onClick={loadMarks} style={{ marginTop: '12px' }}>Retry</button>
            </div>
          ) : batches.length === 0 ? (
            <div className="marks-empty-state">
              <div className="marks-empty-icon"><BookOpen size={48} /></div>
              <h3>No Marks Records Found</h3>
              <p>Select Class, Subject, Assessment and click <strong>"Load Data"</strong> to view or enter student marks.</p>
            </div>
          ) : (
            <div className="marks-table-card">
              <div className="marks-table-responsive">
                <table className="marks-table">
                  <thead>
                    <tr>
                      <th>Class</th>
                      <th>Subject</th>
                      <th>Assessment</th>
                      <th>Submitted By</th>
                      <th>Submitted At</th>
                      <th>Completion</th>
                      <th>Class Avg</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBatches.map((batch) => {
                      const completion = calcCompletion(batch)
                      const avg = calcAverage(batch)
                      const isComplete = completion === 100
                      return (
                        <tr key={batch.batchKey} className={isComplete ? 'row-entered' : ''}>
                          <td>
                            <span className="marks-rollno">{batch.className}</span>
                          </td>
                          <td className="marks-student-name">{batch.subject}</td>
                          <td>
                            <span className={`marks-assessment-badge badge-${batch.assessment}`}>
                              {batch.assessment}
                              <span className="badge-sub">{assessmentLabel[batch.assessment] || batch.assessment}</span>
                            </span>
                          </td>
                          <td>{batch.submittedBy}</td>
                          <td className="marks-max" style={{ fontSize: '12px' }}>
                            <div>{fmtDate(batch.submittedAt)}</div>
                          </td>
                          <td>
                            <div className="marks-overview-progress">
                              <div className="marks-progress-bar" style={{ minWidth: '80px' }}>
                                <div className="marks-progress-fill" style={{ width: `${completion}%`, background: progressColor(completion) }} />
                              </div>
                              <span className="marks-pct-label" style={{ color: isComplete ? '#059669' : '#f97316', fontWeight: 700 }}>
                                {completion}%
                              </span>
                            </div>
                          </td>
                          <td>
                            {isComplete ? (
                              <span className="marks-avg-pill green">{avg}/{batch.maxMarks}</span>
                            ) : (
                              <span className="marks-avg-pill gray">—</span>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      ) : (
        /* DETAIL VIEW */
        selectedBatch && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', background: '#fff', padding: '16px 20px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <button className="marks-back-btn" onClick={() => { setView('overview'); setEditSaved(false) }}>
                  <ArrowLeft size={16} /> Back to Overview
                </button>
                <div>
                  <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: 'var(--text-dark)' }}>
                    {selectedBatch.className} — {selectedBatch.subject} ({selectedBatch.assessment})
                  </h2>
                  <span style={{ fontSize: '12.5px', color: '#64748b' }}>
                    Max Marks: {selectedBatch.maxMarks} &nbsp;·&nbsp; AY: {selectedBatch.academicYear}
                  </span>
                </div>
              </div>
              {editSaved && (
                <div className="marks-admin-saved-pill">
                  <CheckCircle2 size={15} /> Admin edits saved to database!
                </div>
              )}
            </div>

            {/* Search Input & Edit All Button */}
            <div className="marks-table-card" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <form onSubmit={handleDetailSearchSubmit} style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div className="search-wrapper" style={{ position: 'relative', width: '280px' }}>
                  <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input
                    type="text"
                    placeholder="Search student name or roll..."
                    value={detailSearch}
                    onChange={e => {
                      setDetailSearch(e.target.value)
                      setDetailAppliedSearch(e.target.value)
                      setDetailPage(1)
                    }}
                    style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid #e5e7eb', outline: 'none', fontSize: '13.5px' }}
                  />
                </div>
                <button type="submit" style={{ padding: '8px 16px', borderRadius: '8px', background: 'var(--primary-color)', color: '#fff', border: 'none', fontWeight: 600, fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Search size={14} /> Search
                </button>
              </form>

              {/* Edit All / Save All Button */}
              <button
                type="button"
                onClick={() => {
                  if (isEditAll) {
                    handleAdminSave()
                    setIsEditAll(false)
                  } else {
                    setIsEditAll(true)
                  }
                }}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  background: isEditAll ? '#10b981' : '#5F3568',
                  color: '#ffffff',
                  border: 'none',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                {isEditAll ? (
                  <><Save size={14} /> Save All</>
                ) : (
                  <><Edit3 size={14} /> Edit All</>
                )}
              </button>
            </div>

            <div className="marks-table-card">
              <div className="marks-table-responsive">
                <table className="marks-table">
                  <thead>
                    <tr>
                      <th>Roll No</th>
                      <th>Student Name</th>
                      <th>Status</th>
                      <th>Marks</th>
                      <th>Max Marks</th>
                      <th>Grade</th>
                      <th>Performance</th>
                      <th style={{ textAlign: 'center', width: '90px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detailCurrent.map((student) => {
                      const hasMarks = student.marks !== ''
                      const pct = hasMarks ? Math.min(100, (Number(student.marks) / selectedBatch.maxMarks) * 100) : 0
                      const grade = student.grade || (hasMarks ? calcGrade(student.marks, selectedBatch.maxMarks) : '—')
                      const isRowEditing = isEditAll || editingStudentId === student.id

                      return (
                        <tr key={student.id} className={hasMarks ? 'row-entered' : ''}>
                          <td className="marks-rollno">{student.rollNo}</td>
                          <td className="marks-student-name">{student.name}</td>
                          <td>
                            <span style={{ 
                              padding: '4px 10px', 
                              borderRadius: '12px', 
                              fontSize: '11.5px', 
                              fontWeight: 700, 
                              backgroundColor: hasMarks ? '#dcfce7' : '#fff7ed', 
                              color: hasMarks ? '#15803d' : '#c2410c' 
                            }}>
                              {hasMarks ? 'Marks Entered' : 'Pending Entry'}
                            </span>
                          </td>
                          <td>
                            {isRowEditing ? (
                              <input
                                type="text"
                                className="marks-entry-input"
                                value={student.marks}
                                onChange={e => handleEditMark(student.id, e.target.value)}
                                placeholder="—"
                              />
                            ) : (
                              <span style={{ fontWeight: 700, color: hasMarks ? '#1e293b' : '#94a3b8' }}>
                                {student.marks !== '' ? student.marks : '—'}
                              </span>
                            )}
                          </td>
                          <td className="marks-max">{selectedBatch.maxMarks}</td>
                          <td>
                            <span className={`marks-grade-pill grade-${grade.replace('+', 'plus').replace('—', 'empty')}`}>
                              {grade}
                            </span>
                          </td>
                          <td className="marks-perf-cell">
                            <div className="marks-progress-bar">
                              <div className="marks-progress-fill" style={{ width: `${pct}%`, background: progressColor(pct) }} />
                            </div>
                            <span className="marks-pct-label">{hasMarks ? `${Math.round(pct)}%` : '—'}</span>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            {isRowEditing && !isEditAll ? (
                              <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                                <button
                                  type="button"
                                  title="Save Mark"
                                  style={{ color: '#ffffff', background: '#16a34a', border: 'none', width: '32px', height: '32px', borderRadius: '6px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                                  onClick={async () => {
                                    await handleAdminSave()
                                    setEditingStudentId(null)
                                  }}
                                >
                                  <Check size={16} />
                                </button>
                                <button
                                  type="button"
                                  title="Cancel"
                                  style={{ color: '#475569', background: '#f1f5f9', border: '1px solid #cbd5e1', width: '32px', height: '32px', borderRadius: '6px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                                  onClick={() => setEditingStudentId(null)}
                                >
                                  <X size={16} />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                className="marks-action-btn edit"
                                title="Edit student mark"
                                style={{ color: '#5F3568', background: 'rgba(95, 53, 104, 0.08)', border: '1px solid rgba(95, 53, 104, 0.2)', width: '32px', height: '32px', borderRadius: '6px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                                onClick={() => setEditingStudentId(student.id)}
                              >
                                <Edit3 size={16} />
                              </button>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {detailTotalPages > 1 && (
                <div className="marks-pagination">
                  <button className="marks-page-btn" onClick={() => setDetailPage(p => Math.max(p - 1, 1))} disabled={detailSafePage === 1}>
                    <ChevronLeft size={16} /> Previous
                  </button>
                  <span className="marks-page-info">Page {detailSafePage} of {detailTotalPages}</span>
                  <button className="marks-page-btn" onClick={() => setDetailPage(p => Math.min(p + 1, detailTotalPages))} disabled={detailSafePage === detailTotalPages}>
                    Next <ChevronRight size={16} />
                  </button>
                </div>
              )}

              <div className="marks-actions-bar" style={{ justifyContent: 'flex-end' }}>
                <button className="marks-save-btn" onClick={handleAdminSave} disabled={savingEdits}>
                  <Save size={16} /> {savingEdits ? 'Updating Marks...' : 'Save & Update'}
                </button>
              </div>
            </div>
          </>
        )
      )}
    </div>
  )
}
