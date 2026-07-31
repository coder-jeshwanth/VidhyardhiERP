import { useState, useEffect } from 'react'
import { 
  Search, 
  Users, 
  CalendarCheck, 
  UserMinus, 
  Filter, 
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Calendar,
  X,
  User,
  Loader2,
  Crown,
  ShieldCheck
} from 'lucide-react'

import { getUserName } from '../../utils/apiService'
import { getTeacherAcademicYears, getTeacherClasses } from '../../utils/classesAndSubjects'
import { getAllAcademicYears, getCurrentAcademicYear } from '../../utils/academicYear'
import { 
  getTeacherStudentsOverview, 
  getTeacherClassRoster, 
  getTeacherStudentDetails 
} from '../../utils/student'

import '../../styles/admin/ManageUsers.css'
import '../../styles/admin/Teachers.css'
import '../../styles/teacher/Classes.css'

export interface ParentInfo {
  name: string
  phone_number: string
  email: string
}

export interface TeacherStudent {
  id: number
  studentName: string
  first_name?: string
  last_name?: string
  roll_no: string
  gender: string
  date_of_birth: string
  academic_year_id?: number
  academic_year_title?: string
  class_id?: number
  class_name?: string
  is_active: boolean
  parent_name: string
  parent_phone: string
  parent_email?: string
  father?: ParentInfo
  mother?: ParentInfo
  guardian?: ParentInfo
}

export interface TeacherClassOverview {
  id: number
  name: string
  academic_year_id?: number
  academic_year_title?: string
  total_students: number
  active_students: number
  inactive_students: number
  isClassTeacher?: boolean
}

export interface AcademicYearOption {
  id: string | number
  title: string
}

