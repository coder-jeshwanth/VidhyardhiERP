import React, { useState, useRef, useEffect } from 'react'
import { 
  Search, 
  Plus, 
  Edit2, 
  Trash2, 
  X, 
  AlertTriangle, 
  BookOpen, 
  Layers, 
  Check, 
  ChevronDown,
  Calendar,
  Sparkles,
  Users,
  Filter,
  UserCheck,
  ArrowLeft,
  Hash
} from 'lucide-react'
import '../../styles/admin/ManageUsers.css'
import '../../styles/admin/Classes.css'

export interface SectionSubjectGroup {
  section_name: string
  class_teacher?: string
  subjects: string[]
  student_count?: number
}

export interface ClassData {
  id: string
  name: string
  academic_year_id: number
  academic_year_title: string
  is_same: boolean
  section_names: string[]
  subjects: string[] // used when is_same is true
  sections: SectionSubjectGroup[]
  studentCount?: number
}

export interface TeacherOption {
  id: string
  name: string
  email: string
}

export interface StudentRecord {
  id: string
  name: string
  regNo: string
  gender: 'Male' | 'Female'
  dateOfBirth: string
}

const mockAcademicYears = [
  { id: 1, title: '2025 - 2026' },
  { id: 2, title: '2026 - 2027' },
  { id: 3, title: '2024 - 2025' }
]

const mockTeachersList: TeacherOption[] = [
  { id: 'T1', name: 'Jane Smith', email: 'jane.smith@vidhyardhi.edu' },
  { id: 'T2', name: 'Robert Lee', email: 'robert.lee@vidhyardhi.edu' },
  { id: 'T3', name: 'Alice Brown', email: 'alice.brown@vidhyardhi.edu' },
  { id: 'T4', name: 'John Doe', email: 'john.doe@vidhyardhi.edu' },
  { id: 'T5', name: 'Mary Johnson', email: 'mary.johnson@vidhyardhi.edu' },
  { id: 'T6', name: 'Charlie Davis', email: 'charlie.davis@vidhyardhi.edu' }
]

const mockStudentsList: StudentRecord[] = [
  { id: 'STU-101', name: 'Aarav Sharma', regNo: 'REG-2025-001', gender: 'Male', dateOfBirth: '2014-05-12' },
  { id: 'STU-102', name: 'Ananya Patel', regNo: 'REG-2025-002', gender: 'Female', dateOfBirth: '2014-08-23' },
  { id: 'STU-103', name: 'Rohan Gupta', regNo: 'REG-2025-003', gender: 'Male', dateOfBirth: '2014-02-17' },
  { id: 'STU-104', name: 'Sanya Verma', regNo: 'REG-2025-004', gender: 'Female', dateOfBirth: '2014-11-05' },
  { id: 'STU-105', name: 'Vivaan Reddy', regNo: 'REG-2025-005', gender: 'Male', dateOfBirth: '2014-03-30' },
  { id: 'STU-106', name: 'Aditya Kumar', regNo: 'REG-2025-006', gender: 'Male', dateOfBirth: '2014-07-19' },
  { id: 'STU-107', name: 'Diya Nair', regNo: 'REG-2025-007', gender: 'Female', dateOfBirth: '2014-09-14' },
  { id: 'STU-108', name: 'Kabir Singh', regNo: 'REG-2025-008', gender: 'Male', dateOfBirth: '2014-12-01' },
  { id: 'STU-109', name: 'Meera Joshi', regNo: 'REG-2025-009', gender: 'Female', dateOfBirth: '2014-04-25' },
  { id: 'STU-110', name: 'Pranav Rao', regNo: 'REG-2025-010', gender: 'Male', dateOfBirth: '2014-01-08' },
  { id: 'STU-111', name: 'Ishita Roy', regNo: 'REG-2025-011', gender: 'Female', dateOfBirth: '2014-06-18' },
  { id: 'STU-112', name: 'Devansh Kulkarni', regNo: 'REG-2025-012', gender: 'Male', dateOfBirth: '2014-10-30' }
]

const initialSubjectOptions = [
  'Mathematics',
  'Science',
  'English',
  'Physics',
  'Chemistry',
  'Biology',
  'Social Studies',
  'Environmental Science',
  'Computer Science',
  'Hindi',
  'Physical Education'
]

