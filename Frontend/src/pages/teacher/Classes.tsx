import { useState, useEffect } from 'react'
import { 
  Search, 
  BookOpen, 
  Layers, 
  Calendar,
  Users,
  Filter,
  UserCheck,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Crown,
  Award
} from 'lucide-react'

import { getUserName } from '../../utils/apiService'
import { 
  getTeacherAcademicYears, 
  getTeacherClasses, 
  getTeacherClassSubjects 
} from '../../utils/classesAndSubjects'
import { getAllAcademicYears, getCurrentAcademicYear } from '../../utils/academicYear'

import '../../styles/admin/ManageUsers.css'
import '../../styles/admin/Classes.css'
import '../../styles/teacher/Classes.css'

export interface ClassSubjectDetail {
  id: number
  subject_name: string
  teacher_name?: string | null
  assignedTeachers?: string[]
}

export interface TeacherClassData {
  id: number
  name: string
  academic_year_id?: number
  academic_year_title?: string
  class_teacher?: string
  subjects: string[]
  studentCount: number
  subjectDetails?: ClassSubjectDetail[]
}

export interface AcademicYearOption {
  id: string | number
  title: string
}

export default function Classes() {
  const loggedInUserName = getUserName() || ''

  const [classesList, setClassesList] = useState<TeacherClassData[]>([])
  const [academicYears, setAcademicYears] = useState<AcademicYearOption[]>([{ id: 'All', title: 'All Academic Years' }])
  const [searchQuery, setSearchQuery] = useState('')
  const [academicYearFilter, setAcademicYearFilter] = useState<string | number>('All')

  // Top level KPI summary state from Teacher Console API
  const [apiTotalClasses, setApiTotalClasses] = useState<number>(0)
  const [apiTotalSubjects, setApiTotalSubjects] = useState<number>(0)
  const [apiTotalStudents, setApiTotalStudents] = useState<number>(0)

  const [loading, setLoading] = useState<boolean>(true)
  const [subjectsLoading, setSubjectsLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  // Level 2: Selected Class Detail View State
  const [selectedClassDetail, setSelectedClassDetail] = useState<TeacherClassData | null>(null)
  const [selectedClassSubjects, setSelectedClassSubjects] = useState<ClassSubjectDetail[]>([])
  const [subjectSearchQuery, setSubjectSearchQuery] = useState('')
  const [currentSubjectPage, setCurrentSubjectPage] = useState(1)

  // Helper to extract teacher name string from backend responses
  const parseAssignedTeacherName = (sub: any): string => {
    if (typeof sub.teacher_name === 'string' && sub.teacher_name.trim()) return sub.teacher_name.trim()
    if (typeof sub.teacherName === 'string' && sub.teacherName.trim()) return sub.teacherName.trim()
    if (typeof sub.assigned_teacher === 'string' && sub.assigned_teacher.trim()) return sub.assigned_teacher.trim()

    const teachersArr = sub.assignedTeachers || sub.assigned_teachers || sub.teachers || sub.subject_teachers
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

    if (sub.teacher_name && typeof sub.teacher_name === 'object') {
      const f = sub.teacher_name.first_name || sub.teacher_name.firstName || ''
      const l = sub.teacher_name.last_name || sub.teacher_name.lastName || ''
      const full = `${f} ${l}`.trim()
      if (full) return full
    }

    return ''
  }

  // 1. Fetch Academic Years & Default to Current Academic Year
  useEffect(() => {
    const fetchAYs = async () => {
      try {
        let ayData: any[] = []
        try {
          const allRes = await getAllAcademicYears()
          const parsedAll = allRes.data || allRes.message || allRes
          if (Array.isArray(parsedAll)) {
            ayData = parsedAll
          }
        } catch (e) {
          console.warn('Could not fetch all academic years:', e)
        }

        const ayRes = await getTeacherAcademicYears()
        const ayList = Array.isArray(ayRes) ? ayRes : (ayRes.data || [])
        const listToUse = (Array.isArray(ayList) && ayList.length > 0) ? ayList : ayData

        if (Array.isArray(listToUse) && listToUse.length > 0) {
          const mappedAy: AcademicYearOption[] = [
            { id: 'All', title: 'All Academic Years' },
            ...listToUse.map((ay: any) => {
              let title = ay.academic_year || ay.title || ay.name
              if (!title && (ay.from_timestamp || ay.fromTimestamp)) {
                const fromYr = new Date(ay.from_timestamp || ay.fromTimestamp).getFullYear()
                const toYr = (ay.to_timestamp || ay.toTimestamp) ? new Date(ay.to_timestamp || ay.toTimestamp).getFullYear() : ''
                title = fromYr && toYr ? `${fromYr} - ${toYr}` : `Year ${ay.id}`
              }
              return {
                id: ay.id,
                title: title || `Year ${ay.id}`
              }
            })
          ]
          setAcademicYears(mappedAy)

          // Auto-select current academic year by default
          const currentAY = getCurrentAcademicYear(ayData.length > 0 ? ayData : listToUse)
          if (currentAY) {
            const currentId = currentAY.id || currentAY.academic_year_id
            const matchedOption = mappedAy.find(m => String(m.id) === String(currentId))
            if (matchedOption) {
              setAcademicYearFilter(matchedOption.id)
            } else if (mappedAy.length > 1) {
              setAcademicYearFilter(mappedAy[1].id)
            }
          } else if (mappedAy.length > 1) {
            setAcademicYearFilter(mappedAy[1].id)
          }
        }
      } catch (e) {
        console.warn('Could not fetch teacher academic years:', e)
      }
    }
    fetchAYs()
  }, [])

  // 2. Fetch Teacher Classes & Summary KPIs: GET /api/v1/teacher/console/classes?academicYearId={id}
  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      const clsRes = await getTeacherClasses(academicYearFilter)
      const payload = clsRes.data || clsRes

      // Store top-level API metrics directly from TeacherConsoleClassesResponseDto
      const tClasses = Number(payload.totalClasses ?? payload.total_classes ?? 0)
      const tSubjects = Number(payload.totalSubjects ?? payload.total_subjects ?? 0)
      const tStudents = Number(payload.totalStudents ?? payload.total_students ?? 0)

      setApiTotalClasses(tClasses)
      setApiTotalSubjects(tSubjects)
      setApiTotalStudents(tStudents)

      const clsList = Array.isArray(payload) ? payload : (payload.classes || payload.classDtos || [])
      
      if (Array.isArray(clsList)) {
        const mappedClasses: TeacherClassData[] = clsList.map((c: any) => {
          const rawSubjs = c.subjects || c.subject_names || c.subjectsConfig || []
          const subjectsArray = Array.isArray(rawSubjs) 
            ? rawSubjs.map((s: any) => typeof s === 'string' ? s : (s.subject_name || s.name || 'Subject'))
            : []

          const rawDetails = c.subject_details || c.subjectDetails || c.subjects || []
          const subjectDetailsMapped: ClassSubjectDetail[] = Array.isArray(rawDetails)
            ? rawDetails.map((sub: any, idx: number) => ({
                id: Number(sub.id || sub.subject_id || sub.subjectId || idx + 1),
                subject_name: sub.subject_name || sub.name || sub.subjectName || `Subject ${idx + 1}`,
                teacher_name: parseAssignedTeacherName(sub) || null
              }))
            : []

          return {
            id: Number(c.id || c.class_id || c.classId),
            name: c.class_name || c.name || c.className || `Class ${c.id}`,
            academic_year_id: c.academic_year_id || c.academicYearId || (academicYearFilter !== 'All' ? Number(academicYearFilter) : undefined),
            academic_year_title: c.academic_year_title || c.academicYearTitle || c.academic_year || c.academicYear || '2026 - 2027',
            class_teacher: c.class_teacher || c.classTeacher || c.classTeacherName || c.teacher_name || 'Unassigned',
            subjects: subjectsArray,
            studentCount: Number(c.total_students || c.student_count || c.studentCount || c.studentsInClass || 0),
            subjectDetails: subjectDetailsMapped
          }
        })
        setClassesList(mappedClasses)
      }
    } catch (err: any) {
      console.error('Error loading teacher classes:', err)
      setError(err.message || 'Failed to load classes')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [academicYearFilter])

  // Handle Class Row Click: Fetch Subjects from /api/v1/teacher/console/class/{classId}/subjects
  const handleClassClick = async (cls: TeacherClassData) => {
    setSelectedClassDetail(cls)
    setCurrentSubjectPage(1)
    setSubjectSearchQuery('')
    setSubjectsLoading(true)

    if (cls.subjectDetails && cls.subjectDetails.length > 0) {
      setSelectedClassSubjects(cls.subjectDetails)
    } else {
      setSelectedClassSubjects([])
    }

    try {
      const subRes = await getTeacherClassSubjects(cls.id)
      const payload = subRes.data || subRes
      const subList = Array.isArray(payload) ? payload : (payload.subjects || payload.subjectDtos || [])

      if (Array.isArray(subList)) {
        const mappedSubjects: ClassSubjectDetail[] = subList.map((sub: any, idx: number) => {
          const tName = parseAssignedTeacherName(sub)
          return {
            id: Number(sub.id || sub.subject_id || sub.subjectId || idx + 1),
            subject_name: sub.subject_name || sub.name || sub.subjectName || `Subject ${idx + 1}`,
            teacher_name: tName || null
          }
        })
        setSelectedClassSubjects(mappedSubjects)
      }
    } catch (err) {
      console.warn(`Could not fetch subjects for class ${cls.id} from teacher console API:`, err)
    } finally {
      setSubjectsLoading(false)
    }
  }

  // Helper check if teacher is class teacher for a class
  const isClassTeacher = (classTeacherName?: string): boolean => {
    if (!classTeacherName || !loggedInUserName) return false
    const ctLower = classTeacherName.toLowerCase().trim()
    const userLower = loggedInUserName.toLowerCase().trim()
    if (!ctLower || ctLower === 'unassigned' || ctLower === 'none') return false
    return ctLower.includes(userLower) || userLower.includes(ctLower)
  }

  // Helper check if teacher is subject teacher for a subject
  const isSubjectTeacher = (subTeacherName?: string | null): boolean => {
    if (!subTeacherName || !loggedInUserName) return false
    const stLower = subTeacherName.toLowerCase().trim()
    const userLower = loggedInUserName.toLowerCase().trim()
    return stLower.includes(userLower) || userLower.includes(stLower)
  }

  // Filtered List based on Search & Academic Year Dropdown
  const filteredClasses = classesList.filter(c => {
    const q = searchQuery.toLowerCase().trim()
    const matchesSearch = c.name.toLowerCase().includes(q) || (c.class_teacher || '').toLowerCase().includes(q)
    const matchesAY = academicYearFilter === 'All' || !c.academic_year_id || String(c.academic_year_id) === String(academicYearFilter)
    return matchesSearch && matchesAY
  })

  // Filtered Class Subjects for Level 2 view
  const filteredClassSubjects = selectedClassSubjects.filter(sub => {
    const q = subjectSearchQuery.toLowerCase().trim()
    const subName = (sub.subject_name || '').toLowerCase()
    const tName = (sub.teacher_name || '').toLowerCase()
    return !q || subName.includes(q) || tName.includes(q)
  })

  const subjectsPerPage = 7
  const totalSubjectPages = Math.ceil(filteredClassSubjects.length / subjectsPerPage) || 1
  const safeCurrentSubjectPage = Math.min(currentSubjectPage, totalSubjectPages)
  const indexOfLastSubject = safeCurrentSubjectPage * subjectsPerPage
  const indexOfFirstSubject = indexOfLastSubject - subjectsPerPage
  const currentClassSubjects = filteredClassSubjects.slice(indexOfFirstSubject, indexOfLastSubject)

  const classesForSelectedAY = classesList.filter(c => 
    academicYearFilter === 'All' || !c.academic_year_id || String(c.academic_year_id) === String(academicYearFilter)
  )

  // Option 3: Compute distinct unique subjects handled by the logged-in teacher across all assigned classes
  const myHandledSubjectNames = new Set<string>()
  classesForSelectedAY.forEach(cls => {
    (cls.subjectDetails || []).forEach(sd => {
      if (sd.subject_name && isSubjectTeacher(sd.teacher_name)) {
        myHandledSubjectNames.add(sd.subject_name.trim().toLowerCase())
      }
    })
    // Also include string subject names if listed
    ;(cls.subjects || []).forEach(s => {
      if (typeof s === 'string' && s.trim()) {
        myHandledSubjectNames.add(s.trim().toLowerCase())
      }
    })
  })

  const computedClasses = classesForSelectedAY.length
  const computedDistinctSubjects = myHandledSubjectNames.size
  const computedStudents = classesForSelectedAY.reduce((acc, cls) => acc + cls.studentCount, 0)

  const displayTotalClasses = apiTotalClasses > 0 ? apiTotalClasses : computedClasses
  const displayTotalSubjects = apiTotalSubjects > 0 ? apiTotalSubjects : computedDistinctSubjects
  const displayTotalStudents = apiTotalStudents > 0 ? apiTotalStudents : computedStudents

  return (
    <div className="manage-users-container">
      {/* 3 KPI Metric Cards (Equal Width) */}
      <div className="stats-cards-container equal-width-cards">
        <div className="stat-card">
          <div className="stat-card-icon-wrapper primary">
            <Layers className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Total Classes</span>
            <span className="stat-card-value">{displayTotalClasses}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon-wrapper success">
            <BookOpen className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Total Subjects</span>
            <span className="stat-card-value">{displayTotalSubjects}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon-wrapper danger">
            <Users className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Total Number of Students</span>
            <span className="stat-card-value">{displayTotalStudents}</span>
          </div>
        </div>
      </div>

      {/* RENDER VIEW HIERARCHY: Level 1 (Classes Table) -> Level 2 (Subjects Table) */}
      {selectedClassDetail ? (
        /* LEVEL 2: SUBJECTS LIST FOR SELECTED CLASS */
        <div className="inside-table-container">
          <div className="inside-table-header">
            <button className="back-to-classes-btn" onClick={() => { setSelectedClassDetail(null); setCurrentSubjectPage(1); }}>
              <ArrowLeft size={16} /> Back to Classes
            </button>

            <div className="inside-header-meta">
              <h2 className="inside-class-name">
                {selectedClassDetail.name} Subjects
              </h2>
              <div className="inside-badge-group">
                <span className="meta-badge purple">
                  <Calendar size={13} /> {selectedClassDetail.academic_year_title || '2025 - 2026'}
                </span>
                <span className="meta-badge purple">
                  <UserCheck size={13} /> Class Teacher: {selectedClassDetail.class_teacher || 'Unassigned'}
                </span>
                <span className="meta-badge green">
                  <BookOpen size={13} /> {selectedClassSubjects.length} Total Subjects
                </span>
              </div>
            </div>
          </div>

          <div className="inside-table-toolbar">
            <div className="search-wrapper">
              <Search size={18} className="search-icon" />
              <input 
                type="text" 
                className="search-input" 
                placeholder="Search subject or assigned teacher..."
                value={subjectSearchQuery}
                onChange={(e) => { setSubjectSearchQuery(e.target.value); setCurrentSubjectPage(1); }}
              />
            </div>
          </div>

          <div className="users-table-wrapper">
            {subjectsLoading ? (
              <div style={{ textAlign: 'center', padding: '48px', color: '#64748b' }}>
                <Loader2 size={32} style={{ animation: 'spin 1s linear infinite', color: '#5F3568', marginBottom: '12px' }} />
                <p>Loading class subjects...</p>
              </div>
            ) : (
              <table className="users-table">
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left' }}>Subject Name</th>
                    <th style={{ textAlign: 'left' }}>Assigned Teacher</th>
                  </tr>
                </thead>
                <tbody>
                  {currentClassSubjects.length > 0 ? (
                    currentClassSubjects.map((sub, idx) => {
                      const isTaughtByMe = isSubjectTeacher(sub.teacher_name)
                      return (
                        <tr 
                          key={sub.id || idx}
                          style={isTaughtByMe ? {
                            backgroundColor: 'rgba(95, 53, 104, 0.06)',
                            borderLeft: '4px solid #5F3568'
                          } : {}}
                        >
                          <td style={{ textAlign: 'left' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div className="user-avatar-placeholder" style={{ backgroundColor: isTaughtByMe ? '#5F3568' : '#818cf8', color: '#fff', width: '34px', height: '34px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '13.5px' }}>
                                {sub.subject_name ? sub.subject_name.charAt(0) : 'S'}
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span className="user-name" style={{ fontWeight: 600, color: '#1e293b', fontSize: '14px' }}>
                                    {sub.subject_name}
                                  </span>
                                  {isTaughtByMe && (
                                    <span style={{ background: '#5F3568', color: '#fff', fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '10px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                      <Award size={12} /> Taught By You
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td style={{ textAlign: 'left' }}>
                            {sub.teacher_name ? (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: isTaughtByMe ? 'rgba(95, 53, 104, 0.2)' : 'rgba(99, 102, 241, 0.1)', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '12px' }}>
                                  {sub.teacher_name.charAt(0)}
                                </div>
                                <span style={{ fontWeight: 600, color: isTaughtByMe ? '#5F3568' : '#334155', fontSize: '13.5px' }}>
                                  {sub.teacher_name}
                                </span>
                              </div>
                            ) : (
                              <span style={{ color: '#94a3b8', fontStyle: 'italic', fontSize: '13px' }}>
                                Unassigned
                              </span>
                            )}
                          </td>
                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td colSpan={2} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                        No subjects mapped for {selectedClassDetail.name}.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>

          {!subjectsLoading && filteredClassSubjects.length > 0 && (
            <div className="users-pagination" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '20px', padding: '12px 16px', background: '#fff', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.06)' }}>
              <div style={{ fontSize: '13.5px', color: '#64748b' }}>
                Showing {indexOfFirstSubject + 1} to {Math.min(indexOfLastSubject, filteredClassSubjects.length)} of {filteredClassSubjects.length} subjects
              </div>

              {totalSubjectPages > 1 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button 
                    disabled={safeCurrentSubjectPage === 1}
                    onClick={() => setCurrentSubjectPage(prev => Math.max(prev - 1, 1))}
                    style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', background: safeCurrentSubjectPage === 1 ? '#f8fafc' : '#ffffff', cursor: safeCurrentSubjectPage === 1 ? 'not-allowed' : 'pointer', fontSize: '13px', color: '#475569' }}
                  >
                    <ChevronLeft size={16} />
                    <span>Previous</span>
                  </button>

                  {Array.from({ length: totalSubjectPages }, (_, i) => i + 1).map(pageNum => (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentSubjectPage(pageNum)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: pageNum === safeCurrentSubjectPage ? '1px solid #5F3568' : '1px solid #e2e8f0',
                        background: pageNum === safeCurrentSubjectPage ? '#5F3568' : '#ffffff',
                        color: pageNum === safeCurrentSubjectPage ? '#ffffff' : '#475569',
                        fontWeight: pageNum === safeCurrentSubjectPage ? 600 : 400,
                        cursor: 'pointer',
                        fontSize: '13px'
                      }}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button 
                    disabled={safeCurrentSubjectPage === totalSubjectPages}
                    onClick={() => setCurrentSubjectPage(prev => Math.min(prev + 1, totalSubjectPages))}
                    style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', background: safeCurrentSubjectPage === totalSubjectPages ? '#f8fafc' : '#ffffff', cursor: safeCurrentSubjectPage === totalSubjectPages ? 'not-allowed' : 'pointer', fontSize: '13px', color: '#475569' }}
                  >
                    <span>Next</span>
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* LEVEL 1: MAIN CLASSES TABLE */
        <>
          <div className="manage-users-header">
            <div className="manage-users-actions" style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '280px' }}>
                <div className="search-box-wrapper" style={{ flex: 1, maxWidth: '100%' }}>
                  <Search size={18} className="search-icon" />
                  <input 
                    type="text" 
                    className="academic-search-input" 
                    placeholder="Search classes by name or teacher..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ width: '100%' }}
                  />
                </div>
                <button type="button" className="table-search-btn" style={{ padding: '9px 18px', backgroundColor: '#5F3568', color: '#ffffff', border: 'none', fontWeight: 600, fontSize: '13.5px', cursor: 'pointer', whiteSpace: 'nowrap', borderRadius: '8px' }}>
                  Search
                </button>
              </div>

              <div className="academic-filter-wrapper">
                <Filter size={16} className="filter-icon" />
                <select 
                  value={academicYearFilter}
                  onChange={(e) => setAcademicYearFilter(e.target.value)}
                  className="academic-filter-select"
                >
                  {academicYears.map(ay => (
                    <option key={ay.id} value={ay.id}>{ay.title}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="users-table-wrapper">
            {loading ? (
              <div style={{ textAlign: 'center', padding: '48px', color: '#64748b' }}>
                <Loader2 size={32} style={{ animation: 'spin 1s linear infinite', color: '#5F3568', marginBottom: '12px' }} />
                <p>Loading teacher classes...</p>
              </div>
            ) : error ? (
              <div style={{ textAlign: 'center', padding: '36px', color: '#ef4444' }}>
                <p>{error}</p>
                <button 
                  onClick={loadData}
                  style={{ marginTop: '12px', padding: '8px 16px', borderRadius: '6px', background: '#5F3568', color: '#fff', border: 'none', cursor: 'pointer' }}
                >
                  Retry
                </button>
              </div>
            ) : (
              <table className="users-table">
                <thead>
                  <tr>
                    <th>Class Name</th>
                    {academicYearFilter === 'All' && <th>Academic Year</th>}
                    <th>Class Teacher</th>
                    <th>Total Students</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredClasses.length > 0 ? (
                    filteredClasses.map(cls => {
                      const isMyClass = isClassTeacher(cls.class_teacher)
                      return (
                        <tr 
                          key={cls.id} 
                          className="clickable-class-row" 
                          onClick={() => handleClassClick(cls)}
                          title="Click to view class subjects"
                          style={isMyClass ? {
                            backgroundColor: 'rgba(95, 53, 104, 0.06)',
                            borderLeft: '4px solid #5F3568'
                          } : {}}
                        >
                          <td>
                            <div className="user-cell">
                              <span className="user-name class-link-text" style={{ fontWeight: isMyClass ? 700 : 600 }}>{cls.name}</span>
                              {isMyClass && (
                                <span style={{ background: '#5F3568', color: '#fff', fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '10px', display: 'inline-flex', alignItems: 'center', gap: '4px', marginLeft: '8px' }}>
                                  <Crown size={12} /> Class Teacher
                                </span>
                              )}
                            </div>
                          </td>
                          {academicYearFilter === 'All' && (
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', color: '#475569' }}>
                                <Calendar size={14} style={{ color: '#5F3568' }} />
                                <span>{cls.academic_year_title || '2025 - 2026'}</span>
                              </div>
                            </td>
                          )}
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', color: isMyClass ? '#5F3568' : '#4b5563', fontWeight: isMyClass ? 700 : 500 }}>
                              <UserCheck size={14} style={{ color: '#5F3568' }} />
                              <span>{cls.class_teacher || 'Unassigned'}</span>
                            </div>
                          </td>
                          <td>
                            <div className="total-students-cell">
                              <Users size={14} style={{ color: '#059669' }} />
                              <span>{cls.studentCount} Students</span>
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td colSpan={academicYearFilter === 'All' ? 4 : 3} style={{ textAlign: 'center', padding: '36px', color: '#6b7280' }}>
                        No classes found for the selected criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  )
}
