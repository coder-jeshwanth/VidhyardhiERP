import { useState, useEffect } from 'react'
import {
  BookOpen, Users, Clock, CheckCircle2,
  Search, ChevronLeft, ChevronRight,
  Save, RotateCcw, ArrowLeft, Filter, RefreshCw, Trash2
} from 'lucide-react'
import {
  getAllMarks,
  createMark,
  updateMark,
  deleteMark,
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

const progressColor = (pct: number) => {
  if (pct >= 80) return '#10b981'
  if (pct >= 60) return '#f59e0b'
  if (pct >= 40) return '#f97316'
  return '#ef4444'
}

const assessmentLabel: Record<string, string> = {
  FA1: 'Formative 1', FA2: 'Formative 2',
  SA1: 'Summative 1', SA2: 'Summative 2',
  'Mid-Term': 'Mid-Term Exam', 'Final': 'Final Exam'
}

const fmtDate = (iso?: string) => {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

// Convert flat MarkItem[] from GET /api/v1/admin/marks/all into grouped MarksBatch[]
const transformMarksToBatches = (rawMarks: MarkItem[]): MarksBatch[] => {
  const batchMap = new Map<string, MarksBatch>()

  rawMarks.forEach(item => {
    const key = `${item.class_name || 'Class'}__${item.subject_name || 'Subject'}__${item.assessment_name || 'Assessment'}`
    if (!batchMap.has(key)) {
      batchMap.set(key, {
        batchKey: key,
        academicYear: '2026 - 2027',
        className: item.class_name || `Class ${item.class_id}`,
        subject: item.subject_name || `Subject ${item.subject_id}`,
        assessment: item.assessment_name || `Assessment ${item.assessment_id}`,
        maxMarks: 100,
        students: [],
        submittedBy: 'System / Teacher',
        submittedAt: new Date().toISOString()
      })
    }

    batchMap.get(key)!.students.push({
      id: item.id,
      rollNo: item.roll_no ? String(item.roll_no).padStart(3, '0') : String(item.student_id).padStart(3, '0'),
      name: item.student_name || `Student #${item.student_id}`,
      marks: item.obtained_marks != null ? String(item.obtained_marks) : ''
    })
  })

  return Array.from(batchMap.values())
}

export default function ManageMarks() {
  const [view, setView] = useState<'overview' | 'detail'>('overview')
  const [batches, setBatches] = useState<MarksBatch[]>([])
  const [rawMarksList, setRawMarksList] = useState<MarkItem[]>([])
  const [studentsDatabase, setStudentsDatabase] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const [selectedBatch, setSelectedBatch] = useState<MarksBatch | null>(null)
  const [editStudents, setEditStudents] = useState<StudentMarkEntry[]>([])
  const [editSaved, setEditSaved] = useState(false)
  const [savingEdits, setSavingEdits] = useState(false)

  // Filters: Academic Year -> Class -> Subject -> Assessment
  const [filterAcademicYear, setFilterAcademicYear] = useState('')
  const [filterClass, setFilterClass] = useState('')
  const [filterSubject, setFilterSubject] = useState('')
  const [filterAssessment, setFilterAssessment] = useState('')

  // Dynamic API dropdown options
  const [academicYearsList, setAcademicYearsList] = useState<{ id: number; title: string }[]>([])
  const [classesList, setClassesList] = useState<{ id: number; name: string }[]>([])
  const [subjectsList, setSubjectsList] = useState<{ id: number; name: string }[]>([])
  const [assessmentsList, setAssessmentsList] = useState<{ id: number; name: string }[]>([])

  // Fetch filter dropdown options & all marks on mount
  const loadMarks = async () => {
    setLoading(true)
    setError(null)
    try {
      const marksData = await getAllMarks()
      const list = Array.isArray(marksData) ? marksData : []
      setRawMarksList(list)
      const groupedBatches = transformMarksToBatches(list)
      setBatches(groupedBatches)
    } catch (err: any) {
      console.error('Error fetching marks:', err)
      setError(err.message || 'Failed to load marks')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    async function initOptions() {
      try {
        const ayRes = await getAllAcademicYears()
        const ayData = ayRes.data || ayRes.message || ayRes
        if (Array.isArray(ayData)) {
          const mapped = ayData.map((ay: any) => {
            const fYear = ay.from_timestamp ? new Date(ay.from_timestamp).getFullYear() : ''
            const tYear = ay.to_timestamp ? new Date(ay.to_timestamp).getFullYear() : ''
            const title = (fYear && tYear) ? `${fYear} - ${tYear}` : `AY ${ay.id}`
            return { id: Number(ay.id), title }
          })
          setAcademicYearsList(mapped)
          if (mapped.length > 0) setFilterAcademicYear(mapped[0].title)
        }
      } catch { }

      try {
        const clsRes = await getAllClasses()
        const clsData = clsRes.data || clsRes.message || clsRes
        if (Array.isArray(clsData)) {
          setClassesList(clsData.map((c: any) => ({ id: c.id, name: c.class_name || c.name || `Class ${c.id}` })))
        }
      } catch { }

      try {
        const subRes = await getAllSubjects()
        const subData = subRes.data || subRes.message || subRes
        if (Array.isArray(subData)) {
          setSubjectsList(subData.map((s: any) => ({ id: s.id || s.class_section_subject_id, name: s.name || s.subject_name || 'Subject' })))
        }
      } catch { }

      try {
        const assRes = await getAllAssessments()
        const assData = Array.isArray(assRes) ? assRes : ((assRes as any)?.data || [])
        if (Array.isArray(assData)) {
          setAssessmentsList(assData.map((a: any) => ({ id: a.assessment_id || a.id, name: a.assessment_name || a.name })))
        }
      } catch { }

      try {
        const stuRes = await getAllStudents()
        const stuData = stuRes.students || stuRes.data || (Array.isArray(stuRes) ? stuRes : [])
        if (Array.isArray(stuData)) {
          setStudentsDatabase(stuData)
        }
      } catch { }
    }

    initOptions()
    loadMarks()
  }, [])

  // Pagination & Search for Detail View
  const [detailPage, setDetailPage] = useState(1)
  const [detailSearch, setDetailSearch] = useState('')
  const [detailAppliedSearch, setDetailAppliedSearch] = useState('')

  // KPI stats (3 Cards Layout)
  const totalBatches = batches.length
  const totalStudentsMarked = rawMarksList.length
  const pendingBatches = batches.filter(b => calcCompletion(b) < 100).length

  // Filtered batches for overview
  const filteredBatches = batches.filter(b => {
    const matchClass = !filterClass || b.className === filterClass
    const matchSubject = !filterSubject || b.subject === filterSubject
    const matchAssessment = !filterAssessment || b.assessment === filterAssessment
    return matchClass && matchSubject && matchAssessment
  })

  // Load Data button action (Fetches live class roster from database & maps existing mark items)
  const handleLoadData = async () => {
    if (!filterClass || !filterSubject || !filterAssessment) {
      return
    }

    setLoading(true)

    // Ensure live students list from backend API
    let liveStudents: any[] = studentsDatabase
    try {
      const stuRes = await getAllStudents()
      const list = stuRes.students || stuRes.data || (Array.isArray(stuRes) ? stuRes : [])
      if (Array.isArray(list) && list.length > 0) {
        liveStudents = list
        setStudentsDatabase(list)
      }
    } catch (e) {
      console.warn('Could not re-fetch live students:', e)
    }

    const selectedClassObj = classesList.find(c => c.name === filterClass)

    // 1. Map existing mark items for this exact class, subject, and assessment
    const existingMarksMap = new Map<string, StudentMarkEntry>()
    const matchingMarksList = rawMarksList.filter(m => 
      (m.class_name === filterClass || (selectedClassObj && Number(m.class_id) === Number(selectedClassObj.id))) && 
      m.subject_name === filterSubject && 
      m.assessment_name === filterAssessment
    )

    matchingMarksList.forEach(m => {
      const rollStr = m.roll_no ? String(m.roll_no).padStart(3, '0') : String(m.student_id).padStart(3, '0')
      const entry: StudentMarkEntry = {
        id: m.id,
        rollNo: rollStr,
        name: m.student_name,
        marks: m.obtained_marks != null ? String(m.obtained_marks) : ''
      }
      existingMarksMap.set(m.student_name.toLowerCase().trim(), entry)
      existingMarksMap.set(String(m.student_id), entry)
    })

    // 2. Filter live students belonging to the selected class from database
    const classStudentsFromDb = liveStudents.filter(st => {
      const stClassId = st.school_class_id || st.class_id || st.class_section_id
      const stClassName = st.class_name || st.school_class_name || st.name || ''
      if (selectedClassObj && stClassId != null) {
        return Number(stClassId) === Number(selectedClassObj.id)
      }
      if (stClassName && filterClass) {
        return stClassName.toLowerCase().trim() === filterClass.toLowerCase().trim()
      }
      return false
    })

    let studentRoster: StudentMarkEntry[] = []

    if (classStudentsFromDb.length > 0) {
      studentRoster = classStudentsFromDb.map((st, idx) => {
        const fullName = `${st.first_name || ''} ${st.last_name || ''}`.trim() || st.name || st.student_name || `Student ${st.id}`
        const rawRoll = st.roll_no ?? st.rollNo ?? (idx + 1)
        const roll = String(rawRoll).padStart(3, '0')
        const stIdStr = String(st.id || st.student_id || st.user_id)
        const existing = existingMarksMap.get(fullName.toLowerCase().trim()) || existingMarksMap.get(stIdStr)

        if (existing) {
          return {
            ...existing,
            rollNo: roll,
            name: fullName
          }
        }
        return {
          id: Number(st.id || st.student_id || st.user_id || (100 + idx + 1)),
          rollNo: roll,
          name: fullName,
          marks: ''
        }
      })
    } else if (matchingMarksList.length > 0) {
      studentRoster = matchingMarksList.map(m => ({
        id: m.id,
        rollNo: m.roll_no ? String(m.roll_no).padStart(3, '0') : String(m.student_id).padStart(3, '0'),
        name: m.student_name,
        marks: m.obtained_marks != null ? String(m.obtained_marks) : ''
      }))
    }

    const finalBatch: MarksBatch = {
      batchKey: `${filterClass}__${filterSubject}__${filterAssessment}`,
      academicYear: filterAcademicYear || '2026 - 2027',
      className: filterClass,
      subject: filterSubject,
      assessment: filterAssessment,
      maxMarks: 100,
      students: studentRoster,
      submittedBy: 'Teacher',
      submittedAt: new Date().toISOString()
    }

    setLoading(false)
    openDetail(finalBatch)
  }

  // Open detail view
  const openDetail = (batch: MarksBatch) => {
    setSelectedBatch(batch)
    setEditStudents(JSON.parse(JSON.stringify(batch.students)))
    setEditSaved(false)
    setDetailPage(1)
    setDetailSearch('')
    setDetailAppliedSearch('')
    setView('detail')
  }

  // Edit mark locally in detail view
  const handleEditMark = (id: number, value: string) => {
    if (value !== '' && isNaN(Number(value))) return
    if (value !== '' && selectedBatch && Number(value) > selectedBatch.maxMarks) return
    setEditSaved(false)
    setEditStudents(prev => prev.map(s => (s.id === id ? { ...s, marks: value } : s)))
  }

  // Save edits by calling PUT /api/v1/admin/marks/id/:id or POST /api/v1/admin/marks/new
  const handleAdminSave = async () => {
    if (!selectedBatch) return
    setSavingEdits(true)
    try {
      const selectedClassObj = classesList.find(c => c.name === selectedBatch.className)
      const selectedSubObj = subjectsList.find(s => s.name === selectedBatch.subject)
      const selectedAssObj = assessmentsList.find(a => a.name === selectedBatch.assessment)

      const classId = selectedClassObj ? selectedClassObj.id : 27
      const subjectId = selectedSubObj ? selectedSubObj.id : 31
      const assessmentId = selectedAssObj ? selectedAssObj.id : 1

      const savePromises = editStudents
        .filter(s => s.marks !== '')
        .map(s => {
          const rawMatch = rawMarksList.find(m => m.id === s.id || (m.student_name.toLowerCase() === s.name.toLowerCase() && m.assessment_name === selectedBatch.assessment))
          if (rawMatch) {
            return updateMark(rawMatch.id, { obtained_marks: Number(s.marks) })
          } else {
            const payload: CreateMarkPayload = {
              assessment_id: assessmentId,
              student_id: s.id,
              class_id: classId,
              subject_id: subjectId,
              obtained_marks: Number(s.marks)
            }
            return createMark(payload)
          }
        })

      await Promise.all(savePromises)
      setEditSaved(true)
      await loadMarks()
      setTimeout(() => setEditSaved(false), 4000)
    } catch (err: any) {
      alert(err.message || 'Failed to save marks')
    } finally {
      setSavingEdits(false)
    }
  }

  // Delete mark item via DELETE /api/v1/admin/marks/id/:id
  const handleDeleteMark = async (markId: number) => {
    if (!window.confirm('Are you sure you want to delete this mark record?')) return
    try {
      await deleteMark(markId)
      setEditStudents(prev => prev.map(s => s.id === markId ? { ...s, marks: '' } : s))
      await loadMarks()
    } catch (err: any) {
      alert(err.message || 'Failed to delete mark')
    }
  }

  const handleReset = () => {
    if (!selectedBatch) return
    setEditStudents(JSON.parse(JSON.stringify(selectedBatch.students)))
    setEditSaved(false)
  }

  const handleDetailSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setDetailAppliedSearch(detailSearch.trim())
    setDetailPage(1)
  }

  // Detail pagination
  const detailFiltered = editStudents.filter(
    s => !detailAppliedSearch || s.name.toLowerCase().includes(detailAppliedSearch.toLowerCase()) || s.rollNo.includes(detailAppliedSearch)
  )
  const detailTotalPages = Math.ceil(detailFiltered.length / RECORDS_PER_PAGE) || 1
  const detailSafePage = Math.min(detailPage, detailTotalPages)
  const detailCurrent = detailFiltered.slice(
    (detailSafePage - 1) * RECORDS_PER_PAGE,
    detailSafePage * RECORDS_PER_PAGE
  )

  return (
    <div className="manage-marks-container">

      {view === 'overview' ? (
        <>
          {/* KPI Cards (3 Cards Layout: Total Batches, Students Marked, Pending Entry) */}
          <div className="marks-kpi-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
            <div className="marks-kpi-card purple">
              <div className="marks-kpi-icon-box purple"><BookOpen size={20} /></div>
              <div className="marks-kpi-info">
                <span className="marks-kpi-label">Total Batches</span>
                <span className="marks-kpi-value">{totalBatches}</span>
              </div>
            </div>
            <div className="marks-kpi-card green">
              <div className="marks-kpi-icon-box green"><Users size={20} /></div>
              <div className="marks-kpi-info">
                <span className="marks-kpi-label">Students Marked</span>
                <span className="marks-kpi-value">{totalStudentsMarked}</span>
              </div>
            </div>
            <div className="marks-kpi-card orange">
              <div className="marks-kpi-icon-box orange"><Clock size={20} /></div>
              <div className="marks-kpi-info">
                <span className="marks-kpi-label">Pending Entry</span>
                <span className="marks-kpi-value">{pendingBatches}</span>
              </div>
            </div>
          </div>

          {/* Filters Card Order: Academic Year -> Class -> Subject -> Assessment -> Load Data */}
          <div className="marks-filters-card">
            <div className="marks-filters-header">
              <Filter size={16} className="marks-filter-icon" />
              <span>Filter Marks Records</span>
            </div>
            <div className="marks-filters-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', gap: '10px', alignItems: 'flex-end' }}>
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
                  style={{ width: '100%', padding: '9px 12px', justifyContent: 'center' }}
                  onClick={handleLoadData}
                >
                  Load Data
                </button>
              </div>
            </div>
          </div>

          {/* Table View (No # column, No Actions column, No row click navigation) */}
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
        /* DETAIL VIEW (No # hashtag column, lists all students fetched live from backend API) */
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

            {/* Search Input with explicit Search Button */}
            <div className="marks-table-card" style={{ padding: '16px 20px' }}>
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
            </div>

            <div className="marks-table-card">
              <div className="marks-table-responsive">
                <table className="marks-table">
                  <thead>
                    <tr>
                      <th>Roll No</th>
                      <th>Student Name</th>
                      <th>Status</th>
                      <th>Marks (Editable)</th>
                      <th>Max Marks</th>
                      <th>Grade</th>
                      <th>Performance</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detailCurrent.map((student) => {
                      const hasMarks = student.marks !== ''
                      const pct = hasMarks ? Math.min(100, (Number(student.marks) / selectedBatch.maxMarks) * 100) : 0
                      const grade = calcGrade(student.marks, selectedBatch.maxMarks)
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
                            <input
                              type="text"
                              className="marks-entry-input"
                              value={student.marks}
                              onChange={e => handleEditMark(student.id, e.target.value)}
                              placeholder="—"
                            />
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
                          <td>
                            <button
                              className="marks-action-btn delete"
                              title="Delete record"
                              style={{ color: '#dc2626', background: '#fee2e2', border: 'none', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}
                              onClick={() => handleDeleteMark(student.id)}
                            >
                              <Trash2 size={15} />
                            </button>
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

              <div className="marks-actions-bar">
                <button className="marks-reset-btn" onClick={handleReset}>
                  <RotateCcw size={16} /> Revert Changes
                </button>
                <button className="marks-save-btn" onClick={handleAdminSave} disabled={savingEdits}>
                  <Save size={16} /> {savingEdits ? 'Saving to Database...' : 'Save Edits'}
                </button>
              </div>
            </div>
          </>
        )
      )}
    </div>
  )
}