const mockClasses: ClassData[] = [
  {
    id: 'CLS-1',
    name: 'Class A',
    academic_year_id: 1,
    academic_year_title: '2025 - 2026',
    is_same: true,
    section_names: ['A', 'B'],
    subjects: ['Mathematics', 'Science', 'English'],
    sections: [
      { section_name: 'A', class_teacher: 'Jane Smith', subjects: ['Mathematics', 'Science', 'English'], student_count: 30 },
      { section_name: 'B', class_teacher: 'Robert Lee', subjects: ['Mathematics', 'Science', 'English'], student_count: 28 }
    ],
    studentCount: 58
  },
  {
    id: 'CLS-2',
    name: 'Class B',
    academic_year_id: 1,
    academic_year_title: '2025 - 2026',
    is_same: false,
    section_names: ['A', 'B'],
    subjects: ['Mathematics', 'Physics', 'Biology'],
    sections: [
      { section_name: 'A', class_teacher: 'Alice Brown', subjects: ['Mathematics', 'Physics'], student_count: 34 },
      { section_name: 'B', class_teacher: 'John Doe', subjects: ['Biology'], student_count: 30 }
    ],
    studentCount: 64
  }
]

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

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = customInput.trim()
    if (trimmed) {
      onAddCustomSubject(trimmed)
      if (!selectedSubjects.includes(trimmed)) {
        onChange([...selectedSubjects, trimmed])
      }
      setCustomInput('')
    }
  }

  const filtered = availableSubjects.filter(s => 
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
              filtered.map(subject => {
                const isChecked = selectedSubjects.includes(subject)
                return (
                  <label key={subject} className={`subject-checkbox-item ${isChecked ? 'checked' : ''}`}>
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

          <form onSubmit={handleAddCustom} className="dropdown-custom-add">
            <input 
              type="text" 
              placeholder="+ Add new subject..." 
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              className="custom-subject-input"
            />
            <button type="submit" className="custom-add-btn" disabled={!customInput.trim()}>
              Add
            </button>
          </form>
        </div>
      )}
    </div>
  )
}

