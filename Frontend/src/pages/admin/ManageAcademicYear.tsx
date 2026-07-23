import React, { useState } from 'react'
import { 
  Search, 
  Plus, 
  Edit2, 
  Trash2, 
  X, 
  AlertTriangle, 
  Calendar, 
  Clock, 
  History,
  Sparkles,
  Filter
} from 'lucide-react'
import '../../styles/admin/ManageUsers.css'
import '../../styles/admin/AcademicYear.css'

export interface AcademicYearData {
  id: string
  yearTitle: string
  fromDate: string
  toDate: string
  status: 'Active' | 'Upcoming' | 'Completed'
}

const mockAcademicYears: AcademicYearData[] = [
  {
    id: 'AY-2025-26',
    yearTitle: '2025 - 2026',
    fromDate: '2025-06-01',
    toDate: '2026-05-31',
    status: 'Active'
  },
  {
    id: 'AY-2026-27',
    yearTitle: '2026 - 2027',
    fromDate: '2026-06-01',
    toDate: '2027-05-31',
    status: 'Upcoming'
  },
  {
    id: 'AY-2024-25',
    yearTitle: '2024 - 2025',
    fromDate: '2024-06-01',
    toDate: '2025-05-31',
    status: 'Completed'
  },
  {
    id: 'AY-2023-24',
    yearTitle: '2023 - 2024',
    fromDate: '2023-06-01',
    toDate: '2024-05-31',
    status: 'Completed'
  }
]

export default function ManageAcademicYear() {
  const [academicYears, setAcademicYears] = useState<AcademicYearData[]>(mockAcademicYears)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('All')
  
  // Modals state
  const [showModal, setShowModal] = useState(false)
  const [editingYear, setEditingYear] = useState<AcademicYearData | null>(null)
  const [deletingYear, setDeletingYear] = useState<AcademicYearData | null>(null)

  // Form State (Only From & To dates)
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [formError, setFormError] = useState('')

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

  const handleDeleteClick = (item: AcademicYearData) => {
    setDeletingYear(item)
  }

  const confirmDelete = () => {
    if (deletingYear) {
      setAcademicYears(prev => prev.filter(y => y.id !== deletingYear.id))
      setDeletingYear(null)
    }
  }

  // Derive Academic Year title automatically from dates (e.g. 2025 - 2026)
  const deriveTitle = (from: string, to: string): string => {
    if (!from || !to) return ''
    const startYear = new Date(from).getFullYear()
    const endYear = new Date(to).getFullYear()
    if (isNaN(startYear) || isNaN(endYear)) return ''
    return `${startYear} - ${endYear}`
  }

  // Derive status automatically based on dates
  const deriveStatus = (from: string, to: string): 'Active' | 'Upcoming' | 'Completed' => {
    if (!from || !to) return 'Upcoming'
    const today = new Date()
    const start = new Date(from)
    const end = new Date(to)
    end.setHours(23, 59, 59, 999)

    if (today >= start && today <= end) {
      return 'Active'
    } else if (today < start) {
      return 'Upcoming'
    } else {
      return 'Completed'
    }
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()

    if (!fromDate || !toDate) {
      setFormError('Please select both From Date and To Date.')
      return
    }

    if (new Date(fromDate) > new Date(toDate)) {
      setFormError('From Date cannot be later than To Date.')
      return
    }

    const title = deriveTitle(fromDate, toDate)
    const computedStatus = deriveStatus(fromDate, toDate)

    let updatedYearsList = [...academicYears]
    if (computedStatus === 'Active') {
      updatedYearsList = updatedYearsList.map(y => {
        if (y.status === 'Active' && (!editingYear || y.id !== editingYear.id)) {
          return { ...y, status: 'Completed' as const }
        }
        return y
      })
    }

    if (editingYear) {
      setAcademicYears(
        updatedYearsList.map(y => 
          y.id === editingYear.id 
            ? { ...y, yearTitle: title, fromDate, toDate, status: computedStatus }
            : y
        )
      )
    } else {
      const newId = `AY-${Date.now()}`
      const newYear: AcademicYearData = {
        id: newId,
        yearTitle: title,
        fromDate,
        toDate,
        status: computedStatus
      }
      setAcademicYears([newYear, ...updatedYearsList])
    }

    setShowModal(false)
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
      <div className="academic-actions-bar">
        <div className="search-box-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search academic year..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="academic-search-input"
          />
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
              {filteredAcademicYears.length > 0 ? (
                filteredAcademicYears.map((item) => (
                  <tr key={item.id} className={item.status === 'Active' ? 'row-active' : ''}>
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
                      <div className="action-buttons-group">
                        <button 
                          className="action-icon-btn edit" 
                          onClick={() => handleEditClick(item)} 
                          title="Edit Academic Year"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          className="action-icon-btn delete" 
                          onClick={() => handleDeleteClick(item)} 
                          title="Delete Academic Year"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="empty-table-cell">
                    No academic years found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="layout-modal-overlay" onClick={() => setShowModal(false)}>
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

      {/* Delete Confirmation Modal */}
      {deletingYear && (
        <div className="layout-modal-overlay" onClick={() => setDeletingYear(null)}>
          <div className="delete-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="delete-modal-header">
              <div className="delete-icon-wrapper">
                <AlertTriangle size={24} />
              </div>
              <h3>Confirm Delete</h3>
            </div>
            <div className="delete-modal-body">
              <p>
                Are you sure you want to delete Academic Year <strong>"{deletingYear.yearTitle}"</strong>?
              </p>
              <p className="delete-subtext">This action cannot be undone.</p>
            </div>
            <div className="delete-modal-footer">
              <button className="modal-cancel-btn" onClick={() => setDeletingYear(null)}>
                Cancel
              </button>
              <button className="confirm-delete-btn" onClick={confirmDelete}>
                Delete Year
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
