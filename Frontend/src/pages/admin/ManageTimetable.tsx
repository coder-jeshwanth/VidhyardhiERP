import { useState, useEffect } from 'react'
import { Edit3, Check, X, Plus, Trash2, RefreshCw, Clock } from 'lucide-react'
import {
  getTimetableGrid,
  createPeriod,
  updatePeriod,
  deletePeriod,
  assignSlot,
  deleteSlot,
  type GridData,
  type PeriodItem,
  type AssignSlotPayload
} from '../../utils/timetable'
import { getAllClasses, getAllSubjects, getSubjectsByClassId } from '../../utils/classesAndSubjects'
import { getAllAcademicYears } from '../../utils/academicYear'
import '../../styles/admin/Timetable.css'

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const formatAyTitle = (ay: any) => {
  if (ay.title) return ay.title
  if (ay.from_timestamp && ay.to_timestamp) {
    const fromYr = new Date(ay.from_timestamp).getFullYear()
    const toYr = new Date(ay.to_timestamp).getFullYear()
    if (!isNaN(fromYr) && !isNaN(toYr)) return `${fromYr}-${toYr}`
  }
  return `Academic Year ${ay.id}`
}

const defaultPeriodsTemplate: PeriodItem[] = [
  { period_id: 1, period_name: 'Period I', start_time: '09:15:00', end_time: '09:55:00', is_break: false, sequence_order: 1 },
  { period_id: 2, period_name: 'Period II', start_time: '09:55:00', end_time: '10:35:00', is_break: false, sequence_order: 2 },
  { period_id: 3, period_name: 'Snack Break', start_time: '10:35:00', end_time: '10:45:00', is_break: true, sequence_order: 3 },
  { period_id: 4, period_name: 'Period III', start_time: '10:45:00', end_time: '11:25:00', is_break: false, sequence_order: 4 },
  { period_id: 5, period_name: 'Period IV', start_time: '11:25:00', end_time: '12:05:00', is_break: false, sequence_order: 5 },
  { period_id: 6, period_name: 'Period V', start_time: '12:05:00', end_time: '12:45:00', is_break: false, sequence_order: 6 },
  { period_id: 7, period_name: 'Lunch Break', start_time: '12:45:00', end_time: '13:15:00', is_break: true, sequence_order: 7 },
  { period_id: 8, period_name: 'Period VI', start_time: '13:15:00', end_time: '13:55:00', is_break: false, sequence_order: 8 },
  { period_id: 9, period_name: 'Period VII', start_time: '13:55:00', end_time: '14:35:00', is_break: false, sequence_order: 9 },
  { period_id: 10, period_name: 'Period VIII', start_time: '14:35:00', end_time: '15:15:00', is_break: false, sequence_order: 10 },
  { period_id: 11, period_name: 'Period IX', start_time: '15:15:00', end_time: '15:55:00', is_break: false, sequence_order: 11 },
  { period_id: 12, period_name: 'Activity Period', start_time: '15:55:00', end_time: '16:30:00', is_break: false, sequence_order: 12 }
]

const getSubjectColors = (subject: string) => {
  const normalized = subject.toLowerCase()
  if (normalized.includes('elga') || normalized.includes('eng')) return { bg: '#e0f2fe', text: '#0369a1', border: '#38bdf8' }
  if (normalized.includes('hin')) return { bg: '#ffedd5', text: '#c2410c', border: '#fb923c' }
  if (normalized.includes('tel')) return { bg: '#fef3c7', text: '#b45309', border: '#fcd34d' }
  if (normalized.includes('evs') || normalized.includes('sci')) return { bg: '#dcfce7', text: '#15803d', border: '#4ade80' }
  if (normalized.includes('math')) return { bg: '#fae8ff', text: '#86198f', border: '#e879f9' }
  if (normalized.includes('com') || normalized.includes('robot')) return { bg: '#e0e7ff', text: '#3730a3', border: '#818cf8' }
  if (normalized.includes('classic') || normalized.includes('music')) return { bg: '#fce7f3', text: '#be185d', border: '#f472b6' }
  if (normalized.includes('yoga')) return { bg: '#ccfbf1', text: '#0f766e', border: '#2dd4bf' }
  if (normalized.includes('drill') || normalized.includes('pet')) return { bg: '#fee2e2', text: '#b91c1c', border: '#f87171' }
  if (normalized.includes('western')) return { bg: '#dbeafe', text: '#1d4ed8', border: '#60a5fa' }
  if (normalized.includes('stick') || normalized.includes('fenc')) return { bg: '#ffedd5', text: '#9a3412', border: '#fb923c' }
  if (normalized.includes('karate')) return { bg: '#fef08a', text: '#854d0e', border: '#facc15' }
  return { bg: '#f3f4f6', text: '#374151', border: '#cbd5e1' }
}

