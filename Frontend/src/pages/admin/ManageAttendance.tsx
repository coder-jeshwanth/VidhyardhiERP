import { useState, useEffect } from 'react'
import { Users, UserCheck, UserX, Search, RefreshCw, Edit3, Check, X } from 'lucide-react'
import {
  getAttendanceOverview,
  getAttendanceHistory,
  createAttendance,
  updateAttendance,
  type AttendanceOverviewData,
  type ClassOverviewItem,
  type AttendanceHistoryItem,
  type StudentAttendanceRecord
} from '../../utils/attendance'
import { getAllClasses } from '../../utils/classesAndSubjects'
import '../../styles/admin/Attendance.css'

export default function ManageAttendance() {
  const [activeTab, setActiveTab] = useState<'overview' | 'record'>('overview')
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [selectedClassId, setSelectedClassId] = useState<number>(27)
  const [classesList, setClassesList] = useState<{ id: number; name: string }[]>([
    { id: 27, name: '1st Standard' }
  ])

  const [searchQuery, setSearchQuery] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')

  const [loading, setLoading] = useState<boolean>(true)
  const [historyLoading, setHistoryLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  const [overviewData, setOverviewData] = useState<AttendanceOverviewData | null>(null)
  const [historyData, setHistoryData] = useState<AttendanceHistoryItem[]>([])

  // Row-level Inline Edit State
  const [editingStudentId, setEditingStudentId] = useState<number | null>(null)
  const [editRowStatus, setEditRowStatus] = useState<'Present' | 'Absent'>('Present')
  const [editRowRemarks, setEditRowRemarks] = useState<string>('')
  const [savingRowId, setSavingRowId] = useState<number | null>(null)

  // Load classes & overview on mount / date change
  const loadOverview = async (dateStr: string) => {
    setLoading(true)
    setError(null)
    try {
      const data = await getAttendanceOverview(dateStr)
      setOverviewData(data)
    } catch (err: any) {
      console.warn('Could not fetch attendance overview:', err)
      setError(err.message || 'Failed to fetch attendance overview')
    } finally {
      setLoading(false)
    }
  }

  // Load detailed history for class & date
  const loadHistory = async (classId: number, dateStr: string) => {
    setHistoryLoading(true)
    try {
      const history = await getAttendanceHistory(classId, dateStr)
      setHistoryData(history)
    } catch (err: any) {
      console.warn('Could not fetch attendance history:', err)
    } finally {
      setHistoryLoading(false)
    }
  }

  useEffect(() => {
    async function initClasses() {
      try {
        const clsRes = await getAllClasses()
        const clsData = clsRes.data || clsRes.message || clsRes
        if (Array.isArray(clsData) && clsData.length > 0) {
          const mapped = clsData.map((c: any) => ({
            id: Number(c.id),
            name: c.class_name || c.name || `Class ${c.id}`
          }))
          setClassesList(mapped)
          const firstId = mapped[0].id
          setSelectedClassId(firstId)
        }
      } catch (e) {
        console.warn('Could not fetch classes list:', e)
      }
    }

    initClasses()
  }, [])



  useEffect(() => {
    if (selectedDate) {
      loadOverview(selectedDate)
    }
  }, [selectedDate])

  useEffect(() => {
    if (selectedClassId && selectedDate) {
      loadHistory(selectedClassId, selectedDate)
      setEditingStudentId(null)
    }
  }, [selectedClassId, selectedDate])

  // Extract classes breakdown list from overviewData or fallback to classesList
  const classBreakdown: ClassOverviewItem[] = overviewData?.classes && overviewData.classes.length > 0
    ? overviewData.classes
    : classesList.map(c => ({
        class_id: c.id,
        class_name: c.name,
        total_students: 0,
        present_count: 0,
        absent_count: 0,
        attendance_percentage: 0
      }))

  // Calculate dynamic KPI Stats
  const totalSchoolStudents = overviewData?.total_students ?? classBreakdown.reduce((acc, c) => acc + c.total_students, 0)
  const totalSchoolPresent = overviewData?.present_today ?? classBreakdown.reduce((acc, c) => acc + c.present_count, 0)
  const totalSchoolAbsent = overviewData?.absent_today ?? (totalSchoolStudents - totalSchoolPresent)
  const schoolPercentage = overviewData?.attendance_percentage ?? (totalSchoolStudents > 0 ? Math.round((totalSchoolPresent / totalSchoolStudents) * 1000) / 10 : 0)

  const selectedClassInfo = classBreakdown.find(c => Number(c.class_id) === Number(selectedClassId))
  const selectedClassName = selectedClassInfo?.class_name || classesList.find(c => Number(c.id) === Number(selectedClassId))?.name || `Class ${selectedClassId}`

  const currentClassTotal = selectedClassInfo?.total_students || 0
  const currentClassPresent = selectedClassInfo?.present_count || 0
  const currentClassAbsent = selectedClassInfo?.absent_count || 0

  // Determine current display stats based on active tab / selection
  const kpiTotal = activeTab === 'overview' ? totalSchoolStudents : currentClassTotal
  const kpiPresent = activeTab === 'overview' ? totalSchoolPresent : currentClassPresent
  const kpiAbsent = activeTab === 'overview' ? totalSchoolAbsent : currentClassAbsent
  const kpiPercentage = activeTab === 'overview'
    ? schoolPercentage
    : (currentClassTotal > 0 ? Math.round((currentClassPresent / currentClassTotal) * 1000) / 10 : 0)

  const kpiSubtext = activeTab === 'overview' ? 'All Standards Combined' : `${selectedClassName} Record`

  const handleRowClick = (classId: number) => {
    setSelectedClassId(classId)
    setActiveTab('record')
    loadHistory(classId, selectedDate)
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setAppliedSearch(searchQuery.trim())
  }

  // Extract student records from historyData
  const currentStudentsList: StudentAttendanceRecord[] = historyData.length > 0 && historyData[0].records
    ? historyData[0].records
    : []

  const filteredStudents = currentStudentsList.filter(s => {
    if (!appliedSearch) return true
    const searchLower = appliedSearch.toLowerCase()
    const nameMatch = s.student_name ? s.student_name.toLowerCase().includes(searchLower) : false
    const rollMatch = s.roll_no ? String(s.roll_no).toLowerCase().includes(searchLower) : false
    return nameMatch || rollMatch
  })

  // Start editing a student row inline
  const handleStartEditRow = (student: StudentAttendanceRecord) => {
    setEditingStudentId(student.student_id)
    setEditRowStatus(student.status === 'Absent' ? 'Absent' : 'Present')
    setEditRowRemarks(student.remarks || '')
  }

  // Toggle status: Absent -> Present clears remarks; Present -> Absent keeps blank
  const handleToggleRowStatus = (newStatus: 'Present' | 'Absent') => {
    setEditRowStatus(newStatus)
    if (newStatus === 'Present') {
      setEditRowRemarks('')
    } else if (editRowStatus === 'Present' && newStatus === 'Absent') {
      setEditRowRemarks('')
    }
  }

  // Save inline row edit (PUT /attendance/id/:id or POST /attendance/new)
  const handleSaveRowEdit = async (studentId: number) => {
    setSavingRowId(studentId)
    try {
      const existingHistory = historyData.length > 0 ? historyData[0] : null

      if (existingHistory) {
        const targetRecord = currentStudentsList.find(s => s.student_id === studentId)
        const payloadRecord: any = {
          student_id: studentId,
          status: editRowStatus,
          remarks: editRowRemarks
        }
        if (targetRecord?.student_attendance_id) {
          payloadRecord.student_attendance_id = targetRecord.student_attendance_id
        }

        // 1. Try single record update with student_attendance_id
        try {
          await updateAttendance(existingHistory.id, { records: [payloadRecord] })
        } catch (err1: any) {
          // 2. Try full records list with student_attendance_id
          try {
            const fullRecords = currentStudentsList.map(s => ({
              student_attendance_id: s.student_attendance_id,
              student_id: s.student_id,
              status: s.student_id === studentId ? editRowStatus : (s.status || 'Present'),
              remarks: s.student_id === studentId ? editRowRemarks : (s.remarks || '')
            }))
            await updateAttendance(existingHistory.id, { records: fullRecords })
          } catch (err2: any) {
            // 3. Fallback to POST /api/v1/attendance/new
            const fullRecords = currentStudentsList.map(s => ({
              student_id: s.student_id,
              status: s.student_id === studentId ? editRowStatus : (s.status || 'Present'),
              remarks: s.student_id === studentId ? editRowRemarks : (s.remarks || '')
            }))
            await createAttendance({
              date: selectedDate,
              school_class_id: selectedClassId,
              time_period_id: 1,
              class_section_subject_id: 140,
              records: fullRecords
            })
          }
        }
      } else {
        // Construct new records list for POST /api/v1/attendance/new
        await createAttendance({
          date: selectedDate,
          school_class_id: selectedClassId,
          time_period_id: 1,
          class_section_subject_id: 140,
          records: [{
            student_id: studentId,
            status: editRowStatus,
            remarks: editRowRemarks
          }]
        })
      }



      setEditingStudentId(null)
      await loadHistory(selectedClassId, selectedDate)
      await loadOverview(selectedDate)
    } catch (err: any) {
      alert(err.message || 'Failed to save student attendance status')
    } finally {
      setSavingRowId(null)
    }
  }

  return (
    <div className="manage-attendance-container">
      {/* ===== TOP KPI CARDS (ALWAYS AT THE VERY TOP) ===== */}
      <div className="overview-stats-grid">
        <div className="stat-card primary">
          <div className="stat-icon-wrapper"><Users size={24} /></div>
          <div className="stat-info">
            <span className="stat-label">Total Students</span>
            <span className="stat-value">{kpiTotal}</span>
            <span className="stat-subtext" style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>{kpiSubtext}</span>
          </div>
        </div>
        <div className="stat-card success">
          <div className="stat-icon-wrapper"><UserCheck size={24} /></div>
          <div className="stat-info">
            <span className="stat-label">Present Today</span>
            <span className="stat-value">{kpiPresent}</span>
            <span className="stat-subtext" style={{ fontSize: '11.5px', color: '#16a34a', marginTop: '2px' }}>{kpiPercentage}% Attendance</span>
          </div>
        </div>
        <div className="stat-card danger">
          <div className="stat-icon-wrapper"><UserX size={24} /></div>
          <div className="stat-info">
            <span className="stat-label">Absent Today</span>
            <span className="stat-value">{kpiAbsent}</span>
            <span className="stat-subtext" style={{ fontSize: '11.5px', color: '#dc2626', marginTop: '2px' }}>Requires Attention</span>
          </div>
        </div>
      </div>

      {/* ===== TABS FOR SCHOOL OVERVIEW & DETAILED RECORD (BELOW KPI CARDS) ===== */}
      <div className="attendance-tabs">
        <button 
          className={`attendance-tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          School Overview
        </button>
        <button 
          className={`attendance-tab ${activeTab === 'record' ? 'active' : ''}`}
          onClick={() => setActiveTab('record')}
        >
          Detailed Record
        </button>
      </div>

      {activeTab === 'overview' ? (
        /* SCHOOL OVERVIEW TAB */
        <>
          <div className="filters-bar" style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '16px' }}>
            <div className="filter-group">
              <span className="filter-label">Date</span>
              <input 
                type="date" 
                className="filter-input" 
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '48px', background: '#fff', borderRadius: '12px' }}>
              <RefreshCw size={28} className="animate-spin" style={{ color: 'var(--primary-color)', marginBottom: '12px' }} />
              <p>Loading attendance overview from API...</p>
            </div>
          ) : error ? (
            <div style={{ padding: '24px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', textAlign: 'center' }}>
              <p style={{ color: '#dc2626', margin: 0 }}>{error}</p>
              <button className="load-btn" onClick={() => loadOverview(selectedDate)} style={{ marginTop: '12px' }}>Retry</button>
            </div>
          ) : (
            <div className="attendance-table-wrapper">
              <table className="attendance-table">
                <thead>
                  <tr>
                    <th>Class / Standard</th>
                    <th>Total Students</th>
                    <th>Present</th>
                    <th>Absent</th>
                    <th>Attendance %</th>
                  </tr>
                </thead>
                <tbody>
                  {classBreakdown.map(cls => {
                    const absent = cls.absent_count ?? (cls.total_students - cls.present_count)
                    const percentage = cls.attendance_percentage ?? (cls.total_students > 0 ? Math.round((cls.present_count / cls.total_students) * 100) : 0)
                    let barClass = ''
                    if (percentage < 85) barClass = 'danger'
                    else if (percentage < 95) barClass = 'warning'

                    return (
                      <tr 
                        key={cls.class_id} 
                        className="clickable-class-row"
                        onClick={() => handleRowClick(cls.class_id)}
                        title="Click to view detailed student attendance"
                      >
                        <td className="class-name-cell">{cls.class_name}</td>
                        <td>{cls.total_students}</td>
                        <td style={{ color: '#16a34a', fontWeight: 600 }}>{cls.present_count}</td>
                        <td style={{ color: '#dc2626', fontWeight: 600 }}>{absent}</td>
                        <td style={{ width: '28%' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                            <span style={{ fontWeight: 600 }}>{percentage}%</span>
                          </div>
                          <div className="progress-bar-container">
                            <div className={`progress-bar-fill ${barClass}`} style={{ width: `${percentage}%` }}></div>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        /* DETAILED RECORD TAB */
        <>
          <div className="filters-bar" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div className="filter-group">
              <span className="filter-label">Date</span>
              <input 
                type="date" 
                className="filter-input" 
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
              />
            </div>
            <div className="filter-group">
              <span className="filter-label">Class</span>
              <select 
                className="filter-select"
                value={selectedClassId}
                onChange={e => setSelectedClassId(Number(e.target.value))}
              >
                {classesList.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <button className="load-btn" onClick={() => loadHistory(selectedClassId, selectedDate)}>
              Load Records
            </button>
          </div>



          {historyLoading ? (
            <div style={{ textAlign: 'center', padding: '48px', background: '#fff', borderRadius: '12px' }}>
              <RefreshCw size={28} className="animate-spin" style={{ color: 'var(--primary-color)', marginBottom: '12px' }} />
              <p>Loading student attendance records from API...</p>
            </div>
          ) : currentStudentsList.length > 0 ? (
            <div className="attendance-table-wrapper">
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-dark)' }}>
                  {selectedClassName} Student Attendance ({selectedDate})
                </h3>
                <form onSubmit={handleSearchSubmit} className="search-form-group" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  {/* Expanded Search Input towards Left (width 360px) */}
                  <div className="search-wrapper" style={{ position: 'relative', width: '360px' }}>
                    <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                    <input 
                      type="text" 
                      placeholder="Search student by name or roll no..." 
                      value={searchQuery}
                      onChange={e => {
                        setSearchQuery(e.target.value)
                        setAppliedSearch(e.target.value)
                      }}
                      style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13.5px' }}
                    />
                  </div>
                  <button type="submit" className="search-submit-btn" style={{ padding: '8px 16px', borderRadius: '8px', background: 'var(--primary-color)', color: '#fff', border: 'none', fontWeight: 600, fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Search size={14} /> Search
                  </button>
                </form>
              </div>
              <table className="attendance-table">
                <thead>
                  <tr>
                    <th style={{ width: '100px' }}>Roll No</th>
                    <th>Student Name</th>
                    <th style={{ width: '200px' }}>Status</th>
                    <th>Remarks</th>
                    <th style={{ width: '110px', textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.length > 0 ? (
                    filteredStudents.map(student => {
                      const isEditing = editingStudentId === student.student_id
                      const isSaving = savingRowId === student.student_id

                      return (
                        <tr key={student.student_attendance_id || student.student_id}>
                          <td style={{ fontWeight: 600 }}>{student.roll_no ? String(student.roll_no).padStart(3, '0') : '—'}</td>
                          <td style={{ fontWeight: 600, color: '#1e293b' }}>{student.student_name}</td>
                          <td>
                            {isEditing ? (
                              <div style={{ display: 'flex', gap: '6px' }}>
                                <button
                                  type="button"
                                  onClick={() => handleToggleRowStatus('Present')}
                                  style={{
                                    padding: '4px 10px',
                                    borderRadius: '6px',
                                    fontSize: '12px',
                                    fontWeight: 700,
                                    border: editRowStatus === 'Present' ? 'none' : '1px solid #cbd5e1',
                                    background: editRowStatus === 'Present' ? '#16a34a' : '#f8fafc',
                                    color: editRowStatus === 'Present' ? '#ffffff' : '#64748b',
                                    cursor: 'pointer'
                                  }}
                                >
                                  Present
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleRowStatus('Absent')}
                                  style={{
                                    padding: '4px 10px',
                                    borderRadius: '6px',
                                    fontSize: '12px',
                                    fontWeight: 700,
                                    border: editRowStatus === 'Absent' ? 'none' : '1px solid #cbd5e1',
                                    background: editRowStatus === 'Absent' ? '#dc2626' : '#f8fafc',
                                    color: editRowStatus === 'Absent' ? '#ffffff' : '#64748b',
                                    cursor: 'pointer'
                                  }}
                                >
                                  Absent
                                </button>
                              </div>
                            ) : (
                              <span className={`attendance-status ${student.status.toLowerCase()}`}>
                                {student.status}
                              </span>
                            )}
                          </td>
                          <td>
                            {isEditing ? (
                              <input
                                type="text"
                                placeholder="e.g. Sick leave"
                                value={editRowRemarks}
                                onChange={e => setEditRowRemarks(e.target.value)}
                                style={{
                                  width: '100%',
                                  padding: '5px 10px',
                                  borderRadius: '6px',
                                  border: '1px solid #cbd5e1',
                                  fontSize: '12.5px',
                                  outline: 'none'
                                }}
                              />
                            ) : (
                              <span style={{ color: '#64748b', fontSize: '13px' }}>
                                {student.remarks || '—'}
                              </span>
                            )}
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            {isEditing ? (
                              <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                                <button
                                  type="button"
                                  onClick={() => handleSaveRowEdit(student.student_id)}
                                  disabled={isSaving}
                                  title="Save Changes"
                                  style={{
                                    background: '#16a34a',
                                    color: '#ffffff',
                                    border: 'none',
                                    borderRadius: '6px',
                                    padding: '5px 8px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center'
                                  }}
                                >
                                  <Check size={15} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingStudentId(null)}
                                  title="Cancel"
                                  style={{
                                    background: '#f1f5f9',
                                    color: '#64748b',
                                    border: '1px solid #cbd5e1',
                                    borderRadius: '6px',
                                    padding: '5px 8px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center'
                                  }}
                                >
                                  <X size={15} />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleStartEditRow(student)}
                                className="action-btn edit"
                                title="Edit status and remarks"
                                style={{
                                  background: 'none',
                                  border: '1px solid #e2e8f0',
                                  borderRadius: '6px',
                                  padding: '5px 10px',
                                  color: '#5F3568',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  fontSize: '12.5px',
                                  fontWeight: 600
                                }}
                              >
                                <Edit3 size={14} /> Edit
                              </button>
                            )}
                          </td>
                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                        No matching students found for "{appliedSearch}".
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '64px', backgroundColor: '#fff', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
              <Users size={48} color="#cbd5e1" style={{ marginBottom: '16px' }} />
              <h3 style={{ color: '#475569', marginBottom: '8px' }}>No Attendance Records Found</h3>
              <p style={{ color: '#94a3b8' }}>Select a date and class, then click "Load Records" to view student attendance.</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
