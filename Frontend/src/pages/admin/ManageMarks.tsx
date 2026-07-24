import React, { useState, useEffect } from 'react'
import {
  PenLine, BookOpen, Users, Award, CheckCircle2, Clock,
  Search, Edit2, Eye, ChevronLeft, ChevronRight,
  Save, RotateCcw, ArrowLeft, Filter, RefreshCw, TrendingUp
} from 'lucide-react'
import {
  getAllBatches,
  saveBatch,
  calcGrade,
  calcAverage,
  calcCompletion,
  getBatch,
  type MarksBatch,
  type StudentMarkEntry
} from '../../utils/marksStore'
import { getAllClasses, getAllSubjects } from '../../utils/classesAndSubjects'
import '../../styles/admin/ManageMarks.css'

const RECORDS_PER_PAGE = 8

// ── Grade progress color ──────────────────────────────────────
const progressColor = (pct: number) => {
  if (pct >= 80) return '#10b981'
  if (pct >= 60) return '#f59e0b'
  if (pct >= 40) return '#f97316'
  return '#ef4444'
}

// ── Assessment type label ─────────────────────────────────────
const assessmentLabel: Record<string, string> = {
  FA1: 'Formative 1', FA2: 'Formative 2',
  SA1: 'Summative 1', SA2: 'Summative 2'
}