export default function Students() {
  const loggedInUserName = getUserName() || ''

  const [classesList, setClassesList] = useState<TeacherClassOverview[]>([])
  const [studentsList, setStudentsList] = useState<TeacherStudent[]>([])
  const [academicYears, setAcademicYears] = useState<AcademicYearOption[]>([{ id: 'All', title: 'All Academic Years' }])
  const [myClassTeacherClassIds, setMyClassTeacherClassIds] = useState<Set<number>>(new Set())

  // Overview Totals from Top-Level Backend DTO
  const [overviewTotalStudents, setOverviewTotalStudents] = useState<number>(0)
  const [overviewActiveStudents, setOverviewActiveStudents] = useState<number>(0)
  const [overviewInactiveStudents, setOverviewInactiveStudents] = useState<number>(0)

  // Loading & Error States
  const [overviewLoading, setOverviewLoading] = useState<boolean>(true)
  const [rosterLoading, setRosterLoading] = useState<boolean>(false)
  const [modalLoading, setModalLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  // Filters State
  const [searchQuery, setSearchQuery] = useState('')
  const [academicYearFilter, setAcademicYearFilter] = useState<string | number>('All')
  const [genderFilter, setGenderFilter] = useState('All')
  
  // Selection View State
  const [selectedClass, setSelectedClass] = useState<TeacherClassOverview | null>(null)
  const [viewingStudent, setViewingStudent] = useState<TeacherStudent | null>(null)

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1)
  const studentsPerPage = 7

  // Helper check if teacher is class teacher for a class
  const checkIsClassTeacher = (c: any): boolean => {
    const ctName = c.class_teacher || c.classTeacher || c.classTeacherName || c.teacher_name || ''
    if (!ctName || !loggedInUserName) return false
    const ctLower = String(ctName).toLowerCase().trim()
    const userLower = String(loggedInUserName).toLowerCase().trim()
    if (!ctLower || ctLower === 'unassigned' || ctLower === 'none') return false
    return ctLower.includes(userLower) || userLower.includes(ctLower)
  }

  // 1. Fetch Academic Years Filter Options & Default to Current Academic Year
  useEffect(() => {
    const initData = async () => {
      // Academic Years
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
        console.warn('Could not fetch teacher academic years for students overview:', e)
      }

      // Teacher worked classes to identify Class Teacher status
      try {
        const clsRes = await getTeacherClasses()
        const payload = clsRes.data || clsRes
        const clsList = Array.isArray(payload) ? payload : (payload.classes || payload.classDtos || [])
        if (Array.isArray(clsList)) {
          const ctIds = new Set<number>()
          clsList.forEach((c: any) => {
            const cid = Number(c.id || c.class_id || c.classId)
            if (checkIsClassTeacher(c)) {
              ctIds.add(cid)
            }
          })
          setMyClassTeacherClassIds(ctIds)
        }
      } catch (e) {
        console.warn('Could not fetch teacher worked classes for CT check:', e)
      }
    }

    initData()
  }, [])

  // 2. Fetch Classes Overview: GET /api/v1/teacher/console/students/overview?academicYearId={id}
  const loadOverview = async () => {
    setOverviewLoading(true)
    setError(null)
    try {
      const res = await getTeacherStudentsOverview(academicYearFilter)
      const payload = res.data || res

      const topTotal = Number(payload.totalStudents ?? payload.total_students ?? payload.totalEnrolled ?? 0)
      const topActive = Number(payload.activeStudents ?? payload.active_students ?? 0)
      const topInactive = Number(payload.inactiveStudents ?? payload.inactive_students ?? 0)

      setOverviewTotalStudents(topTotal)
      setOverviewActiveStudents(topActive)
      setOverviewInactiveStudents(topInactive)

      const rawList = Array.isArray(payload) ? payload : (payload.classes || payload.overview || payload.classOverview || [])

      if (Array.isArray(rawList)) {
        const mappedOverview: TeacherClassOverview[] = rawList.map((c: any) => {
          const cid = Number(c.classId || c.class_id || c.id)
          const active = Number(c.activeStudents ?? c.active_students ?? 0)
          const inactive = Number(c.inactiveStudents ?? c.inactive_students ?? 0)
          const rawEnrolled = c.totalEnrolled ?? c.total_students ?? c.totalStudents ?? c.studentCount
          const total = (rawEnrolled !== undefined && rawEnrolled !== null && Number(rawEnrolled) > 0)
            ? Number(rawEnrolled)
            : (active + inactive)

          const isCT = myClassTeacherClassIds.has(cid) || checkIsClassTeacher(c)

          return {
            id: cid,
            name: c.className || c.class_name || c.name || `Class ${cid}`,
            academic_year_id: c.academicYearId || c.academic_year_id || (academicYearFilter !== 'All' ? Number(academicYearFilter) : undefined),
            academic_year_title: c.academicYear || c.academic_year_title || c.academic_year || '2026 - 2027',
            total_students: total,
            active_students: active,
            inactive_students: inactive,
            isClassTeacher: isCT
          }
        })
        setClassesList(mappedOverview)

        if (topTotal === 0 && mappedOverview.length > 0) {
          const sumTotal = mappedOverview.reduce((acc, curr) => acc + curr.total_students, 0)
          const sumActive = mappedOverview.reduce((acc, curr) => acc + curr.active_students, 0)
          const sumInactive = mappedOverview.reduce((acc, curr) => acc + curr.inactive_students, 0)
          setOverviewTotalStudents(sumTotal)
          setOverviewActiveStudents(sumActive)
          setOverviewInactiveStudents(sumInactive)
        }
      }
    } catch (err: any) {
      console.error('Error loading students overview:', err)
      setError(err.message || 'Failed to load students overview')
    } finally {
      setOverviewLoading(false)
    }
  }

  useEffect(() => {
    loadOverview()
  }, [academicYearFilter, myClassTeacherClassIds])

  // 3. Fetch Class Roster: GET /api/v1/teacher/console/students/class/{classId}/roster
  const handleClassClick = async (cls: TeacherClassOverview) => {
    setSelectedClass(cls)
    setCurrentPage(1)
    setSearchQuery('')
    setGenderFilter('All')
    setRosterLoading(true)
    setStudentsList([])

    try {
      const res = await getTeacherClassRoster(cls.id)
      const payload = res.data || res
      const rawRoster = Array.isArray(payload) ? payload : (payload.students || payload.roster || payload.studentList || [])

      if (Array.isArray(rawRoster)) {
        const mappedRoster: TeacherStudent[] = rawRoster.map((s: any, idx: number) => {
          const nameStr = s.studentName || s.student_name || s.fullName || s.full_name || s.name ||
            ((s.first_name || s.firstName) ? `${s.first_name || s.firstName} ${s.last_name || s.lastName || ''}`.trim() : `Student ${idx + 1}`)

          const statusStr = String(s.status || s.accountStatus || (s.is_active !== false && s.isActive !== false ? 'Active' : 'Inactive'))
          const isActive = statusStr.toLowerCase() === 'active' || statusStr === 'true'

          const fatherObj = s.father || (s.fatherName ? { name: s.fatherName, phone_number: s.fatherPhone || '', email: s.fatherEmail || '' } : undefined)
          const motherObj = s.mother || (s.motherName ? { name: s.motherName, phone_number: s.motherPhone || '', email: s.motherEmail || '' } : undefined)
          const guardianObj = s.guardian || ((s.guardianName || s.guardian_name) ? { name: s.guardianName || s.guardian_name || '', phone_number: s.guardianPhone || s.guardian_phone || '', email: s.guardianEmail || s.guardian_email || '' } : undefined)

          const pName = s.parentName || s.parent_name || (fatherObj ? fatherObj.name : (motherObj ? motherObj.name : (guardianObj ? guardianObj.name : 'N/A')))
          const pPhone = s.parentPhone || s.parent_phone || (fatherObj ? fatherObj.phone_number : (motherObj ? motherObj.phone_number : (guardianObj ? guardianObj.phone_number : 'N/A')))

          return {
            id: Number(s.studentId || s.id || s.student_id || idx + 1),
            studentName: nameStr,
            first_name: nameStr.split(' ')[0] || '',
            last_name: nameStr.split(' ').slice(1).join(' ') || '',
            roll_no: s.rollNo || s.roll_no || `STD-${cls.id}0${idx + 1}`,
            gender: s.gender || 'Male',
            date_of_birth: s.dateOfBirth || s.date_of_birth || s.dob || 'N/A',
            academic_year_id: cls.academic_year_id,
            academic_year_title: cls.academic_year_title,
            class_id: cls.id,
            class_name: cls.name,
            is_active: isActive,
            parent_name: pName,
            parent_phone: pPhone,
            parent_email: s.parentEmail || s.parent_email || 'N/A',
            father: fatherObj,
            mother: motherObj,
            guardian: guardianObj
          }
        })
        setStudentsList(mappedRoster)
      }
    } catch (err) {
      console.warn(`Could not fetch roster for class ${cls.id}:`, err)
    } finally {
      setRosterLoading(false)
    }
  }

  // 4. Fetch Student Profile Details: GET /api/v1/teacher/console/students/{studentId}/details
  const handleStudentClick = async (student: TeacherStudent) => {
    setViewingStudent(student)
    setModalLoading(true)

    try {
      const res = await getTeacherStudentDetails(student.id)
      const s = res.data || res
      if (s && typeof s === 'object') {
        const full = s.fullName || s.full_name || s.studentName || s.student_name || student.studentName
        const statusStr = String(s.accountStatus || s.status || (student.is_active ? 'Active' : 'Inactive'))
        const isActive = statusStr.toLowerCase() === 'active' || statusStr === 'true'

        const fatherObj: ParentInfo | undefined = (s.fatherName || s.father_name) ? {
          name: s.fatherName || s.father_name || '',
          phone_number: s.fatherPhone || s.father_phone || '',
          email: s.fatherEmail || s.father_email || ''
        } : student.father

        const motherObj: ParentInfo | undefined = (s.motherName || s.mother_name) ? {
          name: s.motherName || s.mother_name || '',
          phone_number: s.motherPhone || s.mother_phone || '',
          email: s.motherEmail || s.mother_email || ''
        } : student.mother

        const guardianObj: ParentInfo | undefined = (s.guardianName || s.guardian_name) ? {
          name: s.guardianName || s.guardian_name || '',
          phone_number: s.guardianPhone || s.guardian_phone || '',
          email: s.guardianEmail || s.guardian_email || ''
        } : (s.guardian || student.guardian)

        const mainParentName = fatherObj?.name && fatherObj.name !== 'N/A' ? fatherObj.name :
          (motherObj?.name && motherObj.name !== 'N/A' ? motherObj.name :
          (guardianObj?.name && guardianObj.name !== 'N/A' ? guardianObj.name : (s.parentName || s.parent_name || student.parent_name)))

        const mainParentPhone = fatherObj?.phone_number && fatherObj.phone_number !== 'N/A' ? fatherObj.phone_number :
          (motherObj?.phone_number && motherObj.phone_number !== 'N/A' ? motherObj.phone_number :
          (guardianObj?.phone_number && guardianObj.phone_number !== 'N/A' ? guardianObj.phone_number : (s.parentPhone || s.parent_phone || student.parent_phone)))

        setViewingStudent({
          ...student,
          studentName: full,
          first_name: full.split(' ')[0] || student.first_name,
          last_name: full.split(' ').slice(1).join(' ') || student.last_name,
          roll_no: s.rollNo || s.roll_no || student.roll_no,
          gender: s.gender || student.gender,
          date_of_birth: s.dateOfBirth || s.date_of_birth || student.date_of_birth,
          class_name: s.className || s.class_name || student.class_name,
          academic_year_title: s.academicYear || s.academic_year_title || student.academic_year_title,
          is_active: isActive,
          parent_name: mainParentName,
          parent_phone: mainParentPhone,
          father: fatherObj,
          mother: motherObj,
          guardian: guardianObj
        })
      }
    } catch (err) {
      console.warn(`Could not fetch details for student ${student.id}:`, err)
    } finally {
      setModalLoading(false)
    }
  }

  // Filtered Overview Classes Calculation for Level 1
  const filteredOverviewClasses = classesList.filter(c => {
    const q = searchQuery.toLowerCase().trim()
    const matchesSearch = !q || c.name.toLowerCase().includes(q)
    const matchesAY = academicYearFilter === 'All' || !c.academic_year_id || String(c.academic_year_id) === String(academicYearFilter)
    return matchesSearch && matchesAY
  })

  // Filtered Students Calculation for Level 2 Roster
  const filteredStudents = studentsList.filter(s => {
    const q = searchQuery.toLowerCase().trim()
    const nameToMatch = (s.studentName || `${s.first_name || ''} ${s.last_name || ''}`).toLowerCase()
    const rollNo = (s.roll_no || '').toLowerCase()
    const matchesSearch = !q || nameToMatch.includes(q) || rollNo.includes(q)
    const matchesGender = genderFilter === 'All' || (s.gender || '').toLowerCase() === genderFilter.toLowerCase()
    return matchesSearch && matchesGender
  })

  // Pagination Math
  const totalPages = Math.ceil(filteredStudents.length / studentsPerPage) || 1
  const safeCurrentPage = Math.min(currentPage, totalPages)
  const indexOfLastStudent = safeCurrentPage * studentsPerPage
  const indexOfFirstStudent = indexOfLastStudent - studentsPerPage
  const currentStudents = filteredStudents.slice(indexOfFirstStudent, indexOfLastStudent)

  // Overall Stats Displayed in KPI Cards
  const displayTotal = selectedClass ? selectedClass.total_students : overviewTotalStudents
  const displayActive = selectedClass ? selectedClass.active_students : overviewActiveStudents
  const displayInactive = selectedClass ? selectedClass.inactive_students : overviewInactiveStudents

  // Helper check if parent info card has valid data
  const hasValidInfo = (info?: ParentInfo): boolean => {
    if (!info || !info.name) return false
    const n = info.name.trim().toLowerCase()
    return n !== '' && n !== 'n/a' && n !== 'none'
  }

  return (
    <div className="manage-users-container">
      {/* 3 KPI Metric Cards (Equal Width) */}
      <div className="stats-cards-container equal-width-cards">
        <div className="stat-card">
          <div className="stat-card-icon-wrapper primary">
            <Users className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Total Students</span>
            <span className="stat-card-value">{displayTotal}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon-wrapper success">
            <CalendarCheck className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Active Students</span>
            <span className="stat-card-value">{displayActive}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon-wrapper danger">
            <UserMinus className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Inactive Students</span>
            <span className="stat-card-value">{displayInactive}</span>
          </div>
        </div>
      </div>

      {/* RENDER VIEW HIERARCHY: Level 1 (Classes Overview) vs Level 2 (Student Roster) */}
      {selectedClass ? (
        /* LEVEL 2: STUDENTS ROSTER FOR SELECTED CLASS */
        <div className="inside-table-container">
          <div className="inside-table-header">
            <button className="back-to-classes-btn" onClick={() => { setSelectedClass(null); setCurrentPage(1); }}>
              <ArrowLeft size={16} /> Back to Classes Overview
            </button>

            <div className="inside-header-meta">
              <h2 className="inside-class-name" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {selectedClass.name} Student Roster
                {selectedClass.isClassTeacher && (
                  <span style={{ background: '#5F3568', color: '#fff', fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '10px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <Crown size={12} /> Class Teacher
                  </span>
                )}
              </h2>
              <div className="inside-badge-group">
                <span className="meta-badge purple">
                  <Calendar size={13} /> {selectedClass.academic_year_title || '2025 - 2026'}
                </span>
                <span className="meta-badge green">
                  <Users size={13} /> {filteredStudents.length} Enrolled Students
                </span>
              </div>
            </div>
          </div>

          {/* Search & Gender Filter Toolbar */}
          <div className="academic-actions-bar" style={{ margin: '16px 0 20px', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '280px' }}>
              <div className="search-box-wrapper" style={{ flex: 1, maxWidth: '100%' }}>
                <Search size={18} className="search-icon" />
                <input 
                  type="text" 
                  className="academic-search-input" 
                  placeholder="Search student by name or roll no..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                  style={{ width: '100%' }}
                />
              </div>
            </div>

            <div className="academic-filter-wrapper">
              <Filter size={16} className="filter-icon" />
              <select 
                value={genderFilter}
                onChange={(e) => { setGenderFilter(e.target.value); setCurrentPage(1); }}
                className="academic-filter-select"
              >
                <option value="All">All Genders</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
          </div>

          {/* Students Table */}
          <div className="users-table-wrapper">
            {rosterLoading ? (
              <div style={{ textAlign: 'center', padding: '48px', color: '#64748b' }}>
                <Loader2 size={32} style={{ animation: 'spin 1s linear infinite', color: '#5F3568', marginBottom: '12px' }} />
                <p>Loading class student roster...</p>
              </div>
            ) : (
              <table className="users-table">
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left' }}>Student Name</th>
                    <th style={{ textAlign: 'left' }}>Roll No / ID</th>
                    <th style={{ textAlign: 'left' }}>Gender & DOB</th>
                    <th style={{ textAlign: 'left' }}>Parent Contact</th>
                    <th style={{ textAlign: 'center', width: '100px' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {currentStudents.length > 0 ? (
                    currentStudents.map(student => (
                      <tr 
                        key={student.id} 
                        className="clickable-class-row" 
                        onClick={() => handleStudentClick(student)}
                        title="Click to view student details"
                      >
                        <td style={{ textAlign: 'left' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div className="user-avatar-placeholder" style={{ backgroundColor: '#5F3568', color: '#fff', width: '34px', height: '34px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '13.5px' }}>
                              {student.studentName ? student.studentName.charAt(0) : 'S'}
                            </div>
                            <span className="user-name" style={{ fontWeight: 600, color: '#1e293b', fontSize: '14px' }}>
                              {student.studentName}
                            </span>
                          </div>
                        </td>
                        <td style={{ textAlign: 'left', fontWeight: 600, color: '#475569' }}>
                          {student.roll_no}
                        </td>
                        <td style={{ textAlign: 'left' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <span style={{ fontSize: '13.5px', color: '#334155', fontWeight: 500 }}>{student.gender}</span>
                            <span style={{ fontSize: '12px', color: '#64748b' }}>DOB: {student.date_of_birth || 'N/A'}</span>
                          </div>
                        </td>
                        <td style={{ textAlign: 'left' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <span style={{ fontSize: '13.5px', color: '#1e293b', fontWeight: 600 }}>{student.parent_name}</span>
                            <span style={{ fontSize: '12px', color: '#5F3568', fontWeight: 500 }}>{student.parent_phone}</span>
                          </div>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <span className={`assignments-status-pill ${student.is_active ? 'active' : 'inactive'}`} style={{
                            padding: '4px 10px',
                            borderRadius: '12px',
                            fontSize: '11.5px',
                            fontWeight: 600,
                            background: student.is_active ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                            color: student.is_active ? '#10b981' : '#ef4444'
                          }}>
                            {student.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: '36px', color: '#6b7280' }}>
                        No students found matching your criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination */}
          {!rosterLoading && filteredStudents.length > 0 && (
            <div className="users-pagination" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '20px', padding: '12px 16px', background: '#fff', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.06)' }}>
              <div style={{ fontSize: '13.5px', color: '#64748b' }}>
                Showing {indexOfFirstStudent + 1} to {Math.min(indexOfLastStudent, filteredStudents.length)} of {filteredStudents.length} students
              </div>

              {totalPages > 1 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button 
                    disabled={safeCurrentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', background: safeCurrentPage === 1 ? '#f8fafc' : '#ffffff', cursor: safeCurrentPage === 1 ? 'not-allowed' : 'pointer', fontSize: '13px', color: '#475569' }}
                  >
                    <ChevronLeft size={16} />
                    <span>Previous</span>
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNum => (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: pageNum === safeCurrentPage ? '1px solid #5F3568' : '1px solid #e2e8f0',
                        background: pageNum === safeCurrentPage ? '#5F3568' : '#ffffff',
                        color: pageNum === safeCurrentPage ? '#ffffff' : '#475569',
                        fontWeight: pageNum === safeCurrentPage ? 600 : 400,
                        cursor: 'pointer',
                        fontSize: '13px'
                      }}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button 
                    disabled={safeCurrentPage === totalPages}
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', background: safeCurrentPage === totalPages ? '#f8fafc' : '#ffffff', cursor: safeCurrentPage === totalPages ? 'not-allowed' : 'pointer', fontSize: '13px', color: '#475569' }}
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
        /* LEVEL 1: MAIN CLASSES OVERVIEW TABLE */
        <>
          <div className="manage-users-header">
            <div className="manage-users-actions" style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '280px' }}>
                <div className="search-box-wrapper" style={{ flex: 1, maxWidth: '100%' }}>
                  <Search size={18} className="search-icon" />
                  <input 
                    type="text" 
                    className="academic-search-input" 
                    placeholder="Search class by name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ width: '100%' }}
                  />
                </div>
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
            {overviewLoading ? (
              <div style={{ textAlign: 'center', padding: '48px', color: '#64748b' }}>
                <Loader2 size={32} style={{ animation: 'spin 1s linear infinite', color: '#5F3568', marginBottom: '12px' }} />
                <p>Loading students overview...</p>
              </div>
            ) : error ? (
              <div style={{ textAlign: 'center', padding: '36px', color: '#ef4444' }}>
                <p>{error}</p>
                <button 
                  onClick={loadOverview}
                  style={{ marginTop: '12px', padding: '8px 16px', borderRadius: '6px', background: '#5F3568', color: '#fff', border: 'none', cursor: 'pointer' }}
                >
                  Retry
                </button>
              </div>
            ) : (
              <table className="users-table">
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left' }}>Class Name</th>
                    {academicYearFilter === 'All' && <th style={{ textAlign: 'left' }}>Academic Year</th>}
                    <th style={{ textAlign: 'center' }}>Total Enrolled</th>
                    <th style={{ textAlign: 'center' }}>Active Students</th>
                    <th style={{ textAlign: 'center' }}>Inactive Students</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOverviewClasses.length > 0 ? (
                    filteredOverviewClasses.map(cls => (
                      <tr 
                        key={cls.id} 
                        className="clickable-class-row" 
                        onClick={() => handleClassClick(cls)}
                        title="Click to view student roster"
                        style={cls.isClassTeacher ? {
                          backgroundColor: 'rgba(95, 53, 104, 0.06)',
                          borderLeft: '4px solid #5F3568'
                        } : {}}
                      >
                        <td style={{ textAlign: 'left' }}>
                          <div className="user-cell" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span className="user-name class-link-text" style={{ fontWeight: cls.isClassTeacher ? 700 : 600 }}>{cls.name}</span>
                            {cls.isClassTeacher && (
                              <span style={{ background: '#5F3568', color: '#fff', fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '10px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                <Crown size={12} /> Class Teacher
                              </span>
                            )}
                          </div>
                        </td>
                        {academicYearFilter === 'All' && (
                          <td style={{ textAlign: 'left' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', color: '#475569' }}>
                              <Calendar size={14} style={{ color: '#5F3568' }} />
                              <span>{cls.academic_year_title || '2025 - 2026'}</span>
                            </div>
                          </td>
                        )}
                        <td style={{ textAlign: 'center' }}>
                          <span style={{ fontWeight: 600, color: '#1e293b' }}>{cls.total_students} Students</span>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <span style={{ fontWeight: 600, color: '#10b981' }}>{cls.active_students}</span>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <span style={{ fontWeight: 600, color: '#ef4444' }}>{cls.inactive_students}</span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button 
                            className="table-search-btn" 
                            style={{ padding: '6px 14px', backgroundColor: '#5F3568', color: '#ffffff', border: 'none', fontWeight: 600, fontSize: '12.5px', borderRadius: '6px', cursor: 'pointer' }}
                            onClick={(e) => {
                              e.stopPropagation()
                              handleClassClick(cls)
                            }}
                          >
                            View Students
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={academicYearFilter === 'All' ? 6 : 5} style={{ textAlign: 'center', padding: '36px', color: '#6b7280' }}>
                        No class student records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {/* STUDENT PROFILE VIEW MODAL */}
      {viewingStudent && (
        <div className="layout-modal-overlay" onClick={() => setViewingStudent(null)}>
          <div className="layout-modal-card teacher-modal-card" onClick={e => e.stopPropagation()} style={{ maxWidth: '750px' }}>
            <div className="layout-modal-header">
              <div className="modal-header-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Users size={20} className="header-icon" style={{ color: '#5F3568' }} />
                <h3 style={{ margin: 0 }}>Student Profile Details</h3>
              </div>
              <button className="layout-modal-close" onClick={() => setViewingStudent(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="layout-modal-body" style={{ maxHeight: '76vh', overflowY: 'auto', padding: '24px' }}>
              {modalLoading ? (
                <div style={{ textAlign: 'center', padding: '48px', color: '#64748b' }}>
                  <Loader2 size={32} style={{ animation: 'spin 1s linear infinite', color: '#5F3568', marginBottom: '12px' }} />
                  <p>Loading student profile details...</p>
                </div>
              ) : (
                <div className="teacher-modal-grid">
                  {/* Left Column: Student Information */}
                  <div className="teacher-modal-left-col">
                    <h4 className="section-subtitle" style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px', color: '#5F3568', borderBottom: '2px solid #5F3568', paddingBottom: '8px' }}>
                      <User size={16} /> Personal & Academic Info
                    </h4>

                    <div className="view-detail-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px', background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                        <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Full Name:</span>
                        <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '14px' }}>{viewingStudent.studentName}</span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                        <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Roll / ID No:</span>
                        <span style={{ fontWeight: 700, color: '#5F3568', background: 'rgba(95,53,104,0.1)', padding: '2px 8px', borderRadius: '4px', fontSize: '13px' }}>{viewingStudent.roll_no}</span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                        <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Gender:</span>
                        <span style={{ textTransform: 'capitalize', fontWeight: 600, color: '#334155', fontSize: '13px' }}>{viewingStudent.gender}</span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                        <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Date of Birth:</span>
                        <span style={{ fontWeight: 600, color: '#334155', fontSize: '13px' }}>{viewingStudent.date_of_birth || 'N/A'}</span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                        <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Class:</span>
                        <span style={{ fontWeight: 600, color: '#334155', fontSize: '13px' }}>{viewingStudent.class_name}</span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                        <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Academic Year:</span>
                        <span style={{ fontWeight: 600, color: '#334155', fontSize: '13px' }}>{viewingStudent.academic_year_title}</span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Account Status:</span>
                        <span className={`status-badge ${viewingStudent.is_active ? 'active' : 'inactive'}`} style={{
                          padding: '3px 10px',
                          borderRadius: '12px',
                          fontSize: '12px',
                          fontWeight: 600,
                          background: viewingStudent.is_active ? '#dcfce7' : '#fee2e2',
                          color: viewingStudent.is_active ? '#15803d' : '#b91c1c'
                        }}>
                          {viewingStudent.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Parent & Guardian Details */}
                  <div className="teacher-modal-right-col">
                    <h4 className="section-subtitle" style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px', color: '#5F3568', borderBottom: '2px solid #5F3568', paddingBottom: '8px' }}>
                      <Users size={16} /> Parent & Guardian Information
                    </h4>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      {/* Father Info Card */}
                      {hasValidInfo(viewingStudent.father) && (
                        <div style={{ background: '#ffffff', padding: '14px', borderRadius: '8px', border: '1px solid #cbd5e1', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                          <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '14px', marginBottom: '8px' }}>
                            Father: {viewingStudent.father!.name}
                          </div>
                          <div style={{ fontSize: '13px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <div><strong>Phone:</strong> {viewingStudent.father!.phone_number || 'N/A'}</div>
                            <div><strong>Email:</strong> {viewingStudent.father!.email || 'N/A'}</div>
                          </div>
                        </div>
                      )}

                      {/* Mother Info Card */}
                      {hasValidInfo(viewingStudent.mother) && (
                        <div style={{ background: '#ffffff', padding: '14px', borderRadius: '8px', border: '1px solid #cbd5e1', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                          <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '14px', marginBottom: '8px' }}>
                            Mother: {viewingStudent.mother!.name}
                          </div>
                          <div style={{ fontSize: '13px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <div><strong>Phone:</strong> {viewingStudent.mother!.phone_number || 'N/A'}</div>
                            <div><strong>Email:</strong> {viewingStudent.mother!.email || 'N/A'}</div>
                          </div>
                        </div>
                      )}

                      {/* Guardian Info Card */}
                      {hasValidInfo(viewingStudent.guardian) && (
                        <div style={{ background: '#ffffff', padding: '14px', borderRadius: '8px', border: '1px solid #cbd5e1', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                          <div style={{ fontWeight: 700, color: '#5F3568', fontSize: '14px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <ShieldCheck size={16} /> Guardian: {viewingStudent.guardian!.name}
                          </div>
                          <div style={{ fontSize: '13px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <div><strong>Phone:</strong> {viewingStudent.guardian!.phone_number || 'N/A'}</div>
                            <div><strong>Email:</strong> {viewingStudent.guardian!.email || 'N/A'}</div>
                          </div>
                        </div>
                      )}

                      {/* Primary Parent / Guardian Fallback Card */}
                      {!hasValidInfo(viewingStudent.father) && !hasValidInfo(viewingStudent.mother) && !hasValidInfo(viewingStudent.guardian) && viewingStudent.parent_name && viewingStudent.parent_name !== 'N/A' && (
                        <div style={{ background: '#ffffff', padding: '14px', borderRadius: '8px', border: '1px solid #cbd5e1', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                          <div style={{ fontWeight: 700, color: '#5F3568', fontSize: '14px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <ShieldCheck size={16} /> Primary Parent / Guardian: {viewingStudent.parent_name}
                          </div>
                          <div style={{ fontSize: '13px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <div><strong>Phone:</strong> {viewingStudent.parent_phone || 'N/A'}</div>
                            <div><strong>Email:</strong> {viewingStudent.parent_email || 'N/A'}</div>
                          </div>
                        </div>
                      )}

                      {/* No Contact Info Fallback */}
                      {!hasValidInfo(viewingStudent.father) && !hasValidInfo(viewingStudent.mother) && !hasValidInfo(viewingStudent.guardian) && (!viewingStudent.parent_name || viewingStudent.parent_name === 'N/A') && (
                        <div style={{ padding: '24px', textAlign: 'center', background: '#f8fafc', borderRadius: '8px', color: '#94a3b8', fontSize: '13.5px' }}>
                          No parent or guardian details recorded for this student.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="layout-modal-footer">
              <button className="modal-cancel-btn" onClick={() => setViewingStudent(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
