import { useState, useEffect } from 'react'
import { 
  Users, 
  UserCheck, 
  Search, 
  Check, 
  X, 
  FileText, 
  Loader2, 
  Save, 
  Edit3, 
  AlertCircle, 
  CheckCircle2, 
  Lock 
} from 'lucide-react'

import { 
  getTeacherAcademicYears, 
  getTeacherClasses, 
  getTeacherClassSubjects 
} from '../../utils/classesAndSubjects'

import { 
  getTeacherAssessments, 
  type TeacherAssessmentRow 
} from '../../utils/assessment'

import { 
  getTeacherConsoleMarks, 
  saveTeacherConsoleMarks, 
  type TeacherConsoleStudentMarkRow 
} from '../../utils/marks'

import { getUserName } from '../../utils/apiService'

import '../../styles/admin/Assessments.css'

export interface AcademicYearOption {
  id: string | number
  title: string
}

export interface ClassOption {
  id: number
  name: string
}

export interface SubjectOption {
  id: number
  name: string
}

export interface StudentMarksEntry {
  student_id: number
  roll_no: string
  student_name: string
  obtained_marks: number | ''
  max_marks: number
  grade?: string
}

const calculateDynamicGrade = (
  obtained: number | '' | null | undefined, 
  max: number, 
  gradesRules?: any[]
): string => {
  if (obtained === '' || obtained === null || obtained === undefined || isNaN(Number(obtained))) {
    return '-'
  }
  const obt = Number(obtained)

  // 1. Check custom assessment grade range rules if defined for the assessment
  if (Array.isArray(gradesRules) && gradesRules.length > 0) {
    const pct = max > 0 ? (obt / max) * 100 : 0
    for (const g of gradesRules) {
      const gName = g.grade_name || g.gradeName
      const from = Number(g.from_num ?? g.fromNum)
      const to = Number(g.to_num ?? g.toNum)
      if (gName && !isNaN(from) && !isNaN(to)) {
        if ((obt >= from && obt <= to) || (pct >= from && pct <= to)) {
          return gName
        }
      }
    }
  }

  // 2. Standard percentage grade fallback
  const pct = max > 0 ? (obt / max) * 100 : 0
  if (pct >= 90) return 'A+'
  if (pct >= 80) return 'A'
  if (pct >= 70) return 'B+'
  if (pct >= 60) return 'B'
  if (pct >= 50) return 'C'
  if (pct >= 35) return 'D'
  return 'F'
}

const getGradeBadgeStyle = (grade?: string) => {
  if (!grade || grade === '-') {
    return { background: '#f1f5f9', color: '#64748b', border: '1px solid #cbd5e1' }
  }
  const g = grade.toUpperCase().trim()
  if (g.startsWith('A')) {
    return { background: '#dcfce7', color: '#15803d', border: '1px solid #bbf7d0' }
  }
  if (g.startsWith('B')) {
    return { background: '#e0f2fe', color: '#0369a1', border: '1px solid #bae6fd' }
  }
  if (g.startsWith('C') || g.startsWith('D')) {
    return { background: '#fef3c7', color: '#b45309', border: '1px solid #fde68a' }
  }
  if (g.startsWith('F')) {
    return { background: '#fee2e2', color: '#b91c1c', border: '1px solid #fca5a5' }
  }
  return { background: 'rgba(95, 53, 104, 0.1)', color: '#5F3568', border: '1px solid rgba(95, 53, 104, 0.2)' }
}

