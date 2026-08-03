import React, { useState, useEffect, useRef } from 'react'
import { 
  Search, 
  Plus, 
  Edit2, 
  X, 
  Users, 
  CalendarCheck, 
  UserMinus, 
  AlertTriangle,
  Filter,
  User,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Layers,
  TrendingUp,
  ChevronDown,
  ShieldCheck
} from 'lucide-react'
import { getAllStudents, createStudent, updateStudent, deleteStudent } from '../../utils/student'
import { getAllClasses, getClassSummaryByAcademicYear } from '../../utils/classesAndSubjects'
import { getAllAcademicYears, getCurrentAcademicYear } from '../../utils/academicYear'
import '../../styles/admin/ManageUsers.css'
import '../../styles/admin/Teachers.css'

export interface ParentInfo {
  name: string
  phone_number: string
  email: string
}

export interface ParentDetails {
  is_both: boolean
  father: ParentInfo
  mother: ParentInfo
  guardian?: ParentInfo
}

const formatGenderForBackend = (g?: string) => {
  if (!g) return 'male'
  const val = g.toLowerCase().trim()
  if (val.includes('fem')) return 'female'
  if (val.includes('oth')) return 'others'
  return 'male'
}

export interface Student {
  id?: number | string
  user_id?: number | string
  student_id?: number | string
  first_name: string
  last_name: string
  gender: string
  date_of_birth: string
  roll_no: string
  id_no?: string
  academic_year_id: number | string
  academic_year_from?: string
  academic_year_to?: string
  school_class_id: number
  class_section_id: number
  is_active: boolean
  parent_details?: ParentDetails
  parents?: Array<{
    relation: string
    name: string
    phone_number: string
    email: string
  }>
}

export interface DropdownOption {
  id: number
  label: string
  academic_year_id?: number | string
  academic_year_label?: string
}

const defaultAcademicYears: DropdownOption[] = []
const defaultClasses: DropdownOption[] = []
const defaultSections: DropdownOption[] = []
const initialMockStudents: Student[] = []

const emptyFormState = {
  first_name: '',
  last_name: '',
  gender: '',
  date_of_birth: '',
  roll_no: '',
  academic_year_id: '' as unknown as number,
  school_class_id: '' as unknown as number,
  class_section_id: 1,
  is_active: true,
  parent_option: 'father' as 'father' | 'mother' | 'guardian' | 'both',
  parent_details: {
    is_both: false,
    father: {
      name: '',
      phone_number: '',
      email: ''
    },
    mother: {
      name: '',
      phone_number: '',
      email: ''
    },
    guardian: {
      name: '',
      phone_number: '',
      email: ''
    }
  }
}

/* Multi-Select Class Dropdown Component */
export function ClassMultiSelectDropdown({
  classes,
  selectedClassIds,
  onChange
}: {
  classes: DropdownOption[]
  selectedClassIds: number[]
  onChange: (ids: number[]) => void
}) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const toggleSelectClass = (id: number) => {
    if (selectedClassIds.includes(id)) {
      onChange(selectedClassIds.filter(cId => cId !== id))
    } else {
      onChange([...selectedClassIds, id])
    }
  }

  const toggleSelectAll = () => {
    if (selectedClassIds.length === classes.length) {
      onChange([])
    } else {
      onChange(classes.map(c => c.id))
    }
  }

  const selectedLabels = classes.filter(c => selectedClassIds.includes(c.id)).map(c => c.label)

  return (
    <div className="custom-multi-select-wrapper" ref={dropdownRef} style={{ position: 'relative' }}>
      <button
        type="button"
        className="multi-select-trigger"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: '100%',
          padding: '9px 12px',
          borderRadius: '8px',
          border: '1px solid #cbd5e1',
          background: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '13.5px',
          color: '#1e293b',
          cursor: 'pointer'
        }}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {selectedClassIds.length === 0
            ? 'Select Classes...'
            : selectedClassIds.length === classes.length
            ? 'All Classes Selected'
            : selectedLabels.join(', ')}
        </span>
        <ChevronDown size={16} />
      </button>

      {isOpen && (
        <div
          className="multi-select-popover"
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            marginTop: '4px',
            background: '#fff',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            zIndex: 100,
            maxHeight: '180px',
            overflowY: 'auto',
            padding: '6px'
          }}
        >
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 8px', borderRadius: '4px', cursor: 'pointer', fontWeight: 600, fontSize: '13px', borderBottom: '1px solid #e2e8f0', marginBottom: '4px' }}>
            <input
              type="checkbox"
              checked={selectedClassIds.length === classes.length}
              onChange={toggleSelectAll}
            />
            <span>Select All Classes ({classes.length})</span>
          </label>
          {classes.map(c => (
            <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '13px' }}>
              <input
                type="checkbox"
                checked={selectedClassIds.includes(c.id)}
                onChange={() => toggleSelectClass(c.id)}
              />
              <span>{c.label}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  )
}

/* Multi-Select Section Dropdown Component */
function SectionMultiSelectDropdown({
  sections,
  selectedSectionIds,
  onChange
}: {
  sections: DropdownOption[]
  selectedSectionIds: number[]
  onChange: (ids: number[]) => void
}) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const toggleSelectSection = (id: number) => {
    if (selectedSectionIds.includes(id)) {
      onChange(selectedSectionIds.filter(sId => sId !== id))
    } else {
      onChange([...selectedSectionIds, id])
    }
  }

  const toggleSelectAll = () => {
    if (selectedSectionIds.length === sections.length) {
      onChange([])
    } else {
      onChange(sections.map(s => s.id))
    }
  }

  const selectedLabels = sections.filter(s => selectedSectionIds.includes(s.id)).map(s => s.label)

  return (
    <div className="custom-multi-select-wrapper" ref={dropdownRef} style={{ position: 'relative' }}>
      <button
        type="button"
        className="multi-select-trigger"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: '100%',
          padding: '9px 12px',
          borderRadius: '8px',
          border: '1px solid #cbd5e1',
          background: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '13.5px',
          color: '#1e293b',
          cursor: 'pointer'
        }}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {selectedSectionIds.length === 0
            ? 'Select Sections...'
            : selectedSectionIds.length === sections.length
            ? 'All Sections Selected'
            : selectedLabels.join(', ')}
        </span>
        <ChevronDown size={16} />
      </button>

      {isOpen && (
        <div
          className="multi-select-popover"
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            marginTop: '4px',
            background: '#fff',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            zIndex: 100,
            maxHeight: '180px',
            overflowY: 'auto',
            padding: '6px'
          }}
        >
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 8px', borderRadius: '4px', cursor: 'pointer', fontWeight: 600, fontSize: '13px', borderBottom: '1px solid #e2e8f0', marginBottom: '4px' }}>
            <input
              type="checkbox"
              checked={selectedSectionIds.length === sections.length}
              onChange={toggleSelectAll}
            />
            <span>Select All Sections ({sections.length})</span>
          </label>
          {sections.map(s => (
            <label key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '13px' }}>
              <input
                type="checkbox"
                checked={selectedSectionIds.includes(s.id)}
                onChange={() => toggleSelectSection(s.id)}
              />
              <span>{s.label}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  )
}

