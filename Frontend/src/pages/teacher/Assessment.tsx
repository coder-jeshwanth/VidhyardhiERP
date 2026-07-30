import { useState, useEffect } from 'react'
import { 
  Award, 
  Clock, 
  CheckCircle2, 
  Search, 
  Calendar, 
  X,
  CalendarDays,
  Loader2,
  AlertCircle,
  BookOpen,
  ChevronRight
} from 'lucide-react'

import { 
  getTeacherAcademicYears, 
  getTeacherClasses, 
  getTeacherClassSubjects 
} from '../../utils/classesAndSubjects'

import { 
  getTeacherAssessments, 
  getTeacherAssessmentTimetable,
  type TeacherAssessmentRow
} from '../../utils/assessment'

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

export default function Assessment() {
  // Option dropdown states
  const [academicYears, setAcademicYears] = useState<AcademicYearOption[]>([{ id: 'All', title: 'All Academic Years' }])
  const [classList, setClassList] = useState<ClassOption[]>([])
  const [subjectList, setSubjectList] = useState<SubjectOption[]>([])

  // Filter states
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState<number | string>('All')
  const [selectedClassId, setSelectedClassId] = useState<number | string>('All')
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | string>('All')
  const [searchQuery, setSearchQuery] = useState('')

  // Data states
  const [assessmentRows, setAssessmentRows] = useState<TeacherAssessmentRow[]>([])
  const [kpiStats, setKpiStats] = useState<{ totalScheduled: number; upcomingExams: number; completedAssessments: number }>({
    totalScheduled: 0,
    upcomingExams: 0,
    completedAssessments: 0
  })
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  // Viewing Timetable Modal State
  const [viewingTimetable, setViewingTimetable] = useState<TeacherAssessmentRow | null>(null)

  // 1. Initial Load: Academic Years & Classes
  // Auto-select the active (first) academic year so data is scoped to teacher's AY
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
          setAcademicYears([
            { id: 'All', title: 'All Academic Years' },
            ...mappedAy
          ])
          // Auto-select the active academic year (first one returned by teacher console)
          if (mappedAy.length > 0) {
            setSelectedAcademicYearId(mappedAy[0].id)
          }
        }
      } catch (e) {
        console.warn('Error loading academic years:', e)
      }

      try {
        const clsRes = await getTeacherClasses()
        const payload = clsRes.data || clsRes
        const cList = Array.isArray(payload) ? payload : (payload.classes || payload.classDtos || [])
        if (Array.isArray(cList) && cList.length > 0) {
          setClassList(cList.map((c: any) => ({
            id: Number(c.id || c.class_id || c.classId),
            name: c.class_name || c.name || c.className || `Class ${c.id}`
          })))
        }
      } catch (e) {
        console.warn('Error loading teacher classes:', e)
      }
    }
    initFilters()
  }, [])

  // 2. Fetch Classes when Academic Year filter changes
  useEffect(() => {
    const fetchClassesForAY = async () => {
      try {
        const clsRes = await getTeacherClasses(selectedAcademicYearId)
        const payload = clsRes.data || clsRes
        const cList = Array.isArray(payload) ? payload : (payload.classes || payload.classDtos || [])
        if (Array.isArray(cList)) {
          setClassList(cList.map((c: any) => ({
            id: Number(c.id || c.class_id || c.classId),
            name: c.class_name || c.name || c.className || `Class ${c.id}`
          })))
        }
      } catch (e) {
        console.warn('Error re-fetching classes for selected AY:', e)
      }
    }
    fetchClassesForAY()
  }, [selectedAcademicYearId])

  // 3. Fetch Subjects when Class selection changes
  useEffect(() => {
    const fetchSubjectsForClass = async () => {
      if (!selectedClassId || selectedClassId === 'All') {
        setSubjectList([])
        setSelectedSubjectId('All')
        return
      }

      try {
        const subRes = await getTeacherClassSubjects(Number(selectedClassId))
        const payload = subRes.data || subRes
        const subList = Array.isArray(payload) ? payload : (payload.subjects || payload.subjectDtos || [])
        if (Array.isArray(subList) && subList.length > 0) {
          setSubjectList(subList.map((s: any) => ({
            id: Number(s.id || s.subject_id || s.subjectId || s.classSectionSubjectId || s.class_section_subject_id),
            name: s.subject_name || s.name || s.subjectName || 'Subject'
          })))
        } else {
          setSubjectList([])
        }
        setSelectedSubjectId('All')
      } catch (e) {
        console.warn(`Error loading subjects for class ${selectedClassId}:`, e)
      }
    }
    fetchSubjectsForClass()
  }, [selectedClassId])

  // 4. Load Live Teacher Assessments Data
  const loadAssessmentsData = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getTeacherAssessments(selectedAcademicYearId, selectedClassId, selectedSubjectId)
      setAssessmentRows(data.assessments || data.rows || [])
      setKpiStats({
        totalScheduled: data.totalScheduled || 0,
        upcomingExams: data.upcomingExams || 0,
        completedAssessments: data.completedAssessments || 0
      })
    } catch (err: any) {
      console.error('Error fetching teacher assessments:', err)
      setError(err.message || 'Failed to load assessment data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAssessmentsData()
  }, [selectedAcademicYearId, selectedClassId, selectedSubjectId])

  const handleLoadData = () => {
    loadAssessmentsData()
  }

  // Filtered Assessments List by Search Query
  const filteredAssessments = assessmentRows.filter(a => {
    const q = searchQuery.toLowerCase().trim()
    if (!q) return true
    return (
      (a.title && a.title.toLowerCase().includes(q)) ||
      (a.className && a.className.toLowerCase().includes(q)) ||
      (a.subjectName && a.subjectName.toLowerCase().includes(q))
    )
  })

  const openTimetableModal = async (assessment: TeacherAssessmentRow) => {
    setViewingTimetable(assessment)
    const targetClassId = assessment.classId || (selectedClassId !== 'All' ? selectedClassId : 1)
    try {
      const res = await getTeacherAssessmentTimetable(assessment.id, targetClassId)
      if (res) {
        const slots = res.scheduleSlots || res.schedule_slots || []
        if (Array.isArray(slots) && slots.length > 0) {
          setViewingTimetable(prev => prev ? {
            ...prev,
            title: res.assessmentTitle || res.assessment_title || prev.title,
            className: res.className || res.class_name || prev.className,
            academicYear: res.academicYear || res.academic_year || prev.academicYear,
            timetableSlots: slots.map((s: any) => ({
              subject: s.subjectName || s.subject_name || 'Subject',
              date: s.date,
              day: s.day,
              timeSlot: s.timeSlot || s.time_slot || '09:00 AM - 12:00 PM',
              maxMarks: Number(s.maxMarks || s.max_marks || prev.maxMarks)
            }))
          } : null)
        }
      }
    } catch (e) {
      console.warn('Could not fetch assessment timetable details from API:', e)
    }
  }

  return (
    <div className="manage-assessments-container">
      {error && (
        <div style={{ 
          padding: '12px 16px', 
          borderRadius: '8px', 
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontSize: '13.5px',
          fontWeight: 600,
          background: '#fee2e2',
          color: '#b91c1c',
          border: '1px solid #fca5a5'
        }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* 3 KPI STAT CARDS (PROPERLY POPULATED WITH LIVE NUMBERS) */}
      <div className="stats-cards-container" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' }}>
        <div className="stat-card" style={{ background: '#ffffff', padding: '18px 22px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(95, 53, 104, 0.1)', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Award size={22} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, lineHeight: 1.2 }}>Total Scheduled Assessments</span>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#1e293b', lineHeight: 1.1 }}>{kpiStats.totalScheduled}</span>
          </div>
        </div>

        <div className="stat-card" style={{ background: '#ffffff', padding: '18px 22px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.1)', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Clock size={22} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, lineHeight: 1.2 }}>Upcoming Exams</span>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#2563eb', lineHeight: 1.1 }}>{kpiStats.upcomingExams}</span>
          </div>
        </div>

        <div className="stat-card" style={{ background: '#ffffff', padding: '18px 22px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <CheckCircle2 size={22} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, lineHeight: 1.2 }}>Completed Assessments</span>
            <span style={{ fontSize: '24px', fontWeight: 700, color: '#10b981', lineHeight: 1.1 }}>{kpiStats.completedAssessments}</span>
          </div>
        </div>
      </div>

      {/* TOP FILTER BAR TOOLBAR */}
      <div className="assignments-table-card" style={{ padding: '16px 20px', borderRadius: '12px', background: '#fff', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
        <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '160px' }}>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748b' }}>Academic Year</label>
            <select 
              className="assignments-filter-select" 
              value={selectedAcademicYearId} 
              onChange={e => setSelectedAcademicYearId(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px', background: '#fff' }}
            >
              {academicYears.map(ay => (
                <option key={ay.id} value={ay.id}>{ay.title}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '160px' }}>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748b' }}>Class</label>
            <select 
              className="assignments-filter-select" 
              value={selectedClassId} 
              onChange={e => setSelectedClassId(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px', background: '#fff' }}
            >
              <option value="All">All Classes</option>
              {classList.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '160px' }}>
            <label style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748b' }}>Subject</label>
            <select 
              className="assignments-filter-select" 
              value={selectedSubjectId} 
              onChange={e => setSelectedSubjectId(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13.5px', background: '#fff' }}
            >
              <option value="All">All Subjects</option>
              {subjectList.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <button 
            type="button"
            onClick={handleLoadData}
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

      {/* SEARCH HEADER — REDUCED MARGIN GAP (marginBottom: 10px) */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '14px' }}>
        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>
          Assessment Exam Cards ({filteredAssessments.length})
        </h3>

        <div className="search-box-wrapper" style={{ position: 'relative', width: '280px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
          <input 
            type="text" 
            className="academic-search-input" 
            placeholder="Search assessment..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13.5px', background: '#fff' }}
          />
        </div>
      </div>

      {/* SQUARE BOX CARDS GRID (EXACT ADMIN DESIGN MATCH WITH TITLES & DETAILS) */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '64px', background: '#fff', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
          <Loader2 size={36} style={{ animation: 'spin 1s linear infinite', color: '#5F3568', marginBottom: '14px' }} />
          <p style={{ margin: 0, color: '#64748b', fontSize: '14px', fontWeight: 500 }}>Fetching scheduled assessments from database...</p>
        </div>
      ) : filteredAssessments.length > 0 ? (
        <div className="assessments-grid">
          {filteredAssessments.map(a => {
            const statusClass = a.status === 'Completed' ? 'completed' : a.status === 'Active' ? 'ongoing' : 'upcoming'
            return (
              <div 
                key={a.id} 
                className="assessment-card clickable-card"
                onClick={() => openTimetableModal(a)}
                title="Click to view exam timetable schedule details"
                style={{ cursor: 'pointer', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '22px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '300px', transition: 'all 0.25s ease' }}
              >
                <div>
                  {/* Card Header: Assessment Title & Status Badge */}
                  <div className="assessment-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '14px' }}>
                    <div>
                      <h3 className="assessment-name" style={{ margin: '0 0 6px 0', fontSize: '17px', fontWeight: 700, color: '#1e293b', lineHeight: 1.3 }}>
                        {a.title}
                      </h3>
                      <div className="academic-year-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600, color: '#5F3568', background: 'rgba(95, 53, 104, 0.08)', padding: '3px 9px', borderRadius: '6px' }}>
                        <Calendar size={12} />
                        <span>{a.academicYear}</span>
                      </div>
                    </div>

                    <span className={`assessment-status ${statusClass}`} style={{
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '11px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      background: a.status === 'Completed' ? '#dcfce7' : a.status === 'Active' ? '#e0f2fe' : '#fef3c7',
                      color: a.status === 'Completed' ? '#15803d' : a.status === 'Active' ? '#0369a1' : '#b45309'
                    }}>
                      {a.status}
                    </span>
                  </div>

                  {/* Applicable Classes Pill Section */}
                  <div style={{ marginBottom: '16px' }}>
                    <span style={{ fontSize: '11.5px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.4px', display: 'block', marginBottom: '6px' }}>
                      Applicable Classes ({a.classesList?.length || 1}):
                    </span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {(a.classesList && a.classesList.length > 0 ? a.classesList : [a.className]).map(cName => (
                        <span key={cName} style={{ background: '#f1f5f9', color: '#334155', padding: '5px 12px', borderRadius: '8px', fontSize: '12.5px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '5px', border: '1px solid #cbd5e1' }}>
                          <BookOpen size={13} style={{ color: '#5F3568' }} />
                          {cName}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Exam Schedule Date & Max Marks Summary */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', background: '#f8fafc', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
                    <div>
                      <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>Schedule Date</span>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#1e293b', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={12} style={{ color: '#5F3568' }} />
                        <span>{a.scheduleDate}</span>
                      </div>
                    </div>

                    <div>
                      <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>Max Marks</span>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#5F3568', marginTop: '2px' }}>
                        {a.maxMarks} Marks
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Action Button: Manage / View Timetable */}
                <button 
                  type="button" 
                  onClick={() => openTimetableModal(a)}
                  style={{ 
                    width: '100%', 
                    padding: '10px 16px', 
                    borderRadius: '8px', 
                    border: '1px solid rgba(95, 53, 104, 0.2)', 
                    background: 'rgba(95, 53, 104, 0.08)', 
                    color: '#5F3568', 
                    fontSize: '13.5px', 
                    fontWeight: 700, 
                    cursor: 'pointer', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    gap: '6px',
                    transition: 'all 0.2s ease' 
                  }}
                >
                  <CalendarDays size={16} />
                  <span>View Timetable Schedule</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            )
          })}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '64px', background: '#fff', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
          <Search size={36} style={{ color: '#94a3b8', marginBottom: '12px' }} />
          <h4 style={{ margin: '0 0 6px 0', fontSize: '16px', color: '#1e293b' }}>No scheduled assessments found</h4>
          <p style={{ margin: 0, color: '#64748b', fontSize: '13.5px' }}>Try adjusting your filters or search query.</p>
        </div>
      )}

      {/* FULL EXAMINATION TIMETABLE SCHEDULE MODAL (MATCHES ADMIN MATRIX GRID EXACTLY) */}
      {viewingTimetable && (
        <div className="layout-modal-overlay" onClick={() => setViewingTimetable(null)}>
          <div className="layout-modal-card class-modal-card" style={{ maxWidth: '820px', borderRadius: '16px', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header" style={{ background: '#5F3568', color: '#ffffff', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="modal-header-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <CalendarDays size={22} style={{ color: '#ffffff' }} />
                <h3 style={{ margin: 0, color: '#ffffff', fontSize: '18px', fontWeight: 700 }}>
                  {viewingTimetable.title} — Examination Timetable Schedule
                </h3>
              </div>
              <button className="layout-modal-close" onClick={() => setViewingTimetable(null)} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff', borderRadius: '50%', width: '30px', height: '30px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={18} />
              </button>
            </div>

            <div className="layout-modal-body" style={{ padding: '24px', background: '#f8fafc' }}>
              {/* Header Info Box */}
              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px 20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h4 style={{ margin: '0 0 4px 0', fontSize: '16.5px', color: '#1e293b', fontWeight: 700 }}>
                    Class: {viewingTimetable.className}
                  </h4>
                  <span style={{ fontSize: '13px', color: '#64748b' }}>
                    Academic Year: <strong>{viewingTimetable.academicYear}</strong> &bull; Schedule Range: <strong>{viewingTimetable.scheduleDate}</strong>
                  </span>
                </div>
                <span className="status-badge" style={{
                  padding: '5px 14px',
                  borderRadius: '16px',
                  fontSize: '12px',
                  fontWeight: 700,
                  background: viewingTimetable.status === 'Completed' ? '#dcfce7' : '#e0f2fe',
                  color: viewingTimetable.status === 'Completed' ? '#15803d' : '#0369a1'
                }}>
                  {viewingTimetable.status}
                </span>
              </div>

              {/* TIMETABLE SCHEDULE TABLE GRID */}
              <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px' }}>
                  <thead>
                    <tr style={{ background: '#f1f5f9', borderBottom: '1px solid #cbd5e1', color: '#475569', textAlign: 'left', fontWeight: 700 }}>
                      <th style={{ padding: '12px 16px', width: '140px' }}>Exam Date</th>
                      <th style={{ padding: '12px 16px', width: '120px' }}>Day</th>
                      <th style={{ padding: '12px 16px', width: '200px' }}>Exam Duration</th>
                      <th style={{ padding: '12px 16px' }}>Subject Assigned</th>
                      <th style={{ padding: '12px 16px', width: '110px', textAlign: 'center' }}>Max Marks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(viewingTimetable.timetableSlots && viewingTimetable.timetableSlots.length > 0 ? viewingTimetable.timetableSlots : [
                      {
                        subject: viewingTimetable.subjectName,
                        date: viewingTimetable.scheduleDate,
                        day: 'Scheduled Day',
                        timeSlot: '09:00 AM - 12:00 PM',
                        maxMarks: viewingTimetable.maxMarks
                      }
                    ]).map((slot, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '12px 16px', fontWeight: 600, color: '#1e293b' }}>
                          {slot.date}
                        </td>
                        <td style={{ padding: '12px 16px', color: '#64748b' }}>
                          {slot.day}
                        </td>
                        <td style={{ padding: '12px 16px', color: '#475569', fontWeight: 500 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Clock size={14} style={{ color: '#5F3568' }} />
                            <span>{slot.timeSlot}</span>
                          </div>
                        </td>
                        <td style={{ padding: '12px 16px', fontWeight: 700, color: '#5F3568' }}>
                          {slot.subject}
                        </td>
                        <td style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 700, color: '#10b981' }}>
                          {slot.maxMarks} Marks
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="layout-modal-footer" style={{ padding: '16px 24px', background: '#fff', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end' }}>
              <button className="modal-cancel-btn" onClick={() => setViewingTimetable(null)} style={{ padding: '9px 22px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc', cursor: 'pointer', fontWeight: 600, fontSize: '13.5px' }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
