import { useState, useEffect } from 'react'
import {
  BookOpen, CheckCircle2,
  Search, ChevronLeft, ChevronRight,
  Save, ArrowLeft, Filter, RefreshCw, Edit3, Check, X, Printer, User, FileText
} from 'lucide-react'

import {
  getAllMarks,
  createMark,
  updateMark,
  fetchStudentsWithMarksFilter,
  fetchStudentReportCards,
  type MarkItem,
  type CreateMarkPayload,
  type AssessmentGradeDetail,
  type StudentReportCardData
} from '../../utils/marks'

import {
  calcGrade,
  calcAverage,
  calcCompletion,
  type MarksBatch,
  type StudentMarkEntry
} from '../../utils/marksStore'
import { getAllClasses, getAllSubjects, getClassSummaryByAcademicYear, getSubjectsByClassId } from '../../utils/classesAndSubjects'
import { getAllAssessments, type AssessmentResponse } from '../../utils/assessment'
import { getAllAcademicYears, getCurrentAcademicYear } from '../../utils/academicYear'
import { getAllStudents } from '../../utils/student'
import '../../styles/admin/ManageMarks.css'

const RECORDS_PER_PAGE = 8

const calcGradeFromRules = (mStr: string, grades: AssessmentGradeDetail[], maxMarks: number = 100): string => {
  const m = Number(mStr)
  if (isNaN(m) || mStr === '' || mStr === null || mStr === undefined) return '—'
  if (grades && grades.length > 0) {
    for (const g of grades) {
      if (g.from_num !== undefined && g.to_num !== undefined) {
        if (m >= g.from_num && m <= g.to_num) {
          return g.grade_name
        }
      }
    }
  }
  return calcGrade(mStr, maxMarks)
}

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
  // Top 2-Tab Navigation State: 'classSubject' or 'studentReport'
  const [activeTab, setActiveTab] = useState<'classSubject' | 'studentReport'>('classSubject')

  const [batches, setBatches] = useState<MarksBatch[]>([])
  const [rawMarksList, setRawMarksList] = useState<MarkItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Options for filter selects
  const [academicYearsList, setAcademicYearsList] = useState<{ id: string | number; title: string; from_timestamp?: string; to_timestamp?: string }[]>([])
  const [classesList, setClassesList] = useState<{ id: string | number; name: string }[]>([])
  const [reportClassesList, setReportClassesList] = useState<{ id: string | number; name: string }[]>([])
  const [subjectsList, setSubjectsList] = useState<{ id: string | number; name: string }[]>([])
  const [assessmentsList, setAssessmentsList] = useState<{ id: string | number; name: string }[]>([])
  const [rawAssessments, setRawAssessments] = useState<AssessmentResponse[]>([])

  // Tab 1 Filters state (Class & Subject Wise)
  const [filterAcademicYearId, setFilterAcademicYearId] = useState<string | number>('')
  const [filterAcademicYear, setFilterAcademicYear] = useState('')
  const [filterClassId, setFilterClassId] = useState<string | number>('')
  const [filterClass, setFilterClass] = useState('')
  const [filterSubjectId, setFilterSubjectId] = useState<string | number>('')
  const [filterSubject, setFilterSubject] = useState('')
  const [filterAssessmentId, setFilterAssessmentId] = useState<string | number>('')
  const [filterAssessment, setFilterAssessment] = useState('')

  // Tab 2 Filters & Student Cards State (Student Wise / Report Card)
  const [reportAcademicYearId, setReportAcademicYearId] = useState<string | number>('')
  const [reportAcademicYear, setReportAcademicYear] = useState('')
  const [reportClassId, setReportClassId] = useState<string | number>('')
  const [reportClass, setReportClass] = useState('')
  const [reportClassLoaded, setReportClassLoaded] = useState(false)
  const [reportCards, setReportCards] = useState<StudentReportCardData[]>([])
  const [reportSearch, setReportSearch] = useState('')
  
  // Navigation for Selected Student Report
  const [selectedReportStudent, setSelectedReportStudent] = useState<StudentReportCardData | null>(null)

  // Selected batch for detail view in Tab 1
  const [selectedBatch, setSelectedBatch] = useState<MarksBatch | null>(null)
  const [studentsList, setStudentsList] = useState<StudentMarkEntry[]>([])
  const [currentAssessmentGrades, setCurrentAssessmentGrades] = useState<AssessmentGradeDetail[]>([])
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

  // Handle Academic Year selection change in Tab 1
  const handleAcademicYearChange = async (ayId: number | string, allAss?: AssessmentResponse[]) => {
    setFilterAcademicYearId(ayId)
    const foundAY = academicYearsList.find(a => String(a.id) === String(ayId))
    if (foundAY) {
      setFilterAcademicYear(foundAY.title)
    }

    setFilterClassId('')
    setFilterClass('')
    setClassesList([])
    setFilterSubjectId('')
    setFilterSubject('')
    setSubjectsList([])

    if (ayId) {
      try {
        const clsRes = await getClassSummaryByAcademicYear(ayId)
        const clsData = Array.isArray(clsRes) ? clsRes : (clsRes.data || clsRes.message || [])
        if (Array.isArray(clsData)) {
          const mappedCls = clsData.map((c: any) => ({
            id: String(c.id),
            name: c.class_name || c.name || `Class ${c.id}`
          }))
          setClassesList(mappedCls)
        }
      } catch (err) {
        console.error('Failed to fetch class summary for Academic Year:', err)
      }
    }

    const assPool = allAss || rawAssessments
    const filteredAss = assPool.filter(a => Number(a.academic_year_id) === Number(ayId))
    const finalAss = filteredAss.length > 0 ? filteredAss : assPool

    setAssessmentsList(finalAss.map((a: any) => ({
      id: String(a.assessment_id || a.id),
      name: a.assessment_name || a.title || a.name
    })))
    setFilterAssessmentId('')
    setFilterAssessment('')
  }

  // Handle Class selection change in Tab 1
  const handleClassChange = async (classId: string | number) => {
    setFilterClassId(classId)
    const foundCls = classesList.find(c => String(c.id) === String(classId))
    setFilterClass(foundCls ? foundCls.name : '')

    setFilterSubjectId('')
    setFilterSubject('')
    setSubjectsList([])

    if (!classId) return

    try {
      const subRes = await getSubjectsByClassId(classId)
      const subData = Array.isArray(subRes) ? subRes : (subRes.data || subRes.message || [])
      if (Array.isArray(subData)) {
        const mappedSubs = subData.map((s: any) => ({
          id: String(s.class_section_subject_id || s.id || s.subject_id),
          name: s.subject_name || s.name || `Subject ${s.id}`
        }))
        setSubjectsList(mappedSubs)
      }
    } catch (err) {
      console.error('Failed to fetch subjects for Class ID:', err)
    }
  }

  // Handle Academic Year selection change in Tab 2
  const handleReportAcademicYearChange = async (ayId: number | string) => {
    setReportAcademicYearId(ayId)
    const foundAY = academicYearsList.find(a => String(a.id) === String(ayId))
    if (foundAY) {
      setReportAcademicYear(foundAY.title)
    }

    setReportClassId('')
    setReportClass('')
    setReportClassesList([])

    if (ayId) {
      try {
        const clsRes = await getClassSummaryByAcademicYear(ayId)
        const clsData = Array.isArray(clsRes) ? clsRes : (clsRes.data || clsRes.message || [])
        if (Array.isArray(clsData)) {
          const mappedCls = clsData.map((c: any) => ({
            id: String(c.id),
            name: c.class_name || c.name || `Class ${c.id}`
          }))
          setReportClassesList(mappedCls)
        }
      } catch (err) {
        console.error('Failed to fetch report classes for Academic Year:', err)
      }
    }
  }

  // Load dropdown options on component mount
  useEffect(() => {
    async function fetchOptions() {
      try {
        const ayRes = await getAllAcademicYears()
        const ayData = Array.isArray(ayRes) ? ayRes : (ayRes.data || ayRes.message || [])
        let rawAyList: any[] = []
        if (Array.isArray(ayData)) {
          rawAyList = ayData
        }

        const mappedAY = rawAyList.map((ay: any, idx: number) => ({
          id: String(ay.id || ay.academic_year_id || idx + 1),
          title: formatAcademicYearTitle(ay, idx),
          from_timestamp: ay.from_timestamp,
          to_timestamp: ay.to_timestamp
        }))
        setAcademicYearsList(mappedAY)

        const currentAY = getCurrentAcademicYear(rawAyList.length > 0 ? rawAyList : mappedAY)
        const initialAyId = currentAY ? String(currentAY.id || currentAY.academic_year_id) : (mappedAY[0]?.id || '')

        let rawAss: AssessmentResponse[] = []
        try {
          const assRes = await getAllAssessments()
          rawAss = Array.isArray(assRes) ? assRes : ((assRes as any).data || [])
          setRawAssessments(rawAss)
        } catch (e) {
          console.warn('Failed to load assessments:', e)
        }

        if (initialAyId) {
          const foundAY = mappedAY.find(a => String(a.id) === String(initialAyId))
          const ayTitle = foundAY ? foundAY.title : ''
          setFilterAcademicYearId(initialAyId)
          setFilterAcademicYear(ayTitle)
          setReportAcademicYearId(initialAyId)
          setReportAcademicYear(ayTitle)

          try {
            const clsRes = await getClassSummaryByAcademicYear(initialAyId)
            const clsData = Array.isArray(clsRes) ? clsRes : (clsRes.data || clsRes.message || [])
            if (Array.isArray(clsData)) {
              const mappedCls = clsData.map((c: any) => ({
                id: String(c.id),
                name: c.class_name || c.name || `Class ${c.id}`
              }))
              setClassesList(mappedCls)
              setReportClassesList(mappedCls)
              setReportClassId('')
              setReportClass('')
            }
          } catch (err) {
            console.error('Failed to fetch initial classes:', err)
          }

          const filteredAss = rawAss.filter(a => Number(a.academic_year_id) === Number(initialAyId))
          const finalAss = filteredAss.length > 0 ? filteredAss : rawAss
          setAssessmentsList(finalAss.map((a: any) => ({
            id: String(a.assessment_id || a.id),
            name: a.assessment_name || a.title || a.name
          })))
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

  // Handle Load Data click for Tab 1
  const handleLoadData = async () => {
    const classIdVal = filterClassId || classesList.find(c => String(c.id) === String(filterClassId) || c.name === filterClass)?.id
    const subjectIdVal = filterSubjectId || subjectsList.find(s => String(s.id) === String(filterSubjectId) || s.name === filterSubject)?.id
    const assessmentIdVal = filterAssessmentId || assessmentsList.find(a => String(a.id) === String(filterAssessmentId) || a.name === filterAssessment)?.id

    if (!classIdVal || !subjectIdVal || !assessmentIdVal) {
      alert('Please select Class, Subject, and Assessment to load student marks.')
      return
    }

    setLoading(true)
    try {
      const { students: markItems, grades: gradeDetails } = await fetchStudentsWithMarksFilter(
        filterAcademicYearId,
        classIdVal,
        subjectIdVal,
        assessmentIdVal
      )

      setCurrentAssessmentGrades(gradeDetails)

      const selectedAssessmentObj = assessmentsList.find(a => String(a.id) === String(assessmentIdVal) || a.name === filterAssessment) as any
      const maxMarksVal = (markItems.length > 0 && markItems[0].max_marks !== undefined && markItems[0].max_marks !== null)
        ? Number(markItems[0].max_marks)
        : (selectedAssessmentObj?.max_marks ? Number(selectedAssessmentObj.max_marks) : 100)

      const studentEntries: StudentMarkEntry[] = markItems.map((m, idx) => ({
        id: Number(m.student_id),
        markId: m.id || undefined,
        rollNo: m.roll_no ? String(m.roll_no).padStart(3, '0') : String(idx + 1).padStart(3, '0'),
        name: m.student_name || `Student ${m.student_id}`,
        marks: m.obtained_marks !== null && m.obtained_marks !== undefined ? String(m.obtained_marks) : '',
        grade: m.grade || (m.obtained_marks !== null && m.obtained_marks !== undefined ? calcGradeFromRules(String(m.obtained_marks), gradeDetails, maxMarksVal) : '')
      }))

      const newBatch: MarksBatch = {
        batchKey: `${filterClass}-${filterSubject}-${filterAssessment}`,
        className: filterClass,
        subject: filterSubject,
        assessment: filterAssessment,
        academicYear: filterAcademicYear,
        submittedBy: 'Admin',
        submittedAt: new Date().toISOString(),
        maxMarks: maxMarksVal,
        students: studentEntries
      }

      setSelectedBatch(newBatch)
      setStudentsList(studentEntries)

      setDetailPage(1)
      setDetailSearch('')
      setDetailAppliedSearch('')
      setEditingStudentId(null)
      setIsEditAll(false)
      setView('detail')
    } catch (err: any) {
      console.error('Error loading filtered student marks:', err)
      alert(err.message || 'Failed to load student marks.')
    } finally {
      setLoading(false)
    }
  }

  // Handle Load Data for Tab 2 (Fetches report cards from API)
  const handleLoadTab2Data = async () => {
    const classIdVal = reportClassId || reportClassesList.find(c => c.name === reportClass)?.id
    if (!classIdVal) {
      alert('Please select a class.')
      return
    }

    setLoading(true)
    try {
      const reports = await fetchStudentReportCards(reportAcademicYearId, classIdVal)
      setReportCards(reports)
      setReportClassLoaded(true)
      setSelectedReportStudent(null)
    } catch (err: any) {
      console.error('Failed to load student report cards:', err)
      alert(err.message || 'Failed to load student report cards.')
    } finally {
      setLoading(false)
    }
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
          grade: finalVal !== '' ? calcGradeFromRules(finalVal, currentAssessmentGrades, max) : ''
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
      const classIdVal = filterClassId || classesList.find(c => String(c.id) === String(filterClassId) || c.name === filterClass)?.id
      const subjectIdVal = filterSubjectId || subjectsList.find(s => String(s.id) === String(filterSubjectId) || s.name === filterSubject)?.id
      const assessmentIdVal = filterAssessmentId || assessmentsList.find(a => String(a.id) === String(filterAssessmentId) || a.name === filterAssessment)?.id

      for (const st of studentsList) {
        if (st.marks === '') continue

        const numMarks = Number(st.marks)

        if (st.markId) {
          await updateMark(st.markId, { obtained_marks: numMarks })
        } else {
          const payload: CreateMarkPayload = {
            student_id: Number(st.id),
            assessment_id: Number(assessmentIdVal),
            class_id: Number(classIdVal),
            subject_id: Number(subjectIdVal),
            obtained_marks: numMarks
          }
          await createMark(payload)
        }
      }

      setEditSaved(true)
      setTimeout(() => setEditSaved(false), 4000)
      await handleLoadData()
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

      {/* 2-Tab Navigation Bar (Hidden when viewing full-page report card) */}
      {!selectedReportStudent && (
        <div className="marks-tab-navigation no-print" style={{ display: 'flex', gap: '8px', background: '#ffffff', padding: '6px', borderRadius: '12px', border: '1px solid rgba(95, 53, 104, 0.12)', boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)', width: 'fit-content' }}>
          <button
            type="button"
            onClick={() => { setActiveTab('classSubject'); setSelectedReportStudent(null) }}
            style={{
              padding: '8px 20px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 700,
              border: 'none',
              cursor: 'pointer',
              background: activeTab === 'classSubject' ? '#5F3568' : 'transparent',
              color: activeTab === 'classSubject' ? '#ffffff' : '#64748b',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <BookOpen size={16} /> Class & Subject Wise
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('studentReport'); setSelectedReportStudent(null) }}
            style={{
              padding: '8px 20px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 700,
              border: 'none',
              cursor: 'pointer',
              background: activeTab === 'studentReport' ? '#5F3568' : 'transparent',
              color: activeTab === 'studentReport' ? '#ffffff' : '#64748b',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <FileText size={16} /> Student Wise / Report Card
          </button>
        </div>
      )}

      {activeTab === 'classSubject' ? (
        /* ===== TAB 1: CLASS & SUBJECT WISE MARKS ===== */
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
                <select className="marks-filter-select" value={filterAcademicYearId} onChange={e => handleAcademicYearChange(e.target.value)}>
                  {academicYearsList.map(ay => (
                    <option key={ay.id} value={ay.id}>{ay.title}</option>
                  ))}
                </select>
              </div>
              <div className="marks-filter-group">
                <label className="marks-filter-label">Class</label>
                <select className="marks-filter-select" value={filterClassId} onChange={e => handleClassChange(e.target.value)}>
                  <option value="">Select Class</option>
                  {classesList.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="marks-filter-group">
                <label className="marks-filter-label">Subject</label>
                <select
                  className="marks-filter-select"
                  value={filterSubjectId}
                  onChange={e => {
                    const selId = e.target.value
                    setFilterSubjectId(selId)
                    const foundSub = subjectsList.find(s => String(s.id) === String(selId))
                    setFilterSubject(foundSub ? foundSub.name : '')
                  }}
                >
                  <option value="">Select Subject</option>
                  {subjectsList.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div className="marks-filter-group">
                <label className="marks-filter-label">Assessment</label>
                <select
                  className="marks-filter-select"
                  value={filterAssessmentId}
                  onChange={e => {
                    const selId = e.target.value
                    setFilterAssessmentId(selId)
                    const foundAss = assessmentsList.find(a => String(a.id) === String(selId))
                    setFilterAssessment(foundAss ? foundAss.name : '')
                  }}
                >
                  <option value="">Select Assessment</option>
                  {assessmentsList.map(a => (
                    <option key={a.id} value={a.id}>{a.name}</option>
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

          {/* Section 2: Marks Table or Placeholder (Rendered directly below the filter card) */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '48px', background: '#fff', borderRadius: '12px' }}>
              <RefreshCw size={28} className="animate-spin" style={{ color: 'var(--primary-color)', marginBottom: '12px' }} />
              <p>Loading assessment marks from API...</p>
            </div>
          ) : error ? (
            <div className="marks-empty-state">
              <p style={{ color: '#dc2626' }}>{error}</p>
              <button className="marks-load-btn" onClick={handleLoadData} style={{ marginTop: '12px' }}>Retry</button>
            </div>
          ) : !selectedBatch ? (
            <div className="marks-empty-state">
              <div className="marks-empty-icon"><BookOpen size={48} /></div>
              <h3>No Marks Records Found</h3>
              <p>Select Class, Subject, Assessment and click <strong>"Load Data"</strong> to view or enter student marks.</p>
            </div>
          ) : (
            /* Student Marks Table (In-place under filter card) */
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', background: '#fff', padding: '16px 20px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: 'var(--text-dark)' }}>
                    {selectedBatch.className} — {selectedBatch.subject} ({selectedBatch.assessment})
                  </h2>
                  <span style={{ fontSize: '12.5px', color: '#64748b' }}>
                    Max Marks: {selectedBatch.maxMarks} &nbsp;·&nbsp; AY: {selectedBatch.academicYear}
                  </span>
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
          )}
        </>
      ) : (
        /* ===== TAB 2: STUDENT WISE REPORT CARDS ===== */
        <>
          {selectedReportStudent ? (
            /* DETAILED STUDENT REPORT VIEW */
            <div className="report-card-detail-view" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Header Bar with Back Button above Student Name */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '12px', background: '#ffffff', padding: '16px 20px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                <button className="marks-back-btn" onClick={() => setSelectedReportStudent(null)}>
                  <ArrowLeft size={16} /> Back to Students
                </button>
                <div>
                  <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: 'var(--text-dark)' }}>
                    {selectedReportStudent.student_name}
                  </h2>
                  <span style={{ fontSize: '12.5px', color: '#64748b' }}>
                    Roll No: <strong>{selectedReportStudent.roll_no}</strong> &nbsp;·&nbsp; Class: {selectedReportStudent.class_name || reportClass} &nbsp;·&nbsp; AY: {selectedReportStudent.academic_year || reportAcademicYear}
                  </span>
                </div>
              </div>

              {/* Assessment Breakdown Cards */}
              {selectedReportStudent.assessments && selectedReportStudent.assessments.length > 0 ? (
                selectedReportStudent.assessments.map(ass => (
                  <div key={ass.assessment_id} className="marks-table-card" style={{ padding: '0', overflow: 'hidden', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                    {/* Assessment Section Header */}
                    <div style={{ background: '#5F3568', color: '#ffffff', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#ffffff' }}>
                        {ass.assessment_name}
                      </h3>
                      <span style={{ fontSize: '13.5px', fontWeight: 700, background: 'rgba(255, 255, 255, 0.15)', padding: '4px 12px', borderRadius: '8px' }}>
                        Total Marks: {ass.total_obtained_marks} / {ass.total_max_marks} &nbsp;|&nbsp; Percentage: {ass.total_max_marks > 0 ? Math.round((ass.total_obtained_marks / ass.total_max_marks) * 100) : 0}%
                      </span>
                    </div>

                    {/* Subjects Table (No Serial Number) */}
                    <div className="marks-table-responsive">
                      <table className="marks-table" style={{ width: '100%' }}>
                        <thead>
                          <tr>
                            <th>Subject Name</th>
                            <th>Obtained Marks</th>
                            <th>Max Marks</th>
                            <th>Grade</th>
                          </tr>
                        </thead>
                        <tbody>
                          {ass.subjects.map(sub => (
                            <tr key={sub.subject_id}>
                              <td className="marks-student-name" style={{ fontWeight: 700 }}>{sub.subject_name}</td>
                              <td style={{ fontWeight: 700, color: '#1e293b' }}>
                                {sub.obtained_marks !== null && sub.obtained_marks !== undefined ? sub.obtained_marks : '—'}
                              </td>
                              <td className="marks-max">{sub.max_marks}</td>
                              <td>
                                <span className={`marks-grade-pill grade-${(sub.grade || '—').replace('+', 'plus').replace('—', 'empty')}`}>
                                  {sub.grade || '—'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))
              ) : (
                <div className="marks-empty-state" style={{ background: '#ffffff', padding: '36px', borderRadius: '12px' }}>
                  <p style={{ color: '#64748b' }}>No assessment marks found for this student.</p>
                </div>
              )}
            </div>
          ) : (
            /* STUDENT PERFORMANCE CARDS GRID VIEW */
            <>
              {/* Filter Bar */}
              <div className="marks-filters-card">
                <div className="marks-filters-header">
                  <User size={16} className="marks-filter-icon" />
                  <span>Load Student Performance Cards</span>
                </div>
                <div className="marks-filters-grid" style={{ gridTemplateColumns: '1fr 1fr 180px', gap: '14px', alignItems: 'flex-end' }}>
                  <div className="marks-filter-group">
                    <label className="assignments-filter-label">Academic Year</label>
                    <select className="marks-filter-select" value={reportAcademicYearId} onChange={e => handleReportAcademicYearChange(e.target.value)}>
                      {academicYearsList.map(ay => (
                        <option key={ay.id} value={ay.id}>{ay.title}</option>
                      ))}
                    </select>
                  </div>
                  <div className="assignments-filter-group">
                    <label className="assignments-filter-label">Class</label>
                    <select
                      className="marks-filter-select"
                      value={reportClassId}
                      onChange={e => {
                        setReportClassId(e.target.value)
                        const foundCls = reportClassesList.find(c => String(c.id) === String(e.target.value))
                        setReportClass(foundCls ? foundCls.name : '')
                      }}
                    >
                      <option value="">Select Class</option>
                      {reportClassesList.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="assignments-filter-group">
                    <button
                      className="marks-load-btn"
                      style={{ width: '100%', padding: '9.5px 14px', justifyContent: 'center', fontWeight: 700 }}
                      onClick={handleLoadTab2Data}
                    >
                      Load Data
                    </button>
                  </div>
                </div>
              </div>

              {/* Student Cards Grid OR Placeholder */}
              {!reportClassLoaded ? (
                <div className="marks-empty-state" style={{ background: '#ffffff', padding: '48px 24px', borderRadius: '14px', border: '1px solid rgba(95, 53, 104, 0.1)' }}>
                  <div className="marks-empty-icon"><User size={44} style={{ color: '#5F3568' }} /></div>
                  <h3 style={{ margin: '12px 0 6px', fontSize: '17px', color: '#1e293b' }}>Select Class & Academic Year</h3>
                  <p style={{ margin: 0, color: '#64748b', fontSize: '13.5px' }}>
                    Select Academic Year and Class above, then click <strong>"Load Data"</strong> to display student performance cards.
                  </p>
                </div>
              ) : reportCards.length === 0 ? (
                <div className="marks-empty-state" style={{ background: '#ffffff', padding: '48px 24px', borderRadius: '14px', border: '1px solid rgba(95, 53, 104, 0.1)' }}>
                  <div className="marks-empty-icon"><User size={44} style={{ color: '#5F3568' }} /></div>
                  <h3 style={{ margin: '12px 0 6px', fontSize: '17px', color: '#1e293b' }}>No Students Found</h3>
                  <p style={{ margin: 0, color: '#64748b', fontSize: '13.5px' }}>
                    No students are registered in the selected class for this academic year.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {/* Search Bar just above student cards */}
                  <div className="marks-table-card" style={{ padding: '12px 18px', display: 'flex', alignItems: 'center' }}>
                    <div className="search-wrapper" style={{ position: 'relative', width: '100%', maxWidth: '360px' }}>
                      <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                      <input
                        type="text"
                        placeholder="Search student name or roll..."
                        value={reportSearch}
                        onChange={e => setReportSearch(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid #e5e7eb', outline: 'none', fontSize: '13.5px' }}
                      />
                    </div>
                  </div>

                  {reportCards.filter(card => {
                    if (!reportSearch.trim()) return true
                    const q = reportSearch.toLowerCase().trim()
                    return card.student_name.toLowerCase().includes(q) || card.roll_no.toLowerCase().includes(q)
                  }).length === 0 ? (
                    <div className="marks-empty-state" style={{ background: '#ffffff', padding: '36px', borderRadius: '12px' }}>
                      <p style={{ color: '#64748b', margin: 0 }}>No student cards match your search "{reportSearch}".</p>
                    </div>
                  ) : (
                    <div className="student-cards-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
                      {reportCards.filter(card => {
                        if (!reportSearch.trim()) return true
                        const q = reportSearch.toLowerCase().trim()
                        return card.student_name.toLowerCase().includes(q) || card.roll_no.toLowerCase().includes(q)
                      }).map(card => (
                        <div
                          key={card.student_id}
                          className="student-card-item"
                          onClick={() => setSelectedReportStudent(card)}
                          style={{
                            background: '#ffffff',
                            border: '1px solid rgba(95, 53, 104, 0.12)',
                            borderRadius: '14px',
                            padding: '20px',
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            gap: '16px'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                            <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(95, 53, 104, 0.1)', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>
                              <User size={22} />
                            </div>
                            <div>
                              <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>
                                {card.student_name}
                              </h4>
                              <span style={{ fontSize: '12.5px', color: '#64748b' }}>
                                Roll No: <strong>{card.roll_no}</strong> • {card.class_name || reportClass}
                              </span>
                            </div>
                          </div>

                          <div style={{ fontSize: '13px', fontWeight: 700, color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px' }}>
                            View Student Report →
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}