export default function Marks() {
  // Option dropdown states
  const [academicYears, setAcademicYears] = useState<AcademicYearOption[]>([])
  const [classList, setClassList] = useState<ClassOption[]>([])
  const [subjectList, setSubjectList] = useState<SubjectOption[]>([])
  const [assessmentList, setAssessmentList] = useState<TeacherAssessmentRow[]>([])

  // Selected Filter States
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState<number | string>('')
  const [selectedClassId, setSelectedClassId] = useState<number | string>('')
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | string>('')
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<number | string>('')
  
  const [searchQuery, setSearchQuery] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')

  // Data states
  const [studentMarksList, setStudentMarksList] = useState<StudentMarksEntry[]>([])
  const [assessmentGrades, setAssessmentGrades] = useState<any[]>([])
  const [maxMarks, setMaxMarks] = useState<number>(100)
  const [isEditable, setIsEditable] = useState<boolean>(true)
  const [stats, setStats] = useState<{ totalStudents: number; evaluatedStr: string; averageScore: string }>({
    totalStudents: 0,
    evaluatedStr: '0 / 0',
    averageScore: 'N/A'
  })

  // Loading & Error States
  const [loading, setLoading] = useState<boolean>(false)
  const [saving, setSaving] = useState<boolean>(false)
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Editing States
  const [editingStudentId, setEditingStudentId] = useState<number | null>(null)
  const [tempMarks, setTempMarks] = useState<number | ''>('')
  const [isEditingAll, setIsEditingAll] = useState<boolean>(false)
  const [batchMarks, setBatchMarks] = useState<{ [key: number]: number | '' }>({})

  // 1. Initial Load: Academic Years & Classes
  useEffect(() => {
    const initFilters = async () => {
      try {
        const ayRes = await getTeacherAcademicYears()
        const ayList = Array.isArray(ayRes) ? ayRes : (ayRes.data || [])
        if (Array.isArray(ayList) && ayList.length > 0) {
          const mappedAy = ayList.map((ay: any) => ({
            id: ay.id,
            title: ay.academic_year || ay.title || ay.name || `Year ${ay.id}`
          }))
          setAcademicYears(mappedAy)
          setSelectedAcademicYearId(mappedAy[0].id)
        }
      } catch (e) {
        console.warn('Error loading academic years:', e)
      }

      try {
        const clsRes = await getTeacherClasses()
        const payload = clsRes.data || clsRes
        const cList = Array.isArray(payload) ? payload : (payload.classes || payload.classDtos || [])
        if (Array.isArray(cList) && cList.length > 0) {
          const mappedCls = cList.map((c: any) => ({
            id: Number(c.id || c.class_id || c.classId),
            name: c.class_name || c.name || c.className || `Class ${c.id}`
          }))
          setClassList(mappedCls)
          setSelectedClassId(mappedCls[0].id)
        }
      } catch (e) {
        console.warn('Error loading teacher classes:', e)
      }
    }
    initFilters()
  }, [])

  // 2. Fetch Classes when Academic Year changes
  useEffect(() => {
    if (!selectedAcademicYearId) return
    const fetchClassesForAY = async () => {
      try {
        const clsRes = await getTeacherClasses(selectedAcademicYearId)
        const payload = clsRes.data || clsRes
        const cList = Array.isArray(payload) ? payload : (payload.classes || payload.classDtos || [])
        if (Array.isArray(cList) && cList.length > 0) {
          const mappedCls = cList.map((c: any) => ({
            id: Number(c.id || c.class_id || c.classId),
            name: c.class_name || c.name || c.className || `Class ${c.id}`
          }))
          setClassList(mappedCls)
          if (!mappedCls.some(c => String(c.id) === String(selectedClassId))) {
            setSelectedClassId(mappedCls[0].id)
          }
        }
      } catch (e) {
        console.warn('Error fetching classes for AY:', e)
      }
    }
    fetchClassesForAY()
  }, [selectedAcademicYearId])

  // Helper to parse teacher name from subject payload
  const parseTeacherName = (s: any): string => {
    if (typeof s.teacher_name === 'string' && s.teacher_name.trim()) return s.teacher_name.trim()
    if (typeof s.teacherName === 'string' && s.teacherName.trim()) return s.teacherName.trim()
    if (typeof s.assigned_teacher === 'string' && s.assigned_teacher.trim()) return s.assigned_teacher.trim()

    const teachersArr = s.assignedTeachers || s.assigned_teachers || s.teachers || s.subject_teachers
    if (Array.isArray(teachersArr) && teachersArr.length > 0) {
      const names = teachersArr.map((t: any) => {
        if (typeof t === 'string') return t.trim()
        if (t.teacherName || t.teacher_name) return String(t.teacherName || t.teacher_name).trim()
        if (t.name) return String(t.name).trim()
        if (t.first_name || t.firstName) {
          return `${t.first_name || t.firstName} ${t.last_name || t.lastName || ''}`.trim()
        }
        return ''
      }).filter(Boolean)
      if (names.length > 0) return names.join(', ')
    }
    return ''
  }

  // 3. Fetch Subjects when Class selection changes
  useEffect(() => {
    if (!selectedClassId) {
      setSubjectList([])
      setSelectedSubjectId('')
      return
    }

    const fetchSubjects = async () => {
      try {
        const subRes = await getTeacherClassSubjects(Number(selectedClassId))
        const payload = subRes.data || subRes
        const subList = Array.isArray(payload) ? payload : (payload.subjects || payload.subjectDtos || [])
        if (Array.isArray(subList) && subList.length > 0) {
          const currentTeacherName = (getUserName() || '').toLowerCase().trim()

          const handledSubList = subList.filter((s: any) => {
            const teacherStr = parseTeacherName(s).toLowerCase().trim()
            if (!teacherStr) return false
            return currentTeacherName && (teacherStr.includes(currentTeacherName) || currentTeacherName.includes(teacherStr))
          })

          const mappedSub = handledSubList.map((s: any) => ({
            id: Number(s.id || s.subject_id || s.subjectId),
            name: s.subject_name || s.name || s.subjectName || 'Subject'
          }))
          setSubjectList(mappedSub)
          if (mappedSub.length > 0) {
            setSelectedSubjectId(mappedSub[0].id)
          } else {
            setSelectedSubjectId('')
          }
        } else {
          setSubjectList([])
          setSelectedSubjectId('')
        }
      } catch (e) {
        console.warn('Error fetching subjects:', e)
        setSubjectList([])
        setSelectedSubjectId('')
      }
    }
    fetchSubjects()
  }, [selectedClassId])

  // 4. Fetch Assessments when AY, Class, or Subject changes
  useEffect(() => {
    if (!selectedAcademicYearId || !selectedClassId || !selectedSubjectId) {
      setAssessmentList([])
      setSelectedAssessmentId('')
      return
    }

    const fetchAssessments = async () => {
      try {
        const res = await getTeacherAssessments(selectedAcademicYearId, selectedClassId, selectedSubjectId)
        const rows = res.rows || res.assessments || []
        if (Array.isArray(rows) && rows.length > 0) {
          setAssessmentList(rows)
          setSelectedAssessmentId(rows[0].id)
        } else {
          setAssessmentList([])
          setSelectedAssessmentId('')
        }
      } catch (e) {
        console.warn('Error fetching scheduled assessments:', e)
        setAssessmentList([])
        setSelectedAssessmentId('')
      }
    }
    fetchAssessments()
  }, [selectedAcademicYearId, selectedClassId, selectedSubjectId])

  // 5. Fetch Marks Data: GET /api/v1/teacher/console/marks?academicYearId={id}&classId={id}&subjectId={id}&assessmentId={id}
  const loadMarksData = async () => {
    if (!selectedAcademicYearId || !selectedClassId || !selectedSubjectId || !selectedAssessmentId) {
      return
    }

    setLoading(true)
    setStatusMessage(null)
    setEditingStudentId(null)
    setIsEditingAll(false)

    try {
      const res = await getTeacherConsoleMarks(
        selectedAcademicYearId,
        selectedClassId,
        selectedSubjectId,
        selectedAssessmentId
      )

      if (res) {
        const rows: TeacherConsoleStudentMarkRow[] = res.students || res.rows || []
        const currentMax = res.maxMarks || 100
        const currentGrades = res.grades || []
        setMaxMarks(currentMax)
        setAssessmentGrades(currentGrades)
        setIsEditable(res.isEditable !== false)

        const mapped: StudentMarksEntry[] = rows.map((r: any) => {
          const rawObt = r.obtained_marks !== null && r.obtained_marks !== undefined ? Number(r.obtained_marks) : (r.obtainedMarks !== null && r.obtainedMarks !== undefined ? Number(r.obtainedMarks) : '')
          const rawGrade = r.grade || r.gradeName
          const resolvedGrade = (rawGrade && rawGrade !== '-')
            ? rawGrade
            : calculateDynamicGrade(rawObt, currentMax, currentGrades)

          return {
            student_id: Number(r.student_id || r.studentId),
            roll_no: r.roll_no || r.rollNo || `STD-${r.student_id}`,
            student_name: r.student_name || r.studentName || r.name || `Student ${r.student_id}`,
            obtained_marks: rawObt,
            max_marks: currentMax,
            grade: resolvedGrade
          }
        })

        setStudentMarksList(mapped)

        // DYNAMICALLY COMPUTE KPI STATS
        const totalStudents = mapped.length
        const evaluatedList = mapped.filter(s => s.obtained_marks !== '' && s.obtained_marks !== null && !isNaN(Number(s.obtained_marks)))
        const evaluatedCount = evaluatedList.length
        const evaluatedStr = `${evaluatedCount} / ${totalStudents}`

        let averageScore = 'N/A'
        if (evaluatedCount > 0) {
          const sumMarks = evaluatedList.reduce((acc, curr) => acc + Number(curr.obtained_marks), 0)
          const avgMarks = (sumMarks / evaluatedCount).toFixed(1)
          const avgPct = currentMax > 0 ? Math.round((Number(avgMarks) / currentMax) * 100) : 0
          averageScore = `${avgMarks} / ${currentMax} (${avgPct}%)`
        }

        setStats({
          totalStudents: totalStudents || res.totalStudents || 0,
          evaluatedStr,
          averageScore
        })
      }
    } catch (err: any) {
      console.error('Error loading marks data:', err)
      if (err.message && err.message.toLowerCase().includes('access denied')) {
        setIsEditable(false)
        setStatusMessage({ type: 'error', text: 'Read Only View: You are not assigned as the Subject Teacher for this subject in this class.' })
      } else {
        setStatusMessage({ type: 'error', text: err.message || 'Failed to load student marks' })
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (selectedAcademicYearId && selectedClassId && selectedSubjectId && selectedAssessmentId) {
      loadMarksData()
    }
  }, [selectedAcademicYearId, selectedClassId, selectedSubjectId, selectedAssessmentId])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setAppliedSearch(searchQuery)
  }

  // Row inline edit handlers
  const handleStartEditRow = (student: StudentMarksEntry) => {
    if (!isEditable) return
    setEditingStudentId(student.student_id)
    setTempMarks(student.obtained_marks)
  }

  const handleSaveRowMarks = async (studentId: number) => {
    if (!isEditable || !selectedAssessmentId || !selectedClassId || !selectedSubjectId) return

    setSaving(true)
    try {
      await saveTeacherConsoleMarks({
        assessment_id: Number(selectedAssessmentId),
        class_id: Number(selectedClassId),
        subject_id: Number(selectedSubjectId),
        records: [
          {
            student_id: studentId,
            obtained_marks: tempMarks !== '' ? Number(tempMarks) : null
          }
        ]
      })

      setStatusMessage({ type: 'success', text: 'Student marks updated successfully!' })
      loadMarksData()
    } catch (err: any) {
      console.error('Error saving single student mark:', err)
      setStatusMessage({ type: 'error', text: err.message || 'Failed to save marks' })
    } finally {
      setSaving(false)
      setEditingStudentId(null)
    }
  }

  const handleCancelRowEdit = () => {
    setEditingStudentId(null)
  }

  // Batch edit handlers
  const handleStartEditAll = () => {
    if (!isEditable) return
    const initial: { [key: number]: number | '' } = {}
    studentMarksList.forEach(s => {
      initial[s.student_id] = s.obtained_marks
    })
    setBatchMarks(initial)
    setIsEditingAll(true)
    setEditingStudentId(null)
  }

  // Save All Marks: POST /api/v1/teacher/console/marks/save
  const handleSaveAllMarks = async () => {
    if (!isEditable || !selectedAssessmentId || !selectedClassId || !selectedSubjectId) return

    setSaving(true)
    setStatusMessage(null)

    const recordsPayload = studentMarksList.map(s => {
      const val = batchMarks[s.student_id] !== undefined ? batchMarks[s.student_id] : s.obtained_marks
      return {
        student_id: s.student_id,
        obtained_marks: val !== '' ? Number(val) : null
      }
    })

    try {
      await saveTeacherConsoleMarks({
        assessment_id: Number(selectedAssessmentId),
        class_id: Number(selectedClassId),
        subject_id: Number(selectedSubjectId),
        records: recordsPayload
      })

      setStatusMessage({ type: 'success', text: 'All marks saved successfully!' })
      setIsEditingAll(false)
      loadMarksData()
    } catch (err: any) {
      console.error('Error saving all student marks:', err)
      setStatusMessage({ type: 'error', text: err.message || 'Failed to save marks' })
    } finally {
      setSaving(false)
    }
  }

  const handleCancelAllEdits = () => {
    setIsEditingAll(false)
    setBatchMarks({})
  }

  // Filtered List for Table
  const filteredStudents = studentMarksList.filter(s => {
    const q = appliedSearch.toLowerCase().trim()
    if (!q) return true
    return s.student_name.toLowerCase().includes(q) || s.roll_no.toLowerCase().includes(q)
  })

  return (
    <div className="manage-users-container">
      {/* STATUS TOAST / ALERT MESSAGE */}
      {statusMessage && (
        <div style={{
          padding: '12px 18px',
          borderRadius: '8px',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontSize: '13.5px',
          fontWeight: 600,
          background: statusMessage.type === 'success' ? '#dcfce7' : '#fee2e2',
          color: statusMessage.type === 'success' ? '#15803d' : '#b91c1c',
          border: `1px solid ${statusMessage.type === 'success' ? '#bbf7d0' : '#fca5a5'}`
        }}>
          {statusMessage.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* 3 KPI STAT CARDS */}
      <div className="stats-cards-container" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' }}>
        <div className="stat-card" style={{ background: '#ffffff', padding: '18px 22px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(95, 53, 104, 0.1)', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Users size={22} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, lineHeight: 1.2 }}>Total Enrolled Students</span>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#1e293b', lineHeight: 1.1 }}>{stats.totalStudents}</span>
          </div>
        </div>

        <div className="stat-card" style={{ background: '#ffffff', padding: '18px 22px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <UserCheck size={22} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, lineHeight: 1.2 }}>Evaluated Students</span>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#10b981', lineHeight: 1.1 }}>{stats.evaluatedStr}</span>
          </div>
        </div>

        <div className="stat-card" style={{ background: '#ffffff', padding: '18px 22px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.1)', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <FileText size={22} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, lineHeight: 1.2 }}>Class Average Score</span>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#2563eb', lineHeight: 1.1 }}>{stats.averageScore}</span>
          </div>
        </div>
      </div>

      {/* CASCADING FILTER TOOLBAR */}
      <div className="assignments-table-card" style={{ padding: '16px 20px', borderRadius: '12px', background: '#fff', border: '1px solid #e2e8f0', marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          {/* 1. Academic Year */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '150px' }}>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748b' }}>Academic Year</label>
            <select 
              value={selectedAcademicYearId} 
              onChange={e => setSelectedAcademicYearId(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px', background: '#fff' }}
            >
              {academicYears.map(ay => (
                <option key={ay.id} value={ay.id}>{ay.title}</option>
              ))}
            </select>
          </div>

          {/* 2. Class */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '140px' }}>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748b' }}>Class</label>
            <select 
              value={selectedClassId} 
              onChange={e => setSelectedClassId(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px', background: '#fff' }}
            >
              {classList.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* 3. Subject */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '150px' }}>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748b' }}>Subject</label>
            <select 
              value={selectedSubjectId} 
              onChange={e => setSelectedSubjectId(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px', background: '#fff' }}
            >
              {subjectList.length === 0 && <option value="">No Subjects</option>}
              {subjectList.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          {/* 4. Assessment */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '170px' }}>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748b' }}>Assessment</label>
            <select 
              value={selectedAssessmentId} 
              onChange={e => setSelectedAssessmentId(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px', background: '#fff' }}
            >
              {assessmentList.length === 0 && <option value="">No Scheduled Exams</option>}
              {assessmentList.map(a => (
                <option key={a.id} value={a.id}>{a.title}</option>
              ))}
            </select>
          </div>

          {/* Load Data Button */}
          <button 
            type="button"
            onClick={loadMarksData}
            disabled={loading}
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
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            {loading ? <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> : null}
            <span>Load Data</span>
          </button>
        </div>
      </div>

      {/* READ ONLY PERMISSION BANNER */}
      {!isEditable && (
        <div style={{ padding: '10px 14px', borderRadius: '8px', background: '#fffbe6', border: '1px solid #ffe58f', color: '#d48806', fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <Lock size={16} />
          <span>Read Only View: You can view marks for this class/subject, but only the assigned Subject Teacher can enter or edit marks.</span>
        </div>
      )}

      {/* MAIN MARKS TABLE */}
      <div className="assignments-table-card" style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '14px' }}>
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, maxWidth: '380px' }}>
            <div style={{ position: 'relative', width: '100%' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input 
                type="text" 
                placeholder="Search student by name or roll no..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
              />
            </div>
            <button type="submit" style={{ padding: '8px 14px', borderRadius: '8px', border: 'none', background: '#5F3568', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
              Search
            </button>
          </form>

          {/* Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {isEditingAll ? (
              <>
                <button 
                  onClick={handleSaveAllMarks}
                  disabled={saving || !isEditable}
                  style={{ padding: '7px 14px', borderRadius: '6px', border: 'none', background: isEditable ? '#10b981' : '#cbd5e1', color: '#fff', fontWeight: 600, fontSize: '12.5px', cursor: isEditable ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  {saving ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Save size={14} />}
                  <span>Save All Marks</span>
                </button>
                <button 
                  onClick={handleCancelAllEdits}
                  style={{ padding: '7px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#f8fafc', color: '#64748b', fontWeight: 600, fontSize: '12.5px', cursor: 'pointer' }}
                >
                  Cancel
                </button>
              </>
            ) : (
              <button 
                onClick={handleStartEditAll}
                disabled={!isEditable}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: isEditable ? '1px solid #5F3568' : '1px solid #cbd5e1',
                  background: isEditable ? 'rgba(95,53,104,0.06)' : '#f8fafc',
                  color: isEditable ? '#5F3568' : '#94a3b8',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: isEditable ? 'pointer' : 'not-allowed',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
                title={isEditable ? 'Batch enter student marks' : 'Only assigned subject teacher can edit marks'}
              >
                <Edit3 size={15} />
                <span>Batch Edit / Enter Marks</span>
              </button>
            )}
          </div>
        </div>

        {/* Table Content */}
        <div className="users-table-wrapper">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '48px', color: '#64748b' }}>
              <Loader2 size={32} style={{ animation: 'spin 1s linear infinite', color: '#5F3568', marginBottom: '12px' }} />
              <p>Loading student marks list...</p>
            </div>
          ) : (
            <table className="users-table">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>Student Name</th>
                  <th style={{ textAlign: 'left' }}>Roll / ID No</th>
                  <th style={{ textAlign: 'center' }}>Obtained Marks</th>
                  <th style={{ textAlign: 'center' }}>Max Marks</th>
                  <th style={{ textAlign: 'center' }}>Grade</th>
                  <th style={{ textAlign: 'center', width: '160px' }}>Performance</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.length > 0 ? (
                  filteredStudents.map(student => {
                    const isEditing = editingStudentId === student.student_id
                    const currentVal = isEditingAll
                      ? (batchMarks[student.student_id] !== undefined ? batchMarks[student.student_id] : student.obtained_marks)
                      : (isEditing ? tempMarks : student.obtained_marks)

                    return (
                      <tr key={student.student_id}>
                        <td style={{ textAlign: 'left' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#5F3568', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '13px' }}>
                              {student.student_name ? student.student_name.charAt(0) : 'S'}
                            </div>
                            <span style={{ fontWeight: 600, color: '#1e293b', fontSize: '13.5px' }}>
                              {student.student_name}
                            </span>
                          </div>
                        </td>
                        <td style={{ textAlign: 'left', fontWeight: 600, color: '#64748b', fontSize: '13px' }}>
                          {student.roll_no}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          {isEditingAll || isEditing ? (
                            <input 
                              type="number"
                              min={0}
                              max={maxMarks}
                              value={currentVal}
                              disabled={!isEditable}
                              onChange={(e) => {
                                const raw = e.target.value
                                const val = raw === '' ? '' : Number(raw)
                                if (isEditingAll) {
                                  setBatchMarks(prev => ({ ...prev, [student.student_id]: val }))
                                } else {
                                  setTempMarks(val)
                                }
                              }}
                              style={{ width: '80px', padding: '5px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', textAlign: 'center', fontWeight: 600 }}
                            />
                          ) : (
                            <span style={{ fontWeight: 700, color: currentVal !== '' ? '#10b981' : '#94a3b8', fontSize: '14px' }}>
                              {currentVal !== '' ? currentVal : 'Not Entered'}
                            </span>
                          )}
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: 600, color: '#64748b', fontSize: '13.5px' }}>
                          {maxMarks}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          {(() => {
                            const computedGrade = calculateDynamicGrade(currentVal, maxMarks, assessmentGrades)
                            const displayGrade = (isEditingAll || isEditing || !student.grade || student.grade === '-')
                              ? computedGrade
                              : student.grade

                            return (
                              <span style={{
                                padding: '4px 12px',
                                borderRadius: '12px',
                                fontSize: '12px',
                                fontWeight: 700,
                                ...getGradeBadgeStyle(displayGrade)
                              }}>
                                {displayGrade}
                              </span>
                            )
                          })()}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          {currentVal !== '' && currentVal !== null && !isNaN(Number(currentVal)) ? (() => {
                            const numVal = Number(currentVal);
                            const pct = maxMarks > 0 ? Math.min(100, Math.max(0, Math.round((numVal / maxMarks) * 100))) : 0;
                            const barColor = pct >= 75 ? '#10b981' : (pct >= 50 ? '#3b82f6' : (pct >= 35 ? '#f59e0b' : '#ef4444'));

                            return (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                                <div style={{ width: '70px', height: '6px', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
                                  <div style={{ width: `${pct}%`, height: '100%', background: barColor, borderRadius: '3px', transition: 'width 0.3s ease' }} />
                                </div>
                                <span style={{ fontSize: '12px', fontWeight: 700, color: '#334155', minWidth: '32px', textAlign: 'right' }}>
                                  {pct}%
                                </span>
                              </div>
                            );
                          })() : (
                            <span style={{ fontSize: '12px', color: '#94a3b8' }}>-</span>
                          )}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {!isEditingAll && (
                            isEditing ? (
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px' }}>
                                <button onClick={() => handleSaveRowMarks(student.student_id)} disabled={saving} style={{ background: '#10b981', color: '#fff', border: 'none', borderRadius: '4px', padding: '4px 8px', cursor: 'pointer' }}>
                                  <Check size={14} />
                                </button>
                                <button onClick={handleCancelRowEdit} style={{ background: '#cbd5e1', color: '#334155', border: 'none', borderRadius: '4px', padding: '4px 8px', cursor: 'pointer' }}>
                                  <X size={14} />
                                </button>
                              </div>
                            ) : (
                              isEditable ? (
                                <button onClick={() => handleStartEditRow(student)} style={{ background: 'none', border: 'none', color: '#5F3568', cursor: 'pointer', padding: '4px' }} title="Edit Marks">
                                  <Edit3 size={15} />
                                </button>
                              ) : (
                                <span style={{ fontSize: '12px', color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: '4px' }} title="Only assigned subject teacher can edit">
                                  <Lock size={13} /> View Only
                                </span>
                              )
                            )
                          )}
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                      No student marks found for the selected criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