// Single Selection Dropdown for Class Teacher (Name + Email Search)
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
  const [classes, setClasses] = useState<ClassData[]>(mockClasses)
  const [searchQuery, setSearchQuery] = useState('')
  const [academicYearFilter, setAcademicYearFilter] = useState<string>('All')
  const [availableSubjects, setAvailableSubjects] = useState<string[]>(initialSubjectOptions)
  
  // Navigation states for inside tables
  const [selectedClassDetail, setSelectedClassDetail] = useState<ClassData | null>(null)
  const [selectedSectionDetail, setSelectedSectionDetail] = useState<SectionSubjectGroup | null>(null)
  const [studentSearchQuery, setStudentSearchQuery] = useState('')
  const [currentStudentPage, setCurrentStudentPage] = useState(1)

  // Modals state
  const [showModal, setShowModal] = useState(false)
  const [editingClass, setEditingClass] = useState<ClassData | null>(null)
  const [deletingClass, setDeletingClass] = useState<ClassData | null>(null)

  // Form State according to JSON requirements
  const [className, setClassName] = useState('')
  const [academicYearId, setAcademicYearId] = useState<number>(1)
  const [hasSections, setHasSections] = useState<boolean>(true)
  const [isSame, setIsSame] = useState<boolean>(true)
  const [sectionNamesInput, setSectionNamesInput] = useState('')
  const [noSectionTeacher, setNoSectionTeacher] = useState<string>('')
  const [globalSubjects, setGlobalSubjects] = useState<string[]>([])
  const [sectionSubjectMap, setSectionSubjectMap] = useState<{ [secName: string]: string[] }>({})
  const [sectionTeacherMap, setSectionTeacherMap] = useState<{ [secName: string]: string }>({})
  const [formError, setFormError] = useState('')

  const handleOpenAddModal = () => {
    setEditingClass(null)
    setClassName('')
    setAcademicYearId(mockAcademicYears[0].id)
    setHasSections(true)
    setIsSame(true)
    setSectionNamesInput('')
    setNoSectionTeacher('')
    setGlobalSubjects([])
    setSectionSubjectMap({})
    setSectionTeacherMap({})
    setFormError('')
    setShowModal(true)
  }

  const handleEditClick = (cls: ClassData, e: React.MouseEvent) => {
    e.stopPropagation()
    setEditingClass(cls)
    setClassName(cls.name)
    setAcademicYearId(cls.academic_year_id)
    setIsSame(cls.is_same !== undefined ? cls.is_same : true)

    const isNoSec = cls.sections.length === 1 && (cls.sections[0].section_name === 'General' || cls.sections[0].section_name === 'Default' || cls.section_names.length === 0)
    setHasSections(!isNoSec)

    if (isNoSec) {
      setSectionNamesInput('')
      setNoSectionTeacher(cls.sections[0]?.class_teacher || '')
    } else {
      setSectionNamesInput(cls.section_names.join(', '))
      setNoSectionTeacher('')
    }

    const subMap: { [secName: string]: string[] } = {}
    const teacherMap: { [secName: string]: string } = {}

    cls.sections.forEach(s => {
      subMap[s.section_name] = s.subjects || []
      teacherMap[s.section_name] = s.class_teacher || ''
    })

    if (cls.is_same !== false) {
      setGlobalSubjects(cls.subjects || [])
      setSectionSubjectMap({})
    } else {
      setGlobalSubjects([])
      setSectionSubjectMap(subMap)
    }

    setSectionTeacherMap(teacherMap)
    setFormError('')
    setShowModal(true)
  }

  const handleDeleteClick = (cls: ClassData, e: React.MouseEvent) => {
    e.stopPropagation()
    setDeletingClass(cls)
  }

  const confirmDelete = () => {
    if (deletingClass) {
      setClasses(classes.filter(c => c.id !== deletingClass.id))
      if (selectedClassDetail?.id === deletingClass.id) {
        setSelectedClassDetail(null)
        setSelectedSectionDetail(null)
      }
      setDeletingClass(null)
    }
  }

  const handleAddCustomSubject = (newSub: string) => {
    if (!availableSubjects.includes(newSub)) {
      setAvailableSubjects([...availableSubjects, newSub])
    }
  }

  // Parse comma separated section names
  const parsedSections = hasSections
    ? sectionNamesInput
        .split(',')
        .map(s => s.trim())
        .filter(Boolean)
    : ['General']

  const handleSaveClass = (e: React.FormEvent) => {
    e.preventDefault()

    if (!className.trim()) {
      setFormError('Please enter a Class Name.')
      return
    }

    if (hasSections && parsedSections.length === 0) {
      setFormError('Please enter at least one Section Name (e.g. A, B).')
      return
    }

    const selectedAY = mockAcademicYears.find(ay => ay.id === Number(academicYearId)) || mockAcademicYears[0]

    let finalClassData: ClassData

    if (!hasSections) {
      if (globalSubjects.length === 0) {
        setFormError('Please select at least one subject for the class.')
        return
      }

      finalClassData = {
        id: editingClass ? editingClass.id : `CLS-${Date.now()}`,
        name: className.trim(),
        academic_year_id: selectedAY.id,
        academic_year_title: selectedAY.title,
        is_same: true,
        section_names: ['General'],
        subjects: globalSubjects,
        sections: [
          {
            section_name: 'General',
            class_teacher: noSectionTeacher || '',
            subjects: globalSubjects,
            student_count: editingClass?.sections[0]?.student_count || Math.floor(Math.random() * 10) + 25
          }
        ],
        studentCount: editingClass?.studentCount || 30
      }
    } else if (isSame) {
      if (globalSubjects.length === 0) {
        setFormError('Please select at least one subject.')
        return
      }

      // Generate JSON when is_same is true
      finalClassData = {
        id: editingClass ? editingClass.id : `CLS-${Date.now()}`,
        name: className.trim(),
        academic_year_id: selectedAY.id,
        academic_year_title: selectedAY.title,
        is_same: true,
        section_names: parsedSections,
        subjects: globalSubjects,
        sections: parsedSections.map(secName => {
          const existingSec = editingClass?.sections.find(s => s.section_name === secName)
          return {
            section_name: secName,
            class_teacher: sectionTeacherMap[secName] || '',
            subjects: globalSubjects,
            student_count: existingSec?.student_count || Math.floor(Math.random() * 10) + 25
          }
        }),
        studentCount: editingClass?.studentCount || 58
      }
    } else {
      // Validate per section subjects
      const sectionsPayload: SectionSubjectGroup[] = parsedSections.map(secName => {
        const existingSec = editingClass?.sections.find(s => s.section_name === secName)
        return {
          section_name: secName,
          class_teacher: sectionTeacherMap[secName] || '',
          subjects: sectionSubjectMap[secName] || [],
          student_count: existingSec?.student_count || Math.floor(Math.random() * 10) + 25
        }
      })

      const hasEmptySection = sectionsPayload.some(s => s.subjects.length === 0)
      if (hasEmptySection) {
        setFormError('Please select subjects for every section.')
        return
      }

      // Collect all subjects combined for summary view
      const allCombinedSubjects = Array.from(new Set(sectionsPayload.flatMap(s => s.subjects)))

      // Generate JSON when is_same is false
      finalClassData = {
        id: editingClass ? editingClass.id : `CLS-${Date.now()}`,
        name: className.trim(),
        academic_year_id: selectedAY.id,
        academic_year_title: selectedAY.title,
        is_same: false,
        section_names: parsedSections,
        subjects: allCombinedSubjects,
        sections: sectionsPayload,
        studentCount: sectionsPayload.reduce((acc, sec) => acc + (sec.student_count || 0), 0)
      }
    }

    if (editingClass) {
      setClasses(classes.map(c => c.id === editingClass.id ? finalClassData : c))
      if (selectedClassDetail?.id === editingClass.id) {
        setSelectedClassDetail(finalClassData)
      }
    } else {
      setClasses([finalClassData, ...classes])
    }

    setShowModal(false)
  }

  // Remove tag from global subjects
  const removeGlobalSubject = (sub: string) => {
    setGlobalSubjects(globalSubjects.filter(s => s !== sub))
  }

  // Remove tag from section specific subjects
  const removeSectionSubject = (secName: string, sub: string) => {
    const current = sectionSubjectMap[secName] || []
    setSectionSubjectMap({
      ...sectionSubjectMap,
      [secName]: current.filter(s => s !== sub)
    })
  }

  // Remove single class teacher
  const clearSectionTeacher = (secName: string) => {
    setSectionTeacherMap({
      ...sectionTeacherMap,
      [secName]: ''
    })
  }

  // Filtered List based on Search & Academic Year Dropdown
  const filteredClasses = classes.filter(c => {
    const q = searchQuery.toLowerCase()
    const matchesSearch = 
      c.name.toLowerCase().includes(q) ||
      c.section_names.join(', ').toLowerCase().includes(q)

    const matchesAY = academicYearFilter === 'All' || c.academic_year_id === Number(academicYearFilter)

    return matchesSearch && matchesAY
  })

  // Filtered Students for the selected section
  const filteredStudents = mockStudentsList.filter(s => {
    const q = studentSearchQuery.toLowerCase()
    return s.name.toLowerCase().includes(q) || s.regNo.toLowerCase().includes(q)
  })
  const studentsPerPage = 7
  const totalStudentPages = Math.ceil(filteredStudents.length / studentsPerPage) || 1
  const safeCurrentStudentPage = Math.min(currentStudentPage, totalStudentPages)
  const indexOfLastStudent = safeCurrentStudentPage * studentsPerPage
  const indexOfFirstStudent = indexOfLastStudent - studentsPerPage
  const currentStudents = filteredStudents.slice(indexOfFirstStudent, indexOfLastStudent)

  const totalClasses = classes.length
  const totalSections = classes.reduce((acc, cls) => acc + cls.section_names.length, 0)
  const totalSubjects = availableSubjects.length

  return (
    <div className="manage-users-container">
      {/* Stats Cards */}
      <div className="stats-cards-container">
        <div className="stat-card total-classes-card">
          <div className="stat-card-left">
            <div className="stat-card-icon-wrapper primary">
              <Layers className="stat-card-icon" />
            </div>
            <div className="stat-card-content">
              <span className="stat-card-title">Total Classes</span>
              <span className="stat-card-value">{totalClasses}</span>
            </div>
          </div>
          <button className="add-user-btn inline-add-class-btn" onClick={handleOpenAddModal}>
            <Plus size={16} />
            <span>Add New Class</span>
          </button>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon-wrapper success">
            <Users className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Total Sections</span>
            <span className="stat-card-value">{totalSections}</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon-wrapper danger">
            <BookOpen className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Total Subjects</span>
            <span className="stat-card-value">{totalSubjects}</span>
          </div>
        </div>
      </div>

      {/* RENDER VIEW HIERARCHY: SECTION STUDENT LIST -> SECTION BREAKDOWN -> MAIN CLASSES TABLE */}
      {selectedSectionDetail && selectedClassDetail ? (
        /* LEVEL 3: STUDENT LIST FOR A SPECIFIC SECTION */
        <div className="inside-table-container">
          <div className="inside-table-header">
            <button className="back-to-classes-btn" onClick={() => { setSelectedSectionDetail(null); setCurrentStudentPage(1); }}>
              <ArrowLeft size={16} /> Back to {selectedClassDetail.name} Sections
            </button>

            <div className="inside-header-meta">
              <h2 className="inside-class-name">
                {selectedClassDetail.name} - Section {selectedSectionDetail.section_name} Students
              </h2>
              <div className="inside-badge-group">
                <span className="meta-badge purple">
                  <UserCheck size={13} /> Teacher: {selectedSectionDetail.class_teacher || 'Unassigned'}
                </span>
                <span className="meta-badge green">
                  <Users size={13} /> {filteredStudents.length} Enrolled Students
                </span>
              </div>
            </div>
          </div>

          {/* Student Search Bar */}
          <div className="academic-actions-bar" style={{ margin: '14px 0 20px' }}>
            <div className="search-box-wrapper" style={{ maxWidth: '420px' }}>
              <Search size={18} className="search-icon" />
              <input 
                type="text" 
                className="academic-search-input" 
                placeholder="Search student by Name or Registration No..."
                value={studentSearchQuery}
                onChange={(e) => {
                  setStudentSearchQuery(e.target.value)
                  setCurrentStudentPage(1)
                }}
              />
            </div>
          </div>

          {/* Student Table */}
          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Reg No</th>
                  <th>Gender</th>
                  <th>Date of Birth</th>
                </tr>
              </thead>
              <tbody>
                {currentStudents.length > 0 ? (
                  currentStudents.map(student => (
                    <tr key={student.id}>
                      <td>
                        <div className="user-cell">
                          <div className="user-avatar-placeholder" style={{ backgroundColor: '#5F3568', color: '#fff', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '13px' }}>
                            {student.name.charAt(0)}
                          </div>
                          <span className="user-name" style={{ fontSize: '14.5px', fontWeight: 600 }}>{student.name}</span>
                        </div>
                      </td>
                      <td>
                        <span className="reg-no-badge">
                          <Hash size={13} style={{ color: '#5F3568' }} />
                          {student.regNo}
                        </span>
                      </td>
                      <td>
                        <span className={`gender-badge ${student.gender.toLowerCase()}`}>
                          {student.gender}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', color: '#475569' }}>
                          <Calendar size={14} style={{ color: '#6b7280' }} />
                          <span>{student.dateOfBirth}</span>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: '36px', color: '#6b7280' }}>
                      No students found matching "{studentSearchQuery}".
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {totalStudentPages > 1 && (
            <div className="pagination-container">
              <button
                className="page-btn"
                onClick={() => setCurrentStudentPage(prev => Math.max(prev - 1, 1))}
                disabled={safeCurrentStudentPage === 1}
              >
                Previous
              </button>
              <span className="page-info">
                Page {safeCurrentStudentPage} of {totalStudentPages}
              </span>
              <button
                className="page-btn"
                onClick={() => setCurrentStudentPage(prev => Math.min(prev + 1, totalStudentPages))}
                disabled={safeCurrentStudentPage === totalStudentPages}
              >
                Next
              </button>
            </div>
          )}
        </div>
      ) : selectedClassDetail ? (
        /* LEVEL 2: INSIDE TABLE / SECTION BREAKDOWN VIEW FOR A CLASS */
        <div className="inside-table-container">
          <div className="inside-table-header">
            <button className="back-to-classes-btn" onClick={() => { setSelectedClassDetail(null); setSelectedSectionDetail(null); }}>
              <ArrowLeft size={16} /> Back to Classes
            </button>

            <div className="inside-header-meta">
              <h2 className="inside-class-name">{selectedClassDetail.name}</h2>
              <div className="inside-badge-group">
                <span className="meta-badge"><Calendar size={13} /> {selectedClassDetail.academic_year_title}</span>
                <span className="meta-badge purple"><Layers size={13} /> {selectedClassDetail.sections.length} Sections</span>
                <span className="meta-badge green"><Users size={13} /> {selectedClassDetail.sections.reduce((acc, s) => acc + (s.student_count || 0), 0)} Total Students</span>
              </div>
            </div>
          </div>

          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Section Name</th>
                  <th>Class Teacher</th>
                  <th>Assigned Subjects</th>
                  <th>Total Number of Students</th>
                </tr>
              </thead>
              <tbody>
                {selectedClassDetail.sections.map((sec) => (
                  <tr 
                    key={sec.section_name}
                    className="clickable-class-row"
                    onClick={() => { setSelectedSectionDetail(sec); setStudentSearchQuery(''); setCurrentStudentPage(1); }}
                    title={`Click to view list of students in Section ${sec.section_name}`}
                  >
                    <td>
                      <span className="status-badge active class-link-text" style={{ padding: '4px 12px', fontSize: '13px', fontWeight: 700 }}>
                        Section {sec.section_name}
                      </span>
                    </td>
                    <td>
                      {sec.class_teacher ? (
                        <span style={{ fontSize: '13.5px', color: '#1f2937', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <UserCheck size={15} style={{ color: '#5F3568' }} />
                          {sec.class_teacher}
                        </span>
                      ) : (
                        <span style={{ color: '#9ca3af', fontStyle: 'italic', fontSize: '13px' }}>Unassigned</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {sec.subjects.map((sub) => (
                          <span key={sub} className="subject-pill-tag">
                            {sub}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: '#1f2937' }}>
                        <Users size={15} style={{ color: '#059669' }} />
                        <span>{sec.student_count || 30} Students</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* LEVEL 1: MAIN CLASSES LIST VIEW */
        <>
          {/* Action & Filter Bar */}
          <div className="academic-actions-bar" style={{ marginBottom: '20px' }}>
            <div className="search-box-wrapper" style={{ maxWidth: '380px' }}>
              <Search size={18} className="search-icon" />
              <input 
                type="text" 
                className="academic-search-input" 
                placeholder="Search classes or sections..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="filter-box-wrapper">
              <Filter size={16} className="filter-icon" />
              <select 
                value={academicYearFilter} 
                onChange={(e) => setAcademicYearFilter(e.target.value)}
                className="academic-status-select"
              >
                <option value="All">All Academic Years</option>
                {mockAcademicYears.map(ay => (
                  <option key={ay.id} value={ay.id}>{ay.title}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Classes Table */}
          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Class Name</th>
                  {academicYearFilter === 'All' && <th>Academic Year</th>}
                  <th>Sections & Class Teachers</th>
                  <th>Subjects Config</th>
                  <th>Total Students</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredClasses.length > 0 ? (
                  filteredClasses.map(cls => {
                    const totalStudentsInClass = cls.sections.reduce((acc, sec) => acc + (sec.student_count || 0), 0) || cls.studentCount || 58
                    return (
                      <tr 
                        key={cls.id} 
                        className="clickable-class-row" 
                        onClick={() => setSelectedClassDetail(cls)}
                        title="Click to view section breakdown inside table"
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
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            {cls.sections.map(sec => (
                              <div key={sec.section_name} style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                <span className="status-badge active" style={{ padding: '2px 8px', fontSize: '12px', fontWeight: 600 }}>
                                  Section {sec.section_name}
                                </span>
                                {sec.class_teacher && (
                                  <span style={{ fontSize: '12px', color: '#4b5563', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                    <UserCheck size={13} style={{ color: '#5F3568' }} />
                                    {sec.class_teacher}
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        </td>
                        <td>
                          {cls.is_same ? (
                            <div>
                              <span className="same-subjects-tag">
                                <Sparkles size={11} /> Same for all sections
                              </span>
                              <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '4px' }}>
                                {cls.subjects.slice(0, 3).map(s => (
                                  <span key={s} className="subject-pill-tag">{s}</span>
                                ))}
                                {cls.subjects.length > 3 && (
                                  <span className="subject-pill-tag more">+{cls.subjects.length - 3}</span>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div>
                              <span className="different-subjects-tag">Different per section</span>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', marginTop: '4px' }}>
                                {cls.sections.map(sec => (
                                  <div key={sec.section_name} style={{ fontSize: '12px', color: '#475569' }}>
                                    <strong>Sec {sec.section_name}:</strong> {sec.subjects.join(', ')}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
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
                            <button className="user-action-btn delete" title="Delete Class" onClick={(e) => handleDeleteClick(cls, e)}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan={academicYearFilter === 'All' ? 6 : 5} style={{ textAlign: 'center', padding: '36px', color: '#6b7280' }}>
                      No classes found matching your filter criteria.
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
        <div className="layout-modal-overlay" onClick={() => setShowModal(false)}>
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
                        onChange={(e) => setAcademicYearId(Number(e.target.value))}
                        className="class-form-input"
                      >
                        {mockAcademicYears.map(ay => (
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

                    {/* Has Sections Toggle Switch - Single Horizontal Row */}
                    <div 
                      style={{ 
                        marginBottom: '16px', 
                        display: 'flex', 
                        flexDirection: 'row',
                        alignItems: 'center', 
                        gap: '10px',
                        padding: '10px 14px',
                        background: '#f8fafc',
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0'
                      }}
                    >
                      <button 
                        type="button"
                        className={`toggle-switch-btn ${hasSections ? 'active' : 'inactive'}`}
                        onClick={() => setHasSections(!hasSections)}
                        title={hasSections ? 'Turn off if class has no sections' : 'Turn on to add sections'}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          width: '44px',
                          height: '24px',
                          borderRadius: '12px',
                          backgroundColor: hasSections ? '#10b981' : '#cbd5e1',
                          padding: '2px',
                          border: 'none',
                          cursor: 'pointer',
                          transition: 'background-color 0.2s ease',
                          position: 'relative',
                          flexShrink: 0
                        }}
                      >
                        <span style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: '#ffffff', boxShadow: '0 1px 3px rgba(0,0,0,0.2)', transform: hasSections ? 'translateX(20px)' : 'translateX(0px)', transition: 'transform 0.2s ease' }} />
                      </button>

                      <span 
                        style={{ 
                          margin: 0, 
                          fontWeight: 600, 
                          fontSize: '13.5px', 
                          color: '#1e293b', 
                          cursor: 'pointer',
                          display: 'inline-block',
                          lineHeight: '24px',
                          whiteSpace: 'nowrap'
                        }}
                        onClick={() => setHasSections(!hasSections)}
                      >
                        Does this class have sections?
                      </span>
                    </div>

                    {/* Conditional Section Name & Class Teacher Input */}
                    {hasSections ? (
                      <>
                        <div className="class-form-group">
                          <label className="class-form-label">Section Names (comma separated) <span className="req">*</span></label>
                          <input 
                            type="text" 
                            placeholder="e.g. A, B or Section A, Section B"
                            value={sectionNamesInput}
                            onChange={(e) => setSectionNamesInput(e.target.value)}
                            required={hasSections}
                            className="class-form-input"
                          />
                          <span className="field-help-text">Type section names separated by commas (e.g. "A, B")</span>
                        </div>

                        {parsedSections.length > 0 && (
                          <div className="section-subjects-list" style={{ marginTop: '10px' }}>
                            <label className="class-form-label" style={{ fontSize: '13px', fontWeight: 600, color: '#1f2937', marginBottom: '10px', display: 'block' }}>
                              Assign Class Teacher per Section (Optional)
                            </label>

                            {parsedSections.map(secName => {
                              const currentTeacher = sectionTeacherMap[secName] || ''
                              return (
                                <div key={secName} className="per-section-subject-card" style={{ marginBottom: '10px' }}>
                                  <div className="section-card-header" style={{ marginBottom: '6px' }}>
                                    <span className="section-card-title">Section {secName} Teacher</span>
                                  </div>

                                  <TeacherSingleDropdown
                                    availableTeachers={mockTeachersList}
                                    selectedTeacher={currentTeacher}
                                    onChange={(teacher) => {
                                      setSectionTeacherMap({
                                        ...sectionTeacherMap,
                                        [secName]: teacher
                                      })
                                    }}
                                    placeholder={`Select Class Teacher for Section ${secName}...`}
                                  />

                                  {currentTeacher && (
                                    <div className="selected-pills-container">
                                      <span className="selected-pill teacher-pill">
                                        <UserCheck size={12} /> {currentTeacher}
                                        <button type="button" onClick={() => clearSectionTeacher(secName)} className="pill-remove-btn">
                                          <X size={12} />
                                        </button>
                                      </span>
                                    </div>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        )}
                      </>
                    ) : (
                      /* Single Class Teacher for the Class */
                      <div className="class-form-group" style={{ marginTop: '14px' }}>
                        <label className="class-form-label" style={{ fontWeight: 600, color: '#1e293b' }}>
                          Assign Class Teacher for {className || 'Class'} (Optional)
                        </label>
                        <TeacherSingleDropdown
                          availableTeachers={mockTeachersList}
                          selectedTeacher={noSectionTeacher}
                          onChange={setNoSectionTeacher}
                          placeholder={`Select Class Teacher for ${className || 'Class'}...`}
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
                    )}
                  </div>

                  {/* Right Column: Subject Assignment */}
                  <div className="class-modal-right-col">
                    {hasSections ? (
                      <>
                        {/* Is Same Checkbox Row */}
                        <div className="checkboxes-row" style={{ margin: '0 0 16px 0' }}>
                          <label className="custom-checkbox-label">
                            <input 
                              type="checkbox" 
                              checked={isSame}
                              onChange={(e) => setIsSame(e.target.checked)}
                            />
                            <span className="checkbox-box">
                              {isSame && <Check size={12} />}
                            </span>
                            <span className="checkbox-text">Is subjects same for all sections?</span>
                          </label>
                        </div>

                        <h4 className="section-subtitle" style={{ marginTop: 0 }}>
                          <BookOpen size={16} /> Map Subject
                        </h4>

                        {isSame ? (
                          // MODE 1: is_same = true (Global subjects)
                          <div className="subject-mode-card">
                            <label className="class-form-label" style={{ marginBottom: '10px' }}>Select Subjects (Same for all sections) <span className="req">*</span></label>
                            <SubjectCheckboxDropdown 
                              availableSubjects={availableSubjects}
                              selectedSubjects={globalSubjects}
                              onChange={(subs) => setGlobalSubjects(subs)}
                              onAddCustomSubject={handleAddCustomSubject}
                              placeholder="Choose subjects for all sections..."
                            />

                            {/* Selected Badges display */}
                            {globalSubjects.length > 0 && (
                              <div className="selected-pills-container">
                                {globalSubjects.map(sub => (
                                  <span key={sub} className="selected-pill">
                                    {sub}
                                    <button type="button" onClick={() => removeGlobalSubject(sub)} className="pill-remove-btn">
                                      <X size={12} />
                                    </button>
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        ) : (
                          // MODE 2: is_same = false (Per section subjects)
                          <div className="section-subjects-list">
                            {parsedSections.length > 0 ? (
                              parsedSections.map(secName => {
                                const currentSubs = sectionSubjectMap[secName] || []
                                return (
                                  <div key={secName} className="per-section-subject-card">
                                    <div className="section-card-header">
                                      <span className="section-card-title">Section {secName} Subjects</span>
                                    </div>

                                    <label className="class-form-label" style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
                                      Select Subjects for Section {secName} <span className="req">*</span>
                                    </label>

                                    <SubjectCheckboxDropdown 
                                      availableSubjects={availableSubjects}
                                      selectedSubjects={currentSubs}
                                      onChange={(subs) => {
                                        setSectionSubjectMap({
                                          ...sectionSubjectMap,
                                          [secName]: subs
                                        })
                                      }}
                                      onAddCustomSubject={handleAddCustomSubject}
                                      placeholder={`Choose subjects for Section ${secName}...`}
                                    />

                                    {currentSubs.length > 0 && (
                                      <div className="selected-pills-container">
                                        {currentSubs.map(sub => (
                                          <span key={sub} className="selected-pill">
                                            {sub}
                                            <button 
                                              type="button" 
                                              onClick={() => removeSectionSubject(secName, sub)} 
                                              className="pill-remove-btn"
                                            >
                                              <X size={12} />
                                            </button>
                                          </span>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                )
                              })
                            ) : (
                              <div className="no-sections-notice">
                                Please enter section names on the left to configure subjects per section.
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    ) : (
                      /* If Has Sections is FALSE: Direct Subject Allocation for Class */
                      <>
                        <h4 className="section-subtitle" style={{ marginTop: 0 }}>
                          <BookOpen size={16} /> Subject Allocation for {className || 'Class'}
                        </h4>

                        <div className="subject-mode-card">
                          <label className="class-form-label" style={{ marginBottom: '10px' }}>Select Subjects for Class <span className="req">*</span></label>
                          <SubjectCheckboxDropdown 
                            availableSubjects={availableSubjects}
                            selectedSubjects={globalSubjects}
                            onChange={(subs) => setGlobalSubjects(subs)}
                            onAddCustomSubject={handleAddCustomSubject}
                            placeholder={`Choose subjects for ${className || 'Class'}...`}
                          />

                          {/* Selected Badges display */}
                          {globalSubjects.length > 0 && (
                            <div className="selected-pills-container">
                              {globalSubjects.map(sub => (
                                <span key={sub} className="selected-pill">
                                  {sub}
                                  <button type="button" onClick={() => removeGlobalSubject(sub)} className="pill-remove-btn">
                                    <X size={12} />
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="layout-modal-footer">
                <button type="button" className="modal-cancel-btn" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="modal-submit-btn">
                  {editingClass ? 'Save Changes' : 'Create Class'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingClass && (
        <div className="layout-modal-overlay" onClick={() => setDeletingClass(null)}>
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
