import { useState, useEffect } from 'react'
import { 
  Calendar, 
  Plus, 
  Save, 
  Search, 
  Edit3, 
  Trash2, 
  X, 
  Award, 
  CheckSquare, 
  Sliders, 
  Filter, 
  BookOpen, 
  Clock, 
  CheckCircle2, 
  GripVertical,
  ArrowLeft,
  ChevronRight,
  Lock
} from 'lucide-react'
import { getAllAcademicYears } from '../../utils/academicYear'
import { getAllClasses, getClassSummaryByAcademicYear } from '../../utils/classesAndSubjects'
import { createAssessment, getAllAssessments, type AssessmentResponse } from '../../utils/assessment'
import '../../styles/admin/Assessments.css'

interface GradeRule {
  id: string
  grade: string
  fromMarks: number
  toMarks: number
  description?: string
}

interface ExamSlot {
  id: string
  subject: string
  date: string
  day: string
  session: 'Morning' | 'Afternoon' | 'Holiday'
  timeSlot: string
  maxMarks: number
  roomNo?: string
}

interface ClassTimetableMap {
  [className: string]: {
    subjectsPool: string[]
    scheduledSlots: ExamSlot[]
  }
}

interface AssessmentDef {
  id: string
  name: string
  academicYear: string
  classes: string[]
  maxMarks: number
  startDate: string
  endDate: string
  status: 'upcoming' | 'ongoing' | 'completed'
  grades: GradeRule[]
  classTimetables: ClassTimetableMap
}



// Default subjects pool for class setup
const DEFAULT_CLASS_SUBJECTS: { [cls: string]: string[] } = {
  '1st Standard': ['English', 'Mathematics', 'Environmental Studies', 'General Knowledge'],
  '2nd Standard': ['English', 'Mathematics', 'Environmental Studies', 'General Knowledge'],
  '3rd Standard': ['English', 'Mathematics', 'Science', 'Social Studies', 'Regional Language'],
  '4th Standard': ['English', 'Mathematics', 'Science', 'Social Studies', 'Regional Language'],
  '5th Standard': ['Mathematics', 'General Science', 'English Language', 'Social Studies', 'Hindi / Regional'],
  '6th Standard': ['Mathematics', 'General Science', 'English', 'Social Studies', 'Second Language', 'Third Language'],
  '7th Standard': ['Mathematics', 'General Science', 'English', 'Social Studies', 'Second Language', 'Third Language'],
  '8th Standard': ['Mathematics', 'Physical Science', 'Biological Science', 'English', 'Social Studies', 'Computer Science'],
  '9th Standard': ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English Literature', 'Social Science'],
  '10th Standard': ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English Literature', 'Social Science'],
  '11th Standard': ['Mathematics', 'Physics', 'Chemistry', 'Computer Science', 'English Core'],
  '12th Standard': ['Mathematics', 'Physics', 'Chemistry', 'Computer Science', 'English Core']
}

// Keeps the first render safe while the API request is still in progress or returns no records.
const EMPTY_ASSESSMENT: AssessmentDef = {
  id: '',
  name: '',
  academicYear: '',
  classes: [],
  maxMarks: 0,
  startDate: '',
  endDate: '',
  status: 'upcoming',
  grades: [],
  classTimetables: {},
}

// Helper to convert 12-hour AM/PM string to 24-hour time format "HH:MM" for <input type="time">
const convert12to24 = (time12: string): string => {
  if (!time12) return '09:00'
  const match = time12.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i)
  if (!match) return '09:00'
  let hours = parseInt(match[1], 10)
  const minutes = match[2]
  const period = match[3].toUpperCase()

  if (period === 'PM' && hours < 12) hours += 12
  if (period === 'AM' && hours === 12) hours = 0

  const hStr = hours < 10 ? `0${hours}` : `${hours}`
  return `${hStr}:${minutes}`
}

// Helper to convert 24-hour "HH:MM" to 12-hour AM/PM format "09:00 AM"
const convert24to12 = (time24: string): string => {
  if (!time24) return '09:00 AM'
  const [h, m] = time24.split(':')
  let hours = parseInt(h, 10)
  const minutes = m || '00'
  const period = hours >= 12 ? 'PM' : 'AM'

  hours = hours % 12
  if (hours === 0) hours = 12

  const hStr = hours < 10 ? `0${hours}` : `${hours}`
  return `${hStr}:${minutes} ${period}`
}

// Parse combined timeSlot string "09:00 AM - 12:00 PM" into { from24, to24 }
const parseTimeSlotTo24 = (timeSlotStr: string) => {
  if (!timeSlotStr || !timeSlotStr.includes('-')) {
    return { from24: '09:00', to24: '12:00' }
  }
  const parts = timeSlotStr.split('-')
  const from24 = convert12to24(parts[0].trim())
  const to24 = convert12to24(parts[1].trim())
  return { from24, to24 }
}

const getDayFromIsoDate = (date: string): string => {
  const parsed = new Date(`${date}T00:00:00`)
  return Number.isNaN(parsed.getTime()) ? '' : parsed.toLocaleDateString('en-US', { weekday: 'long' })
}

const toAssessmentDef = (
  assessment: AssessmentResponse,
  academicYearNames: Record<number, string>,
  classNames: Record<number, string>,
  today: string
): AssessmentDef => {
  const classTimetables: ClassTimetableMap = {}
  const classes = assessment.classes.map(classAssessment => {
    const className = classNames[classAssessment.class_id] || `Class ${classAssessment.class_id}`
    const scheduledSlots = classAssessment.subjects
      .filter(subject => Boolean(subject.from_date))
      .map(subject => ({
        id: String(subject.class_section_subject_id),
        subject: subject.subject_name,
        date: subject.from_date!,
        day: getDayFromIsoDate(subject.from_date!),
        session: 'Morning' as const,
        timeSlot: '09:00 AM - 12:00 PM',
        maxMarks: assessment.max_marks,
        roomNo: undefined,
      }))
    const scheduledSubjectIds = new Set(scheduledSlots.map(slot => slot.id))

    classTimetables[className] = {
      subjectsPool: classAssessment.subjects
        .filter(subject => !scheduledSubjectIds.has(String(subject.class_section_subject_id)))
        .map(subject => subject.subject_name),
      scheduledSlots,
    }

    return className
  })

  let status: AssessmentDef['status'] = 'upcoming'
  if (assessment.end_date && assessment.end_date < today) status = 'completed'
  else if (assessment.start_date && assessment.start_date <= today) status = 'ongoing'

  return {
    id: String(assessment.assessment_id),
    name: assessment.assessment_name,
    academicYear: academicYearNames[assessment.academic_year_id] || `AY ${assessment.academic_year_id}`,
    classes,
    maxMarks: assessment.max_marks,
    startDate: assessment.start_date || '',
    endDate: assessment.end_date || '',
    status,
    grades: assessment.grades.map((grade, index) => ({
      id: String(index + 1),
      grade: grade.grade_name,
      fromMarks: grade.from_num,
      toMarks: grade.to_num,
      description: grade.grade_description || '',
    })),
    classTimetables,
  }
}