// ── Format timestamp ──────────────────────────────────────────
const fmtDate = (iso?: string) => {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

// ─────────────────────────────────────────────────────────────
export default function ManageMarks() {
  // ── View state: 'overview' | 'detail' ──────────────────────
  const [view, setView] = useState<'overview' | 'detail'>('overview')
  const [batches, setBatches] = useState<MarksBatch[]>([])
  const [selectedBatch, setSelectedBatch] = useState<MarksBatch | null>(null)
  const [editStudents, setEditStudents] = useState<StudentMarkEntry[]>([])
  const [editSaved, setEditSaved] = useState(false)

  // ── Overview filters ────────────────────────────────────────
  const [filterClass, setFilterClass] = useState('')
  const [filterSubject, setFilterSubject] = useState('')
  const [filterAssessment, setFilterAssessment] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  // ── API/Hardcoded dynamic list options ──────────────────────
  const [classesList, setClassesList] = useState<string[]>([])
  const [subjectsList, setSubjectsList] = useState<string[]>([])

  // Fetch API options on component mount
  useEffect(() => {
    async function fetchFilterOptions() {
      try {
        const clsRes = await getAllClasses()
        const clsData = clsRes.data || clsRes.message || clsRes
        if (Array.isArray(clsData)) {
          setClassesList(clsData.map((c: any) => c.name || `Class ${c.id}`))
        } else {
          setClassesList(['10-A', '10-B', '9-A', '5', '6', '7', '8'])
        }
      } catch {
        setClassesList(['10-A', '10-B', '9-A', '5', '6', '7', '8'])
      }

      try {
        const subRes = await getAllSubjects()
        const subData = subRes.data || subRes.message || subRes
        if (Array.isArray(subData)) {
          const names = subData.map((s: any) => (typeof s === 'string' ? s : (s.name || s.subject_name || ''))).filter(Boolean)
          setSubjectsList(Array.from(new Set(names)))
        } else {
          setSubjectsList(['Mathematics', 'Science', 'English', 'Social Studies'])
        }
      } catch {
        setSubjectsList(['Mathematics', 'Science', 'English', 'Social Studies'])
      }
    }
    fetchFilterOptions()
  }, [])

  // ── Detail pagination ───────────────────────────────────────
  const [detailPage, setDetailPage] = useState(1)
  const [detailSearch, setDetailSearch] = useState('')

  // ── Load all batches from store ─────────────────────────────
  const loadBatches = () => setBatches(getAllBatches())
  useEffect(() => { loadBatches() }, [])

  // ── KPI stats ───────────────────────────────────────────────
  const totalBatches = batches.length
  const totalStudentsMarked = batches.reduce((s, b) => s + b.students.filter(st => st.marks !== '').length, 0)
  const completeBatches = batches.filter(b => calcCompletion(b) === 100).length
  const pendingBatches = batches.filter(b => calcCompletion(b) < 100).length

  // ── Filtered batches for overview table ─────────────────────
  const filteredBatches = batches.filter(b => {
    const matchClass = !filterClass || b.className === filterClass
    const matchSubject = !filterSubject || b.subject === filterSubject
    const matchAssessment = !filterAssessment || b.assessment === filterAssessment
    const matchSearch = !searchQuery ||
      b.className.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.submittedBy.toLowerCase().includes(searchQuery.toLowerCase())
    return matchClass && matchSubject && matchAssessment && matchSearch
  })

  // ── Open detail view ─────────────────────────────────────────
  const openDetail = (batch: MarksBatch) => {
    setSelectedBatch(batch)
    setEditStudents(JSON.parse(JSON.stringify(batch.students)))
    setEditSaved(false)
    setDetailPage(1)
    setDetailSearch('')
    setView('detail')
  }

  // ── Edit mark in detail ──────────────────────────────────────
  const handleEditMark = (id: number, value: string) => {
    if (value !== '' && !/^\d+$/.test(value)) return
    if (value !== '' && selectedBatch && Number(value) > selectedBatch.maxMarks) return
    setEditSaved(false)
    setEditStudents(prev => prev.map(s => (s.id === id ? { ...s, marks: value } : s)))
  }

  // ── Save edits (admin override) ──────────────────────────────
  const handleAdminSave = () => {
    if (!selectedBatch) return
    const updated: MarksBatch = {
      ...selectedBatch,
      students: JSON.parse(JSON.stringify(editStudents)),
      updatedAt: new Date().toISOString(),
      updatedBy: 'Admin'
    }
    saveBatch(updated)
    setSelectedBatch(updated)
    setEditSaved(true)
    loadBatches()
  }

  const handleReset = () => {
    if (!selectedBatch) return
    setEditStudents(JSON.parse(JSON.stringify(selectedBatch.students)))
    setEditSaved(false)
  }

  // ── Custom Load Data Handler for Selected Filters ───────────
  const [academicYear, setAcademicYear] = useState('2025-2026')
  const handleLoadCustomData = () => {
    if (!filterClass || !filterSubject || !filterAssessment) {
      alert('Please select Class, Subject, and Assessment to load data.')
      return
    }
    const derivedKey = `${academicYear}__${filterClass}__${filterSubject}__${filterAssessment}`
    const existing = getBatch(derivedKey)
    if (existing) {
      openDetail(existing)
    } else {
      // Mock students template with hardcoded marks pre-entered (simulating teacher submission)
      const mockStudents: StudentMarkEntry[] = Array.from({ length: 32 }, (_, i) => {
        // Pre-fill realistic hardcoded marks (e.g. between 45 and 98)
        const hardcodedMark = String(45 + ((i * 7) % 54))
        return {
          id: i + 1,
          rollNo: String(101 + i),
          name: `${['Aarav','Vivaan','Aditya','Vihaan','Arjun','Sai','Reyansh','Krishna'][i % 8]} ${['Sharma','Patel','Kumar','Singh','Reddy'][i % 5]}`,
          marks: hardcodedMark
        }
      })
      const newMockBatch: MarksBatch = {
        batchKey: derivedKey,
        academicYear,
        className: filterClass,
        subject: filterSubject,
        assessment: filterAssessment,
        maxMarks: 100,
        students: mockStudents,
        submittedBy: 'Teacher Pre-entered',
        submittedAt: new Date().toISOString()
      }
      setSelectedBatch(newMockBatch)
      setEditStudents(mockStudents)
      setEditSaved(false)
      setDetailPage(1)
      setDetailSearch('')
      setView('detail')
    }
  }

  // ── Detail pagination ────────────────────────────────────────
  const detailFiltered = editStudents.filter(
    s => s.name.toLowerCase().includes(detailSearch.toLowerCase()) || s.rollNo.includes(detailSearch)
  )
  const detailTotalPages = Math.ceil(detailFiltered.length / RECORDS_PER_PAGE) || 1
  const detailSafePage = Math.min(detailPage, detailTotalPages)
  const detailCurrent = detailFiltered.slice(
    (detailSafePage - 1) * RECORDS_PER_PAGE,
    detailSafePage * RECORDS_PER_PAGE
  )

  // ─────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────
  return (
    <div className="manage-marks-container">

      {view === 'overview' ? (
        <>
          {/* ── Page Header ────────────────────────────────── */}
          <div className="marks-page-header">
            <div>
              <h1 className="marks-page-title">
                <PenLine size={22} className="marks-title-icon" />
                Marks Overview
              </h1>
              <p className="marks-page-subtitle">
                View all assessment marks submitted by teachers — edit any batch if needed
              </p>
            </div>
            <button className="marks-load-btn" onClick={loadBatches} style={{ alignSelf: 'flex-start' }}>
              <RefreshCw size={15} /> Refresh
            </button>
          </div>

          {/* ── KPI Cards ───────────────────────────────────── */}
          <div className="marks-kpi-grid">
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
            <div className="marks-kpi-card blue">
              <div className="marks-kpi-icon-box blue"><CheckCircle2 size={20} /></div>
              <div className="marks-kpi-info">
                <span className="marks-kpi-label">Complete Batches</span>
                <span className="marks-kpi-value">{completeBatches}</span>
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

          {/* ── Filter + Search Bar ─────────────────────────── */}
          <div className="marks-filters-card">
            <div className="marks-filters-header">
              <Filter size={16} className="marks-filter-icon" />
              <span>Filter Marks Records / Load New Data</span>
            </div>
            <div className="marks-filters-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', gap: '10px' }}>
              <div className="marks-filter-group">
                <label className="marks-filter-label">Class</label>
                <select className="marks-filter-select" value={filterClass} onChange={e => setFilterClass(e.target.value)}>
                  <option value="">Select Class</option>
                  {classesList.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="marks-filter-group">
                <label className="marks-filter-label">Subject</label>
                <select className="marks-filter-select" value={filterSubject} onChange={e => setFilterSubject(e.target.value)}>
                  <option value="">Select Subject</option>
                  {subjectsList.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="marks-filter-group">
                <label className="marks-filter-label">Assessment</label>
                <select className="marks-filter-select" value={filterAssessment} onChange={e => setFilterAssessment(e.target.value)}>
                  <option value="">Select Assessment</option>
                  <option value="FA1">FA1</option>
                  <option value="FA2">FA2</option>
                  <option value="SA1">SA1</option>
                  <option value="SA2">SA2</option>
                </select>
              </div>
              <div className="marks-filter-group">
                <label className="marks-filter-label">Search / Filter</label>
                <div style={{ position: 'relative' }}>
                  <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    className="marks-filter-select"
                    style={{ paddingLeft: '32px' }}
                    placeholder="Search by teacher..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <div className="marks-filter-group">
                <button
                  className="marks-load-btn"
                  style={{ width: '100%', padding: '9px 12px', justifyContent: 'center' }}
                  onClick={handleLoadCustomData}
                >
                  Load Data
                </button>
              </div>
            </div>
          </div>


          {/* ── Batches Table ────────────────────────────────── */}
          {batches.length === 0 ? (
            <div className="marks-empty-state">
              <div className="marks-empty-icon"><BookOpen size={48} /></div>
              <h3>No Marks Submitted Yet</h3>
              <p>Teachers submit marks from the <strong>Teacher → Assessment/Marks</strong> page. Once submitted, they appear here for admin review.</p>
            </div>
          ) : filteredBatches.length === 0 ? (
            <div className="marks-empty-state">
              <div className="marks-empty-icon"><Filter size={40} /></div>
              <h3>No Matching Records</h3>
              <p>Try adjusting your filters or search term.</p>
            </div>
          ) : (
            <div className="marks-table-card">
              <div className="marks-table-responsive">
                <table className="marks-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Class</th>
                      <th>Subject</th>
                      <th>Assessment</th>
                      <th>Submitted By</th>
                      <th>Submitted At</th>
                      <th>Completion</th>
                      <th>Class Avg</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBatches.map((batch, idx) => {
                      const completion = calcCompletion(batch)
                      const avg = calcAverage(batch)
                      const isComplete = completion === 100
                      return (
                        <tr key={batch.batchKey} className={isComplete ? 'row-entered' : ''}>
                          <td className="marks-serial">{idx + 1}</td>
                          <td>
                            <span className="marks-rollno">{batch.className}</span>
                          </td>
                          <td className="marks-student-name">{batch.subject}</td>
                          <td>
                            <span className={`marks-assessment-badge badge-${batch.assessment}`}>
                              {batch.assessment}
                              <span className="badge-sub">{assessmentLabel[batch.assessment]}</span>
                            </span>
                          </td>
                          <td>{batch.submittedBy}</td>
                          <td className="marks-max" style={{ fontSize: '12px' }}>
                            <div>{fmtDate(batch.submittedAt)}</div>
                            {batch.updatedAt && (
                              <div style={{ color: '#f97316', fontSize: '11px', marginTop: '2px' }}>
                                Edited: {fmtDate(batch.updatedAt)}
                              </div>
                            )}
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
                          <td>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <button
                                className="marks-action-btn view"
                                title="View marks"
                                onClick={() => openDetail(batch)}
                              >
                                <Eye size={15} />
                              </button>
                              <button
                                className="marks-action-btn edit"
                                title="Edit marks"
                                onClick={() => openDetail(batch)}
                              >
                                <Edit2 size={15} />
                              </button>
                            </div>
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
        /* ── DETAIL VIEW ─────────────────────────────────── */
        selectedBatch && (
          <>
            {/* Back + Header */}
            <div className="marks-page-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button className="marks-back-btn" onClick={() => { setView('overview'); setEditSaved(false) }}>
                  <ArrowLeft size={18} /> Back to Overview
                </button>
                <div>
                  <h1 className="marks-page-title">
                    <Award size={22} className="marks-title-icon" />
                    {selectedBatch.assessment} — {selectedBatch.subject}
                  </h1>
                  <p className="marks-page-subtitle">
                    Class {selectedBatch.className} &nbsp;·&nbsp; AY: {selectedBatch.academicYear} &nbsp;·&nbsp; Max: {selectedBatch.maxMarks}
                  </p>
                </div>
              </div>
              {editSaved && (
                <div className="marks-admin-saved-pill">
                  <CheckCircle2 size={15} /> Admin edits saved
                </div>
              )}
            </div>

            {/* Submission meta card */}
            <div className="marks-meta-card">
              <div className="marks-meta-item">
                <span className="marks-meta-label">Submitted By</span>
                <span className="marks-meta-value">{selectedBatch.submittedBy}</span>
              </div>
              <div className="marks-meta-item">
                <span className="marks-meta-label">Submitted At</span>
                <span className="marks-meta-value">{fmtDate(selectedBatch.submittedAt)}</span>
              </div>
              {selectedBatch.updatedAt && (
                <div className="marks-meta-item">
                  <span className="marks-meta-label">Last Edited By</span>
                  <span className="marks-meta-value" style={{ color: '#f97316' }}>{selectedBatch.updatedBy} — {fmtDate(selectedBatch.updatedAt)}</span>
                </div>
              )}
              <div className="marks-meta-item">
                <span className="marks-meta-label">Completion</span>
                <span className="marks-meta-value">{calcCompletion(selectedBatch)}% ({selectedBatch.students.filter(s => s.marks !== '').length}/{selectedBatch.students.length})</span>
              </div>
              <div className="marks-meta-item">
                <span className="marks-meta-label">Class Average</span>
                <span className="marks-meta-value" style={{ color: '#5F3568', fontWeight: 800 }}>{calcAverage(selectedBatch)}/{selectedBatch.maxMarks}</span>
              </div>
              <div className="marks-meta-item">
                <span className="marks-meta-label">AY</span>
                <span className="marks-meta-value">{selectedBatch.academicYear}</span>
              </div>
            </div>

            {/* Search */}
            <div className="marks-search-wrapper">
              <Search size={16} className="marks-search-icon" />
              <input
                type="text"
                className="marks-search-input"
                placeholder="Search by student name or roll number..."
                value={detailSearch}
                onChange={e => { setDetailSearch(e.target.value); setDetailPage(1) }}
              />
            </div>

            {/* Marks table */}
            <div className="marks-table-card">
              <div className="marks-table-responsive">
                <table className="marks-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Roll No</th>
                      <th>Student Name</th>
                      <th>Marks (Editable)</th>
                      <th>Max Marks</th>
                      <th>Grade</th>
                      <th>Performance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detailCurrent.map((student, idx) => {
                      const pct = student.marks ? Math.min(100, (Number(student.marks) / selectedBatch.maxMarks) * 100) : 0
                      const grade = calcGrade(student.marks, selectedBatch.maxMarks)
                      return (
                        <tr key={student.id} className={student.marks ? 'row-entered' : ''}>
                          <td className="marks-serial">{(detailSafePage - 1) * RECORDS_PER_PAGE + idx + 1}</td>
                          <td className="marks-rollno">{student.rollNo}</td>
                          <td className="marks-student-name">{student.name}</td>
                          <td>
                            <input
                              type="text"
                              className="marks-entry-input"
                              value={student.marks}
                              onChange={e => handleEditMark(student.id, e.target.value)}
                              placeholder="—"
                              maxLength={3}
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
                            <span className="marks-pct-label">{student.marks ? `${Math.round(pct)}%` : '—'}</span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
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

              {/* Save / Reset */}
              <div className="marks-actions-bar">
                <button className="marks-reset-btn" onClick={handleReset}>
                  <RotateCcw size={16} /> Revert Changes
                </button>
                <button className="marks-save-btn" onClick={handleAdminSave}>
                  <Save size={16} /> Save Admin Edits
                </button>
              </div>
            </div>
          </>
        )
      )}
    </div>
  )
}
