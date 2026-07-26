import React, { useState, useRef, useEffect } from 'react'
import { 
  Search, 
  Plus, 
  Edit2, 
  X, 
  AlertTriangle, 
  BookOpen, 
  Layers, 
  Check, 
  ChevronDown,
  Calendar,
  Users,
  Filter,
  UserCheck,
  ArrowLeft,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import { getAllAcademicYears } from '../../utils/academicYear'
import { getAllSubjects, getAllClasses, createClass, updateClass, deleteClass, createSubject } from '../../utils/classesAndSubjects'
import { getAllTeachers } from '../../utils/teacher'
import { getAllStudents } from '../../utils/student'
import '../../styles/admin/ManageUsers.css'
import '../../styles/admin/Classes.css'

// Parse LocalDateTime from backend — handles both array [2025,6,1,0,0,0] and ISO string "2025-06-01T00:00:00"
const parseLocalDateTimeField = (val: any): string => {
  if (!val) return ''
  if (Array.isArray(val) && val.length >= 3) {
    const [year, month, day] = val
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  }
  if (typeof val === 'string') return val.split('T')[0]
  return ''
}


export interface SectionSubjectGroup {
  section_name: string
  class_teacher?: string
  subjects: string[]
  student_count?: number
}

export interface ClassData {
  id: string | number
  name: string
  academic_year_id: number
  academic_year_title: string
  is_same: boolean
  section_names: string[]
  subjects: string[]
  sections: SectionSubjectGroup[]
  studentCount?: number
}

export interface TeacherOption {
  id: string
  name: string
  email: string
  academic_year_id?: number
}

export interface StudentRecord {
  id: string
  name: string
  regNo: string
  gender: 'Male' | 'Female'
  dateOfBirth: string
}


// Custom Multi-Select Dropdown for Subjects
interface SubjectCheckboxDropdownProps {
  availableSubjects: string[]
  selectedSubjects: string[]
  onChange: (subjects: string[]) => void
  onAddCustomSubject: (newSubject: string) => void
  placeholder?: string
}

function SubjectCheckboxDropdown({ 
  availableSubjects, 
  selectedSubjects, 
  onChange, 
  onAddCustomSubject,
  placeholder = 'Select subjects...' 
}: SubjectCheckboxDropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [subjectSearch, setSubjectSearch] = useState('')
  const [customInput, setCustomInput] = useState('')
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const toggleSubject = (sub: string) => {
    if (selectedSubjects.includes(sub)) {
      onChange(selectedSubjects.filter(s => s !== sub))
    } else {
      onChange([...selectedSubjects, sub])
    }
  }

  const handleAddCustom = (e: React.FormEvent | React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const trimmed = customInput.trim()
    if (trimmed) {
      onAddCustomSubject(trimmed)
      if (!selectedSubjects.includes(trimmed)) {
        onChange([...selectedSubjects, trimmed])
      }
      setCustomInput('')
    }
  }

  const filtered = Array.from(new Set(availableSubjects)).filter(s => 
    s.toLowerCase().includes(subjectSearch.toLowerCase())
  )

  return (
    <div className="subject-dropdown-wrapper" ref={dropdownRef}>
      <button 
        type="button" 
        className={`subject-dropdown-trigger ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="trigger-text">
          {selectedSubjects.length > 0 
            ? `${selectedSubjects.length} Subject${selectedSubjects.length > 1 ? 's' : ''} Selected`
            : placeholder}
        </span>
        <ChevronDown size={16} className={`trigger-arrow ${isOpen ? 'open' : ''}`} />
      </button>

      {isOpen && (
        <div className="subject-dropdown-menu">
          <div className="dropdown-search-box">
            <Search size={14} className="search-icon" />
            <input 
              type="text" 
              placeholder="Search subjects..." 
              value={subjectSearch}
              onChange={(e) => setSubjectSearch(e.target.value)}
              className="dropdown-search-input"
            />
          </div>

          <div className="dropdown-options-list">
            {filtered.length > 0 ? (
              filtered.map((subject, idx) => {
                const isChecked = selectedSubjects.includes(subject)
                return (
                  <label key={`${subject}-${idx}`} className={`subject-checkbox-item ${isChecked ? 'checked' : ''}`}>
                    <input 
                      type="checkbox" 
                      checked={isChecked} 
                      onChange={() => toggleSubject(subject)}
                    />
                    <span className="checkbox-custom">
                      {isChecked && <Check size={12} />}
                    </span>
                    <span className="subject-item-name">{subject}</span>
                  </label>
                )
              })
            ) : (
              <div className="no-options-msg">No matching subjects found</div>
            )}
          </div>

          <div className="dropdown-custom-add" onClick={(e) => e.stopPropagation()}>
            <input 
              type="text" 
              placeholder="+ Add new subject..." 
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  e.stopPropagation()
                  handleAddCustom(e)
                }
              }}
              className="custom-subject-input"
            />
            <button 
              type="button" 
              onClick={handleAddCustom} 
              className="custom-add-btn" 
              disabled={!customInput.trim()}
            >
              Add
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// Single Selection Dropdown for Class Teacher
interface TeacherSingleDropdownProps {
  availableTeachers: TeacherOption[]
  selectedTeacher: string
  onChange: (teacherName: string) => void
  placeholder?: string
}

function TeacherSingleDropdown({
  availableTeachers,
  selectedTeacher,
  onChange,
  placeholder = 'Select Class Teacher (Optional)...'
}: TeacherSingleDropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const selectTeacher = (name: string) => {
    if (selectedTeacher === name) {
      onChange('') // Deselect
    } else {
      onChange(name) // Single Select
    }
    setIsOpen(false)
  }

  const filtered = availableTeachers.filter(t =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="subject-dropdown-wrapper" ref={dropdownRef}>
      <button
        type="button"
        className={`subject-dropdown-trigger ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="trigger-text">
          {selectedTeacher ? selectedTeacher : placeholder}
        </span>
        <ChevronDown size={16} className={`trigger-arrow ${isOpen ? 'open' : ''}`} />
      </button>

      {isOpen && (
        <div className="subject-dropdown-menu">
          <div className="dropdown-search-box">
            <Search size={14} className="search-icon" />
            <input
              type="text"
              placeholder="Search teacher by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="dropdown-search-input"
            />
          </div>

          <div className="dropdown-options-list">
            <div 
              className={`subject-checkbox-item ${!selectedTeacher ? 'checked' : ''}`}
              onClick={() => selectTeacher('')}
              style={{ fontStyle: 'italic', color: '#64748b' }}
            >
              <span className="teacher-item-name">-- None (No Class Teacher) --</span>
            </div>

            {filtered.length > 0 ? (
              filtered.map(teacher => {
                const isSelected = selectedTeacher === teacher.name
                return (
                  <div
                    key={teacher.id}
                    className={`subject-checkbox-item ${isSelected ? 'checked' : ''}`}
                    onClick={() => selectTeacher(teacher.name)}
                  >
                    <span className="checkbox-custom" style={{ borderRadius: '50%' }}>
                      {isSelected && <Check size={12} />}
                    </span>
                    <div className="teacher-item-details">
                      <span className="teacher-item-name">{teacher.name}</span>
                      <span className="teacher-item-email">{teacher.email}</span>
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="no-options-msg">No teachers found</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default function ManageClasses() {
  const [classes, setClasses] = useState<ClassData[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [academicYearFilter, setAcademicYearFilter] = useState<string>('All')
  
  // API Data state
  const [academicYearsList, setAcademicYearsList] = useState<{ id: number; title: string }[]>([])
  const [availableSubjects, setAvailableSubjects] = useState<string[]>([])
  const [allDbStudents, setAllDbStudents] = useState<any[]>([])
  
  // Navigation states for inside tables
  const [selectedClassDetail, setSelectedClassDetail] = useState<ClassData | null>(null)
  const [studentSearchQuery, setStudentSearchQuery] = useState('')
  const [currentStudentPage, setCurrentStudentPage] = useState(1)

  // Modals state
  const [showModal, setShowModal] = useState(false)
  const [editingClass, setEditingClass] = useState<ClassData | null>(null)
  const [deletingClass, setDeletingClass] = useState<ClassData | null>(null)
  // Form State
  const [className, setClassName] = useState('')
  const [academicYearId, setAcademicYearId] = useState<number | ''>('')
  const [noSectionTeacher, setNoSectionTeacher] = useState<string>('')
  const [globalSubjects, setGlobalSubjects] = useState<string[]>([])
  const [formError, setFormError] = useState('')
  const [teachersList, setTeachersList] = useState<TeacherOption[]>([])

  // Fetch Classes, Academic Years & Subjects exclusively from database API
  const fetchData = async () => {
    try {
      setLoading(true)
      
      // 1. Fetch Academic Years from Database
      const ayRes = await getAllAcademicYears()
      const ayData = ayRes.data || ayRes.message || ayRes
      if (Array.isArray(ayData)) {
        const mappedAy = ayData.map((ay: any) => {
          const fromDate = parseLocalDateTimeField(ay.from_timestamp)
          const toDate = parseLocalDateTimeField(ay.to_timestamp)
          const startYear = fromDate ? new Date(fromDate).getFullYear() : ''
          const endYear = toDate ? new Date(toDate).getFullYear() : ''
          const title = (startYear && endYear) ? `${startYear} - ${endYear}` : `AY ${ay.id}`
          return { id: Number(ay.id), title }
        })
        setAcademicYearsList(mappedAy)
      }

      // 2. Fetch Teachers from Database
      try {
        const teachRes = await getAllTeachers()
        const teachData = teachRes.data || teachRes.message || teachRes
        if (Array.isArray(teachData)) {
          const mappedTeach: TeacherOption[] = teachData.map((t: any) => ({
            id: String(t.teacher_id || t.user_id || t.id),
            name: `${t.first_name || ''} ${t.last_name || ''}`.trim() || t.teacher_name || 'Teacher',
            email: t.email || '',
            academic_year_id: t.academic_year_id ? Number(t.academic_year_id) : undefined
          }))
          setTeachersList(mappedTeach)
        }
      } catch (e) {
        console.error('Error fetching teachers for ManageClasses:', e)
      }

      // 3. Fetch Subjects from Database
      const subRes = await getAllSubjects()
      const subData = subRes.data || subRes.message || subRes
      if (Array.isArray(subData)) {
        const subNames: string[] = Array.from(
          new Set(
            subData
              .map((s: any) => (typeof s === 'string' ? s : (s.name || s.subject_name || '')).trim())
              .filter(Boolean)
          )
        )
        setAvailableSubjects(subNames)
      }

      // 4. Fetch Students from Database to compute accurate total student count per class
      let allStudentsList: any[] = []
      try {
        const stuRes = await getAllStudents()
        const stuData = stuRes.students || stuRes.data || stuRes
        if (Array.isArray(stuData)) {
          allStudentsList = stuData
          setAllDbStudents(stuData)
        }
      } catch (e) {
        console.error('Failed to fetch students for class student counts:', e)
      }

      // 5. Fetch Classes from Database
      const clsRes = await getAllClasses()
      const clsData = clsRes.data || clsRes.message || clsRes
      if (Array.isArray(clsData)) {
        const mappedClasses: ClassData[] = clsData.map((item: any) => {
          const fromDate = parseLocalDateTimeField(item.academic_year_from)
          const toDate = parseLocalDateTimeField(item.academic_year_to)
          const ayFrom = fromDate ? new Date(fromDate).getFullYear() : ''
          const ayTo = toDate ? new Date(toDate).getFullYear() : ''
          const ayTitle = (ayFrom && ayTo) ? `${ayFrom} - ${ayTo}` : ''

          const teacherName = item.class_teacher_name || ''
          const subs: string[] = Array.isArray(item.subjects)
            ? Array.from(new Set(item.subjects.map((s: any) => String(s).trim()).filter(Boolean)))
            : []

          const countForClass = allStudentsList.filter((s: any) => Number(s.school_class_id) === Number(item.id)).length

          const parsedAyId = Number(item.academic_year_id || item.academicYearId || item.academic_year?.id || 1)

          return {
            id: item.id,
            name: item.name || `Class ${item.id}`,
            academic_year_id: parsedAyId,
            academic_year_title: ayTitle || '2025 - 2026',
            is_same: true,
            section_names: ['General'],
            subjects: subs,
            sections: [
              {
                section_name: 'General',
                class_teacher: teacherName,
                subjects: subs,
                student_count: countForClass
              }
            ],
            studentCount: countForClass
          }
        })
        setClasses(mappedClasses)
      }
    } catch (err) {
      console.error('Error fetching database records for ManageClasses:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleOpenAddModal = () => {
    setEditingClass(null)
    setClassName('')
    setAcademicYearId('')
    setNoSectionTeacher('')
    setGlobalSubjects([])
    setFormError('')
    setShowModal(true)
  }

  const handleEditClick = (cls: ClassData, e: React.MouseEvent) => {
    e.stopPropagation()
    setEditingClass(cls)
    setClassName(cls.name)
    setAcademicYearId(Number(cls.academic_year_id))
    setNoSectionTeacher(cls.sections[0]?.class_teacher || '')
    setGlobalSubjects(Array.from(new Set(cls.subjects || [])))
    setFormError('')
    setShowModal(true)
  }



  const confirmDelete = async () => {
    if (deletingClass) {
      try {
        await deleteClass(deletingClass.id)
        if (selectedClassDetail?.id === deletingClass.id) {
          setSelectedClassDetail(null)
        }
        await fetchData()
      } catch (err) {
        console.error('Error deleting class from database:', err)
        setClasses(classes.filter(c => c.id !== deletingClass.id))
      } finally {
        setDeletingClass(null)
      }
    }
  }

  const handleAddCustomSubject = async (newSub: string) => {
    const trimmed = newSub.trim()
    if (!trimmed) return
    try {
      await createSubject({ subject_name: trimmed })
      const subRes = await getAllSubjects()
      const subData = subRes.data || subRes.message || subRes
      if (Array.isArray(subData)) {
        const subNames: string[] = Array.from(
          new Set(
            subData
              .map((s: any) => (typeof s === 'string' ? s : (s.name || s.subject_name || '')).trim())
              .filter(Boolean)
          )
        )
        setAvailableSubjects(subNames)
      } else {
        setAvailableSubjects(prev => Array.from(new Set([...prev, trimmed])))
      }
    } catch (err) {
      console.error('Error saving subject to database:', err)
      setAvailableSubjects(prev => Array.from(new Set([...prev, trimmed])))
    }

    setGlobalSubjects(prev => Array.from(new Set([...prev, trimmed])))
  }

  const handleSaveClass = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!academicYearId) {
      setFormError('Please select an Academic Year.')
      return
    }

    if (!className.trim()) {
      setFormError('Please enter a Class Name.')
      return
    }

    if (globalSubjects.length === 0) {
      setFormError('Please select at least one subject.')
      return
    }

    const selectedAY = academicYearsList.find(ay => ay.id === Number(academicYearId))
    const selectedTeacherObj = teachersList.find(t => t.name === noSectionTeacher || String(t.id) === String(noSectionTeacher))
    const classTeacherId = selectedTeacherObj ? Number(selectedTeacherObj.id) : null

    const payload = {
      name: className.trim(),
      academic_year_id: selectedAY ? selectedAY.id : Number(academicYearId),
      is_same: true,
      has_sections: false,
      subjects: globalSubjects,
      teacher_id: classTeacherId,
      class_teacher_id: classTeacherId
    }

    try {
      if (editingClass) {
        await updateClass(editingClass.id, payload)
        await fetchData()
      } else {
        await createClass(payload)
        await fetchData()
      }
      setShowModal(false)
    } catch (err: any) {
      console.error('Error saving class to database:', err)
      setFormError(err?.message || 'Failed to save class in database.')
    }
  }

  // Remove tag from global subjects
  const removeGlobalSubject = (sub: string) => {
    setGlobalSubjects(globalSubjects.filter(s => s !== sub))
  }

  // Filtered Teachers for Add/Edit Class Modal based on selected Academic Year in the modal
  const filteredTeachersForClassModal = teachersList.filter(t => {
    if (!academicYearId) return true
    return t.academic_year_id ? Number(t.academic_year_id) === Number(academicYearId) : true
  })

  // Filtered List based on Search & Academic Year Dropdown
  const filteredClasses = classes.filter(c => {
    const q = searchQuery.toLowerCase()
    const teacherName = (c.sections[0]?.class_teacher || '').toLowerCase()
    const matchesSearch = c.name.toLowerCase().includes(q) || teacherName.includes(q)
    const selectedAYObj = academicYearsList.find(a => String(a.id) === String(academicYearFilter))
    const matchesAY = 
      academicYearFilter === 'All' || 
      String(c.academic_year_id) === String(academicYearFilter) ||
      (selectedAYObj && c.academic_year_title && c.academic_year_title.trim() === selectedAYObj.title.trim())

    return matchesSearch && matchesAY
  })

  // Filtered Students for the selected section
  const sectionStudents = allDbStudents.filter(s => {
    if (!selectedClassDetail) return false
    return Number(s.school_class_id) === Number(selectedClassDetail.id)
  })

  const filteredStudents = sectionStudents.filter(s => {
    const q = studentSearchQuery.toLowerCase().trim()
    const fullName = `${s.first_name || ''} ${s.last_name || ''}`.toLowerCase()
    const rollNo = (s.roll_no || s.id_no || '').toLowerCase()
    return !q || fullName.includes(q) || rollNo.includes(q)
  })

  const studentsPerPage = 7
  const totalStudentPages = Math.ceil(filteredStudents.length / studentsPerPage) || 1
  const safeCurrentStudentPage = Math.min(currentStudentPage, totalStudentPages)
  const indexOfLastStudent = safeCurrentStudentPage * studentsPerPage
  const indexOfFirstStudent = indexOfLastStudent - studentsPerPage
  const currentStudents = filteredStudents.slice(indexOfFirstStudent, indexOfLastStudent)

  const classesForSelectedAY = classes.filter(c => {
    const selectedAYObj = academicYearsList.find(a => String(a.id) === String(academicYearFilter))
    return (
      academicYearFilter === 'All' || 
      String(c.academic_year_id) === String(academicYearFilter) ||
      (selectedAYObj && c.academic_year_title && c.academic_year_title.trim() === selectedAYObj.title.trim())
    )
  })

  const totalClasses = classesForSelectedAY.length
  const totalSubjects = academicYearFilter === 'All'
    ? availableSubjects.length
    : Array.from(new Set(classesForSelectedAY.flatMap(cls => cls.subjects || []))).length
  const totalStudents = classesForSelectedAY.reduce((acc, cls) => acc + (cls.studentCount || (cls.sections[0]?.student_count || 0)), 0)

  return (
    <div className="manage-users-container">
      {/* 3 KPI Cards */}
      <div className="stats-cards-container">
        <div className="stat-card total-classes-card">
          <div className="stat-card-left" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div className="stat-card-icon-wrapper primary">
              <Layers className="stat-card-icon" />
            </div>
            <div className="stat-card-content">
              <span className="stat-card-title">Total Classes</span>
              <span className="stat-card-value">{totalClasses}</span>
            </div>
          </div>
          <button type="button" className="add-user-btn inline-add-class-btn" onClick={handleOpenAddModal} style={{ whiteSpace: 'nowrap' }}>
            <Plus size={15} />
            <span>Add New Class</span>
          </button>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon-wrapper success">
            <BookOpen className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Total Subjects</span>
            <span className="stat-card-value">{totalSubjects}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon-wrapper danger">
            <Users className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Total Number of Students</span>
            <span className="stat-card-value">{totalStudents}</span>
          </div>
        </div>
      </div>

      {/* RENDER VIEW HIERARCHY: Level 1 (Classes Table) -> Level 2 (Students Table) */}
      {selectedClassDetail ? (
        /* LEVEL 2: ENROLLED STUDENTS LIST FOR SELECTED CLASS */
        <div className="inside-table-container">
          <div className="inside-table-header">
            <button className="back-to-classes-btn" onClick={() => { setSelectedClassDetail(null); setCurrentStudentPage(1); }}>
              <ArrowLeft size={16} /> Back to Classes
            </button>

            <div className="inside-header-meta">
              <h2 className="inside-class-name">
                {selectedClassDetail.name} Students
              </h2>
              <div className="inside-badge-group">
                <span className="meta-badge purple">
                  <Calendar size={13} /> {selectedClassDetail.academic_year_title || '2025 - 2026'}
                </span>
                <span className="meta-badge purple">
                  <UserCheck size={13} /> Class Teacher: {selectedClassDetail.sections[0]?.class_teacher || 'Unassigned'}
                </span>
                <span className="meta-badge green">
                  <Users size={13} /> {filteredStudents.length} Enrolled Students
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
                placeholder="Search students by name or reg no..."
                value={studentSearchQuery}
                onChange={(e) => { setStudentSearchQuery(e.target.value); setCurrentStudentPage(1); }}
              />
            </div>
          </div>

          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Reg No</th>
                  <th>Student Name</th>
                  <th>Gender</th>
                  <th>Date of Birth</th>
                </tr>
              </thead>
              <tbody>
                {currentStudents.length > 0 ? (
                  currentStudents.map((student, idx) => (
                    <tr key={student.id || idx}>
                      <td><span className="reg-no-badge">{student.roll_no || student.id_no || `STU-${student.id}`}</span></td>
                      <td><span className="user-name">{`${student.first_name || ''} ${student.last_name || ''}`}</span></td>
                      <td>{student.gender ? (student.gender.charAt(0).toUpperCase() + student.gender.slice(1)) : 'Male'}</td>
                      <td>{student.date_of_birth ? new Date(student.date_of_birth).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                      No students found in {selectedClassDetail.name}.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {filteredStudents.length > 0 && (
            <div className="users-pagination" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '20px', padding: '12px 16px', background: '#fff', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.06)' }}>
              <div style={{ fontSize: '13.5px', color: '#64748b' }}>
                Showing {indexOfFirstStudent + 1} to {Math.min(indexOfLastStudent, filteredStudents.length)} of {filteredStudents.length} students
              </div>

              {totalStudentPages > 1 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button 
                    disabled={safeCurrentStudentPage === 1}
                    onClick={() => setCurrentStudentPage(prev => Math.max(prev - 1, 1))}
                    style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', background: safeCurrentStudentPage === 1 ? '#f8fafc' : '#ffffff', cursor: safeCurrentStudentPage === 1 ? 'not-allowed' : 'pointer', fontSize: '13px', color: '#475569' }}
                  >
                    <ChevronLeft size={16} />
                    <span>Previous</span>
                  </button>

                  {Array.from({ length: totalStudentPages }, (_, i) => i + 1).map(pageNum => (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentStudentPage(pageNum)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: pageNum === safeCurrentStudentPage ? '1px solid #5F3568' : '1px solid #e2e8f0',
                        background: pageNum === safeCurrentStudentPage ? '#5F3568' : '#ffffff',
                        color: pageNum === safeCurrentStudentPage ? '#ffffff' : '#475569',
                        fontWeight: pageNum === safeCurrentStudentPage ? 600 : 400,
                        cursor: 'pointer',
                        fontSize: '13px'
                      }}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button 
                    disabled={safeCurrentStudentPage === totalStudentPages}
                    onClick={() => setCurrentStudentPage(prev => Math.min(prev + 1, totalStudentPages))}
                    style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', background: safeCurrentStudentPage === totalStudentPages ? '#f8fafc' : '#ffffff', cursor: safeCurrentStudentPage === totalStudentPages ? 'not-allowed' : 'pointer', fontSize: '13px', color: '#475569' }}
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
                  <option value="All">All Academic Years</option>
                  {academicYearsList.map(ay => (
                    <option key={ay.id} value={ay.id}>{ay.title}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Class Name</th>
                  {academicYearFilter === 'All' && <th>Academic Year</th>}
                  <th>Class Teacher</th>
                  <th>Subjects Config</th>
                  <th>Total Students</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={academicYearFilter === 'All' ? 6 : 5} style={{ textAlign: 'center', padding: '36px', color: '#6b7280' }}>
                      Loading classes from database...
                    </td>
                  </tr>
                ) : filteredClasses.length > 0 ? (
                  filteredClasses.map(cls => {
                    const totalStudentsInClass = cls.studentCount || (cls.sections[0]?.student_count || 0)
                    return (
                      <tr 
                        key={cls.id} 
                        className="clickable-class-row" 
                        onClick={() => { setSelectedClassDetail(cls); setCurrentStudentPage(1); }}
                        title="Click to view enrolled students"
                      >
                        <td>
                          <div className="user-cell">
                            <span className="user-name class-link-text">{cls.name}</span>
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
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', color: '#4b5563' }}>
                            <UserCheck size={14} style={{ color: '#5F3568' }} />
                            <span>{cls.sections[0]?.class_teacher || 'Unassigned'}</span>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                            {cls.subjects.slice(0, 3).map(s => (
                              <span key={s} className="subject-pill-tag">{s}</span>
                            ))}
                            {cls.subjects.length > 3 && (
                              <span className="subject-pill-tag more">+{cls.subjects.length - 3}</span>
                            )}
                          </div>
                        </td>
                        <td>
                          <div className="total-students-cell">
                            <Users size={14} style={{ color: '#059669' }} />
                            <span>{totalStudentsInClass} Students</span>
                          </div>
                        </td>
                        <td className="text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="user-action-buttons" style={{ justifyContent: 'flex-end' }}>
                            <button className="user-action-btn edit" title="Edit Class" onClick={(e) => handleEditClick(cls, e)}>
                              <Edit2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan={academicYearFilter === 'All' ? 6 : 5} style={{ textAlign: 'center', padding: '36px', color: '#6b7280' }}>
                      No classes found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ADD / EDIT CLASS MODAL */}
      {showModal && (
        <div className="layout-modal-overlay">
          <div className="layout-modal-card class-modal-card" style={{ maxWidth: '860px' }} onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header">
              <div className="modal-header-title">
                <Layers size={20} className="header-icon" />
                <h3>{editingClass ? 'Edit Class' : 'Add New Class'}</h3>
              </div>
              <button className="layout-modal-close" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveClass}>
              <div className="layout-modal-body" style={{ maxHeight: '76vh', overflowY: 'auto' }}>
                {formError && (
                  <div className="form-error-alert" style={{ marginBottom: '16px' }}>
                    <AlertTriangle size={16} />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="class-modal-grid">
                  {/* Left Column: Details & Teacher Assignment */}
                  <div className="class-modal-left-col">
                    {/* Academic Year Dropdown */}
                    <div className="class-form-group">
                      <label className="class-form-label">Academic Year <span className="req">*</span></label>
                      <select 
                        value={academicYearId}
                        onChange={(e) => setAcademicYearId(e.target.value ? Number(e.target.value) : '')}
                        className="class-form-input"
                        required
                      >
                        <option value="">-- Select Academic Year --</option>
                        {academicYearsList.map(ay => (
                          <option key={ay.id} value={ay.id}>{ay.title}</option>
                        ))}
                      </select>
                    </div>

                    {/* Class Name */}
                    <div className="class-form-group">
                      <label className="class-form-label">Class Name <span className="req">*</span></label>
                      <input 
                        type="text" 
                        placeholder="e.g. Class A or 5th Standard"
                        value={className}
                        onChange={(e) => setClassName(e.target.value)}
                        required
                        className="class-form-input"
                      />
                    </div>

                    {/* Single Class Teacher Assignment */}
                    <div className="class-form-group" style={{ marginTop: '14px' }}>
                      <label className="class-form-label" style={{ fontWeight: 600, color: '#1e293b' }}>
                        Assign Class Teacher (Optional)
                      </label>
                      <TeacherSingleDropdown
                        availableTeachers={filteredTeachersForClassModal}
                        selectedTeacher={noSectionTeacher}
                        onChange={setNoSectionTeacher}
                        placeholder="Select Class Teacher..."
                      />
                      {noSectionTeacher && (
                        <div className="selected-pills-container" style={{ marginTop: '8px' }}>
                          <span className="selected-pill teacher-pill">
                            <UserCheck size={12} /> {noSectionTeacher}
                            <button type="button" onClick={() => setNoSectionTeacher('')} className="pill-remove-btn">
                              <X size={12} />
                            </button>
                          </span>
                        </div>
                      )}
                    </div>

                    {/* 
                      COMMENTED OUT SECTION FIELDS (PRESERVED AS INSTRUCTED):
                      1. "Does this class have sections?" toggle switch
                      2. "Is subject same for all sections?" checkbox
                      3. Section names input field
                    */}
                    {/*
                    <div className="class-form-group" style={{ marginTop: '12px' }}>
                      <label className="class-form-label">Does this class have sections?</label>
                      <input type="checkbox" checked={false} readOnly />
                    </div>
                    <div className="class-form-group">
                      <label className="class-form-label">Is subject same for all sections?</label>
                      <input type="checkbox" checked={true} readOnly />
                    </div>
                    <div className="class-form-group">
                      <label className="class-form-label">Section Names</label>
                      <input type="text" placeholder="e.g. Section A, Section B" disabled />
                    </div>
                    */}
                  </div>

                  {/* Right Column: Subject Assignment */}
                  <div className="class-modal-right-col">
                    <h4 className="section-subtitle" style={{ marginTop: 0 }}>
                      <BookOpen size={16} /> Map Subjects
                    </h4>

                    <div className="subject-mode-card">
                      <label className="class-form-label" style={{ marginBottom: '10px' }}>Select Subjects <span className="req">*</span></label>
                      <SubjectCheckboxDropdown 
                        availableSubjects={availableSubjects}
                        selectedSubjects={globalSubjects}
                        onChange={(subs) => setGlobalSubjects(subs)}
                        onAddCustomSubject={handleAddCustomSubject}
                        placeholder="Choose subjects for class..."
                      />

                      {/* Selected Badges display */}
                      {globalSubjects.length > 0 && (
                        <div className="selected-pills-container">
                          {Array.from(new Set(globalSubjects)).map((sub, idx) => (
                            <span key={`${sub}-${idx}`} className="selected-pill">
                              {sub}
                              <button type="button" onClick={() => removeGlobalSubject(sub)} className="pill-remove-btn">
                                <X size={12} />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="layout-modal-footer">
                <button type="button" className="modal-cancel-btn" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="modal-submit-btn">
                  {editingClass ? 'Update Class' : 'Create Class'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingClass && (
        <div className="layout-modal-overlay">
          <div className="delete-modal-card" onClick={e => e.stopPropagation()}>
            <div className="delete-modal-header">
              <div className="delete-icon-wrapper">
                <AlertTriangle size={24} />
              </div>
              <h3>Confirm Delete</h3>
            </div>
            <div className="delete-modal-body">
              <p>
                Are you sure you want to delete <strong>"{deletingClass.name}"</strong>?
              </p>
              <p className="delete-subtext">This action cannot be undone.</p>
            </div>
            <div className="delete-modal-footer">
              <button className="modal-cancel-btn" onClick={() => setDeletingClass(null)}>
                Cancel
              </button>
              <button className="confirm-delete-btn" onClick={confirmDelete}>
                Delete Class
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