export default function ManageStudents() {
  const [students, setStudents] = useState<Student[]>(initialMockStudents)
  
  // Navigation State for Classes -> Sections -> Student Details Hierarchy
  const [selectedClassGroup, setSelectedClassGroup] = useState<DropdownOption | null>(null)
  const [selectedSectionGroup, setSelectedSectionGroup] = useState<DropdownOption | null>(null)

  // Search State
  const [searchInputValue, setSearchInputValue] = useState('')
  const [appliedSearchQuery, setAppliedSearchQuery] = useState('')
  
  // Academic Year Filter
  const [selectedAcademicYear, setSelectedAcademicYear] = useState<string>('All')

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1)
  const RECORDS_PER_PAGE = 7

  const [academicYearsList, setAcademicYearsList] = useState<DropdownOption[]>(defaultAcademicYears)
  const [classesList, setClassesList] = useState<DropdownOption[]>(defaultClasses)
  const [modalClassesList, setModalClassesList] = useState<DropdownOption[]>([])
  const [sectionsList] = useState<DropdownOption[]>(defaultSections)

  const fetchClassesForModal = async (ayId: number | string): Promise<DropdownOption[]> => {
    if (!ayId) {
      setModalClassesList([])
      return []
    }
    try {
      const res = await getClassSummaryByAcademicYear(ayId)
      const list = res.data || res.message || res
      if (Array.isArray(list)) {
        const mapped: DropdownOption[] = list.map((c: any) => ({
          id: Number(c.id),
          label: c.name || `Class ${c.id}`
        }))
        setModalClassesList(mapped)
        return mapped
      }
    } catch (err) {
      console.error('Error fetching classes for academic year in student modal:', err)
    }
    setModalClassesList([])
    return []
  }

  const handleAcademicYearChangeInModal = (ayIdVal: string) => {
    const ayId = ayIdVal ? Number(ayIdVal) : ('' as any)
    setFormData(prev => ({
      ...prev,
      academic_year_id: ayId,
      school_class_id: '' as any
    }))
    if (ayId) {
      fetchClassesForModal(ayId)
    } else {
      setModalClassesList([])
    }
  }

  const [viewingStudent, setViewingStudent] = useState<Student | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [editingStudent, setEditingStudent] = useState<Student | null>(null)
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null)
  const [formData, setFormData] = useState(emptyFormState)

  // Promote Students Modal State
  const [showPromoteModal, setShowPromoteModal] = useState(false)
  const [promoteFromAcademicYear, setPromoteFromAcademicYear] = useState<number>(1)
  const [promoteToAcademicYear, setPromoteToAcademicYear] = useState<number>(2)
  const [promoteFromSchoolClassId, setPromoteFromSchoolClassId] = useState<number>(1)
  const [promoteSelectedSectionIds, setPromoteSelectedSectionIds] = useState<number[]>([1, 2, 3])
  const [promoteSearchQuery, setPromoteSearchQuery] = useState('')
  const [selectedStudentIdsToPromote, setSelectedStudentIdsToPromote] = useState<(number | string)[]>([])

  const fetchStudents = async () => {
    try {
      const data = await getAllStudents()
      const list = data.students || data.data || data
      if (Array.isArray(list)) {
        const mapped = list.map((st: any) => ({
          ...st,
          id: st.id || st.student_id || st.user_id
        }))
        setStudents(mapped)
      }
    } catch (err) {
      console.error('Failed to fetch students from API:', err)
    }
  }

  useEffect(() => {
    fetchStudents()

    async function fetchClassesData() {
      try {
        const res = await getAllClasses()
        const data = res.data || res.message || res
        if (Array.isArray(data) && data.length > 0) {
          const mapped: DropdownOption[] = data.map((c: any) => {
            const ayId = c.academic_year_id || c.academicYearId || c.academic_year?.id
            let ayLabel = ''
            if (c.academic_year_from && c.academic_year_to) {
              const fYear = new Date(c.academic_year_from).getFullYear()
              const tYear = new Date(c.academic_year_to).getFullYear()
              if (!isNaN(fYear) && !isNaN(tYear)) {
                ayLabel = `${fYear} - ${tYear}`
              }
            }
            return {
              id: Number(c.id),
              label: c.name || `Class ${c.id}`,
              academic_year_id: ayId,
              academic_year_label: ayLabel
            }
          })
          setClassesList(mapped)
        }
      } catch (err) {
        console.error('Failed to fetch classes for students page:', err)
      }
    }

    async function fetchAYsData() {
      try {
        const res = await getAllAcademicYears()
        const data = res.data || res.message || res
        if (Array.isArray(data) && data.length > 0) {
          const mapped: DropdownOption[] = data.map((ay: any, idx: number) => {
            const ayId = Number(ay.academic_year_id || ay.id || (idx + 1))
            const fromYear = ay.from_timestamp ? new Date(ay.from_timestamp).getFullYear() : ''
            const toYear = ay.to_timestamp ? new Date(ay.to_timestamp).getFullYear() : ''
            const label = (fromYear && toYear) ? `${fromYear} - ${toYear}` : `AY ${ayId}`
            return { id: ayId, label }
          })
          setAcademicYearsList(mapped)
          const currentYear = getCurrentAcademicYear(data)
          if (currentYear) {
            const mappedCurrent = mapped.find(m => m.id === Number(currentYear.academic_year_id || currentYear.id))
            if (mappedCurrent) {
              setSelectedAcademicYear(String(mappedCurrent.id))
              setPromoteFromAcademicYear(Number(mappedCurrent.id))
              const nextAy = mapped.find(m => m.id !== Number(mappedCurrent.id))
              if (nextAy) {
                setPromoteToAcademicYear(Number(nextAy.id))
              } else {
                setPromoteToAcademicYear(Number(mappedCurrent.id))
              }
            }
          }
        }
      } catch (err) {
        console.error('Failed to fetch academic years for students page:', err)
      }
    }

    fetchClassesData()
    fetchAYsData()
  }, [])

  // Search submission handler
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setAppliedSearchQuery(searchInputValue)
    setCurrentPage(1)
  }

  // Open Promote Modal handler
  const handleOpenPromoteModal = () => {
    setPromoteFromAcademicYear(1)
    setPromoteToAcademicYear(2)
    setPromoteFromSchoolClassId(1)
    setPromoteSelectedSectionIds(sectionsList.map(s => s.id))
    setPromoteSearchQuery('')
    setSelectedStudentIdsToPromote([])
    setShowPromoteModal(true)
  }

  const toggleSelectStudentForPromote = (key: number | string) => {
    setSelectedStudentIdsToPromote(prev => {
      const exists = prev.some(k => String(k) === String(key))
      if (exists) {
        return prev.filter(k => String(k) !== String(key))
      } else {
        return [...prev, key]
      }
    })
  }

  const toggleSelectAllPromoteStudents = () => {
    if (
      filteredStudentsForPromote.length > 0 &&
      filteredStudentsForPromote.every(s =>
        selectedStudentIdsToPromote.some(k => String(k) === String(s.id || s.roll_no))
      )
    ) {
      setSelectedStudentIdsToPromote([])
    } else {
      setSelectedStudentIdsToPromote(filteredStudentsForPromote.map(s => s.id || s.roll_no))
    }
  }

  const handleSavePromoteStudents = async () => {
    if (selectedStudentIdsToPromote.length === 0) return

    const updatedStudents = students.map(s => {
      const key = s.id || s.roll_no
      if (selectedStudentIdsToPromote.includes(key)) {
        return {
          ...s,
          academic_year_id: promoteToAcademicYear
        }
      }
      return s
    })
    setStudents(updatedStudents)

    for (const s of students) {
      const key = s.id || s.roll_no
      if (selectedStudentIdsToPromote.includes(key) && s.id) {
        try {
          const father = s.parent_details?.father || s.parents?.find(p => p.relation === 'father')
          const mother = s.parent_details?.mother || s.parents?.find(p => p.relation === 'mother')
          const payload = {
            first_name: s.first_name,
            last_name: s.last_name,
            gender: formatGenderForBackend(s.gender),
            date_of_birth: s.date_of_birth,
            roll_no: s.roll_no || s.id_no || '',
            academic_year_id: promoteToAcademicYear,
            school_class_id: s.school_class_id,
            class_section_id: s.class_section_id,
            is_active: s.is_active,
            parent_details: {
              is_both: Boolean(father && mother && father.name && mother.name),
              father: {
                name: father?.name || '',
                phone_number: father?.phone_number || '',
                email: father?.email || ''
              },
              mother: {
                name: mother?.name || '',
                phone_number: mother?.phone_number || '',
                email: mother?.email || ''
              }
            }
          }
          await updateStudent(s.id, payload)
        } catch (err) {
          console.error('Failed to promote student API:', err)
        }
      }
    }
    fetchStudents()

    setShowPromoteModal(false)
  }

  // Toggle active/inactive status switch
  const handleToggleStatus = async (student: Student, e: React.MouseEvent) => {
    e.stopPropagation()
    const targetId = student.id || student.student_id || student.user_id
    const updatedActiveState = !student.is_active

    const updatedStudents = students.map(s => {
      const sId = s.id || s.student_id || s.user_id
      if ((sId && targetId && sId === targetId) || (s.roll_no && s.roll_no === student.roll_no)) {
        return { ...s, is_active: updatedActiveState }
      }
      return s
    })
    setStudents(updatedStudents)

    if (viewingStudent && ((viewingStudent.id && targetId && viewingStudent.id === targetId) || viewingStudent.roll_no === student.roll_no)) {
      setViewingStudent({ ...viewingStudent, is_active: updatedActiveState })
    }

    if (targetId) {
      try {
        const father = student.parent_details?.father || student.parents?.find(p => p.relation === 'father')
        const mother = student.parent_details?.mother || student.parents?.find(p => p.relation === 'mother')
        const payload = {
          first_name: student.first_name,
          last_name: student.last_name,
          gender: formatGenderForBackend(student.gender),
          date_of_birth: student.date_of_birth,
          roll_no: student.roll_no || student.id_no || '',
          academic_year_id: student.academic_year_id,
          school_class_id: student.school_class_id,
          class_section_id: student.class_section_id,
          is_active: updatedActiveState,
          parent_details: {
            is_both: Boolean(father && mother && father.name && mother.name),
            father: {
              name: father?.name || '',
              phone_number: father?.phone_number || '',
              email: father?.email || ''
            },
            mother: {
              name: mother?.name || '',
              phone_number: mother?.phone_number || '',
              email: mother?.email || ''
            }
          }
        }
        await updateStudent(targetId, payload)
      } catch (err) {
        console.error('Failed to update student status:', err)
      }
    }
  }

  const handleOpenAddModal = () => {
    setEditingStudent(null)
    setFormData({
      ...emptyFormState,
      academic_year_id: '' as unknown as number,
      school_class_id: '' as unknown as number,
      class_section_id: 1
    })
    setModalClassesList([])
    setShowModal(true)
  }

  const handleEditClick = async (student: Student, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    let fatherData: ParentInfo = { name: '', phone_number: '', email: '' }
    let motherData: ParentInfo = { name: '', phone_number: '', email: '' }
    let guardianData: ParentInfo = { name: '', phone_number: '', email: '' }
    let isBoth = false
    let parentOption: 'father' | 'mother' | 'guardian' | 'both' = 'father'

    if (student.parent_details) {
      fatherData = student.parent_details.father ? { ...student.parent_details.father } : { name: '', phone_number: '', email: '' }
      motherData = student.parent_details.mother ? { ...student.parent_details.mother } : { name: '', phone_number: '', email: '' }
      guardianData = student.parent_details.guardian ? { ...student.parent_details.guardian } : { name: '', phone_number: '', email: '' }
      isBoth = Boolean(student.parent_details.is_both)
      if (isBoth) {
        parentOption = 'both'
      } else if (guardianData.name) {
        parentOption = 'guardian'
      } else if (motherData.name && !fatherData.name) {
        parentOption = 'mother'
      } else {
        parentOption = 'father'
      }
    } else if (student.parents) {
      const f = student.parents.find(p => p.relation === 'father')
      const m = student.parents.find(p => p.relation === 'mother')
      const g = student.parents.find(p => p.relation === 'guardian')
      if (f) fatherData = { name: f.name, phone_number: f.phone_number, email: f.email }
      if (m) motherData = { name: m.name, phone_number: m.phone_number, email: m.email }
      if (g) guardianData = { name: g.name, phone_number: g.phone_number, email: g.email }
      if (f && m) {
        isBoth = true
        parentOption = 'both'
      } else if (g) {
        parentOption = 'guardian'
      } else if (m && !f) {
        parentOption = 'mother'
      } else {
        parentOption = 'father'
      }
    }

    const ayId = student.academic_year_id ? Number(student.academic_year_id) : ('' as any)
    const clsId = student.school_class_id ? Number(student.school_class_id) : ('' as any)

    setFormData({
      first_name: student.first_name || '',
      last_name: student.last_name || '',
      gender: student.gender || 'female',
      date_of_birth: student.date_of_birth || '',
      roll_no: student.roll_no || student.id_no || '',
      academic_year_id: ayId,
      school_class_id: clsId,
      class_section_id: student.class_section_id || 1,
      is_active: student.is_active !== undefined ? student.is_active : true,
      parent_option: parentOption,
      parent_details: {
        is_both: isBoth,
        father: fatherData,
        mother: motherData,
        guardian: guardianData
      }
    })

    if (ayId) {
      await fetchClassesForModal(ayId)
    } else {
      setModalClassesList([])
    }

    setEditingStudent(student)
    setShowModal(true)
  }

  /*
  const _handleDeleteClick = (student: Student, e: React.MouseEvent) => {
    e.stopPropagation()
    setDeletingStudent(student)
  }
  */

  const confirmDelete = async () => {
    if (deletingStudent) {
      try {
        if (deletingStudent.id) {
          await deleteStudent(deletingStudent.id)
        }
        if (viewingStudent && (viewingStudent.id === deletingStudent.id || viewingStudent.roll_no === deletingStudent.roll_no)) {
          setViewingStudent(null)
        }
        fetchStudents()
      } catch (err) {
        console.error('Failed to delete student from API:', err)
        setStudents(students.filter(s => (s.id || s.roll_no) !== (deletingStudent.id || deletingStudent.roll_no)))
      } finally {
        setDeletingStudent(null)
      }
    }
  }

  const handleSaveStudent = async () => {
    if (!formData.academic_year_id) {
      alert('Please select an Academic Year.')
      return
    }

    if (!formData.school_class_id) {
      alert('Please select a School Class.')
      return
    }

    if (!formData.first_name.trim() || !formData.last_name.trim()) {
      alert('Please enter First Name and Last Name.')
      return
    }

    if (!formData.gender) {
      alert('Please select a Gender.')
      return
    }

    const isBoth = formData.parent_option === 'both'
    const showFather = formData.parent_option === 'father' || formData.parent_option === 'both'
    const showMother = formData.parent_option === 'mother' || formData.parent_option === 'both'
    const showGuardian = formData.parent_option === 'guardian'
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (showFather) {
      const father = formData.parent_details?.father
      if (!father?.name?.trim()) {
        alert("Father's Name must be provided.")
        return
      }
      const fatherPhoneDigits = (father?.phone_number || '').replace(/\D/g, '')
      if (fatherPhoneDigits.length !== 10) {
        alert("Father's phone number must be exactly 10 digits.")
        return
      }
      if (!emailRegex.test((father?.email || '').trim())) {
        alert("Please enter a valid Father email address.")
        return
      }
    }

    if (showMother) {
      const mother = formData.parent_details?.mother
      if (!mother?.name?.trim()) {
        alert("Mother's Name must be provided.")
        return
      }
      const motherPhoneDigits = (mother?.phone_number || '').replace(/\D/g, '')
      if (motherPhoneDigits.length !== 10) {
        alert("Mother's phone number must be exactly 10 digits.")
        return
      }
      if (!emailRegex.test((mother?.email || '').trim())) {
        alert("Please enter a valid Mother email address.")
        return
      }
    }

    if (showGuardian) {
      const guardian = formData.parent_details?.guardian
      if (!guardian?.name?.trim()) {
        alert("Guardian's Name must be provided.")
        return
      }
      const guardianPhoneDigits = (guardian?.phone_number || '').replace(/\D/g, '')
      if (guardianPhoneDigits.length !== 10) {
        alert("Guardian's phone number must be exactly 10 digits.")
        return
      }
      if (!emailRegex.test((guardian?.email || '').trim())) {
        alert("Please enter a valid Guardian email address.")
        return
      }
    }

    const fatherObj = showFather ? {
      name: formData.parent_details.father.name.trim(),
      phone_number: formData.parent_details.father.phone_number.trim(),
      email: formData.parent_details.father.email.trim()
    } : null

    const motherObj = showMother ? {
      name: formData.parent_details.mother.name.trim(),
      phone_number: formData.parent_details.mother.phone_number.trim(),
      email: formData.parent_details.mother.email.trim()
    } : null

    const guardianObj = showGuardian ? {
      name: formData.parent_details.guardian.name.trim(),
      phone_number: formData.parent_details.guardian.phone_number.trim(),
      email: formData.parent_details.guardian.email.trim()
    } : null

    const payload = {
      first_name: formData.first_name.trim(),
      last_name: formData.last_name.trim(),
      gender: formatGenderForBackend(formData.gender),
      date_of_birth: formData.date_of_birth || null,
      roll_no: formData.roll_no.trim() || undefined,
      academic_year_id: Number(formData.academic_year_id),
      school_class_id: Number(formData.school_class_id),
      is_active: editingStudent ? (editingStudent.is_active !== false) : true,
      parent_details: {
        is_both: isBoth,
        father: fatherObj,
        mother: motherObj,
        guardian: guardianObj
      }
    }

    if (editingStudent && editingStudent.id) {
      try {
        await updateStudent(editingStudent.id, payload)
        await fetchStudents()
      } catch (err: any) {
        console.error('Failed to update student:', err)
        alert(err?.message || 'Failed to update student.')
      }
    } else {
      try {
        await createStudent(payload)
        await fetchStudents()
      } catch (err: any) {
        console.error('Failed to create student:', err)
        alert(err?.message || 'Failed to create student.')
      }
    }

    closeModal()
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingStudent(null)
    setFormData(emptyFormState)
  }

  // Filter students based on current search & active class/section filters
  const filteredStudents = students.filter(student => {
    const q = appliedSearchQuery.toLowerCase().trim()
    const fullName = `${student.first_name || ''} ${student.last_name || ''}`.toLowerCase()
    const rollNo = (student.roll_no || student.id_no || '').toLowerCase()
    const matchesSearch = !q || fullName.includes(q) || rollNo.includes(q)
    const selectedAYObj = academicYearsList.find(a => String(a.id) === String(selectedAcademicYear))
    const matchesYear = 
      selectedAcademicYear === 'All' || 
      String(student.academic_year_id) === String(selectedAcademicYear) ||
      (selectedAYObj && (student as any).academic_year_title && (student as any).academic_year_title.trim() === selectedAYObj.label.trim())

    const matchesClass = !selectedClassGroup || Number(student.school_class_id) === Number(selectedClassGroup.id)
    const matchesSection = !selectedSectionGroup || Number(student.class_section_id) === Number(selectedSectionGroup.id)
    return matchesSearch && matchesYear && matchesClass && matchesSection
  })

  // Filtered Students for Promote Modal
  const filteredStudentsForPromote = students.filter(s => {
    const matchesFromAY = Number(s.academic_year_id) === Number(promoteFromAcademicYear)
    const matchesClass = Number(s.school_class_id) === Number(promoteFromSchoolClassId)
    const matchesSection = promoteSelectedSectionIds.length === 0 || promoteSelectedSectionIds.includes(Number(s.class_section_id))
    const q = promoteSearchQuery.toLowerCase().trim()
    const fullName = `${s.first_name || ''} ${s.last_name || ''}`.toLowerCase()
    const rollNo = (s.roll_no || s.id_no || '').toLowerCase()
    const matchesSearch = !q || fullName.includes(q) || rollNo.includes(q)
    return matchesFromAY && matchesClass && matchesSection && matchesSearch
  })

  // Pagination Calculations
  const totalFilteredCount = filteredStudents.length
  const totalPages = Math.ceil(totalFilteredCount / RECORDS_PER_PAGE) || 1
  const currentPaginatedStudents = filteredStudents.slice(
    (currentPage - 1) * RECORDS_PER_PAGE,
    currentPage * RECORDS_PER_PAGE
  )

  const displayStudentsList = students.filter(s => {
    const matchesAY = selectedAcademicYear === 'All' || String(s.academic_year_id) === String(selectedAcademicYear)
    const matchesClass = !selectedClassGroup || Number(s.school_class_id) === Number(selectedClassGroup.id)
    return matchesAY && matchesClass
  })

  const totalStudents = displayStudentsList.length
  const activeStudents = displayStudentsList.filter(s => s.is_active).length
  const inactiveStudents = displayStudentsList.filter(s => !s.is_active).length

  const filteredClassesList = classesList.filter(cls => {
    if (selectedAcademicYear === 'All') return true
    return String(cls.academic_year_id) === String(selectedAcademicYear)
  })

  const getClassLabel = (classId: number) => {
    const found = classesList.find(c => c.id === classId)
    return found ? found.label : `Class ${classId}`
  }


  const getAcademicYearLabel = (ayId: number | string) => {
    if (ayId === null || ayId === undefined || ayId === '' || ayId === 0 || ayId === '0' || String(ayId) === 'null') {
      return academicYearsList.length > 0 ? academicYearsList[0].label : '2026 - 2027'
    }
    const found = academicYearsList.find(ay => Number(ay.id) === Number(ayId))
    if (found) return found.label
    return academicYearsList.length > 0 ? academicYearsList[0].label : `AY ${ayId}`
  }


  const getAcademicYearLabelForClass = (cls: DropdownOption) => {
    if (cls.academic_year_label) return cls.academic_year_label
    if (cls.academic_year_id) return getAcademicYearLabel(cls.academic_year_id)
    return 'N/A'
  }

  const countStudentsInClass = (classId: number) => {
    return students.filter(s => {
      const matchesClass = Number(s.school_class_id) === Number(classId)
      const matchesAY = selectedAcademicYear === 'All' || String(s.academic_year_id) === String(selectedAcademicYear)
      return matchesClass && matchesAY
    }).length
  }

  return (
    <div className="manage-users-container">
      {/* Stats Cards */}
      <div className="stats-cards-container">
        {/* Total Students Card */}
        <div className="stat-card total-classes-card">
          <div className="stat-card-left" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div className="stat-card-icon-wrapper primary">
              <Users className="stat-card-icon" />
            </div>
            <div className="stat-card-content">
              <span className="stat-card-title">Total Students</span>
              <span className="stat-card-value">{totalStudents}</span>
            </div>
          </div>
          <button type="button" className="add-user-btn inline-add-class-btn" onClick={handleOpenAddModal} style={{ whiteSpace: 'nowrap' }}>
            <Plus size={15} />
            <span>Add New Student</span>
          </button>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon-wrapper success">
            <CalendarCheck className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Active Students</span>
            <span className="stat-card-value">{activeStudents}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon-wrapper danger">
            <UserMinus className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Inactive Students</span>
            <span className="stat-card-value">{inactiveStudents}</span>
          </div>
        </div>
      </div>

      {/* RENDER HIERARCHY: Level 2 (Students for Selected Class) -> Level 1 (Classes Overview) */}
      {selectedClassGroup ? (
        /* STUDENTS LIST FOR SELECTED CLASS */
        <div className="inside-table-container">
          <div className="inside-table-header">
            <button className="back-to-classes-btn" onClick={() => { setSelectedClassGroup(null); setSelectedSectionGroup(null); setCurrentPage(1); }}>
              <ArrowLeft size={16} /> Back to Classes
            </button>

            <div className="inside-header-meta">
              <h2 className="inside-class-name">
                {selectedClassGroup.label} Students
              </h2>
              <div className="inside-badge-group">
                <span className="meta-badge purple">
                  <Layers size={13} /> {selectedClassGroup.label}
                </span>
                <span className="meta-badge green">
                  <Users size={13} /> {countStudentsInClass(selectedClassGroup.id)} Enrolled Students
                </span>
              </div>
            </div>
          </div>

          {/* Action & Filter Bar */}
          <div className="academic-actions-bar" style={{ margin: '16px 0 20px', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <form onSubmit={handleSearchSubmit} style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '280px' }}>
              <div className="search-box-wrapper" style={{ flex: 1, maxWidth: '100%' }}>
                <Search size={18} className="search-icon" />
                <input 
                  type="text" 
                  className="academic-search-input" 
                  placeholder="Search student by name or roll no..."
                  value={searchInputValue}
                  onChange={(e) => setSearchInputValue(e.target.value)}
                  style={{ width: '100%' }}
                />
              </div>
              <button type="submit" className="table-search-btn" style={{ padding: '9px 18px', backgroundColor: '#5F3568', color: '#ffffff', border: 'none', fontWeight: 600, fontSize: '13.5px', cursor: 'pointer', whiteSpace: 'nowrap', borderRadius: '8px' }}>
                Search
              </button>
            </form>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              {/* Promote Students Button */}
              <button 
                type="button"
                className="promote-teachers-btn" 
                onClick={handleOpenPromoteModal}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 16px',
                  borderRadius: '8px',
                  border: '1px solid rgba(95, 53, 104, 0.3)',
                  backgroundColor: 'rgba(95, 53, 104, 0.1)',
                  color: '#5F3568',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.2s ease'
                }}
              >
                <TrendingUp size={16} />
                <span>Promote Students</span>
              </button>
            </div>
          </div>

          {/* Student Table */}
          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>Student Name</th>
                  <th style={{ textAlign: 'left' }}>Roll No</th>
                  {selectedAcademicYear === 'All' && <th style={{ textAlign: 'left' }}>Academic Year</th>}
                  <th style={{ textAlign: 'left' }}>Gender & DOB</th>
                  <th style={{ textAlign: 'left' }}>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentPaginatedStudents.length > 0 ? (
                  currentPaginatedStudents.map((st, index) => (
                    <tr 
                      key={st.id || index} 
                      className="clickable-class-row"
                      onClick={() => setViewingStudent(st)}
                      title="Click to view student profile details"
                    >
                      <td style={{ textAlign: 'left' }}>
                        <div className="user-cell">
                          <div className="user-avatar-placeholder" style={{ backgroundColor: '#5F3568', color: '#fff', width: '34px', height: '34px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '13.5px' }}>
                            {st.first_name ? st.first_name.charAt(0) : 'S'}
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span className="user-name class-link-text" style={{ fontWeight: 600, color: '#5F3568' }}>{`${st.first_name || ''} ${st.last_name || ''}`}</span>
                          </div>
                        </div>
                      </td>
                      <td style={{ textAlign: 'left' }}>
                        <span className="reg-no-badge">{st.roll_no || st.id_no}</span>
                      </td>
                      {selectedAcademicYear === 'All' && (
                        <td style={{ textAlign: 'left' }}>
                          <span className="meta-badge purple" style={{ fontSize: '12.5px', fontWeight: 600 }}>
                            {getAcademicYearLabel(st.academic_year_id)}
                          </span>
                        </td>
                      )}
                      <td style={{ textAlign: 'left' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', fontSize: '13px' }}>
                          <span style={{ textTransform: 'capitalize', fontWeight: 500, color: '#1e293b' }}>{st.gender}</span>
                          <span style={{ fontSize: '12px', color: '#64748b' }}>{st.date_of_birth}</span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'left' }} onClick={(e) => e.stopPropagation()}>
                        <button 
                          type="button"
                          className={`toggle-switch-btn ${st.is_active ? 'active' : 'inactive'}`}
                          onClick={(e) => handleToggleStatus(st, e)}
                          title={st.is_active ? 'Click to deactivate' : 'Click to activate'}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            width: '44px',
                            height: '24px',
                            borderRadius: '12px',
                            backgroundColor: st.is_active ? '#10b981' : '#cbd5e1',
                            padding: '2px',
                            border: 'none',
                            cursor: 'pointer',
                            transition: 'background-color 0.2s ease',
                            position: 'relative'
                          }}
                        >
                          <span style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: '#ffffff', boxShadow: '0 1px 3px rgba(0,0,0,0.2)', transform: st.is_active ? 'translateX(20px)' : 'translateX(0px)', transition: 'transform 0.2s ease' }} />
                        </button>
                      </td>
                      <td className="actions-cell text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="user-action-buttons" style={{ justifyContent: 'flex-end' }}>
                          <button className="user-action-btn edit" title="Edit Student" onClick={(e) => handleEditClick(st, e)}>
                            <Edit2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={selectedAcademicYear === 'All' ? 6 : 5} style={{ textAlign: 'center', padding: '32px', color: '#6b7280' }}>
                      No students enrolled in {selectedClassGroup.label}.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Bar */}
          <div className="users-pagination" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '20px', padding: '12px 16px', background: '#fff', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.06)' }}>
            <div style={{ fontSize: '13.5px', color: '#64748b' }}>
              Showing {totalFilteredCount > 0 ? (currentPage - 1) * RECORDS_PER_PAGE + 1 : 0} to {Math.min(currentPage * RECORDS_PER_PAGE, totalFilteredCount)} of {totalFilteredCount} students
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button 
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', background: currentPage === 1 ? '#f8fafc' : '#ffffff', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', fontSize: '13px', color: '#475569' }}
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
                    border: pageNum === currentPage ? '1px solid #5F3568' : '1px solid #e2e8f0',
                    background: pageNum === currentPage ? '#5F3568' : '#ffffff',
                    color: pageNum === currentPage ? '#ffffff' : '#475569',
                    fontWeight: pageNum === currentPage ? 600 : 400,
                    cursor: 'pointer',
                    fontSize: '13px'
                  }}
                >
                  {pageNum}
                </button>
              ))}

              <button 
                disabled={currentPage === totalPages || totalFilteredCount === 0}
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', background: (currentPage === totalPages || totalFilteredCount === 0) ? '#f8fafc' : '#ffffff', cursor: (currentPage === totalPages || totalFilteredCount === 0) ? 'not-allowed' : 'pointer', fontSize: '13px', color: '#475569' }}
              >
                <span>Next</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* MAIN CLASSES LIST VIEW */
        <>
          {/* Action & Filter Bar */}
          <div className="academic-actions-bar" style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <form onSubmit={handleSearchSubmit} style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '280px' }}>
              <div className="search-box-wrapper" style={{ flex: 1, maxWidth: '100%' }}>
                <Search size={18} className="search-icon" />
                <input 
                  type="text" 
                  className="academic-search-input" 
                  placeholder="Search student by name or roll no..."
                  value={searchInputValue}
                  onChange={(e) => setSearchInputValue(e.target.value)}
                  style={{ width: '100%' }}
                />
              </div>
              <button type="submit" className="table-search-btn" style={{ padding: '9px 18px', backgroundColor: '#5F3568', color: '#ffffff', border: 'none', fontWeight: 600, fontSize: '13.5px', cursor: 'pointer', whiteSpace: 'nowrap', borderRadius: '8px' }}>
                Search
              </button>
            </form>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <div className="filter-box-wrapper">
                <Filter size={16} className="filter-icon" />
                <select 
                  value={selectedAcademicYear} 
                  onChange={(e) => { setSelectedAcademicYear(e.target.value); setCurrentPage(1); }}
                  className="academic-status-select"
                >
                  <option value="All">All Academic Years</option>
                  {academicYearsList.map(ay => (
                    <option key={ay.id} value={ay.id}>{ay.label}</option>
                  ))}
                </select>
              </div>

              {/* Promote Students Button */}
              <button 
                type="button"
                className="promote-teachers-btn" 
                onClick={handleOpenPromoteModal}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 16px',
                  borderRadius: '8px',
                  border: '1px solid rgba(95, 53, 104, 0.3)',
                  backgroundColor: 'rgba(95, 53, 104, 0.1)',
                  color: '#5F3568',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.2s ease'
                }}
              >
                <TrendingUp size={16} />
                <span>Promote Students</span>
              </button>
            </div>
          </div>

          {/* Classes Table */}
          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>School Class</th>
                  {selectedAcademicYear === 'All' && <th style={{ textAlign: 'left' }}>Academic Year</th>}
                  <th style={{ textAlign: 'left' }}>Total Enrolled Students</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredClassesList.length > 0 ? (
                  filteredClassesList.map((cls) => {
                    const totalStudentsInClass = countStudentsInClass(cls.id)
                    return (
                      <tr 
                        key={cls.id}
                        className="clickable-class-row"
                        onClick={() => { setSelectedClassGroup(cls); setCurrentPage(1); }}
                        title={`Click to view students in ${cls.label}`}
                      >
                        <td style={{ textAlign: 'left' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div className="user-avatar-placeholder" style={{ backgroundColor: '#5F3568', color: '#fff', width: '34px', height: '34px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '13.5px' }}>
                              {cls.label.charAt(0)}
                            </div>
                            <span className="user-name class-link-text" style={{ fontWeight: 600, color: '#5F3568', fontSize: '14.5px' }}>
                              {cls.label}
                            </span>
                          </div>
                        </td>
                        {selectedAcademicYear === 'All' && (
                          <td style={{ textAlign: 'left' }}>
                            <span className="meta-badge purple" style={{ fontSize: '12.5px', fontWeight: 600 }}>
                              {getAcademicYearLabelForClass(cls)}
                            </span>
                          </td>
                        )}
                        <td style={{ textAlign: 'left' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: '#1f2937' }}>
                            <Users size={15} style={{ color: '#059669' }} />
                            <span>{totalStudentsInClass} Students</span>
                          </div>
                        </td>
                        <td className="text-right">
                          <span style={{ fontSize: '13px', color: '#5F3568', fontWeight: 600 }}>
                            View Student List →
                          </span>
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan={selectedAcademicYear === 'All' ? 4 : 3} style={{ textAlign: 'center', padding: '32px', color: '#6b7280' }}>
                      No classes found for the selected Academic Year.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* PROMOTE STUDENTS MODAL */}
      {showPromoteModal && (
        <div className="layout-modal-overlay" onClick={() => setShowPromoteModal(false)}>
          <div className="layout-modal-card" style={{ maxWidth: '680px' }} onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header">
              <div className="modal-header-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <TrendingUp size={20} className="header-icon" style={{ color: '#5F3568' }} />
                <h3 style={{ margin: 0 }}>Promote Students</h3>
              </div>
              <button className="layout-modal-close" onClick={() => setShowPromoteModal(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="layout-modal-body" style={{ maxHeight: '76vh', overflowY: 'auto', padding: '24px' }}>
              
              {/* Academic Year Selection Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '18px' }}>
                {/* From Academic Year (Single Selection) */}
                <div className="teacher-form-group">
                  <label className="teacher-form-label" style={{ fontWeight: 600, color: '#1e293b' }}>
                    From Academic Year <span className="req">*</span>
                  </label>
                  <select 
                    value={promoteFromAcademicYear}
                    onChange={(e) => setPromoteFromAcademicYear(Number(e.target.value))}
                    className="teacher-form-input"
                  >
                    {academicYearsList.map(ay => (
                      <option key={ay.id} value={ay.id}>{ay.label}</option>
                    ))}
                  </select>
                </div>

                {/* To Academic Year (Single Target Selection) */}
                <div className="teacher-form-group">
                  <label className="teacher-form-label" style={{ fontWeight: 600, color: '#5F3568' }}>
                    To Academic Year (Target) <span className="req">*</span>
                  </label>
                  <select 
                    value={promoteToAcademicYear}
                    onChange={(e) => setPromoteToAcademicYear(Number(e.target.value))}
                    className="teacher-form-input"
                    style={{ borderColor: '#5F3568', fontWeight: 600 }}
                  >
                    {academicYearsList.map(ay => (
                      <option key={ay.id} value={ay.id}>{ay.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Class & Section Multi-Select Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '18px' }}>
                {/* Single Select Class */}
                <div className="teacher-form-group">
                  <label className="teacher-form-label" style={{ fontWeight: 600, color: '#1e293b' }}>
                    Filter Class (Single Select) <span className="req">*</span>
                  </label>
                  <select 
                    value={promoteFromSchoolClassId}
                    onChange={(e) => setPromoteFromSchoolClassId(Number(e.target.value))}
                    className="teacher-form-input"
                  >
                    {classesList.map(c => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </div>

                {/* Multi-Select Sections */}
                <div className="teacher-form-group">
                  <label className="teacher-form-label" style={{ fontWeight: 600, color: '#1e293b' }}>
                    Filter Sections (Multi-Select Checkboxes)
                  </label>
                  <SectionMultiSelectDropdown 
                    sections={sectionsList}
                    selectedSectionIds={promoteSelectedSectionIds}
                    onChange={setPromoteSelectedSectionIds}
                  />
                </div>
              </div>

              {/* Student Search & List Header */}
              <div className="search-box-wrapper" style={{ maxWidth: '100%', marginBottom: '14px' }}>
                <Search size={16} className="search-icon" />
                <input
                  type="text"
                  className="academic-search-input"
                  placeholder="Search students by name or roll no..."
                  value={promoteSearchQuery}
                  onChange={(e) => setPromoteSearchQuery(e.target.value)}
                  style={{ fontSize: '13px', padding: '8px 10px 8px 32px' }}
                />
              </div>

              {/* Select All Checkbox Bar */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: '#f1f5f9', borderRadius: '8px', marginBottom: '10px' }}>
                <label className="custom-checkbox-label" style={{ margin: 0, fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={filteredStudentsForPromote.length > 0 && selectedStudentIdsToPromote.length === filteredStudentsForPromote.length}
                    onChange={toggleSelectAllPromoteStudents}
                  />
                  <span>Select All Eligible Students ({filteredStudentsForPromote.length})</span>
                </label>
                <span style={{ fontSize: '12px', color: '#5F3568', fontWeight: 700 }}>
                  {selectedStudentIdsToPromote.length} Selected
                </span>
              </div>

              {/* Students Checkbox List */}
              <div style={{ maxHeight: '220px', overflowY: 'auto', border: '1px solid rgba(0, 0, 0, 0.08)', borderRadius: '10px' }}>
                {filteredStudentsForPromote.length > 0 ? (
                  filteredStudentsForPromote.map(s => {
                    const studentKey = s.id || s.roll_no
                    const isSelected = selectedStudentIdsToPromote.some(k => String(k) === String(studentKey))
                    return (
                      <div
                        key={studentKey}
                        className={`promote-teacher-item ${isSelected ? 'selected' : ''}`}
                        onClick={() => toggleSelectStudentForPromote(studentKey)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          padding: '10px 14px',
                          borderBottom: '1px solid #f1f5f9',
                          cursor: 'pointer',
                          backgroundColor: isSelected ? 'rgba(95, 53, 104, 0.05)' : '#ffffff'
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => {
                            e.stopPropagation()
                            toggleSelectStudentForPromote(studentKey)
                          }}
                          onClick={e => e.stopPropagation()}
                          style={{ accentColor: '#5F3568', width: '16px', height: '16px' }}
                        />

                        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                          <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#1e293b' }}>
                            {s.first_name} {s.last_name}
                          </span>
                          <span style={{ fontSize: '12px', color: '#64748b' }}>
                            Roll No: {s.roll_no} • {getClassLabel(s.school_class_id)}
                          </span>

                        </div>

                        <span className="meta-badge purple" style={{ fontSize: '11.5px' }}>
                          AY: {getAcademicYearLabel(s.academic_year_id)}
                        </span>
                      </div>
                    )
                  })
                ) : (
                  <div style={{ textAlign: 'center', padding: '28px', color: '#6b7280', fontSize: '13px' }}>
                    No students match the current From Academic Year, Class, and Section filter criteria.
                  </div>
                )}
              </div>

            </div>

            <div className="layout-modal-footer">
              <button type="button" className="modal-cancel-btn" onClick={() => setShowPromoteModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="modal-submit-btn"
                onClick={handleSavePromoteStudents}
                disabled={selectedStudentIdsToPromote.length === 0}
                style={{
                  opacity: selectedStudentIdsToPromote.length === 0 ? 0.6 : 1,
                  cursor: selectedStudentIdsToPromote.length === 0 ? 'not-allowed' : 'pointer',
                  backgroundColor: '#5F3568',
                  borderColor: '#5F3568'
                }}
              >
                Promote {selectedStudentIdsToPromote.length > 0 ? `(${selectedStudentIdsToPromote.length}) Students` : 'Students'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW STUDENT DETAILS MODAL (Triggers on Student Row Click) */}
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
              <div className="teacher-modal-grid">
                {/* Left Column: Student Information */}
                <div className="teacher-modal-left-col">
                  <h4 className="section-subtitle" style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px', color: '#5F3568', borderBottom: '2px solid #5F3568', paddingBottom: '8px' }}>
                    <User size={16} /> Personal & Academic Info
                  </h4>

                  <div className="view-detail-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px', background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                      <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Full Name:</span>
                      <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '14px' }}>{viewingStudent.first_name} {viewingStudent.last_name}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                      <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Roll / ID No:</span>
                      <span style={{ fontWeight: 700, color: '#5F3568', background: 'rgba(95,53,104,0.1)', padding: '2px 8px', borderRadius: '4px', fontSize: '13px' }}>{viewingStudent.roll_no || viewingStudent.id_no}</span>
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
                      <span style={{ fontWeight: 600, color: '#334155', fontSize: '13px' }}>{getClassLabel(viewingStudent.school_class_id)}</span>
                    </div>


                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                      <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Academic Year:</span>
                      <span style={{ fontWeight: 600, color: '#334155', fontSize: '13px' }}>{getAcademicYearLabel(viewingStudent.academic_year_id)}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Account Status:</span>
                      <span className={`status-badge ${viewingStudent.is_active ? 'active' : 'inactive'}`}>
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

                  {(() => {
                    const father = viewingStudent.parent_details?.father || viewingStudent.parents?.find(p => p.relation === 'father')
                    const mother = viewingStudent.parent_details?.mother || viewingStudent.parents?.find(p => p.relation === 'mother')
                    const guardian = viewingStudent.parent_details?.guardian || viewingStudent.parents?.find(p => p.relation === 'guardian' || p.relation === 'other')

                    const hasFather = father && father.name && father.name !== 'N/A'
                    const hasMother = mother && mother.name && mother.name !== 'N/A'
                    const hasGuardian = guardian && guardian.name && guardian.name !== 'N/A'

                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        {/* Father Info Card */}
                        {hasFather ? (
                          <div style={{ background: '#ffffff', padding: '14px', borderRadius: '8px', border: '1px solid #cbd5e1', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                            <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '14px', marginBottom: '8px' }}>
                              Father: {father.name}
                            </div>
                            <div style={{ fontSize: '13px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              <div><strong>Phone:</strong> {father.phone_number || 'N/A'}</div>
                              <div><strong>Email:</strong> {father.email || 'N/A'}</div>
                            </div>
                          </div>
                        ) : null}

                        {/* Mother Info Card */}
                        {hasMother ? (
                          <div style={{ background: '#ffffff', padding: '14px', borderRadius: '8px', border: '1px solid #cbd5e1', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                            <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '14px', marginBottom: '8px' }}>
                              Mother: {mother.name}
                            </div>
                            <div style={{ fontSize: '13px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              <div><strong>Phone:</strong> {mother.phone_number || 'N/A'}</div>
                              <div><strong>Email:</strong> {mother.email || 'N/A'}</div>
                            </div>
                          </div>
                        ) : null}

                        {/* Guardian Info Card */}
                        {hasGuardian ? (
                          <div style={{ background: '#ffffff', padding: '14px', borderRadius: '8px', border: '1px solid #cbd5e1', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                            <div style={{ fontWeight: 700, color: '#5F3568', fontSize: '14px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <ShieldCheck size={16} /> Guardian: {guardian.name}
                            </div>
                            <div style={{ fontSize: '13px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              <div><strong>Phone:</strong> {guardian.phone_number || 'N/A'}</div>
                              <div><strong>Email:</strong> {guardian.email || 'N/A'}</div>
                            </div>
                          </div>
                        ) : null}

                        {!hasFather && !hasMother && !hasGuardian && (
                          <div style={{ padding: '24px', textAlign: 'center', background: '#f8fafc', borderRadius: '8px', color: '#94a3b8', fontSize: '13.5px' }}>
                            No parent or guardian details recorded for this student.
                          </div>
                        )}
                      </div>
                    )
                  })()}
                </div>
              </div>
            </div>
            <div className="layout-modal-footer">
              <button className="modal-cancel-btn" onClick={() => setViewingStudent(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT STUDENT MODAL */}
      {showModal && (
        <div className="layout-modal-overlay">
          <div className="layout-modal-card student-modal-card" style={{ maxWidth: '650px' }} onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header">
              <h3>{editingStudent ? 'Edit Student Details' : 'Add New Student'}</h3>
              <button className="layout-modal-close" onClick={closeModal}>
                <X size={18} />
              </button>
            </div>
            <div className="layout-modal-body" style={{ maxHeight: '72vh', overflowY: 'auto', padding: '24px' }}>
              <div className="user-form-grid">
                
                {/* Section 1: Academic Details Dropdowns */}
                <div className="form-section-title" style={{ marginTop: 0 }}>Academic Details</div>

                <div className="modal-form-group">
                  <label style={{ color: '#1e293b', fontWeight: 600 }}>Academic Year *</label>
                  <select 
                    value={formData.academic_year_id || ''}
                    onChange={(e) => handleAcademicYearChangeInModal(e.target.value)}
                    required
                  >
                    <option value="">-- Select Academic Year --</option>
                    {academicYearsList.map(ay => (
                      <option key={ay.id} value={ay.id}>{ay.label}</option>
                    ))}
                  </select>
                </div>

                <div className="modal-form-group">
                  <label style={{ color: '#1e293b', fontWeight: 600 }}>School Class *</label>
                  <select 
                    value={formData.school_class_id || ''}
                    onChange={(e) => setFormData({...formData, school_class_id: e.target.value ? Number(e.target.value) : ('' as any)})}
                    required
                  >
                    <option value="">-- Select Class --</option>
                    {modalClassesList.map(c => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </div>

                {/* Section 2: Student Information */}
                <div className="form-section-title">Student Information</div>

                <div className="modal-form-group">
                  <label style={{ color: '#1e293b', fontWeight: 600 }}>First Name *</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Hema" 
                    value={formData.first_name}
                    onChange={(e) => setFormData({...formData, first_name: e.target.value})}
                  />
                </div>

                <div className="modal-form-group">
                  <label style={{ color: '#1e293b', fontWeight: 600 }}>Last Name *</label>
                  <input 
                    type="text" 
                    placeholder="e.g. A" 
                    value={formData.last_name}
                    onChange={(e) => setFormData({...formData, last_name: e.target.value})}
                  />
                </div>

                <div className="modal-form-group">
                  <label style={{ color: '#1e293b', fontWeight: 600 }}>Gender *</label>
                  <select 
                    value={formData.gender}
                    onChange={(e) => setFormData({...formData, gender: e.target.value})}
                    required
                  >
                    <option value="">-- Select Gender --</option>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="others">Others</option>
                  </select>
                </div>

                <div className="modal-form-group">
                  <label style={{ color: '#1e293b', fontWeight: 600 }}>Date of Birth *</label>
                  <input 
                    type="date" 
                    value={formData.date_of_birth}
                    onChange={(e) => setFormData({...formData, date_of_birth: e.target.value})}
                  />
                </div>

                <div className="modal-form-group">
                  <label style={{ color: '#1e293b', fontWeight: 600 }}>Roll No *</label>
                  <input 
                    type="text" 
                    placeholder="e.g. 1245470F" 
                    value={formData.roll_no}
                    onChange={(e) => setFormData({...formData, roll_no: e.target.value})}
                  />
                </div>

                {/* Section 3: Parent / Guardian Selection Options */}
                <div className="form-section-title">Parent & Guardian Information</div>

                <div className="form-group-full" style={{ backgroundColor: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontWeight: 700, color: '#0f172a', marginBottom: '10px', fontSize: '14px' }}>
                    Select Parent Entry Mode:
                  </label>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', color: '#1e293b', fontWeight: 600, fontSize: '13.5px' }}>
                      <input 
                        type="radio" 
                        name="parent_option"
                        value="father"
                        checked={formData.parent_option === 'father'}
                        onChange={() => setFormData({ ...formData, parent_option: 'father' })}
                        style={{ accentColor: '#5F3568', width: '16px', height: '16px' }}
                      />
                      <span>Enter Father Details Only</span>
                    </label>

                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', color: '#1e293b', fontWeight: 600, fontSize: '13.5px' }}>
                      <input 
                        type="radio" 
                        name="parent_option"
                        value="mother"
                        checked={formData.parent_option === 'mother'}
                        onChange={() => setFormData({ ...formData, parent_option: 'mother' })}
                        style={{ accentColor: '#5F3568', width: '16px', height: '16px' }}
                      />
                      <span>Enter Mother Details Only</span>
                    </label>

                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', color: '#1e293b', fontWeight: 600, fontSize: '13.5px' }}>
                      <input 
                        type="radio" 
                        name="parent_option"
                        value="guardian"
                        checked={formData.parent_option === 'guardian'}
                        onChange={() => setFormData({ ...formData, parent_option: 'guardian' })}
                        style={{ accentColor: '#5F3568', width: '16px', height: '16px' }}
                      />
                      <span>Enter Guardian DetailsOnly</span>
                    </label>

                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', color: '#1e293b', fontWeight: 600, fontSize: '13.5px' }}>
                      <input 
                        type="radio" 
                        name="parent_option"
                        value="both"
                        checked={formData.parent_option === 'both'}
                        onChange={() => setFormData({ ...formData, parent_option: 'both' })}
                        style={{ accentColor: '#5F3568', width: '16px', height: '16px' }}
                      />
                      <span>Enter Both Parents Details — Father & Mother</span>
                    </label>
                  </div>
                </div>

                {/* Father Details Fields */}
                {(formData.parent_option === 'father' || formData.parent_option === 'both') && (
                  <>
                    <div className="form-group-full" style={{ fontWeight: 700, fontSize: '13.5px', color: '#1e293b', marginBottom: '4px' }}>
                      Father Details
                    </div>

                    <div className="modal-form-group">
                      <label style={{ color: '#1e293b', fontWeight: 600 }}>Father's Name *</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Arun Kumar"
                        value={formData.parent_details?.father?.name || ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          parent_details: {
                            is_both: true,
                            father: { ...(formData.parent_details?.father || { name: '', phone_number: '', email: '' }), name: e.target.value },
                            mother: formData.parent_details?.mother || { name: '', phone_number: '', email: '' },
                            guardian: { name: '', phone_number: '', email: '' }
                          }
                        })}
                      />
                    </div>

                    <div className="modal-form-group">
                      <label style={{ color: '#1e293b', fontWeight: 600 }}>Father's Phone Number *</label>
                      <input 
                        type="tel" 
                        placeholder="e.g. 9876543210"
                        value={formData.parent_details?.father?.phone_number || ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          parent_details: {
                            is_both: true,
                            father: { ...(formData.parent_details?.father || { name: '', phone_number: '', email: '' }), phone_number: e.target.value.replace(/\D/g, '').slice(0, 10) },
                            mother: formData.parent_details?.mother || { name: '', phone_number: '', email: '' },
                            guardian: { name: '', phone_number: '', email: '' }
                          }
                        })}
                      />
                      {formData.parent_details?.father?.phone_number && formData.parent_details.father.phone_number.length !== 10 && (
                        <span style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                          Phone number must be exactly 10 digits ({formData.parent_details.father.phone_number.length}/10)
                        </span>
                      )}
                    </div>

                    <div className="modal-form-group form-group-full">
                      <label style={{ color: '#1e293b', fontWeight: 600 }}>Father's Email *</label>
                      <input 
                        type="email" 
                        placeholder="e.g. arun@gmail.com"
                        value={formData.parent_details?.father?.email || ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          parent_details: {
                            is_both: true,
                            father: { ...(formData.parent_details?.father || { name: '', phone_number: '', email: '' }), email: e.target.value },
                            mother: formData.parent_details?.mother || { name: '', phone_number: '', email: '' },
                            guardian: { name: '', phone_number: '', email: '' }
                          }
                        })}
                      />
                      {formData.parent_details?.father?.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.parent_details.father.email.trim()) && (
                        <span style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                          Please enter a valid email address (e.g. father@gmail.com)
                        </span>
                      )}
                    </div>
                  </>
                )}

                {/* Mother Details Fields */}
                {(formData.parent_option === 'mother' || formData.parent_option === 'both') && (
                  <>
                    <div className="form-group-full" style={{ fontWeight: 700, fontSize: '13.5px', color: '#1e293b', marginTop: '8px', marginBottom: '4px' }}>
                      Mother Details
                    </div>

                    <div className="modal-form-group">
                      <label style={{ color: '#1e293b', fontWeight: 600 }}>Mother's Name *</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Lakshmi Arun"
                        value={formData.parent_details?.mother?.name || ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          parent_details: {
                            is_both: true,
                            father: formData.parent_details?.father || { name: '', phone_number: '', email: '' },
                            mother: { ...(formData.parent_details?.mother || { name: '', phone_number: '', email: '' }), name: e.target.value },
                            guardian: { name: '', phone_number: '', email: '' }
                          }
                        })}
                      />
                    </div>

                    <div className="modal-form-group">
                      <label style={{ color: '#1e293b', fontWeight: 600 }}>Mother's Phone Number *</label>
                      <input 
                        type="tel" 
                        placeholder="e.g. 9876501234"
                        value={formData.parent_details?.mother?.phone_number || ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          parent_details: {
                            is_both: true,
                            father: formData.parent_details?.father || { name: '', phone_number: '', email: '' },
                            mother: { ...(formData.parent_details?.mother || { name: '', phone_number: '', email: '' }), phone_number: e.target.value.replace(/\D/g, '').slice(0, 10) },
                            guardian: { name: '', phone_number: '', email: '' }
                          }
                        })}
                      />
                      {formData.parent_details?.mother?.phone_number && formData.parent_details.mother.phone_number.length !== 10 && (
                        <span style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                          Phone number must be exactly 10 digits ({formData.parent_details.mother.phone_number.length}/10)
                        </span>
                      )}
                    </div>

                    <div className="modal-form-group form-group-full">
                      <label style={{ color: '#1e293b', fontWeight: 600 }}>Mother's Email *</label>
                      <input 
                        type="email" 
                        placeholder="e.g. lakshmi@gmail.com"
                        value={formData.parent_details?.mother?.email || ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          parent_details: {
                            is_both: true,
                            father: formData.parent_details?.father || { name: '', phone_number: '', email: '' },
                            mother: { ...(formData.parent_details?.mother || { name: '', phone_number: '', email: '' }), email: e.target.value },
                            guardian: { name: '', phone_number: '', email: '' }
                          }
                        })}
                      />
                      {formData.parent_details?.mother?.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.parent_details.mother.email.trim()) && (
                        <span style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                          Please enter a valid email address (e.g. mother@gmail.com)
                        </span>
                      )}
                    </div>
                  </>
                )}

                {/* Guardian Details Fields */}
                {formData.parent_option === 'guardian' && (
                  <>
                    <div className="form-group-full" style={{ fontWeight: 700, fontSize: '13.5px', color: '#1e293b', marginTop: '8px', marginBottom: '4px' }}>
                      Guardian Details
                    </div>

                    <div className="modal-form-group">
                      <label style={{ color: '#1e293b', fontWeight: 600 }}>Guardian's Name *</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Ramesh Kumar"
                        value={formData.parent_details?.guardian?.name || ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          parent_details: {
                            is_both: false,
                            father: { name: '', phone_number: '', email: '' },
                            mother: { name: '', phone_number: '', email: '' },
                            guardian: { ...(formData.parent_details?.guardian || { name: '', phone_number: '', email: '' }), name: e.target.value }
                          }
                        })}
                      />
                    </div>

                    <div className="modal-form-group">
                      <label style={{ color: '#1e293b', fontWeight: 600 }}>Guardian's Phone Number *</label>
                      <input 
                        type="tel" 
                        placeholder="e.g. 9876599999"
                        value={formData.parent_details?.guardian?.phone_number || ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          parent_details: {
                            is_both: false,
                            father: { name: '', phone_number: '', email: '' },
                            mother: { name: '', phone_number: '', email: '' },
                            guardian: { ...(formData.parent_details?.guardian || { name: '', phone_number: '', email: '' }), phone_number: e.target.value.replace(/\D/g, '').slice(0, 10) }
                          }
                        })}
                      />
                      {formData.parent_details?.guardian?.phone_number && formData.parent_details.guardian.phone_number.length !== 10 && (
                        <span style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                          Phone number must be exactly 10 digits ({formData.parent_details.guardian.phone_number.length}/10)
                        </span>
                      )}
                    </div>

                    <div className="modal-form-group form-group-full">
                      <label style={{ color: '#1e293b', fontWeight: 600 }}>Guardian's Email *</label>
                      <input 
                        type="email" 
                        placeholder="e.g. ramesh@gmail.com"
                        value={formData.parent_details?.guardian?.email || ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          parent_details: {
                            is_both: false,
                            father: { name: '', phone_number: '', email: '' },
                            mother: { name: '', phone_number: '', email: '' },
                            guardian: { ...(formData.parent_details?.guardian || { name: '', phone_number: '', email: '' }), email: e.target.value }
                          }
                        })}
                      />
                      {formData.parent_details?.guardian?.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.parent_details.guardian.email.trim()) && (
                        <span style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>
                          Please enter a valid email address (e.g. guardian@gmail.com)
                        </span>
                      )}
                    </div>
                  </>
                )}

              </div>
            </div>

            <div className="layout-modal-footer">
              <button className="modal-cancel-btn" onClick={closeModal}>Cancel</button>
              <button className="modal-submit-btn" onClick={handleSaveStudent}>
                {editingStudent ? 'Save Changes' : 'Create Student'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingStudent && (
        <div className="layout-modal-overlay" onClick={() => setDeletingStudent(null)}>
          <div className="layout-modal-card" style={{ maxWidth: '400px', textAlign: 'center', padding: '32px' }} onClick={e => e.stopPropagation()}>
            <div style={{ margin: '0 auto 20px', width: '60px', height: '60px', backgroundColor: '#fee2e2', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444' }}>
              <AlertTriangle size={28} />
            </div>
            <h3 style={{ fontSize: '20px', marginBottom: '12px', color: '#1e293b' }}>Delete Student?</h3>
            <p style={{ color: '#64748b', marginBottom: '24px', lineHeight: '1.5', fontSize: '14px' }}>
              Are you sure you want to delete <strong>{`${deletingStudent.first_name} ${deletingStudent.last_name}`}</strong>? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button className="modal-cancel-btn" onClick={() => setDeletingStudent(null)} style={{ flex: 1, padding: '10px 0' }}>Cancel</button>
              <button className="modal-submit-btn" onClick={confirmDelete} style={{ flex: 1, padding: '10px 0', backgroundColor: '#ef4444', borderColor: '#ef4444' }}>Delete</button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
