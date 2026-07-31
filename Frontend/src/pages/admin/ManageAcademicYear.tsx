import React, { useState, useEffect } from 'react'
import { 
  Search, 
  Plus, 
  Edit2, 
  X, 
  AlertTriangle, 
  Calendar, 
  Clock, 
  History,
  Sparkles,
  Filter
} from 'lucide-react'
import { getAllAcademicYears, createAcademicYear, updateAcademicYear } from '../../utils/academicYear'
import '../../styles/admin/ManageUsers.css'
import '../../styles/admin/AcademicYear.css'

export interface AcademicYearData {
  id: string | number
  yearTitle: string
  fromDate: string
  toDate: string
  status: 'Active' | 'Upcoming' | 'Completed'
}

// Parse LocalDateTime from backend — handles both array [2025,6,1,0,0,0] and ISO string "2025-06-01T00:00:00"
const parseLocalDateTimeField = (val: any): string => {
  if (!val) return ''
  // Jackson array format: [year, month, day, hour, min, sec]
  if (Array.isArray(val) && val.length >= 3) {
    const [year, month, day] = val
    const mm = String(month).padStart(2, '0')
    const dd = String(day).padStart(2, '0')
    return `${year}-${mm}-${dd}`
  }
  // ISO string format: "2025-06-01T00:00:00" or "2025-06-01"
  if (typeof val === 'string') {
    return val.split('T')[0]
  }
  return ''
}

// Helper to get present date in Indian Standard Time (IST - Asia/Kolkata)
const getISTDate = (): Date => {
  const now = new Date()
  const istDateStr = now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' })
  return new Date(istDateStr)
}

// Derive Academic Year title automatically from dates (e.g. 2025 - 2026)
const deriveTitle = (from: string, to: string): string => {
  if (!from || !to) return ''
  const startYear = new Date(from).getFullYear()
  const endYear = new Date(to).getFullYear()
  if (isNaN(startYear) || isNaN(endYear)) return ''
  return `${startYear} - ${endYear}`
}

// Derive status automatically based on dates and IST present date
const deriveStatusFromIST = (from: string, to: string): 'Active' | 'Upcoming' | 'Completed' => {
  if (!from || !to) return 'Upcoming'
  const istToday = getISTDate()
  const istTime = new Date(istToday.getFullYear(), istToday.getMonth(), istToday.getDate()).getTime()

  const startDate = new Date(from)
  const startTimestamp = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate()).getTime()

  const endDate = new Date(to)
  const endTimestamp = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 23, 59, 59).getTime()

  if (istTime >= startTimestamp && istTime <= endTimestamp) {
    return 'Active'
  } else if (istTime < startTimestamp) {
    return 'Upcoming'
  } else {
    return 'Completed'
  }
}