const fmtTimeDisplay = (timeStr: string) => {
  if (!timeStr) return ''
  const parts = timeStr.split(':')
  if (parts.length >= 2) {
    return `${parts[0]}:${parts[1]}`
  }
  return timeStr
}

export default function ManageTimetable() {
  const [academicYearsList, setAcademicYearsList] = useState<{ id: number; title: string }[]>([])
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState<number | string>('')
  const [allRawClasses, setAllRawClasses] = useState<any[]>([])
  const [classesList, setClassesList] = useState<{ id: number; name: string }[]>([])
  const [subjectsList, setSubjectsList] = useState<{ id: number; name: string }[]>([])
  const [subjectTeacherMap, setSubjectTeacherMap] = useState<Map<number, string>>(new Map())
  const [subjectNameTeacherMap, setSubjectNameTeacherMap] = useState<Map<string, string>>(new Map())
  const [rawCssMappings, setRawCssMappings] = useState<Array<{
    class_section_subject_id: number;
    subject_id: number;
    subject_name: string;
    teacher_id: number | null;
    teacher_name: string | null;
  }>>([])


  const [selectedClassId, setSelectedClassId] = useState<number>(0)
  const [hasLoadedData, setHasLoadedData] = useState<boolean>(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [loading, setLoading] = useState(false)
  const [_error, setError] = useState<string | null>(null)


  const [gridData, setGridData] = useState<GridData | null>(null)
  const [expandedSlotKeys, setExpandedSlotKeys] = useState<Record<string, boolean>>({})

  const toggleExpandSlot = (slotKey: string) => {
    setExpandedSlotKeys(prev => ({
      ...prev,
      [slotKey]: !prev[slotKey]
    }))
  }

  // Slot Assignment Modal State
  const [showSlotModal, setShowSlotModal] = useState(false)
  const [editingCell, setEditingCell] = useState<{ day: string; period: PeriodItem } | null>(null)
  const [selectedSubjectId, setSelectedSubjectId] = useState<number>(1)
  const [modalSelectedSubjectName, setModalSelectedSubjectName] = useState<string>('')
  const [modalSelectedCssId, setModalSelectedCssId] = useState<number>(0)
  const [modalSelectedTeacherId, setModalSelectedTeacherId] = useState<number>(0)
  const [assigningSlot, setAssigningSlot] = useState(false)

  // Period Modal State (New / Edit)
  const [showPeriodModal, setShowPeriodModal] = useState(false)
  const [editingPeriod, setEditingPeriod] = useState<PeriodItem | null>(null)
  const [periodFormName, setPeriodFormName] = useState('')
  const [periodFormStart, setPeriodFormStart] = useState('09:15')
  const [periodFormEnd, setPeriodFormEnd] = useState('09:55')
  const [periodFormIsBreak, setPeriodFormIsBreak] = useState(false)
  const [savingPeriod, setSavingPeriod] = useState(false)

  // Initial load options
  useEffect(() => {
    async function initOptions() {
      try {
        const ayRes = await getAllAcademicYears()
        const ayData = ayRes.data || ayRes.message || (Array.isArray(ayRes) ? ayRes : [])
        if (Array.isArray(ayData) && ayData.length > 0) {
          const mapped = ayData.map((ay: any, idx: number) => ({
            id: Number(ay.academic_year_id || ay.id || (idx + 1)),
            title: formatAyTitle(ay)
          }))
          setAcademicYearsList(mapped)
          setSelectedAcademicYearId(mapped[0].id)
        }
      } catch (e) {
        console.warn('Could not fetch academic years list:', e)
      }

      try {
        const clsRes = await getAllClasses()
        const clsData = clsRes.data || clsRes.message || clsRes
        if (Array.isArray(clsData)) {
          setAllRawClasses(clsData)
        }
      } catch (e) {
        console.warn('Could not fetch classes list:', e)
      }
    }

    initOptions()
  }, [])

  // Filter classes dynamically whenever selectedAcademicYearId or allRawClasses change!
  useEffect(() => {
    if (!selectedAcademicYearId || allRawClasses.length === 0) {
      setClassesList([])
      setSelectedClassId(0)
      setGridData(null)
      return
    }

    const selAyObj = academicYearsList.find(a => String(a.id) === String(selectedAcademicYearId))
    const selAyTitle = selAyObj?.title || ''

    const filtered = allRawClasses.filter((c: any) => {
      if (c.academic_year_id && String(c.academic_year_id) === String(selectedAcademicYearId)) return true
      if (c.academic_year && String(c.academic_year) === String(selectedAcademicYearId)) return true
      if (c.academic_year_title && c.academic_year_title === selAyTitle) return true
      if (c.academic_year && c.academic_year === selAyTitle) return true
      return false
    })

    if (filtered.length > 0) {
      const mapped = filtered.map((c: any) => ({
        id: Number(c.id),
        name: c.class_name || c.name || `Class ${c.id}`
      }))
      setClassesList(mapped)
    } else {
      setClassesList([])
    }
    setSelectedClassId(0)

    // Reset gridData until user clicks "Load Data"
    setGridData(null)
    setHasLoadedData(false)
    setError(null)
  }, [selectedAcademicYearId, allRawClasses])

  // Fetch subjects mapping for a class
  // Fetch subjects mapping specifically for the selected class
  const fetchSubjectsForClass = async (classId: number, _currentGrid?: GridData | null) => {

    try {
      let subList: { id: number; name: string }[] = []

      // 1. Try fetching subjects assigned specifically to this class via getSubjectsByClassId API
      try {
        const res = await getSubjectsByClassId(classId)
        const data = res.data || res.message || (Array.isArray(res) ? res : [])
        if (Array.isArray(data) && data.length > 0) {
          const idTMap = new Map<number, string>()
          const nameTMap = new Map<string, string>()

          const mappings = data.map((s: any) => ({
            class_section_subject_id: Number(s.class_section_subject_id || s.id),
            subject_id: Number(s.subject_id || s.id),
            subject_name: s.subject_name || s.name || s.subjectName || `Subject ${s.id}`,
            teacher_id: s.teacher_id ? Number(s.teacher_id) : null,
            teacher_name: (s.teacher_name || s.teacherName || '').trim() || null
          }))
          setRawCssMappings(mappings)

          subList = mappings.map((s: any) => {
            const cssId = s.class_section_subject_id
            const sName = s.subject_name
            const tName = s.teacher_name || ''
            if (tName) {
              idTMap.set(cssId, tName)
              if (s.subject_id) idTMap.set(Number(s.subject_id), tName)
              nameTMap.set(sName.toLowerCase(), tName)
            }
            return {
              id: cssId,
              name: sName
            }
          })
          setSubjectTeacherMap(idTMap)
          setSubjectNameTeacherMap(nameTMap)
        }
      } catch (err) {
        console.warn('Could not fetch subjects by class ID via API:', err)
      }

      // 2. Fallback: check allRawClasses for class_section_subjects / subjects / class_subjects
      if (subList.length === 0 && allRawClasses.length > 0) {
        const foundCls = allRawClasses.find((c: any) => Number(c.id) === Number(classId))
        if (foundCls) {
          const subArr = foundCls.class_section_subjects || foundCls.subjects || foundCls.class_subjects
          if (Array.isArray(subArr) && subArr.length > 0) {
            subList = subArr.map((s: any, idx: number) => ({
              id: Number(s.class_section_subject_id || s.subject_id || s.id || (idx + 1)),
              name: s.subject_name || s.name || (typeof s === 'string' ? s : `Subject ${s.id}`)
            }))
          }
        }
      }

      // 3. Fallback to getAllSubjects if class has no specific subjects configured yet
      if (subList.length === 0) {
        const subRes = await getAllSubjects()
        const subData = subRes.data || subRes.message || (Array.isArray(subRes) ? subRes : [])
        if (Array.isArray(subData) && subData.length > 0) {
          subList = subData.map((s: any) => ({
            id: Number(s.id),
            name: s.name || s.subject_name || s.subjectName || `Subject ${s.id}`
          }))
        }
      }

      // De-duplicate items by ID
      const uniqueMap = new Map<number, string>()
      subList.forEach(s => {
        if (s.id && s.name) uniqueMap.set(s.id, s.name)
      })
      const finalMapped = Array.from(uniqueMap.entries()).map(([id, name]) => ({ id, name }))

      setSubjectsList(finalMapped)
      if (finalMapped.length > 0) {
        setSelectedSubjectId(finalMapped[0].id)
      }
    } catch (e) {
      console.warn('Error in fetchSubjectsForClass:', e)
    }
  }

  // Explicit Load Data handler (supports silent background refresh to prevent UI flickering)
  const handleLoadData = async (isSilent = false) => {
    if (!selectedClassId || selectedClassId === 0) {
      setHasLoadedData(true)
      setGridData(null)
      setError('No classes available for the selected academic year.')
      return
    }

    if (!isSilent) {
      setLoading(true)
    }
    setError(null)
    setHasLoadedData(true)

    try {
      const data = await getTimetableGrid(selectedClassId)
      setGridData(data)
      await fetchSubjectsForClass(selectedClassId, data)
    } catch (err: any) {
      console.error('Error fetching timetable grid:', err)
      if (!isSilent) {
        setError(err.message || 'Failed to fetch timetable grid for this class')
        setGridData(null)
      }
    } finally {
      if (!isSilent) {
        setLoading(false)
      }
    }
  }


  // Handle slot cell click: Initialize subject & teacher selection in modal
  const handleCellClick = (day: string, period: PeriodItem) => {
    if (!isEditMode) return
    setEditingCell({ day, period })

    const existingSlot = period.days ? (period.days[day] || period.days[day.toUpperCase()] || period.days[day.toLowerCase()]) : null
    const initSubName = existingSlot?.subject_name || ''
    const initCssId = Number(existingSlot?.class_section_subject_id || existingSlot?.subject_id || 0)
    const initTeacherId = Number(existingSlot?.teacher_id || 0)

    if (existingSlot && initSubName) {
      setModalSelectedSubjectName(initSubName)
      setModalSelectedCssId(initCssId)
      setModalSelectedTeacherId(initTeacherId || initCssId)
    } else {
      setModalSelectedSubjectName('')
      setModalSelectedCssId(0)
      setModalSelectedTeacherId(0)
    }

    setSelectedSubjectId(initCssId)
    setShowSlotModal(true)
  }

  // Handle modal subject dropdown change: auto-filter matching teacher(s)
  const handleModalSubjectChange = (subjectName: string) => {
    setModalSelectedSubjectName(subjectName)
    if (!subjectName) {
      setModalSelectedCssId(0)
      setModalSelectedTeacherId(0)
      return
    }
    const matching = rawCssMappings.filter(m => m.subject_name.toLowerCase() === subjectName.toLowerCase())
    if (matching.length === 1) {
      setModalSelectedCssId(matching[0].class_section_subject_id)
      setModalSelectedTeacherId(matching[0].teacher_id || matching[0].class_section_subject_id)
    } else {
      setModalSelectedCssId(0)
      setModalSelectedTeacherId(0)
    }
  }

  // Assign slot handler (POST /api/v1/admin/timetable/slot/assign)
  const handleSaveSlotAssignment = async () => {
    const cssIdToSubmit = modalSelectedCssId || selectedSubjectId
    if (!editingCell || !selectedClassId || !cssIdToSubmit || cssIdToSubmit === 0) {
      alert('Please select both a subject and a teacher.')
      return
    }
    setAssigningSlot(true)
    try {
      const payload: AssignSlotPayload = {
        school_class_id: selectedClassId,
        time_period_id: editingCell.period.period_id,
        day_of_week: editingCell.day.toUpperCase(),
        class_section_subject_id: Number(cssIdToSubmit),
        teacher_id: modalSelectedTeacherId > 0 ? modalSelectedTeacherId : undefined
      }
      await assignSlot(payload)
      setShowSlotModal(false)
      await handleLoadData(true)
    } catch (err: any) {
      alert(err.message || 'Failed to assign slot')
    } finally {
      setAssigningSlot(false)
    }
  }

  // Delete slot handler (DELETE /api/v1/admin/timetable/slot/id/{id})
  const handleDeleteSlot = async (slotId: number) => {
    if (!window.confirm('Are you sure you want to remove this timetable slot?')) return
    try {
      await deleteSlot(slotId)
      await handleLoadData(true)
    } catch (err: any) {
      alert(err.message || 'Failed to delete slot')
    }
  }

  // Add / Edit Period Handlers
  const handleOpenAddPeriod = () => {
    setEditingPeriod(null)

    const existingPeriods = displayPeriods.length > 0 ? displayPeriods : (gridData?.periods || [])
    
    // Count only non-break academic periods for "Period N" numbering
    const nonBreakCount = existingPeriods.filter(p => !p.is_break).length
    let nextStart = '09:15'
    let nextEnd = '09:55'
    let nextName = `Period ${nonBreakCount + 1}`

    if (existingPeriods.length > 0) {
      const lastP = existingPeriods[existingPeriods.length - 1]

      if (lastP.end_time) {
        const timeParts = String(lastP.end_time).split(':')
        if (timeParts.length >= 2) {
          const hrs = parseInt(timeParts[0], 10)
          const mins = parseInt(timeParts[1], 10)
          
          if (!isNaN(hrs) && !isNaN(mins)) {
            const startPadH = String(hrs).padStart(2, '0')
            const startPadM = String(mins).padStart(2, '0')
            nextStart = `${startPadH}:${startPadM}`

            // Default new period duration: 40 minutes starting from previous period's end_time
            let totalMins = hrs * 60 + mins + 40
            let endH = Math.floor(totalMins / 60) % 24
            let endM = totalMins % 60

            const endPadH = String(endH).padStart(2, '0')
            const endPadM = String(endM).padStart(2, '0')
            nextEnd = `${endPadH}:${endPadM}`
          }
        }
      }
    }

    setPeriodFormName(nextName)
    setPeriodFormStart(nextStart)
    setPeriodFormEnd(nextEnd)
    setPeriodFormIsBreak(false)
    setShowPeriodModal(true)
  }

  const handleOpenEditPeriod = (p: PeriodItem) => {
    setEditingPeriod(p)
    setPeriodFormName(p.period_name)
    setPeriodFormStart(fmtTimeDisplay(p.start_time))
    setPeriodFormEnd(fmtTimeDisplay(p.end_time))
    setPeriodFormIsBreak(Boolean(p.is_break))
    setShowPeriodModal(true)
  }

  const formatTimePayload = (t: string) => {
    if (!t) return '09:00:00'
    const parts = t.split(':')
    if (parts.length === 2) return `${t}:00`
    return t
  }

  const handleSavePeriod = async () => {
    if (!periodFormName.trim()) {
      alert('Period name is required')
      return
    }
    setSavingPeriod(true)
    try {
      const formattedStart = formatTimePayload(periodFormStart)
      const formattedEnd = formatTimePayload(periodFormEnd)

      if (editingPeriod) {
        // PUT /api/v1/admin/timetable/period/id/:id
        await updatePeriod(editingPeriod.period_id, {
          period_name: periodFormName,
          start_time: formattedStart,
          end_time: formattedEnd
        })
      } else {
        // POST /api/v1/admin/timetable/period/new
        const existingCount = gridData?.periods?.length || defaultPeriodsTemplate.length
        const ayId = Number(selectedAcademicYearId) || (academicYearsList[0] ? Number(academicYearsList[0].id) : 1)
        await createPeriod({
          academic_year_id: ayId,
          school_class_id: selectedClassId,
          period_name: periodFormName,
          start_time: formattedStart,
          end_time: formattedEnd,
          is_break: periodFormIsBreak,
          sequence_order: existingCount + 1
        })
      }
      setShowPeriodModal(false)
      await handleLoadData(true)
    } catch (err: any) {
      alert(err.message || 'Failed to save period')
    } finally {
      setSavingPeriod(false)
    }
  }

  const handleDeletePeriodItem = async (pId: number) => {
    if (!window.confirm('Are you sure you want to delete this period?')) return
    try {
      await deletePeriod(pId)
      await handleLoadData(true)
    } catch (err: any) {
      alert(err.message || 'Failed to delete period')
    }
  }


  // Helper to parse time string (HH:mm) to total minutes from midnight for robust sorting
  const timeToMinutes = (timeStr: string | null | undefined): number => {
    if (!timeStr) return 0
    const parts = String(timeStr).split(':')
    const hours = parseInt(parts[0] || '0', 10)
    const minutes = parseInt(parts[1] || '0', 10)
    return hours * 60 + minutes
  }

  // Active periods list from gridData sorted chronologically by start_time
  const displayPeriods: PeriodItem[] = (gridData?.periods && Array.isArray(gridData.periods))
    ? [...gridData.periods].sort((a, b) => {
        const minsA = timeToMinutes(a.start_time)
        const minsB = timeToMinutes(b.start_time)
        if (minsA !== minsB) {
          return minsA - minsB
        }
        return (a.sequence_order || a.period_id || 0) - (b.sequence_order || b.period_id || 0)
      })
    : []

  return (
    <div className="manage-timetable-container" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Labeled Filter Card Header */}
      <div className="marks-filters-card">
        <div className="marks-filters-grid" style={{ gridTemplateColumns: '1fr 1fr 180px', gap: '16px', alignItems: 'flex-end' }}>
          <div className="marks-filter-group">
            <label className="marks-filter-label" style={{ fontWeight: 700, fontSize: '12.5px', color: '#1e293b', marginBottom: '6px', display: 'block' }}>
              Select Academic Year
            </label>
            <select
              className="marks-filter-select"
              value={selectedAcademicYearId}
              onChange={(e) => setSelectedAcademicYearId(e.target.value ? Number(e.target.value) : '')}
            >
              {academicYearsList.map(ay => (
                <option key={ay.id} value={ay.id}>{ay.title}</option>
              ))}
            </select>
          </div>

          <div className="marks-filter-group">
            <label className="marks-filter-label" style={{ fontWeight: 700, fontSize: '12.5px', color: '#1e293b', marginBottom: '6px', display: 'block' }}>
              Select Class
            </label>
            <select
              className="marks-filter-select"
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(Number(e.target.value))}
            >
              <option value={0}>Select Class</option>
              {classesList.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="marks-filter-group">
            <button
              className="marks-load-btn"
              style={{ width: '100%', padding: '9.5px 14px', justifyContent: 'center', fontWeight: 700 }}
              onClick={() => handleLoadData()}
            >
              Load Data
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {!hasLoadedData ? (
        <div className="marks-empty-state" style={{ background: '#ffffff', padding: '48px 24px', borderRadius: '14px', border: '1px solid rgba(95, 53, 104, 0.1)' }}>
          <div className="marks-empty-icon"><Clock size={44} style={{ color: '#5F3568' }} /></div>
          <h3 style={{ margin: '12px 0 6px', fontSize: '17px', color: '#1e293b' }}>Select Academic Year & Class</h3>
          <p style={{ margin: 0, color: '#64748b', fontSize: '13.5px' }}>
            Select Academic Year and Class above, then click <strong>"Load Data"</strong> to view or edit the timetable schedule.
          </p>
        </div>
      ) : loading ? (
        <div style={{ textAlign: 'center', padding: '48px', background: '#fff', borderRadius: '12px' }}>
          <RefreshCw size={28} className="animate-spin" style={{ color: '#5F3568', marginBottom: '12px' }} />
          <p style={{ color: '#64748b', margin: 0 }}>Loading timetable from database...</p>
        </div>
      ) : displayPeriods.length === 0 ? (
        <div className="marks-empty-state" style={{ background: '#ffffff', padding: '48px 24px', borderRadius: '14px', border: '1px solid rgba(95, 53, 104, 0.1)', textAlign: 'center' }}>
          <div className="marks-empty-icon"><Clock size={44} style={{ color: '#5F3568' }} /></div>
          <h3 style={{ margin: '12px 0 6px', fontSize: '18px', fontWeight: 700, color: '#1e293b' }}>
            No timetable added for this class
          </h3>
          <p style={{ margin: '0 0 20px 0', color: '#64748b', fontSize: '14px', maxWidth: '440px' }}>
            No timetable added for this class. Please add the timetable so that this will be displayed.
          </p>
          <button
            className="marks-load-btn"
            onClick={handleOpenAddPeriod}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 22px' }}
          >
            <Plus size={16} /> Add First Period
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Timetable Header & Action Buttons */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', background: '#ffffff', padding: '14px 20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>
                Class Timetable — {gridData?.class_name || (classesList.find(c => c.id === selectedClassId)?.name)}
              </h3>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <button
                className="edit-mode-btn"
                onClick={handleOpenAddPeriod}
                style={{ background: '#059669', borderColor: '#059669', color: '#ffffff', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Plus size={15} /> Add Period
              </button>

              <button
                className={`edit-mode-btn ${isEditMode ? 'active' : ''}`}
                onClick={() => setIsEditMode(!isEditMode)}
              >
                {isEditMode ? <><Check size={15} /> Finish Editing</> : <><Edit3 size={15} /> Edit Schedule</>}
              </button>
            </div>
          </div>

        <div className="timetable-grid-wrapper">
          <table className="timetable-grid">
            <thead>
              <tr>
                <th style={{ width: '180px' }}>Period & Time</th>
                {days.map(day => <th key={day}>{day}</th>)}
              </tr>
            </thead>
            <tbody>
              {displayPeriods.map(period => {
                const timeLabel = `${fmtTimeDisplay(period.start_time)} - ${fmtTimeDisplay(period.end_time)}`
                const daysMap = period.days || {}

                return (
                  <tr key={period.period_id}>
                    <td>
                      <div className="time-col-content" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                          <span style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-dark, #1e293b)' }}>
                            {period.period_name}
                          </span>
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '11.5px',
                            fontWeight: 600,
                            color: '#475569',
                            background: '#f1f5f9',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            width: 'fit-content'
                          }}>
                            <Clock size={11} style={{ color: '#64748b' }} /> {timeLabel}
                          </span>
                        </div>
                        {isEditMode && (
                          <div style={{ display: 'flex', gap: '4px' }}>
                            <button
                              style={{ background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer', padding: '2px' }}
                              onClick={() => handleOpenEditPeriod(period)}
                              title="Edit Period"
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '2px' }}
                              onClick={() => handleDeletePeriodItem(period.period_id)}
                              title="Delete Period"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    </td>

                    {period.is_break ? (
                      <td colSpan={6} className="break-cell">
                        <span className="break-badge">{period.period_name} ({timeLabel})</span>
                      </td>
                    ) : (
                      days.map(day => {
                        const dayUpper = day.toUpperCase()
                        const slot = daysMap[dayUpper] || daysMap[day]

                        return (
                          <td key={`${day}-${period.period_id}`} style={{ padding: '8px' }}>
                            {slot ? (() => {
                              const colors = getSubjectColors(slot.subject_name || 'Subject')
                              const teacherDisplayName = slot.teacher_name
                                || (slot.class_section_subject_id ? subjectTeacherMap.get(Number(slot.class_section_subject_id)) : '')
                                || (slot.subject_id ? subjectTeacherMap.get(Number(slot.subject_id)) : '')
                                || (slot.subject_name ? subjectNameTeacherMap.get(slot.subject_name.toLowerCase()) : '')
                                || ''

                              const slotKey = `${day}-${period.period_id}`
                              const isExpanded = !!expandedSlotKeys[slotKey]

                              return (
                                <div
                                  className={`session-cell ${isEditMode ? 'edit-mode' : 'clickable-slot'}`}
                                  onClick={() => {
                                    if (isEditMode) {
                                      handleCellClick(day, period)
                                    } else {
                                      toggleExpandSlot(slotKey)
                                    }
                                  }}
                                  title={isEditMode ? "Click to edit assignment" : isExpanded ? "Click to collapse" : "Click to view teacher details"}
                                  style={{
                                    backgroundColor: colors.bg,
                                    borderLeft: `4px solid ${colors.border}`,
                                    borderColor: isEditMode ? 'var(--primary-light)' : colors.border,
                                    position: 'relative',
                                    padding: isExpanded ? '10px 14px' : '8px 12px',
                                    cursor: 'pointer',
                                    transition: 'all 0.25s ease',
                                    boxShadow: isExpanded ? '0 4px 12px rgba(0, 0, 0, 0.12)' : 'none',
                                    transform: isExpanded ? 'scale(1.04)' : 'none',
                                    zIndex: isExpanded ? 5 : 1
                                  }}
                                >
                                  <span className="session-subject" style={{ color: colors.text, fontSize: '13px', fontWeight: 700 }}>
                                    {slot.subject_name || 'Subject'}
                                  </span>

                                  {isExpanded && (
                                    <span
                                      className="session-teacher"
                                      style={{
                                        fontSize: '11.5px',
                                        fontWeight: 600,
                                        color: '#1e1b4b',
                                        marginTop: '6px',
                                        background: 'rgba(255, 255, 255, 0.95)',
                                        padding: '3px 8px',
                                        borderRadius: '6px',
                                        border: '1px solid rgba(95, 53, 104, 0.25)',
                                        display: 'block',
                                        textAlign: 'center',
                                        width: '100%',
                                        boxSizing: 'border-box'
                                      }}
                                    >
                                      {teacherDisplayName || 'Teacher Not Assigned'}
                                    </span>
                                  )}

                                  {isEditMode && slot.slot_id && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        handleDeleteSlot(slot.slot_id!)
                                      }}
                                      style={{
                                        position: 'absolute',
                                        top: '4px',
                                        right: '4px',
                                        background: '#fee2e2',
                                        border: 'none',
                                        borderRadius: '4px',
                                        color: '#dc2626',
                                        cursor: 'pointer',
                                        padding: '2px 4px'
                                      }}
                                      title="Remove slot"
                                    >
                                      <X size={12} />
                                    </button>
                                  )}
                                </div>
                              )
                            })() : (
                              <div
                                className={`empty-session-cell ${isEditMode ? 'edit-mode' : ''}`}
                                onClick={() => handleCellClick(day, period)}
                                title={isEditMode ? "Click to assign" : ""}
                              >
                                {isEditMode ? '+' : '-'}
                              </div>
                            )}
                          </td>
                        )
                      })
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {/* Assign Session Modal (POST /api/v1/admin/timetable/slot/assign) */}
      {showSlotModal && editingCell && (
        <div className="layout-modal-overlay" onClick={() => setShowSlotModal(false)}>
          <div className="layout-modal-card" style={{ maxWidth: '460px' }} onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header">
              <h3 style={{ fontSize: '16.5px', fontWeight: 700 }}>
                Assign Subject ({editingCell.day}, {editingCell.period.period_name})
              </h3>
              <button className="layout-modal-close" onClick={() => setShowSlotModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="layout-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '20px' }}>
              {/* Field 1: SELECT SUBJECT */}
              <div className="modal-form-group">
                <label style={{ fontSize: '12px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>
                  SELECT SUBJECT
                </label>
                <select
                  className="custom-select"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', fontSize: '13.5px' }}
                  value={modalSelectedSubjectName}
                  onChange={e => handleModalSubjectChange(e.target.value)}
                >
                  <option value="">Select Subject</option>
                  {(rawCssMappings.length > 0
                    ? Array.from(new Set(rawCssMappings.map(m => m.subject_name)))
                    : subjectsList.map(s => s.name)
                  ).map(sName => (
                    <option key={sName} value={sName}>{sName}</option>
                  ))}
                </select>
              </div>

              {/* Field 2: SELECT TEACHER */}
              <div className="modal-form-group">
                <label style={{ fontSize: '12px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>
                  SELECT TEACHER
                </label>
                <select
                  className="custom-select"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', fontSize: '13.5px' }}
                  value={modalSelectedTeacherId}
                  onChange={e => {
                    const selectedVal = Number(e.target.value)
                    setModalSelectedTeacherId(selectedVal)
                    // Match class_section_subject_id from mapping
                    const match = rawCssMappings.find(m =>
                      m.subject_name.toLowerCase() === modalSelectedSubjectName.toLowerCase() &&
                      (m.teacher_id === selectedVal || m.class_section_subject_id === selectedVal)
                    )
                    if (match) {
                      setModalSelectedCssId(match.class_section_subject_id)
                    } else if (selectedVal > 0) {
                      setModalSelectedCssId(selectedVal)
                    } else {
                      setModalSelectedCssId(0)
                    }
                  }}
                  disabled={!modalSelectedSubjectName}
                >
                  {!modalSelectedSubjectName ? (
                    <option value={0}>Select Subject First</option>
                  ) : (
                    <>
                      <option value={0}>Select Teacher</option>
                      {rawCssMappings
                        .filter(m => m.subject_name.toLowerCase() === modalSelectedSubjectName.toLowerCase())
                        .map((m, idx) => {
                          const optionVal = m.teacher_id || m.class_section_subject_id
                          return (
                            <option key={`${m.class_section_subject_id}-${m.teacher_id || idx}`} value={optionVal}>
                              {m.teacher_name || 'Teacher Not Assigned'}
                            </option>
                          )
                        })
                      }
                    </>
                  )}
                </select>
              </div>
            </div>
            <div className="layout-modal-footer" style={{ padding: '14px 20px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button className="modal-cancel-btn" onClick={() => setShowSlotModal(false)}>Cancel</button>
              <button
                className="modal-submit-btn"
                onClick={handleSaveSlotAssignment}
                disabled={assigningSlot || !modalSelectedCssId}
              >
                {assigningSlot ? 'Saving...' : 'Save Assignment'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Period Modal with Time Pickers (POST /period/new or PUT /period/id/:id) */}
      {showPeriodModal && (
        <div className="layout-modal-overlay" onClick={() => setShowPeriodModal(false)}>
          <div className="layout-modal-card" style={{ maxWidth: '440px' }} onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header">
              <h3 style={{ fontSize: '17px', fontWeight: 700 }}>
                {editingPeriod ? 'Edit Period Details' : 'Create New Time Period'}
              </h3>
              <button className="layout-modal-close" onClick={() => setShowPeriodModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="layout-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="modal-form-group">
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px', display: 'block' }}>
                  Period Title
                </label>
                <input
                  type="text"
                  className="custom-select"
                  style={{ width: '100%', padding: '9px 12px', fontSize: '13.5px' }}
                  value={periodFormName}
                  onChange={e => setPeriodFormName(e.target.value)}
                  placeholder="e.g. Period IV, Snack Break, Lunch Break"
                />
              </div>

              {/* 2-Column Time Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="modal-form-group">
                  <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Clock size={13} style={{ color: '#6366f1' }} /> Start Time
                  </label>
                  <input
                    type="time"
                    step="60"
                    className="custom-select"
                    style={{ width: '100%', padding: '8px 10px', fontSize: '13.5px' }}
                    value={periodFormStart}
                    onChange={e => setPeriodFormStart(e.target.value)}
                  />
                </div>
                <div className="modal-form-group">
                  <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Clock size={13} style={{ color: '#6366f1' }} /> End Time
                  </label>
                  <input
                    type="time"
                    step="60"
                    className="custom-select"
                    style={{ width: '100%', padding: '8px 10px', fontSize: '13.5px' }}
                    value={periodFormEnd}
                    onChange={e => setPeriodFormEnd(e.target.value)}
                  />
                </div>
              </div>

              {!editingPeriod && (
                <div style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '12px 14px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px'
                }}>
                  <input
                    type="checkbox"
                    id="isBreakCheck"
                    checked={periodFormIsBreak}
                    onChange={e => {
                      const isChecked = e.target.checked
                      setPeriodFormIsBreak(isChecked)
                      if (isChecked) {
                        if (periodFormName.startsWith('Period ')) {
                          setPeriodFormName('Snack Break')
                        }
                      } else {
                        const existingPeriods = displayPeriods.length > 0 ? displayPeriods : (gridData?.periods || [])
                        const nonBreakCount = existingPeriods.filter(p => !p.is_break).length
                        setPeriodFormName(`Period ${nonBreakCount + 1}`)
                      }
                    }}
                    style={{ marginTop: '3px', cursor: 'pointer' }}
                  />
                  <div>
                    <label htmlFor="isBreakCheck" style={{ fontSize: '13.5px', fontWeight: 700, color: '#1e293b', cursor: 'pointer' }}>
                      Mark as School Break
                    </label>
                    <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#64748b', lineHeight: 1.35 }}>
                      Enable for interval breaks (e.g. Lunch or Snack break) that span across all days of the week.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="layout-modal-footer">
              <button className="modal-cancel-btn" onClick={() => setShowPeriodModal(false)}>Cancel</button>
              <button
                className="modal-submit-btn"
                onClick={handleSavePeriod}
                disabled={savingPeriod}
              >
                {savingPeriod ? 'Saving Period...' : (editingPeriod ? 'Update Period' : 'Create Period')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
