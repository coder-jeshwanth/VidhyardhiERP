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
import { getAllClasses, getAllSubjects } from '../../utils/classesAndSubjects'
import { getAllTeachers } from '../../utils/teacher'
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
  const [teachersMap, setTeachersMap] = useState<Record<string, string>>({})

  const [selectedClassId, setSelectedClassId] = useState<number>(0)
  const [hasLoadedData, setHasLoadedData] = useState<boolean>(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [gridData, setGridData] = useState<GridData | null>(null)

  // Slot Assignment Modal State
  const [showSlotModal, setShowSlotModal] = useState(false)
  const [editingCell, setEditingCell] = useState<{ day: string; period: PeriodItem } | null>(null)
  const [selectedSubjectId, setSelectedSubjectId] = useState<number>(1)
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
          const mapped = ayData.map((ay: any) => ({
            id: Number(ay.id),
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

      try {
        const tchRes = await getAllTeachers()
        const tchData = tchRes.teachers || tchRes.data || tchRes.message || (Array.isArray(tchRes) ? tchRes : [])
        if (Array.isArray(tchData)) {
          const map: Record<string, string> = {}
          tchData.forEach((t: any) => {
            const fName = (t.first_name || t.firstName || '').trim()
            const lName = (t.last_name || t.lastName || '').trim()
            const teacherName = (fName || lName) ? `${fName} ${lName}`.trim() : (t.name || t.full_name || '')

            if (teacherName) {
              if (Array.isArray(t.school_class)) {
                t.school_class.forEach((sc: any) => {
                  if (sc.subject_name) map[sc.subject_name.toLowerCase().trim()] = teacherName
                  if (sc.class_section_subject_id) map[String(sc.class_section_subject_id)] = teacherName
                })
              }
              if (Array.isArray(t.assignments)) {
                t.assignments.forEach((a: any) => {
                  const sName = a.subjectName || a.subject_name
                  if (sName) map[sName.toLowerCase().trim()] = teacherName
                  if (a.subjectId || a.class_section_subject_id) map[String(a.subjectId || a.class_section_subject_id)] = teacherName
                })
              }
              if (t.subject_name) map[t.subject_name.toLowerCase().trim()] = teacherName
              if (t.subject) map[String(t.subject).toLowerCase().trim()] = teacherName
            }
          })
          if (Object.keys(map).length > 0) {
            setTeachersMap(map)
          }
        }
      } catch (e) {
        console.warn('Could not fetch teachers list:', e)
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
      setSelectedClassId(mapped[0].id)
    } else {
      setClassesList([])
      setSelectedClassId(0)
    }

    // Reset gridData until user clicks "Load Data"
    setGridData(null)
    setHasLoadedData(false)
    setError(null)
  }, [selectedAcademicYearId, allRawClasses])

  // Fetch subjects mapping for a class
  const fetchSubjectsForClass = async (classId: number, currentGrid?: GridData | null) => {
    try {
      const subMap = new Map<number, string>()
      const activeGrid = currentGrid || gridData
      if (activeGrid?.periods) {
        activeGrid.periods.forEach(p => {
          if (p.days) {
            Object.values(p.days).forEach((slot: any) => {
              const cssId = slot.class_section_subject_id || slot.id
              if (cssId && slot.subject_name) {
                subMap.set(Number(cssId), slot.subject_name)
              }
            })
          }
        })
      }

      if (allRawClasses.length > 0) {
        const foundCls = allRawClasses.find((c: any) => Number(c.id) === Number(classId))
        if (foundCls) {
          const subArr = foundCls.class_section_subjects || foundCls.subjects || foundCls.class_subjects
          if (Array.isArray(subArr)) {
            subArr.forEach((s: any, idx: number) => {
              const cssId = s.class_section_subject_id || s.id || (140 + idx)
              const name = s.subject_name || s.name || (typeof s === 'string' ? s : `Subject ${cssId}`)
              if (cssId && name) {
                subMap.set(Number(cssId), name)
              }
            })
          }
        }
      }

      if (subMap.size === 0) {
        const subRes = await getAllSubjects()
        const subData = subRes.data || subRes.message || subRes
        if (Array.isArray(subData) && subData.length > 0) {
          subData.forEach((s: any, idx: number) => {
            const cssId = s.class_section_subject_id || s.id || (140 + idx)
            const name = s.name || s.subject_name || 'Subject'
            subMap.set(Number(cssId), name)
          })
        }
      }

      if (subMap.size > 0) {
        const mapped = Array.from(subMap.entries()).map(([id, name]) => ({ id, name }))
        setSubjectsList(mapped)
        setSelectedSubjectId(mapped[0].id)
      }
    } catch (e) {
      console.warn('Could not fetch class subjects list:', e)
    }
  }

  // Explicit Load Data handler
  const handleLoadData = async () => {
    if (!selectedClassId || selectedClassId === 0) {
      setHasLoadedData(true)
      setGridData(null)
      setError('No classes available for the selected academic year.')
      return
    }

    setLoading(true)
    setError(null)
    setHasLoadedData(true)

    try {
      const data = await getTimetableGrid(selectedClassId)
      setGridData(data)
      await fetchSubjectsForClass(selectedClassId, data)
    } catch (err: any) {
      console.error('Error fetching timetable grid:', err)
      setError(err.message || 'Failed to fetch timetable grid for this class')
      setGridData(null)
    } finally {
      setLoading(false)
    }
  }


  // Handle slot cell click
  const handleCellClick = (day: string, period: PeriodItem) => {
    if (!isEditMode) return
    setEditingCell({ day, period })
    setShowSlotModal(true)
  }

  // Assign slot handler (POST /api/v1/admin/timetable/slot/assign)
  const handleSaveSlotAssignment = async () => {
    if (!editingCell || !selectedClassId) return
    setAssigningSlot(true)
    try {
      const payload: AssignSlotPayload = {
        school_class_id: selectedClassId,
        time_period_id: editingCell.period.period_id,
        day_of_week: editingCell.day.toUpperCase(),
        class_section_subject_id: Number(selectedSubjectId)
      }
      await assignSlot(payload)
      setShowSlotModal(false)
      await handleLoadData()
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
      await handleLoadData()
    } catch (err: any) {
      alert(err.message || 'Failed to delete slot')
    }
  }

  // Add / Edit Period Handlers
  const handleOpenAddPeriod = () => {
    setEditingPeriod(null)
    setPeriodFormName('')
    setPeriodFormStart('09:15')
    setPeriodFormEnd('09:55')
    setPeriodFormIsBreak(false)
    setShowPeriodModal(true)
  }

  const handleOpenEditPeriod = (p: PeriodItem) => {
    setEditingPeriod(p)
    setPeriodFormName(p.period_name)
    setPeriodFormStart(p.start_time ? p.start_time.substring(0, 5) : '09:15')
    setPeriodFormEnd(p.end_time ? p.end_time.substring(0, 5) : '09:55')
    setPeriodFormIsBreak(p.is_break)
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
        await createPeriod({
          academic_year_id: 6,
          school_class_id: selectedClassId,
          period_name: periodFormName,
          start_time: formattedStart,
          end_time: formattedEnd,
          is_break: periodFormIsBreak,
          sequence_order: existingCount + 1
        })
      }
      setShowPeriodModal(false)
      await handleLoadData()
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
      await handleLoadData()
    } catch (err: any) {
      alert(err.message || 'Failed to delete period')
    }
  }


  // Active periods list from gridData or default fallback
  const displayPeriods: PeriodItem[] = gridData?.periods && gridData.periods.length > 0
    ? gridData.periods
    : defaultPeriodsTemplate

  return (
    <div className="manage-timetable-container">
      <div className="manage-timetable-header">
        <div>
          <h2 className="manage-timetable-title">School Timetable</h2>
          {gridData?.class_name && (
            <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748b' }}>
              Class: <strong>{gridData.class_name}</strong>
            </p>
          )}
        </div>
        <div className="manage-timetable-controls" style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          {/* 1. Academic Year Select */}
          {academicYearsList.length > 0 && (
            <div className="class-selector-wrapper">
              <select
                className="custom-select"
                value={selectedAcademicYearId}
                onChange={(e) => setSelectedAcademicYearId(e.target.value ? Number(e.target.value) : '')}
                style={{ background: '#f8fafc', borderColor: '#cbd5e1', fontWeight: 600 }}
              >
                {academicYearsList.map(ay => (
                  <option key={ay.id} value={ay.id}>{ay.title}</option>
                ))}
              </select>
            </div>
          )}

          {/* 2. Filtered Class Select */}
          <div className="class-selector-wrapper">
            <select
              className="custom-select"
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(Number(e.target.value))}
              disabled={classesList.length === 0}
            >
              {classesList.length > 0 ? (
                classesList.map(c => <option key={c.id} value={c.id}>{c.name}</option>)
              ) : (
                <option value={0}>-- No Classes in Selected Academic Year --</option>
              )}
            </select>
          </div>

          {/* 3. Load Data Button */}
          <button
            className="edit-mode-btn"
            onClick={handleLoadData}
            style={{ background: 'var(--primary-color)', borderColor: 'var(--primary-color)', color: '#ffffff', fontWeight: 700 }}
          >
            Load Data
          </button>

          {isEditMode && (
            <button
              className="edit-mode-btn"
              onClick={handleOpenAddPeriod}
              style={{ background: '#059669', borderColor: '#059669' }}
            >
              <Plus size={16} /> Add Period
            </button>
          )}

          <button
            className={`edit-mode-btn ${isEditMode ? 'active' : ''}`}
            onClick={() => setIsEditMode(!isEditMode)}
          >
            {isEditMode ? <><Check size={16} /> Finish Editing</> : <><Edit3 size={16} /> Edit Schedule</>}
          </button>
        </div>
      </div>

      {!hasLoadedData ? (
        <div style={{ textAlign: 'center', padding: '56px 24px', background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', margin: '20px 0' }}>
          <Clock size={36} style={{ color: 'var(--primary-color)', marginBottom: '12px', opacity: 0.8 }} />
          <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#1e293b' }}>School Timetable Schedule</h3>
          <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b' }}>
            Select an Academic Year and Class above, then click <strong>"Load Data"</strong> to view or edit the timetable schedule.
          </p>
        </div>
      ) : loading ? (
        <div style={{ textAlign: 'center', padding: '48px', background: '#fff', borderRadius: '12px' }}>
          <RefreshCw size={28} className="animate-spin" style={{ color: 'var(--primary-color)', marginBottom: '12px' }} />
          <p>Loading timetable grid from API...</p>
        </div>
      ) : error || selectedClassId === 0 ? (
        <div style={{ padding: '36px 24px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', textAlign: 'center', margin: '20px 0' }}>
          <p style={{ color: '#dc2626', margin: '0 0 12px 0', fontWeight: 600, fontSize: '14.5px' }}>
            {error || 'No classes found for the selected academic year.'}
          </p>
          <button className="edit-mode-btn" onClick={handleLoadData} style={{ marginTop: '4px' }}>Retry Load Data</button>
        </div>
      ) : (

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

                              const subNameLower = (slot.subject_name || '').toLowerCase().trim()
                              const cssIdStr = slot.class_section_subject_id ? String(slot.class_section_subject_id) : ''
                              const teacherDisplayName = slot.teacher_name || teachersMap[cssIdStr] || teachersMap[subNameLower] || ''





                              return (
                                <div
                                  className={`session-cell ${isEditMode ? 'edit-mode' : ''}`}
                                  onClick={() => handleCellClick(day, period)}
                                  title={isEditMode ? "Click to edit assignment" : ""}
                                  style={{
                                    backgroundColor: colors.bg,
                                    borderLeft: `4px solid ${colors.border}`,
                                    borderColor: isEditMode ? 'var(--primary-light)' : colors.border,
                                    position: 'relative'
                                  }}
                                >
                                  <span className="session-subject" style={{ color: colors.text }}>
                                    {slot.subject_name || 'Subject'}
                                  </span>
                                  <span className="session-teacher">{teacherDisplayName}</span>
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
      )}

      {/* Assign Session Modal (POST /api/v1/admin/timetable/slot/assign) */}
      {showSlotModal && editingCell && (
        <div className="layout-modal-overlay" onClick={() => setShowSlotModal(false)}>
          <div className="layout-modal-card" onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header">
              <h3>Assign Subject ({editingCell.day}, {editingCell.period.period_name})</h3>
              <button className="layout-modal-close" onClick={() => setShowSlotModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="layout-modal-body">
              <div className="modal-form-group">
                <label>Select Subject</label>
                <select
                  className="custom-select"
                  style={{ width: '100%' }}
                  value={selectedSubjectId}
                  onChange={e => setSelectedSubjectId(Number(e.target.value))}
                >
                  {subjectsList.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="layout-modal-footer">
              <button className="modal-cancel-btn" onClick={() => setShowSlotModal(false)}>Cancel</button>
              <button
                className="modal-submit-btn"
                onClick={handleSaveSlotAssignment}
                disabled={assigningSlot}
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
                    onChange={e => setPeriodFormIsBreak(e.target.checked)}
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