export default function ManageAcademicYear() {
  const [academicYears, setAcademicYears] = useState<AcademicYearData[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('All')
  
  // Modals state
  const [showModal, setShowModal] = useState(false)
  const [editingYear, setEditingYear] = useState<AcademicYearData | null>(null)

  // Form State (Only From & To dates)
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [formError, setFormError] = useState('')

  // Fetch academic years exclusively from backend database API
  const fetchAcademicYears = async () => {
    try {
      setLoading(true)
      const res = await getAllAcademicYears()
      const list = res.data || res.message || res
      if (Array.isArray(list)) {
        const mapped: AcademicYearData[] = list.map((item: any, idx: number) => {
          const from = parseLocalDateTimeField(item.from_timestamp)
          const to = parseLocalDateTimeField(item.to_timestamp)
          const title = deriveTitle(from, to)
          const computedStatus = deriveStatusFromIST(from, to)
          const ayId = Number(item.academic_year_id || item.id || (idx + 1))
          return {
            id: ayId,
            yearTitle: title || `Year ${ayId}`,
            fromDate: from,
            toDate: to,
            status: computedStatus
          }
        })
        setAcademicYears(mapped)
      } else {
        setAcademicYears([])
      }
    } catch (err) {
      console.error('Error fetching academic years from database:', err)
      setAcademicYears([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAcademicYears()
  }, [])

  // Stats calculations
  const totalYears = academicYears.length
  const upcomingCount = academicYears.filter(y => y.status === 'Upcoming').length
  const completedCount = academicYears.filter(y => y.status === 'Completed').length

  const handleOpenAddModal = () => {
    setEditingYear(null)
    setFromDate('')
    setToDate('')
    setFormError('')
    setShowModal(true)
  }

  const handleEditClick = (item: AcademicYearData) => {
    setEditingYear(item)
    setFromDate(item.fromDate)
    setToDate(item.toDate)
    setFormError('')
    setShowModal(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!fromDate || !toDate) {
      setFormError('Please select both From Date and To Date.')
      return
    }

    if (new Date(fromDate) > new Date(toDate)) {
      setFormError('From Date cannot be later than To Date.')
      return
    }

    const fromTimestamp = `${fromDate}T00:00:00`
    const toTimestamp = `${toDate}T23:59:59`

    try {
      if (editingYear) {
        await updateAcademicYear(editingYear.id, {
          from_timestamp: fromTimestamp,
          to_timestamp: toTimestamp,
        })
      } else {
        await createAcademicYear({
          from_timestamp: fromTimestamp,
          to_timestamp: toTimestamp,
        })
      }
      setShowModal(false)
      fetchAcademicYears()
    } catch (err: any) {
      console.error('Error saving academic year:', err)
      setFormError(err?.message || 'Failed to save academic year in database.')
    }
  }

  const formatDateString = (dateStr: string) => {
    if (!dateStr) return '-'
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return dateStr
    return d.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })
  }

  // Filtered List
  const filteredAcademicYears = academicYears.filter(item => {
    const formattedFrom = formatDateString(item.fromDate).toLowerCase()
    const formattedTo = formatDateString(item.toDate).toLowerCase()
    const q = searchQuery.toLowerCase()

    const matchesSearch = 
      item.yearTitle.toLowerCase().includes(q) ||
      item.fromDate.includes(q) ||
      item.toDate.includes(q) ||
      formattedFrom.includes(q) ||
      formattedTo.includes(q)

    const matchesStatus = statusFilter === 'All' || item.status === statusFilter

    return matchesSearch && matchesStatus
  })

  return (
    <div className="manage-academic-container">
      {/* Stats Section */}
      <div className="academic-stats-grid">
        <div className="academic-stat-card total-years-card">
          <div className="stat-left-group">
            <div className="stat-icon-box purple">
              <Calendar size={22} />
            </div>
            <div className="stat-details">
              <span className="stat-label">Total Academic Years</span>
              <span className="stat-value">{totalYears}</span>
            </div>
          </div>
          <button className="primary-add-btn inline-add-btn" onClick={handleOpenAddModal}>
            <Plus size={16} /> Add Academic Year
          </button>
        </div>

        <div className="academic-stat-card">
          <div className="stat-icon-box blue">
            <Clock size={22} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Upcoming Sessions</span>
            <span className="stat-value">{upcomingCount}</span>
          </div>
        </div>

        <div className="academic-stat-card">
          <div className="stat-icon-box gray">
            <History size={22} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Completed Sessions</span>
            <span className="stat-value">{completedCount}</span>
          </div>
        </div>
      </div>

      {/* Actions / Filter Bar */}
      <div className="academic-actions-bar" style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', width: '100%', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '280px' }}>
          <div className="search-box-wrapper" style={{ flex: 1, maxWidth: '100%' }}>
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search academic year..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="academic-search-input"
              style={{ width: '100%' }}
            />
          </div>
          <button type="button" className="table-search-btn" style={{ padding: '9px 18px', backgroundColor: '#5F3568', color: '#ffffff', border: 'none', fontWeight: 600, fontSize: '13.5px', cursor: 'pointer', whiteSpace: 'nowrap', borderRadius: '8px' }}>
            Search
          </button>
        </div>

        <div className="filter-box-wrapper">
          <Filter size={16} className="filter-icon" />
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            className="academic-status-select"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      {/* Table Container */}
      <div className="academic-table-card">
        <div className="table-responsive">
          <table className="academic-table">
            <thead>
              <tr>
                <th>Academic Year</th>
                <th>From Date (Start)</th>
                <th>To Date (End)</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="empty-table-cell" style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                    Loading academic years from database...
                  </td>
                </tr>
              ) : filteredAcademicYears.length > 0 ? (
                filteredAcademicYears.map((item, idx) => (
                  <tr key={`ay-${item.id}-${idx}`} className={item.status === 'Active' ? 'row-active' : ''}>
                    <td>
                      <div className="year-title-cell">
                        <span className="year-name">{item.yearTitle}</span>
                        {item.status === 'Active' && (
                          <span className="current-badge"><Sparkles size={11} /> Current</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className="date-text">{formatDateString(item.fromDate)}</span>
                    </td>
                    <td>
                      <span className="date-text">{formatDateString(item.toDate)}</span>
                    </td>
                    <td>
                      <span className={`status-badge ${item.status.toLowerCase()}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="text-right">
                      <div className="user-action-buttons" style={{ justifyContent: 'flex-end' }}>
                        <button 
                          className="user-action-btn edit" 
                          onClick={() => handleEditClick(item)} 
                          title="Edit Academic Year"
                        >
                          <Edit2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="empty-table-cell">
                    No academic years found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="layout-modal-overlay">
          <div className="academic-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="layout-modal-header">
              <div className="modal-header-title">
                <Calendar size={20} className="header-icon" />
                <h3>{editingYear ? 'Edit Academic Year' : 'Add Academic Year'}</h3>
              </div>
              <button className="layout-modal-close" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="academic-modal-body">
                {formError && (
                  <div className="form-error-alert">
                    <AlertTriangle size={16} />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="form-grid-row">
                  <div className="academic-form-group">
                    <label>From Date (Start) <span className="req">*</span></label>
                    <input
                      type="date"
                      value={fromDate}
                      onChange={(e) => setFromDate(e.target.value)}
                      required
                      className="academic-input"
                    />
                  </div>

                  <div className="academic-form-group">
                    <label>To Date (End) <span className="req">*</span></label>
                    <input
                      type="date"
                      value={toDate}
                      onChange={(e) => setToDate(e.target.value)}
                      required
                      className="academic-input"
                    />
                  </div>
                </div>

                {fromDate && toDate && (
                  <div className="preview-title-box">
                    <span className="preview-label">Calculated Academic Year:</span>
                    <span className="preview-value">{deriveTitle(fromDate, toDate)}</span>
                  </div>
                )}
              </div>

              <div className="layout-modal-footer">
                <button type="button" className="modal-cancel-btn" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="modal-submit-btn">
                  {editingYear ? 'Update Academic Year' : 'Create Academic Year'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