export default function ManageAssessments() {
  const [assessments, setAssessments] = useState<AssessmentDef[]>([])
  const [loadingAssessments, setLoadingAssessments] = useState(true)
  const [activeTab, setActiveTab] = useState<'definitions' | 'schedule'>('definitions')

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState('')
  const [filterAcademicYear, setFilterAcademicYear] = useState('ALL')
  const [filterAssessmentId, setFilterAssessmentId] = useState('')
  const [selectedClassTab, setSelectedClassTab] = useState<string>('')
  // Overview Detail Modal State
  const [viewingOverviewAssessment, setViewingOverviewAssessment] = useState<AssessmentDef | null>(null)

  // Modal State for New/Edit Assessment — declared here so the useEffect below can reference them
  const [showModal, setShowModal] = useState(false)
  const [editingAssessmentId, setEditingAssessmentId] = useState<string | null>(null)
  const [newAcademicYear, setNewAcademicYear] = useState('2026 - 2027')
  const [newAcademicYearId, setNewAcademicYearId] = useState<number | null>(null)
  const [newName, setNewName] = useState('')
  const [selectedClasses, setSelectedClasses] = useState<string[]>([])
  const [selectedClassIds, setSelectedClassIds] = useState<number[]>([])
  const [maxMarks, setMaxMarks] = useState<number>(100)
  const [startDate, setStartDate] = useState<string>('2026-07-27')
  const [endDate, setEndDate] = useState<string>('2026-07-31')

  // Dynamic Classes from API — filtered by selected academic year
  const [classesFromApi, setClassesFromApi] = useState<{ id: number; label: string }[]>([])
  const [loadingModalClasses, setLoadingModalClasses] = useState(false)

  // Dynamic Academic Years API state
  const [academicYearsList, setAcademicYearsList] = useState<{ id: number; title: string }[]>([])

  // Fetch academic years on mount
  useEffect(() => {
    const initData = async () => {
      setLoadingAssessments(true)
      try {
        // 1. Fetch academic years — build a local id→title map
        const ayMap: { [id: number]: string } = {}
        try {
          const res = await getAllAcademicYears()
          const list = res.data || res.message || res
          if (Array.isArray(list)) {
            const mapped = list.map((ay: any) => {
              const startYear = ay.from_timestamp ? new Date(ay.from_timestamp).getFullYear() : ''
              const endYear = ay.to_timestamp ? new Date(ay.to_timestamp).getFullYear() : ''
              const title = (startYear && endYear) ? `${startYear} - ${endYear}` : `AY ${ay.id}`
              ayMap[Number(ay.id)] = title
              return { id: Number(ay.id), title }
            })
            setAcademicYearsList(mapped)
          }
        } catch (err) { console.warn('Error fetching academic years:', err) }

        // 2. Fetch all classes — build a local id→name map
        const classMap: { [id: number]: string } = {}
        try {
          const res = await getAllClasses()
          const list = res.data || res.message || res
          if (Array.isArray(list)) {
            list.forEach((c: any) => {
              classMap[Number(c.id)] = c.class_name || c.name || `Class ${c.id}`
            })
          }
        } catch (err) { console.warn('Error fetching classes map:', err) }

        // 3. Fetch assessments and map API response → AssessmentDef
        const res = await getAllAssessments()
        if (Array.isArray(res)) {
          const today = new Date().toISOString().split('T')[0]
          const mapped = res.map(assessment => toAssessmentDef(assessment, ayMap, classMap, today))
          setAssessments(mapped)
          if (mapped.length > 0) {
            setFilterAssessmentId(mapped[0].id)
          }
        }
      } catch (err) {
        console.error('Error fetching assessments:', err)
      } finally {
        setLoadingAssessments(false)
      }
    }
    initData()
  }, [])

  // When academic year changes in modal, fetch only the classes for that year
  useEffect(() => {
    if (!newAcademicYearId) {
      setClassesFromApi([])
      return
    }
    const fetchClassesForAY = async () => {
      setLoadingModalClasses(true)
      setClassesFromApi([])        // clear old list immediately
      setSelectedClasses([])       // reset selections
      setSelectedClassIds([])
      try {
        const res = await getClassSummaryByAcademicYear(newAcademicYearId)
        const list = res.data || res.message || res
        if (Array.isArray(list)) {
          const mapped = list.map((c: any) => ({
            id: Number(c.id),
            label: c.name || c.class_name || `Class ${c.id}`
          }))
          setClassesFromApi(mapped)
        }
      } catch (err) {
        console.warn('Error fetching classes for academic year:', err)
        setClassesFromApi([])
      } finally {
        setLoadingModalClasses(false)
      }
    }
    fetchClassesForAY()
  }, [newAcademicYearId])



  // Date/Status helper to check if assessment is completed
  const isAssessmentCompleted = (assessment: AssessmentDef) => {
    if (assessment.status === 'completed') return true
    if (assessment.endDate) {
      const today = new Date().toISOString().split('T')[0]
      return assessment.endDate < today
    }
    return false
  }

  // Filtered assessment list for Tab 1
  const filteredAssessments = assessments.filter(ass => {
    const matchesSearch = ass.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesYear = filterAcademicYear === 'ALL' || ass.academicYear === filterAcademicYear
    return matchesSearch && matchesYear
  })

  // KPI Calculations
  const totalAssessments = assessments.length
  const upcomingAssessments = assessments.filter(a => !isAssessmentCompleted(a) && a.status === 'upcoming').length
  const completedAssessments = assessments.filter(a => isAssessmentCompleted(a)).length  
  
  // Custom Grade details preset list inside Modal
  const [gradeRules, setGradeRules] = useState<GradeRule[]>([
    { id: '1', grade: 'A+', fromMarks: 90, toMarks: 100, description: 'Outstanding' },
    { id: '2', grade: 'A', fromMarks: 80, toMarks: 89, description: 'Excellent' },
    { id: '3', grade: 'B+', fromMarks: 70, toMarks: 79, description: 'Very Good' },
    { id: '4', grade: 'B', fromMarks: 60, toMarks: 69, description: 'Good' },
    { id: '5', grade: 'C+', fromMarks: 50, toMarks: 59, description: 'Above Average' },
    { id: '6', grade: 'C', fromMarks: 35, toMarks: 49, description: 'Average' },
    { id: '7', grade: 'F', fromMarks: 0, toMarks: 34, description: 'Fail' }
  ])

  // Drag and Drop State
  const [draggedSubject, setDraggedSubject] = useState<{ subject: string; fromPool: boolean; fromSlotId?: string } | null>(null)
  
  // Edit Slot Modal state
  const [editingSlot, setEditingSlot] = useState<{ className: string; slot: ExamSlot } | null>(null)
  const [addAfternoonInModal, setAddAfternoonInModal] = useState<boolean>(false)

  // Current active assessment object
  const activeAssessment = assessments.find(a => a.id === filterAssessmentId) || assessments[0] || EMPTY_ASSESSMENT
  const isCurrentCompleted = isAssessmentCompleted(activeAssessment)

  // Ensure active class tab is valid when activeAssessment changes
  const activeClass = (selectedClassTab && activeAssessment.classes.includes(selectedClassTab))
    ? selectedClassTab
    : activeAssessment.classes[0] || ''

  // Current Class Timetable object
  const currentClassTimetable = activeAssessment.classTimetables[activeClass] || {
    subjectsPool: DEFAULT_CLASS_SUBJECTS[activeClass] || ['Subject 1', 'Subject 2'],
    scheduledSlots: []
  }

  // Navigate to Schedule Tab directly for a specific assessment
  const handleOpenScheduleForAssessment = (assessmentId: string, className?: string) => {
    setFilterAssessmentId(assessmentId)
    const targetAss = assessments.find(a => a.id === assessmentId)
    if (targetAss && targetAss.classes.length > 0) {
      setSelectedClassTab(className || targetAss.classes[0])
    }
    setActiveTab('schedule')
  }

  // Multi-select toggle helper for New Assessment (name-based for display, id-based for API)
  const toggleClassSelection = (cls: { id: number; label: string }) => {
    if (selectedClasses.includes(cls.label)) {
      setSelectedClasses(selectedClasses.filter(c => c !== cls.label))
      setSelectedClassIds(selectedClassIds.filter(id => id !== cls.id))
    } else {
      setSelectedClasses([...selectedClasses, cls.label])
      setSelectedClassIds([...selectedClassIds, cls.id])
    }
  }

  const handleSelectAllClasses = () => {
    if (selectedClassIds.length === classesFromApi.length) {
      setSelectedClasses([])
      setSelectedClassIds([])
    } else {
      setSelectedClasses(classesFromApi.map(c => c.label))
      setSelectedClassIds(classesFromApi.map(c => c.id))
    }
  }

  // Grade Rule Handlers
  const handleAddGradeRule = () => {
    const newId = (gradeRules.length + 1).toString()
    setGradeRules([...gradeRules, { id: newId, grade: 'D', fromMarks: 30, toMarks: 34, description: 'Pass' }])
  }

  const handleRemoveGradeRule = (id: string) => {
    setGradeRules(gradeRules.filter(g => g.id !== id))
  }

  const handleUpdateGradeRule = (id: string, field: keyof GradeRule, val: any) => {
    setGradeRules(gradeRules.map(g => g.id === id ? { ...g, [field]: val } : g))
  }

  // Open Modal for Creating New Assessment
  const handleOpenNewModal = () => {
    setEditingAssessmentId(null)
    setNewName('')
    setNewAcademicYear(academicYearsList[0]?.title || '2026 - 2027')
    setNewAcademicYearId(academicYearsList[0]?.id || null)
    setSelectedClasses([])
    setSelectedClassIds([])
    setMaxMarks(100)
    setStartDate('2026-07-27')
    setEndDate('2026-07-31')
    setGradeRules([
      { id: '1', grade: 'A+', fromMarks: 90, toMarks: 100, description: 'Outstanding' },
      { id: '2', grade: 'A', fromMarks: 80, toMarks: 89, description: 'Excellent' },
      { id: '3', grade: 'B+', fromMarks: 70, toMarks: 79, description: 'Very Good' },
      { id: '4', grade: 'B', fromMarks: 60, toMarks: 69, description: 'Good' },
      { id: '5', grade: 'C+', fromMarks: 50, toMarks: 59, description: 'Above Average' },
      { id: '6', grade: 'C', fromMarks: 35, toMarks: 49, description: 'Average' },
      { id: '7', grade: 'F', fromMarks: 0, toMarks: 34, description: 'Fail' }
    ])
    setShowModal(true)
  }

  // Open Modal for Editing Existing Assessment
  const handleOpenEditAssessment = (assessment: AssessmentDef, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    setEditingAssessmentId(assessment.id)
    setNewName(assessment.name)
    setNewAcademicYear(assessment.academicYear)
    // Try to find the matching AY id
    const matchedAY = academicYearsList.find(ay => ay.title === assessment.academicYear)
    setNewAcademicYearId(matchedAY?.id || null)
    setSelectedClasses([...assessment.classes])
    // Try to match class names to ids from API
    const matchedIds = classesFromApi
      .filter(c => assessment.classes.includes(c.label))
      .map(c => c.id)
    setSelectedClassIds(matchedIds)
    setMaxMarks(assessment.maxMarks)
    setStartDate(assessment.startDate)
    setEndDate(assessment.endDate)
    setGradeRules([...assessment.grades])
    setShowModal(true)
  }

  // Save New or Edited Assessment
  const handleSaveAssessment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) {
      alert('Please enter assessment name')
      return
    }
    if (selectedClassIds.length === 0) {
      alert('Please select at least one class')
      return
    }
    if (!newAcademicYearId) {
      alert('Please select an academic year')
      return
    }

    if (editingAssessmentId) {
      // UPDATE EXISTING ASSESSMENT (local state only for now)
      setAssessments(prev => prev.map(ass => {
        if (ass.id !== editingAssessmentId) return ass

        const updatedClassTimetables: ClassTimetableMap = { ...ass.classTimetables }
        selectedClasses.forEach(cls => {
          if (!updatedClassTimetables[cls]) {
            updatedClassTimetables[cls] = {
              subjectsPool: DEFAULT_CLASS_SUBJECTS[cls] ? [...DEFAULT_CLASS_SUBJECTS[cls]] : ['Mathematics', 'Science', 'English'],
              scheduledSlots: []
            }
          }
        })

        return {
          ...ass,
          name: newName,
          academicYear: newAcademicYear,
          classes: selectedClasses,
          maxMarks: maxMarks,
          startDate: startDate,
          endDate: endDate,
          grades: [...gradeRules],
          classTimetables: updatedClassTimetables
        }
      }))
      setShowModal(false)
      setEditingAssessmentId(null)
      return
    }

    // ── CREATE NEW ASSESSMENT via API ──
    const payload = {
      academic_year_id: newAcademicYearId,
      assessment_name: newName.trim(),
      max_marks: maxMarks,
      start_date: startDate,
      end_date: endDate,
      school_class_id: selectedClassIds,
      grades: gradeRules.map(g => ({
        grade_name: g.grade,
        from_num: g.fromMarks,
        to_num: g.toMarks,
        grade_description: g.description || ''
      }))
    }

    try {
      await createAssessment(payload)

      // Add to local state so it shows up immediately
      const createdItem: AssessmentDef = {
        id: `A${Date.now()}`,
        name: newName,
        academicYear: newAcademicYear,
        classes: selectedClasses,
        maxMarks: maxMarks,
        startDate: startDate,
        endDate: endDate,
        status: 'upcoming',
        grades: [...gradeRules],
        classTimetables: {}
      }

      setAssessments([createdItem, ...assessments])
      setFilterAssessmentId(createdItem.id)
      if (selectedClasses.length > 0) setSelectedClassTab(selectedClasses[0])
      setShowModal(false)
      setNewName('')
      setSelectedClasses([])
      setSelectedClassIds([])
    } catch (err: any) {
      alert(`Failed to create assessment: ${err.message || 'Unknown error'}`)
    }
  }

  // ============================================================
  // DRAG & DROP / SLOT ACTIONS
  // ============================================================
  const handleDragStart = (subject: string, fromPool: boolean, fromSlotId?: string) => {
    setDraggedSubject({ subject, fromPool, fromSlotId })
  }

  const handleDropToSlot = (targetSlotId: string) => {
    if (!draggedSubject) return

    setAssessments(prevAssessments => {
      return prevAssessments.map(ass => {
        if (ass.id !== activeAssessment.id) return ass

        const classData = ass.classTimetables[activeClass]
        if (!classData) return ass

        let updatedPool = [...classData.subjectsPool]
        let updatedSlots = [...classData.scheduledSlots]

        const targetSlot = updatedSlots.find(s => s.id === targetSlotId)
        if (!targetSlot) return ass

        const oldSubjectInTarget = targetSlot.subject

        if (draggedSubject.fromPool) {
          updatedPool = updatedPool.filter(s => s !== draggedSubject.subject)
          if (oldSubjectInTarget && oldSubjectInTarget !== 'Holiday') {
            updatedPool.push(oldSubjectInTarget)
          }
          updatedSlots = updatedSlots.map(s => s.id === targetSlotId ? { ...s, subject: draggedSubject.subject } : s)
        } else if (draggedSubject.fromSlotId) {
          const sourceSlot = updatedSlots.find(s => s.id === draggedSubject.fromSlotId)
          if (sourceSlot) {
            updatedSlots = updatedSlots.map(s => {
              if (s.id === targetSlotId) return { ...s, subject: draggedSubject.subject }
              if (s.id === draggedSubject.fromSlotId) return { ...s, subject: oldSubjectInTarget }
              return s
            })
          }
        }

        return {
          ...ass,
          classTimetables: {
            ...ass.classTimetables,
            [activeClass]: {
              subjectsPool: updatedPool,
              scheduledSlots: updatedSlots
            }
          }
        }
      })
    })

    setDraggedSubject(null)
  }

  const handleDropToPool = () => {
    if (!draggedSubject || draggedSubject.fromPool || !draggedSubject.fromSlotId) return

    setAssessments(prevAssessments => {
      return prevAssessments.map(ass => {
        if (ass.id !== activeAssessment.id) return ass
        const classData = ass.classTimetables[activeClass]
        if (!classData) return ass

        const sourceSlot = classData.scheduledSlots.find(s => s.id === draggedSubject.fromSlotId)
        if (!sourceSlot || !sourceSlot.subject || sourceSlot.subject === 'Holiday') return ass

        const subjectReturned = sourceSlot.subject

        return {
          ...ass,
          classTimetables: {
            ...ass.classTimetables,
            [activeClass]: {
              subjectsPool: Array.from(new Set([...classData.subjectsPool, subjectReturned])),
              scheduledSlots: classData.scheduledSlots.map(s => s.id === draggedSubject.fromSlotId ? { ...s, subject: '' } : s)
            }
          }
        }
      })
    })

    setDraggedSubject(null)
  }

  // Quick click assign subject from pool to first empty slot or add row
  const handleAssignSubjectToSlot = (subject: string) => {
    const currentSlots = currentClassTimetable.scheduledSlots
    const emptySlot = currentSlots.find(s => !s.subject)

    if (emptySlot) {
      setAssessments(prev => prev.map(ass => {
        if (ass.id !== activeAssessment.id) return ass
        const classData = ass.classTimetables[activeClass]
        return {
          ...ass,
          classTimetables: {
            ...ass.classTimetables,
            [activeClass]: {
              subjectsPool: classData.subjectsPool.filter(s => s !== subject),
              scheduledSlots: classData.scheduledSlots.map(s => s.id === emptySlot.id ? { ...s, subject } : s)
            }
          }
        }
      }))
    } else {
      let lastDate = new Date()
      if (currentSlots.length > 0 && currentSlots[currentSlots.length - 1].date) {
        lastDate = new Date(currentSlots[currentSlots.length - 1].date)
        lastDate.setDate(lastDate.getDate() + 1)
      }
      const formattedDate = lastDate.toISOString().split('T')[0]
      const dayName = lastDate.toLocaleDateString('en-US', { weekday: 'long' })

      const newSlot: ExamSlot = {
        id: `slot-${Date.now()}`,
        subject: subject,
        date: formattedDate,
        day: dayName,
        session: 'Morning',
        timeSlot: '09:00 AM - 12:00 PM',
        maxMarks: activeAssessment.maxMarks
      }

      setAssessments(prev => prev.map(ass => {
        if (ass.id !== activeAssessment.id) return ass
        const classData = ass.classTimetables[activeClass] || { subjectsPool: [], scheduledSlots: [] }
        return {
          ...ass,
          classTimetables: {
            ...ass.classTimetables,
            [activeClass]: {
              subjectsPool: classData.subjectsPool.filter(s => s !== subject),
              scheduledSlots: [...classData.scheduledSlots, newSlot]
            }
          }
        }
      }))
    }
  }

  // Add new empty slot row
  const handleAddNewSlotColumn = () => {
    const currentSlots = currentClassTimetable.scheduledSlots
    let lastDate = new Date()
    if (currentSlots.length > 0 && currentSlots[currentSlots.length - 1].date) {
      lastDate = new Date(currentSlots[currentSlots.length - 1].date)
      lastDate.setDate(lastDate.getDate() + 1)
    }

    const formattedDate = lastDate.toISOString().split('T')[0]
    const dayName = lastDate.toLocaleDateString('en-US', { weekday: 'long' })

    const newSlot: ExamSlot = {
      id: `slot-${Date.now()}`,
      subject: '',
      date: formattedDate,
      day: dayName,
      session: 'Morning',
      timeSlot: '09:00 AM - 12:00 PM',
      maxMarks: activeAssessment.maxMarks
    }

    setAssessments(prev => prev.map(ass => {
      if (ass.id !== activeAssessment.id) return ass
      const classData = ass.classTimetables[activeClass] || { subjectsPool: [], scheduledSlots: [] }
      return {
        ...ass,
        classTimetables: {
          ...ass.classTimetables,
          [activeClass]: {
            ...classData,
            scheduledSlots: [...classData.scheduledSlots, newSlot]
          }
        }
      }
    }))
  }

  // Add a 2nd Session (Afternoon Exam) for an existing Date row!
  const handleAddSecondSessionRow = (baseSlot: ExamSlot) => {
    const secondSessionSlot: ExamSlot = {
      id: `slot-${Date.now()}-afternoon`,
      subject: '',
      date: baseSlot.date,
      day: baseSlot.day,
      session: 'Afternoon',
      timeSlot: '02:00 PM - 05:00 PM',
      maxMarks: baseSlot.maxMarks
    }

    setAssessments(prev => prev.map(ass => {
      if (ass.id !== activeAssessment.id) return ass
      const classData = ass.classTimetables[activeClass] || { subjectsPool: [], scheduledSlots: [] }

      const index = classData.scheduledSlots.findIndex(s => s.id === baseSlot.id)
      const updated = [...classData.scheduledSlots]
      if (index >= 0) {
        updated.splice(index + 1, 0, secondSessionSlot)
      } else {
        updated.push(secondSessionSlot)
      }

      return {
        ...ass,
        classTimetables: {
          ...ass.classTimetables,
          [activeClass]: {
            ...classData,
            scheduledSlots: updated
          }
        }
      }
    }))
  }

  // Handle inline session dropdown change (Morning / Afternoon)
  const handleSessionChange = (slotId: string, newSession: 'Morning' | 'Afternoon') => {
    setAssessments(prev => prev.map(ass => {
      if (ass.id !== activeAssessment.id) return ass
      const classData = ass.classTimetables[activeClass]
      if (!classData) return ass

      const updatedSlots = classData.scheduledSlots.map(s => {
        if (s.id !== slotId) return s

        const defaultTime = newSession === 'Afternoon' 
          ? '02:00 PM - 05:00 PM' 
          : '09:00 AM - 12:00 PM'

        const cleanSubject = s.subject === 'Holiday' ? '' : s.subject
        const cleanTime = (s.timeSlot === 'Holiday (No Exam)' || !s.timeSlot) ? defaultTime : s.timeSlot

        return {
          ...s,
          session: newSession,
          subject: cleanSubject,
          timeSlot: cleanTime
        }
      })

      return {
        ...ass,
        classTimetables: {
          ...ass.classTimetables,
          [activeClass]: {
            ...classData,
            scheduledSlots: updatedSlots
          }
        }
      }
    }))
  }

  // Save edited slot parameters (plus optional 2nd afternoon row creation!)
  const handleSaveSlotEdits = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingSlot) return

    const { className, slot } = editingSlot

    setAssessments(prev => prev.map(ass => {
      if (ass.id !== activeAssessment.id) return ass
      const classData = ass.classTimetables[className]
      if (!classData) return ass

      return {
        ...ass,
        classTimetables: {
          ...ass.classTimetables,
          [className]: {
            ...classData,
            scheduledSlots: classData.scheduledSlots.map(s => s.id === slot.id ? slot : s)
          }
        }
      }
    }))

    // If checkbox was checked in modal, add the 2nd session row
    if (addAfternoonInModal) {
      handleAddSecondSessionRow(slot)
    }

    setEditingSlot(null)
    setAddAfternoonInModal(false)
  }

  // Remove a slot entirely
  const handleDeleteSlot = (className: string, slotId: string) => {
    setAssessments(prev => prev.map(ass => {
      if (ass.id !== activeAssessment.id) return ass
      const classData = ass.classTimetables[className]
      if (!classData) return ass

      const slot = classData.scheduledSlots.find(s => s.id === slotId)
      const returnSubject = slot?.subject

      return {
        ...ass,
        classTimetables: {
          ...ass.classTimetables,
          [className]: {
            subjectsPool: returnSubject ? Array.from(new Set([...classData.subjectsPool, returnSubject])) : classData.subjectsPool,
            scheduledSlots: classData.scheduledSlots.filter(s => s.id !== slotId)
          }
        }
      }
    }))
  }

  return (
    <div className="manage-assessments-container">
      {/* ===== KPI CARDS SECTION (3 CARDS WITH NEW ASSESSMENT BUTTON INSIDE CARD 1) ===== */}
      <div className="assessment-kpi-grid three-cards">
        
        {/* CARD 1: TOTAL ASSESSMENTS WITH EMBEDDED NEW ASSESSMENT BUTTON */}
        <div className="kpi-card purple total-card-embedded">
          <div className="kpi-left-group">
            <div className="kpi-icon-wrapper">
              <Award size={24} />
            </div>
            <div className="kpi-content">
              <span className="kpi-label">Total Assessments</span>
              <h3 className="kpi-value">{totalAssessments}</h3>
              <span className="kpi-subtext">Active Academic Records</span>
            </div>
          </div>
          <button className="embedded-new-btn" onClick={handleOpenNewModal}>
            <Plus size={16} />
            <span>New Assessment</span>
          </button>
        </div>

        {/* CARD 2: UPCOMING EXAMS */}
        <div className="kpi-card blue">
          <div className="kpi-icon-wrapper">
            <Clock size={24} />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Upcoming Exams</span>
            <h3 className="kpi-value">{upcomingAssessments}</h3>
            <span className="kpi-subtext">Scheduled & Active</span>
          </div>
        </div>

        {/* CARD 3: COMPLETED EXAMS */}
        <div className="kpi-card green">
          <div className="kpi-icon-wrapper">
            <CheckCircle2 size={24} />
          </div>
          <div className="kpi-content">
            <span className="kpi-label">Completed Exams</span>
            <h3 className="kpi-value">{completedAssessments}</h3>
            <span className="kpi-subtext">Evaluation Done</span>
          </div>
        </div>

      </div>

      {/* ===== SEARCH & ACADEMIC YEAR FILTER BAR ===== */}
      <div className="assessment-search-filter-bar">
        <div className="search-input-wrapper">
          <Search size={16} className="search-icon" />
          <input 
            type="text" 
            className="search-input-field"
            placeholder="Search assessment by name (e.g. FA1, SA1)..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="clear-search-btn" onClick={() => setSearchQuery('')} title="Clear search">
              <X size={14} />
            </button>
          )}
          <button className="search-submit-btn">
            <Search size={14} />
            <span>Search</span>
          </button>
        </div>

        <div className="academic-filter-wrapper">
          <Filter size={16} className="filter-icon" />
          <select 
            className="academic-filter-select"
            value={filterAcademicYear}
            onChange={e => setFilterAcademicYear(e.target.value)}
          >
            <option value="ALL">All Academic Years</option>
            {academicYearsList.map(ay => (
              <option key={ay.id} value={ay.title}>{ay.title}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ===== OVERVIEW CARDS & DEFINITIONS (MAIN VIEW) ===== */}
      {activeTab === 'definitions' && (
        <div className="assessments-grid">
          {loadingAssessments ? (
            <div className="no-assessments-found-box">
              <p>Loading assessments...</p>
            </div>
          ) : filteredAssessments.length > 0 ? (
            filteredAssessments.map(assessment => {
              const isCompleted = isAssessmentCompleted(assessment)
              const displayStatus = isCompleted ? 'completed' : assessment.status

              return (
                <div 
                  key={assessment.id} 
                  className={`assessment-card clickable-card ${isCompleted ? 'completed-card' : ''}`}
                  onClick={() => setViewingOverviewAssessment(assessment)}
                  title="Click to view full assessment overview"
                >
                  <div className="assessment-card-header">
                    <div>
                      <h3 className="assessment-name">{assessment.name}</h3>
                      {/* Academic Year badge shown ONLY when Filter is 'ALL' */}
                      {filterAcademicYear === 'ALL' && (
                        <div className="assessment-academic-year-badge">
                          <Calendar size={13} />
                          <span>{assessment.academicYear}</span>
                        </div>
                      )}
                    </div>
                    <span className={`assessment-status ${displayStatus}`}>
                      {displayStatus.charAt(0).toUpperCase() + displayStatus.slice(1)}
                    </span>
                  </div>

                  <div className="assessment-classes-wrapper" onClick={(e) => e.stopPropagation()}>
                    <span className="classes-title">Applicable Classes ({assessment.classes.length}):</span>
                    <div className="assessment-classes-pills">
                      {assessment.classes.map(cls => (
                        <button 
                          key={cls} 
                          className={`class-pill ${isCompleted ? 'disabled' : 'clickable'}`}
                          onClick={(e) => {
                            e.stopPropagation()
                            if (!isCompleted) handleOpenScheduleForAssessment(assessment.id, cls)
                          }}
                          disabled={isCompleted}
                          title={isCompleted ? 'Assessment completed. Timetable is locked.' : `Configure ${cls} Timetable`}
                        >
                          <span>{cls}</span>
                          {!isCompleted && <ChevronRight size={12} />}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Grade rules summary preview */}
                  <div className="grade-rules-preview">
                    <span className="preview-title">Grading Matrix ({assessment.grades.length} Levels):</span>
                    <div className="grade-badges">
                      {assessment.grades.map(g => (
                        <span key={g.id} className="grade-chip" title={`${g.grade}: ${g.fromMarks}-${g.toMarks}`}>
                          <strong>{g.grade}</strong> ({g.fromMarks}-{g.toMarks})
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="card-actions" onClick={(e) => e.stopPropagation()}>
                    <button 
                      className={`card-action-btn ${isCompleted ? 'disabled-btn' : 'primary-action'}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        if (!isCompleted) handleOpenScheduleForAssessment(assessment.id)
                      }}
                      disabled={isCompleted}
                      title={isCompleted ? 'Assessment completed. Timetable is locked and read-only.' : 'Open Timetable Editor'}
                    >
                      {isCompleted ? <Lock size={14} /> : <Calendar size={15} />}
                      <span>{isCompleted ? 'Timetable Locked (Completed)' : 'Manage Timetable'}</span>
                    </button>
                    <button 
                      className="card-action-btn edit" 
                      onClick={(e) => handleOpenEditAssessment(assessment, e)}
                      title="Edit Assessment"
                    >
                      <Edit3 size={15} /> Edit
                    </button>
                  </div>
                </div>
              )
            })
          ) : (
            <div className="no-assessments-found-box">
              <Search size={32} className="no-results-icon" />
              <h4>No assessments found</h4>
              <p>Try searching with another name or selecting "All Academic Years".</p>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* ===== TIMETABLE SCHEDULER VIEW ===== */}
      {/* ============================================================ */}
      {activeTab === 'schedule' && (
        <div className="schedule-view-section">
          
          {/* BACK TO OVERVIEW NAVIGATION BUTTON */}
          <div className="back-navigation-bar">
            <button className="back-to-overview-btn" onClick={() => setActiveTab('definitions')}>
              <ArrowLeft size={16} />
              <span>Back to Assessment Overview</span>
            </button>
          </div>
          
          {/* TOP CONTROLS & CLASS TABS */}
          <div className="assessment-hero-filters-card">
            <div className="filters-hero-top">
              <div className="assessment-dropdown-hero">
                <div className="dropdown-label-group">
                  <Award size={18} className="dropdown-hero-icon" />
                  <label className="hero-filter-label">Selected Assessment:</label>
                </div>
                <select 
                  className="hero-assessment-select"
                  value={filterAssessmentId}
                  onChange={e => {
                    setFilterAssessmentId(e.target.value)
                    const ass = assessments.find(a => a.id === e.target.value)
                    if (ass && ass.classes.length > 0) {
                      setSelectedClassTab(ass.classes[0])
                    }
                  }}
                >
                  {assessments.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.academicYear})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* CLASS/STANDARD SELECTION TABS */}
            <div className="class-tabs-section">
              <span className="class-tabs-label">Target Class / Standard:</span>
              <div className="class-tabs-segmented-control">
                {activeAssessment.classes.map(cls => {
                  const isActive = cls === activeClass
                  return (
                    <button 
                      key={cls}
                      className={`segmented-tab-btn ${isActive ? 'active' : ''}`}
                      onClick={() => setSelectedClassTab(cls)}
                    >
                      <span className="tab-name">{cls}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* READ-ONLY BANNER FOR COMPLETED ASSESSMENTS */}
          {isCurrentCompleted && (
            <div className="completed-lock-banner">
              <Lock size={18} />
              <div>
                <strong>Assessment Completed & Locked</strong>
                <span>The end date for {activeAssessment.name} has passed. This timetable is locked and read-only.</span>
              </div>
            </div>
          )}

          {/* ===== TIMETABLE TEMPLATE GRID WORKSPACE ===== */}
          <div className={`timetable-template-container ${isCurrentCompleted ? 'read-only-board' : ''}`}>
            <div className="timetable-template-header">
              <div className="template-title-group">
                <div>
                  <h3>{activeClass} — Examination Timetable Schedule</h3>
                  {isCurrentCompleted && (
                    <span className="subtext">Read-only timetable view for completed assessment</span>
                  )}
                </div>
              </div>

              {!isCurrentCompleted && (
                <div className="header-action-group">
                  <button className="secondary-action-btn" onClick={handleAddNewSlotColumn}>
                    <Plus size={16} /> Add Timetable Row
                  </button>
                </div>
              )}
            </div>

            {/* TOP HORIZONTAL SUBJECT REPOSITORY BAR */}
            {currentClassTimetable.subjectsPool.length > 0 && (
              <div 
                className="horizontal-subjects-pool-bar"
                onDragOver={e => e.preventDefault()}
                onDrop={handleDropToPool}
              >
                <div className="pool-bar-header">
                  <div className="pool-bar-title">
                    <BookOpen size={16} />
                    <span>Available Class Subjects</span>
                  </div>
                </div>

                <div className="pool-chips-row">
                  {currentClassTimetable.subjectsPool.map(subject => (
                    <div 
                      key={subject}
                      className="pool-subject-chip"
                      draggable
                      onDragStart={() => handleDragStart(subject, true)}
                    >
                      <GripVertical size={15} className="grip-icon" />
                      <span className="subject-chip-text">{subject}</span>
                      <button 
                        className="quick-assign-chip-btn" 
                        onClick={() => handleAssignSubjectToSlot(subject)}
                        title="Auto-assign to next empty row"
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* FULL-WIDTH TIMETABLE TABLE GRID */}
            <div className="timetable-grid-table-wrapper">
              <table className="timetable-grid-table">
                <thead>
                  <tr>
                    <th style={{ width: '130px' }}>Date</th>
                    <th style={{ width: '110px' }}>Day</th>
                    <th style={{ width: '170px' }}>Exam Duration</th>
                    <th>Subject Assigned</th>
                    <th style={{ width: '150px' }}>Session</th>
                    <th style={{ width: '180px', textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentClassTimetable.scheduledSlots.length > 0 ? (
                    currentClassTimetable.scheduledSlots.map((slot) => {
                      const d = new Date(slot.date)
                      const formattedDateStr = !isNaN(d.getTime()) ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Set Date'
                      const isAfternoon = slot.session === 'Afternoon' || slot.timeSlot.includes('02:') || slot.timeSlot.includes('01:') || slot.timeSlot.includes('2:')
                      
                      return (
                        <tr key={slot.id} className={`template-row ${isAfternoon ? 'afternoon-session-row' : ''}`}>
                          
                          {/* 1. DATE */}
                          <td className="cell-date">
                            <div className="date-display-box">
                              <Calendar size={14} className="cell-icon" />
                              <span>{formattedDateStr}</span>
                            </div>
                          </td>

                          {/* 2. DAY */}
                          <td className="cell-day">
                            <span className="day-badge">{slot.day || 'Monday'}</span>
                          </td>

                          {/* 3. EXAM DURATION */}
                          <td className="cell-duration">
                            <div className="duration-display-box">
                              <Clock size={14} className="cell-icon" />
                              <span>{slot.timeSlot || (isAfternoon ? '02:00 PM - 05:00 PM' : '09:00 AM - 12:00 PM')}</span>
                            </div>
                          </td>

                          {/* 4. SUBJECT ASSIGNED */}
                          <td 
                            className={`cell-subject ${!slot.subject ? 'empty-dropzone' : ''}`}
                            onDragOver={e => !isCurrentCompleted && e.preventDefault()}
                            onDrop={() => !isCurrentCompleted && handleDropToSlot(slot.id)}
                          >
                            {slot.subject ? (
                              <div 
                                className="mapped-subject-chip"
                                draggable={!isCurrentCompleted}
                                onDragStart={() => !isCurrentCompleted && handleDragStart(slot.subject, false, slot.id)}
                              >
                                {!isCurrentCompleted && <GripVertical size={15} className="grip-icon" />}
                                <span className="subject-title">{slot.subject}</span>
                                <span className="marks-pill">{slot.maxMarks} Marks</span>
                              </div>
                            ) : (
                              <div className="empty-slot-placeholder">
                                {!isCurrentCompleted && <Plus size={14} />}
                                <span>{isCurrentCompleted ? 'Unassigned' : 'Drag subject here or click Edit'}</span>
                              </div>
                            )}
                          </td>

                          {/* 5. SESSION (MORNING / AFTERNOON ONLY - NO HOLIDAY) */}
                          <td className="cell-session">
                            <select 
                              className={`session-select-pill ${isAfternoon ? 'afternoon' : 'morning'}`}
                              value={slot.session === 'Afternoon' ? 'Afternoon' : 'Morning'}
                              onChange={(e) => !isCurrentCompleted && handleSessionChange(slot.id, e.target.value as 'Morning' | 'Afternoon')}
                              disabled={isCurrentCompleted}
                              title={isCurrentCompleted ? 'Timetable is locked.' : 'Select Session'}
                            >
                              <option value="Morning">Morning Session</option>
                              <option value="Afternoon">Afternoon Session</option>
                            </select>
                          </td>

                          {/* 6. ACTIONS */}
                          <td className="cell-actions" style={{ textAlign: 'center' }}>
                            <div className="row-action-buttons">
                              {!isCurrentCompleted ? (
                                <>
                                  {!isAfternoon && !currentClassTimetable.scheduledSlots.some(s => s.date === slot.date && s.session === 'Afternoon' && s.id !== slot.id) && (
                                    <button 
                                      className="action-icon-btn add-session" 
                                      onClick={() => handleAddSecondSessionRow(slot)}
                                      title={`Add 2nd Exam Session (Afternoon) on ${slot.day}`}
                                    >
                                      <Plus size={13} /> + Afternoon Exam
                                    </button>
                                  )}
                                  <button 
                                    className="action-icon-btn edit" 
                                    onClick={() => setEditingSlot({ className: activeClass, slot: { ...slot } })}
                                    title="Edit Row Parameters"
                                  >
                                    <Edit3 size={14} />
                                  </button>
                                  <button 
                                    className="action-icon-btn delete" 
                                    onClick={() => handleDeleteSlot(activeClass, slot.id)}
                                    title="Delete Row"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </>
                              ) : (
                                <span style={{ fontSize: '11px', color: '#94a3b8', fontStyle: 'italic' }}>
                                  <Lock size={12} style={{ display: 'inline', marginRight: '4px' }} />
                                  Locked
                                </span>
                              )}
                            </div>
                          </td>

                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="no-rows-msg">
                        No timetable rows added yet. Click <strong>"+ Add Timetable Row"</strong> to start scheduling.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* GRADING MATRIX FOOTER */}
            <div className="grading-matrix-footer">
              <div className="matrix-title">
                <Sliders size={16} />
                <span>Grading Scale & Evaluation Rules</span>
              </div>
              <div className="matrix-chips-row">
                {activeAssessment.grades.map(g => (
                  <div key={g.id} className="matrix-rule-chip">
                    <span className="rule-grade">{g.grade}</span>
                    <span className="rule-cond">{g.fromMarks} - {g.toMarks} Marks</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ============================================================ */}
      {/* ===== EDIT EXAM SLOT PARAMETERS MODAL ===== */}
      {/* ============================================================ */}
      {editingSlot && (
        <div className="modal-overlay" onClick={() => setEditingSlot(null)}>
          <div className="assessment-modal-card small-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-wrapper">
                <Calendar size={20} className="header-icon" />
                <div>
                  <h2>Edit Exam Day Parameters</h2>
                  <p>{editingSlot.className} — {editingSlot.slot.subject || 'Empty Slot'}</p>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setEditingSlot(null)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveSlotEdits} className="modal-form">
              <div className="modal-body-scroll" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                
                {/* 1. EXAM DATE */}
                <div className="form-field">
                  <label className="field-label">Exam Date <span className="req">*</span></label>
                  <input 
                    type="date" 
                    className="form-input"
                    value={editingSlot.slot.date}
                    onChange={e => {
                      const dateVal = e.target.value
                      const d = new Date(dateVal)
                      const dayName = isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', { weekday: 'long' })
                      setEditingSlot({
                        ...editingSlot,
                        slot: { ...editingSlot.slot, date: dateVal, day: dayName }
                      })
                    }}
                    required
                  />
                </div>

                {/* 2. DAY OF THE WEEK (UNCLICKABLE / READONLY) */}
                <div className="form-field">
                  <label className="field-label">Day of Week (Auto-generated)</label>
                  <input 
                    type="text" 
                    className="form-input"
                    value={editingSlot.slot.day || ''}
                    readOnly
                    disabled
                    style={{ backgroundColor: '#f1f5f9', cursor: 'not-allowed', color: '#64748b', fontWeight: 600 }}
                    placeholder="Auto-calculated from date"
                  />
                </div>

                {/* 3. SUBJECT */}
                <div className="form-field">
                  <label className="field-label">Subject Assigned</label>
                  <select 
                    className="form-input"
                    value={editingSlot.slot.subject || ''}
                    onChange={e => setEditingSlot({ ...editingSlot, slot: { ...editingSlot.slot, subject: e.target.value } })}
                  >
                    <option value="">-- Select Subject / Unassigned --</option>
                    {Array.from(new Set([
                      ...currentClassTimetable.subjectsPool,
                      ...(DEFAULT_CLASS_SUBJECTS[editingSlot.className] || []),
                      ...(editingSlot.slot.subject ? [editingSlot.slot.subject] : [])
                    ])).map(sub => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>

                {/* 4. MARKS */}
                <div className="form-field">
                  <label className="field-label">Marks (Maximum)</label>
                  <input 
                    type="number" 
                    className="form-input"
                    value={editingSlot.slot.maxMarks || 100}
                    onChange={e => setEditingSlot({ ...editingSlot, slot: { ...editingSlot.slot, maxMarks: Number(e.target.value) } })}
                    min="1"
                  />
                </div>

                {/* 5. TIME SLOT (FROM & TO CLOCK STYLE) */}
                <div className="form-field">
                  <label className="field-label">Time Duration (Clock Style) <span className="req">*</span></label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ fontSize: '11px', color: '#64748b', fontWeight: 600, marginBottom: '4px', display: 'block' }}>
                        From Time:
                      </label>
                      <input 
                        type="time" 
                        className="form-input"
                        value={parseTimeSlotTo24(editingSlot.slot.timeSlot || '09:00 AM - 12:00 PM').from24}
                        onChange={e => {
                          const newFrom24 = e.target.value
                          const currentTo24 = parseTimeSlotTo24(editingSlot.slot.timeSlot || '09:00 AM - 12:00 PM').to24
                          const from12 = convert24to12(newFrom24)
                          const to12 = convert24to12(currentTo24)
                          setEditingSlot({
                            ...editingSlot,
                            slot: { ...editingSlot.slot, timeSlot: `${from12} - ${to12}` }
                          })
                        }}
                        required
                      />
                    </div>

                    <span style={{ marginTop: '20px', fontWeight: 700, color: '#64748b', fontSize: '13px' }}>to</span>

                    <div style={{ flex: 1 }}>
                      <label style={{ fontSize: '11px', color: '#64748b', fontWeight: 600, marginBottom: '4px', display: 'block' }}>
                        To Time:
                      </label>
                      <input 
                        type="time" 
                        className="form-input"
                        value={parseTimeSlotTo24(editingSlot.slot.timeSlot || '09:00 AM - 12:00 PM').to24}
                        onChange={e => {
                          const newTo24 = e.target.value
                          const currentFrom24 = parseTimeSlotTo24(editingSlot.slot.timeSlot || '09:00 AM - 12:00 PM').from24
                          const from12 = convert24to12(currentFrom24)
                          const to12 = convert24to12(newTo24)
                          setEditingSlot({
                            ...editingSlot,
                            slot: { ...editingSlot.slot, timeSlot: `${from12} - ${to12}` }
                          })
                        }}
                        required
                      />
                    </div>
                  </div>
                  <span style={{ fontSize: '11px', color: '#5F3568', fontWeight: 600, marginTop: '4px', display: 'block' }}>
                    Formatted Duration: {editingSlot.slot.timeSlot || '09:00 AM - 12:00 PM'}
                  </span>
                </div>

                {/* 6. SESSION (NO HOLIDAY OPTION) */}
                <div className="form-field">
                  <label className="field-label">Session</label>
                  <select 
                    className="form-input"
                    value={editingSlot.slot.session === 'Afternoon' ? 'Afternoon' : 'Morning'}
                    onChange={e => {
                      const sess = e.target.value as 'Morning' | 'Afternoon'
                      const defaultTime = sess === 'Afternoon' ? '02:00 PM - 05:00 PM' : '09:00 AM - 12:00 PM'
                      setEditingSlot({
                        ...editingSlot,
                        slot: { 
                          ...editingSlot.slot, 
                          session: sess, 
                          timeSlot: editingSlot.slot.timeSlot || defaultTime
                        }
                      })
                    }}
                  >
                    <option value="Morning">Morning Session</option>
                    <option value="Afternoon">Afternoon Session</option>
                  </select>
                </div>

                {/* OPTIONAL TOGGLE: CREATE 2nd AFTERNOON SESSION ROW FOR THIS DAY */}
                {editingSlot.slot.session !== 'Afternoon' && !currentClassTimetable.scheduledSlots.some(s => s.date === editingSlot.slot.date && s.session === 'Afternoon' && s.id !== editingSlot.slot.id) && (
                  <div className="form-field" style={{ marginTop: '4px', background: '#fff7ed', padding: '12px 14px', borderRadius: '10px', border: '1px solid #fed7aa' }}>
                    <label className="checkbox-pill-label" style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={addAfternoonInModal}
                        onChange={e => setAddAfternoonInModal(e.target.checked)}
                        style={{ width: '16px', height: '16px', accentColor: '#ea580c' }}
                      />
                      <div>
                        <strong style={{ fontSize: '13px', color: '#c2410c', display: 'block' }}>
                          + Add 2nd Exam Session (Afternoon) on {editingSlot.slot.day || 'this Day'}
                        </strong>
                        <span style={{ fontSize: '11.5px', color: '#7c2d12' }}>
                          Creates an additional afternoon row (02:00 PM - 05:00 PM) for this date
                        </span>
                      </div>
                    </label>
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button type="button" className="cancel-btn" onClick={() => setEditingSlot(null)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  <Save size={16} /> Save Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* ===== NEW / EDIT ASSESSMENT MODAL DIALOG ===== */}
      {/* ============================================================ */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="assessment-modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-wrapper">
                <Award size={22} className="header-icon" />
                <div>
                  <h2>{editingAssessmentId ? 'Edit Assessment Parameters' : 'Create New Assessment'}</h2>
                  <p>Configure exam details, applicable standards, max marks, and grade range presets</p>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveAssessment} className="modal-form">
              <div className="modal-body-scroll">
                
                {/* SECTION 1: BASIC INFORMATION */}
                <div className="form-section">
                  <h4 className="section-title">
                    <BookOpen size={16} />
                    <span>1. General Assessment Details</span>
                  </h4>

                  <div className="form-grid-2">
                    <div className="form-field">
                      <label className="field-label">Academic Year <span className="req">*</span></label>
                      <select 
                        className="form-input" 
                        value={newAcademicYearId ?? ''}
                        onChange={e => {
                          const ayId = Number(e.target.value)
                          setNewAcademicYearId(ayId)
                          const ay = academicYearsList.find(a => a.id === ayId)
                          setNewAcademicYear(ay?.title || '')
                        }}
                        required
                      >
                        <option value="" disabled>Select Academic Year...</option>
                        {academicYearsList.map(ay => (
                          <option key={ay.id} value={ay.id}>{ay.title}</option>
                        ))}
                      </select>
                    </div>

                    <div className="form-field">
                      <label className="field-label">Assessment Name <span className="req">*</span></label>
                      <input 
                        type="text" 
                        className="form-input" 
                        placeholder="e.g. FA1, SA1, Mid-Term Exam"
                        value={newName}
                        onChange={e => setNewName(e.target.value)}
                        required 
                      />
                    </div>
                  </div>

                  <div className="form-grid-3" style={{ marginTop: '14px' }}>
                    <div className="form-field">
                      <label className="field-label">Max Marks / Subject <span className="req">*</span></label>
                      <input 
                        type="number" 
                        className="form-input" 
                        placeholder="e.g. 100"
                        value={maxMarks}
                        onChange={e => setMaxMarks(Number(e.target.value))}
                        min="1"
                        required 
                      />
                    </div>

                    <div className="form-field">
                      <label className="field-label">Start Date <span className="req">*</span></label>
                      <input 
                        type="date" 
                        className="form-input" 
                        value={startDate}
                        onChange={e => setStartDate(e.target.value)}
                        required 
                      />
                    </div>

                    <div className="form-field">
                      <label className="field-label">End Date <span className="req">*</span></label>
                      <input 
                        type="date" 
                        className="form-input" 
                        value={endDate}
                        onChange={e => setEndDate(e.target.value)}
                        required 
                      />
                    </div>
                  </div>
                </div>

                {/* SECTION 2: MULTI-SELECT CLASSES */}
                <div className="form-section">
                  <div className="section-title-row">
                    <h4 className="section-title">
                      <CheckSquare size={16} />
                      <span>2. Applicable Classes (Standards / Grades)</span>
                    </h4>
                    <button 
                      type="button" 
                      className="select-all-btn" 
                      onClick={handleSelectAllClasses}
                    >
                      {selectedClassIds.length === classesFromApi.length && classesFromApi.length > 0 ? 'Deselect All' : 'Select All'}
                    </button>
                  </div>

                  {loadingModalClasses ? (
                    <p style={{ color: '#5F3568', fontSize: '13px', marginTop: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ display: 'inline-block', width: '14px', height: '14px', border: '2px solid #5F3568', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
                      Loading classes for selected academic year...
                    </p>
                  ) : !newAcademicYearId ? (
                    <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '10px', fontStyle: 'italic' }}>
                      ← Please select an Academic Year first to see available classes.
                    </p>
                  ) : classesFromApi.length === 0 ? (
                    <p style={{ color: '#ef4444', fontSize: '13px', marginTop: '10px' }}>
                      No classes found for this academic year.
                    </p>
                  ) : (
                    <div className="classes-multiselect-grid" style={{ marginTop: '10px' }}>
                      {classesFromApi.map(cls => {
                        const isSelected = selectedClassIds.includes(cls.id)
                        return (
                          <div 
                            key={cls.id} 
                            className={`class-checkbox-pill ${isSelected ? 'selected' : ''}`}
                            onClick={() => toggleClassSelection(cls)}
                          >
                            <input 
                              type="checkbox" 
                              checked={isSelected}
                              onChange={() => {}}
                            />
                            <span>{cls.label}</span>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>

                {/* SECTION 3: GRADE DETAILS / RANGE PRESETS */}
                <div className="form-section">
                  <div className="section-title-row">
                    <h4 className="section-title">
                      <Sliders size={16} />
                      <span>3. Grade Details & Range Presets</span>
                    </h4>
                    <button 
                      type="button" 
                      className="add-grade-btn"
                      onClick={handleAddGradeRule}
                    >
                      <Plus size={14} /> Add Grade Level
                    </button>
                  </div>

                  <div className="grade-rules-table-wrapper">
                    <table className="grade-rules-table">
                      <thead>
                        <tr>
                          <th style={{ width: '110px' }}>Grade</th>
                          <th style={{ width: '120px' }}>From (Min)</th>
                          <th style={{ width: '120px' }}>To (Max)</th>
                          <th>Description / Remarks</th>
                          <th style={{ width: '50px' }}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {gradeRules.map((rule) => (
                          <tr key={rule.id}>
                            <td>
                              <input 
                                type="text" 
                                className="rule-input grade-code"
                                value={rule.grade}
                                onChange={e => handleUpdateGradeRule(rule.id, 'grade', e.target.value)}
                                placeholder="A+"
                              />
                            </td>
                            <td>
                              <input 
                                type="number" 
                                className="rule-input num"
                                value={rule.fromMarks}
                                onChange={e => handleUpdateGradeRule(rule.id, 'fromMarks', Number(e.target.value))}
                                placeholder="0"
                              />
                            </td>
                            <td>
                              <input 
                                type="number" 
                                className="rule-input num"
                                value={rule.toMarks}
                                onChange={e => handleUpdateGradeRule(rule.id, 'toMarks', Number(e.target.value))}
                                placeholder="100"
                              />
                            </td>
                            <td>
                              <input 
                                type="text" 
                                className="rule-input desc"
                                value={rule.description || ''}
                                onChange={e => handleUpdateGradeRule(rule.id, 'description', e.target.value)}
                                placeholder="e.g. Outstanding Performance"
                              />
                            </td>
                            <td>
                              <button 
                                type="button"
                                className="rule-delete-btn"
                                onClick={() => handleRemoveGradeRule(rule.id)}
                                title="Remove Grade"
                              >
                                <X size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>

              {/* MODAL FOOTER */}
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="cancel-btn" 
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  <Save size={16} /> {editingAssessmentId ? 'Save Assessment Changes' : 'Create Assessment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ASSESSMENT OVERVIEW DETAIL MODAL */}
      {viewingOverviewAssessment && (
        <div className="layout-modal-overlay" onClick={() => setViewingOverviewAssessment(null)}>
          <div className="layout-modal-card assessment-overview-modal" onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header">
              <div className="modal-header-title">
                <Award size={22} className="header-icon" style={{ color: '#5F3568' }} />
                <div>
                  <h3>{viewingOverviewAssessment.name} Overview</h3>
                  <span className={`assessment-status ${isAssessmentCompleted(viewingOverviewAssessment) ? 'completed' : viewingOverviewAssessment.status}`}>
                    {(isAssessmentCompleted(viewingOverviewAssessment) ? 'Completed' : viewingOverviewAssessment.status).toUpperCase()}
                  </span>
                </div>
              </div>
              <button className="layout-modal-close" onClick={() => setViewingOverviewAssessment(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="layout-modal-body" style={{ maxHeight: '76vh', overflowY: 'auto', padding: '24px' }}>
              <div className="overview-details-grid">
                <div className="overview-detail-item">
                  <span className="overview-detail-label">Academic Year</span>
                  <span className="overview-detail-value">
                    <Calendar size={14} style={{ color: '#5F3568' }} /> {viewingOverviewAssessment.academicYear}
                  </span>
                </div>
                <div className="overview-detail-item">
                  <span className="overview-detail-label">Start Date</span>
                  <span className="overview-detail-value">{viewingOverviewAssessment.startDate}</span>
                </div>
                <div className="overview-detail-item">
                  <span className="overview-detail-label">End Date</span>
                  <span className="overview-detail-value">{viewingOverviewAssessment.endDate}</span>
                </div>
                <div className="overview-detail-item">
                  <span className="overview-detail-label">Maximum Marks</span>
                  <span className="overview-detail-value">{viewingOverviewAssessment.maxMarks} Marks</span>
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1e293b', marginBottom: '10px' }}>
                  Applicable Classes ({viewingOverviewAssessment.classes.length})
                </h4>
                <div className="assessment-classes-pills">
                  {viewingOverviewAssessment.classes.map(cls => (
                    <span key={cls} className="class-pill" style={{ cursor: 'default' }}>{cls}</span>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1e293b', marginBottom: '10px' }}>
                  Grading Matrix ({viewingOverviewAssessment.grades.length} Levels)
                </h4>
                <table className="users-table" style={{ width: '100%' }}>
                  <thead>
                    <tr>
                      <th>Grade</th>
                      <th>Marks Range</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {viewingOverviewAssessment.grades.map(g => (
                      <tr key={g.id}>
                        <td><strong style={{ color: '#5F3568' }}>{g.grade}</strong></td>
                        <td>{g.fromMarks} - {g.toMarks} Marks</td>
                        <td>{g.description || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="layout-modal-footer">
              <button className="modal-cancel-btn" onClick={() => setViewingOverviewAssessment(null)}>
                Close
              </button>
              <button 
                className="modal-submit-btn" 
                onClick={() => {
                  const target = viewingOverviewAssessment
                  setViewingOverviewAssessment(null)
                  handleOpenEditAssessment(target)
                }}
              >
                <Edit3 size={15} /> Edit Assessment
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
