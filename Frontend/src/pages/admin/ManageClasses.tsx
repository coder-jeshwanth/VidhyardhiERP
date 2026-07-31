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
import { getAllAcademicYears, getCurrentAcademicYear } from '../../utils/academicYear'
import { getAllSubjects, getAllClasses, createClass, updateClass, deleteClass, createSubject, getSubjectsByClassId } from '../../utils/classesAndSubjects'
import { getAllTeachers } from '../../utils/teacher'
import { getAllStudents } from '../../utils/student'
import { authenticatedFetch } from '../../utils/apiService'
import '../../styles/admin/ManageUsers.css'
import '../../styles/admin/Classes.css'

export interface ClassSubjectDetail {
  id?: number
  class_section_subject_id?: number
  subject_id: number
  subject_name: string
  teacher_id?: number | null
  user_id?: number | null
  teacher_user_id?: number | null
  teacher_name?: string | null
  class_id?: number
  class_name?: string
  class_section_id?: number | null
  section_name?: string | null
  is_active?: boolean
}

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
  
  // Navigation states for inside tables
  const [selectedClassDetail, setSelectedClassDetail] = useState<ClassData | null>(null)
  const [classSubjectDetails, setClassSubjectDetails] = useState<ClassSubjectDetail[]>([])
  const [loadingSubjects, setLoadingSubjects] = useState(false)
  const [subjectSearchQuery, setSubjectSearchQuery] = useState('')
  const [currentSubjectPage, setCurrentSubjectPage] = useState(1)

  useEffect(() => {
    if (selectedClassDetail) {
      fetchClassSubjectDetails(selectedClassDetail.id)
    } else {
      setClassSubjectDetails([])
      setSubjectSearchQuery('')
      setCurrentSubjectPage(1)
    }
  }, [selectedClassDetail])

  const fetchClassSubjectDetails = async (classId: string | number) => {
    setLoadingSubjects(true)
    try {
      const data = await getSubjectsByClassId(classId)
      const list = data.data || data.subjects || data || []
      if (Array.isArray(list)) {
        setClassSubjectDetails(list)
      } else {
        setClassSubjectDetails([])
      }
    } catch (err) {
      console.error('Failed to fetch class subject details:', err)
      setClassSubjectDetails([])
    } finally {
      setLoadingSubjects(false)
    }
  }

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
        const mappedAy = ayData.map((ay: any, idx: number) => {
          const fromDate = parseLocalDateTimeField(ay.from_timestamp)
          const toDate = parseLocalDateTimeField(ay.to_timestamp)
          const startYear = fromDate ? new Date(fromDate).getFullYear() : ''
          const endYear = toDate ? new Date(toDate).getFullYear() : ''
          const ayId = Number(ay.academic_year_id || ay.id || (idx + 1))
          const title = (startYear && endYear) ? `${startYear} - ${endYear}` : `AY ${ayId}`
          return { id: ayId, title }
        })
        setAcademicYearsList(mappedAy)
        const currentYear = getCurrentAcademicYear(ayData)
        if (currentYear) {
          const mappedCurrent = mappedAy.find(m => m.id === Number(currentYear.academic_year_id || currentYear.id))
          if (mappedCurrent) {
            setAcademicYearFilter(String(mappedCurrent.id))
            setAcademicYearId(mappedCurrent.id)
          }
        }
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
        }
      } catch (e) {
        console.error('Failed to fetch students for class student counts:', e)
      }

      // 5. Fetch Classes from Database
      const clsRes = await getAllClasses()
      const clsData = clsRes.data || clsRes.message || clsRes
      if (Array.isArray(clsData)) {
        const mappedClasses: ClassData[] = clsData.map((item: any, idx: number) => {
          const fromDate = parseLocalDateTimeField(item.academic_year_from)
          const toDate = parseLocalDateTimeField(item.academic_year_to)
          const ayFrom = fromDate ? new Date(fromDate).getFullYear() : ''
          const ayTo = toDate ? new Date(toDate).getFullYear() : ''
          const ayTitle = (ayFrom && ayTo) ? `${ayFrom} - ${ayTo}` : ''

          const teacherName = item.class_teacher_name || ''
          const subs: string[] = Array.isArray(item.subjects)
            ? Array.from(new Set(item.subjects.map((s: any) => String(s).trim()).filter(Boolean)))
            : []

          const classId = Number(item.class_id || item.school_class_id || item.id || (idx + 1))
          const countForClass = allStudentsList.filter((s: any) => Number(s.school_class_id || s.class_id) === classId).length

          const parsedAyId = Number(item.academic_year_id || item.academicYearId || item.academic_year?.id || 1)

          return {
            id: classId,
            name: item.name || item.class_name || `Class ${classId}`,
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

  // Filtered Class Subjects for the selected class
  const filteredClassSubjects = classSubjectDetails.filter(sub => {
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
                  <UserCheck size={13} /> Class Teacher: {selectedClassDetail.sections[0]?.class_teacher || 'Unassigned'}
                </span>
                <span className="meta-badge green">
                  <BookOpen size={13} /> {classSubjectDetails.length} Total Subjects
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
            <table className="users-table">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>Subject Name</th>
                  <th style={{ textAlign: 'left' }}>Assigned Teacher</th>
                </tr>
              </thead>
              <tbody>
                {loadingSubjects ? (
                  <tr>
                    <td colSpan={2} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                      Loading subjects...
                    </td>
                  </tr>
                ) : currentClassSubjects.length > 0 ? (
                  currentClassSubjects.map((sub, idx) => (
                    <tr key={sub.class_section_subject_id || sub.id || idx}>
                      <td style={{ textAlign: 'left' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div className="user-avatar-placeholder" style={{ backgroundColor: '#5F3568', color: '#fff', width: '34px', height: '34px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '13.5px' }}>
                            {sub.subject_name ? sub.subject_name.charAt(0) : 'S'}
                          </div>
                          <span className="user-name" style={{ fontWeight: 600, color: '#1e293b', fontSize: '14px' }}>
                            {sub.subject_name}
                          </span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'left' }}>
                        {sub.teacher_name ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'rgba(95, 53, 104, 0.1)', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '12px' }}>
                              {sub.teacher_name.charAt(0)}
                            </div>
                            <span style={{ fontWeight: 600, color: '#5F3568', fontSize: '13.5px' }}>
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
                  ))
                ) : (
                  <tr>
                    <td colSpan={2} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                      No subjects mapped for {selectedClassDetail.name}.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {filteredClassSubjects.length > 0 && (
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
                  <option value="All">All Academic Years</option>
                  {academicYearsList.map((ay, idx) => (
                    <option key={`ay-${ay.id}-${idx}`} value={ay.id}>{ay.title}</option>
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
                  filteredClasses.map((cls, idx) => {
                    const totalStudentsInClass = cls.studentCount || (cls.sections[0]?.student_count || 0)
                    return (
                      <tr 
                        key={`cls-${cls.id || idx}-${idx}`} 
                        className="clickable-class-row" 
                        onClick={() => { setSelectedClassDetail(cls); setCurrentSubjectPage(1); }}
                        title="Click to view class subjects"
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
                        {academicYearsList.map((ay, idx) => (
                            <option key={`ay-modal-${ay.id}-${idx}`} value={ay.id}>{ay.title}</option>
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
