import { useState, useEffect, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'
import {
  Calendar, Search, BookOpen, FileText, CheckCircle, Clock,
  Filter, X, Upload, Link, MessageSquare, Eye, ExternalLink,
  Download, AlertCircle, RefreshCw,
} from 'lucide-react'
import '../styles/Assignments.css'
import {
  getParentAssignments,
  submitParentAssignment,
  downloadParentAssignment,
  type Assignment,
} from '../../utils/assignments'

// ── Helpers ────────────────────────────────────────────────────────────────

const getStudentId = (): number => {
  try {
    const raw = localStorage.getItem('activeStudent')
    if (raw) {
      const parsed = JSON.parse(raw)
      return Number(parsed.id ?? parsed.studentId ?? 2)
    }
  } catch { /* ignore */ }
  return 2
}

const formatDueDate = (iso: string): string => {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

const formatSubmittedOn = (iso: string | null): string => {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

const statusClass = (status: string) => {
  switch (status) {
    case 'Submitted': return 'status-submitted'
    case 'Evaluated': return 'status-evaluated'
    case 'Pending':   return 'status-pending'
    case 'Past Due':  return 'status-past-due'
    default:          return 'status-pending'
  }
}

const actionText = (status: string) => {
  switch (status) {
    case 'Submitted':
    case 'Evaluated': return 'View Submission'
    case 'Past Due':  return 'Submit Late'
    default:          return 'Submit Now'
  }
}

const actionStyle = (status: string) => {
  switch (status) {
    case 'Submitted':
    case 'Evaluated': return 'action-btn-outline'
    case 'Past Due':  return 'action-btn-warning'
    default:          return 'action-btn-solid'
  }
}

// ── Component ──────────────────────────────────────────────────────────────

export default function Assignments() {
  const studentId = getStudentId()

  // Data state
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // UI filters — only All / Pending / Submitted
  const [activeFilter, setActiveFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSubject, setSelectedSubject] = useState('All Subjects')
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Submit modal
  const [submitModalOpen, setSubmitModalOpen] = useState(false)
  const [submitAssignment, setSubmitAssignment] = useState<Assignment | null>(null)
  const [driveLink, setDriveLink] = useState('')
  const [comments, setComments] = useState('')
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSuccessToast, setShowSuccessToast] = useState(false)
  const [submittedTitle, setSubmittedTitle] = useState('')

  // View modal
  const [viewModalOpen, setViewModalOpen] = useState(false)
  const [viewAssignment, setViewAssignment] = useState<Assignment | null>(null)

  // Download state
  const [downloadingId, setDownloadingId] = useState<number | null>(null)

  // ── Data Fetching ────────────────────────────────────────────────────────

  const loadAssignments = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getParentAssignments(studentId)
      setAssignments(data)
    } catch (err: any) {
      setError(err.message ?? 'Failed to load assignments.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadAssignments() }, [studentId])

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // ── Derived data ─────────────────────────────────────────────────────────

  // Only 3 filter pills
  const filters = ['All', 'Pending', 'Submitted']

  const subjectsList = useMemo(() => {
    return ['All Subjects', ...Array.from(new Set(assignments.map(a => a.subject)))]
  }, [assignments])

  const filteredAssignments = useMemo(() => {
    return assignments.filter(a => {
      const matchesFilter =
        activeFilter === 'All' ||
        a.status === activeFilter
      const matchesSearch =
        a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.subject.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesSubject = selectedSubject === 'All Subjects' || a.subject === selectedSubject
      return matchesFilter && matchesSearch && matchesSubject
    })
  }, [activeFilter, searchQuery, selectedSubject, assignments])

  // KPI counts (display only — 3 cards)
  const counts = useMemo(() => ({
    total: assignments.length,
    pending: assignments.filter(a => a.status === 'Pending' || a.status === 'Past Due').length,
    submitted: assignments.filter(a => a.status === 'Submitted' || a.status === 'Evaluated').length,
  }), [assignments])

  // ── Submit handlers ──────────────────────────────────────────────────────

  const handleOpenSubmitModal = (assignment: Assignment) => {
    setSubmitAssignment(assignment)
    setDriveLink('')
    setComments('')
    setUploadedFile(null)
    setFileError('')
    setSubmitModalOpen(true)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 10 * 1024 * 1024) {
      setFileError('File size exceeds the 10 MB limit.')
      return
    }
    const allowed = ['pdf', 'ppt', 'pptx', 'doc', 'docx']
    const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
    if (!allowed.includes(ext)) {
      setFileError('Invalid file type. Please upload a PDF, PPT, or Word document.')
      return
    }
    setUploadedFile(file)
    setFileError('')
  }

  const handleSubmitClick = async () => {
    if (!uploadedFile && !driveLink.trim()) {
      setFileError('Please upload a file or provide a drive link.')
      return
    }
    if (!submitAssignment) return

    setIsSubmitting(true)
    setFileError('')
    try {
      await submitParentAssignment({
        studentId,
        assignmentId: submitAssignment.id,
        file: uploadedFile,
        driveLink: driveLink.trim() || undefined,
        comments: comments.trim() || undefined,
      })
      setSubmittedTitle(submitAssignment.title)
      setSubmitModalOpen(false)
      setShowSuccessToast(true)
      setTimeout(() => setShowSuccessToast(false), 4000)
      await loadAssignments()
    } catch (err: any) {
      setFileError(err.message ?? 'Submission failed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleSubmitClick()
  }

  // ── Download handler ─────────────────────────────────────────────────────
  const handleDownload = async (assignment: Assignment) => {
    const sd = assignment.submission_data
    if (!sd?.file_name) return
    setDownloadingId(assignment.id)

    // Use student_assignment_id if provided by backend, else assignment.id
    const targetStudentAssignmentId = assignment.student_assignment_id ?? assignment.studentAssignmentId ?? assignment.id

    try {
      const blob = await downloadParentAssignment(studentId, targetStudentAssignmentId)
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = sd.file_name
      document.body.appendChild(anchor)
      anchor.click()
      document.body.removeChild(anchor)
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (err: any) {
      console.warn('Backend download API failed, attempting direct download:', err)
      // Fallback: If S3 URL is present, trigger a direct browser fetch/download for file_url
      if (sd.file_url) {
        try {
          const res = await fetch(sd.file_url)
          if (!res.ok) throw new Error(`HTTP ${res.status}`)
          const blob = await res.blob()
          const url = URL.createObjectURL(blob)
          const anchor = document.createElement('a')
          anchor.href = url
          anchor.download = sd.file_name
          document.body.appendChild(anchor)
          anchor.click()
          document.body.removeChild(anchor)
          setTimeout(() => URL.revokeObjectURL(url), 1000)
          return
        } catch (fetchErr) {
          console.error('Direct download failed:', fetchErr)
        }
      }
      alert('Unable to download file. Please try again or check backend permissions.')
    } finally {
      setDownloadingId(null)
    }
  }

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <>
      <div className="assignments-container">

        {/* ── KPI Cards — display only, no click/filter ── */}
        <div className="asgn-kpi-grid">
          {/* Total */}
          <div className="asgn-kpi-card">
            <div className="asgn-kpi-icon asgn-kpi-purple">
              <BookOpen size={22} />
            </div>
            <div className="asgn-kpi-info">
              <span className="asgn-kpi-label">Total Assignments</span>
              <span className="asgn-kpi-value">{loading ? '—' : counts.total}</span>
            </div>
          </div>

          {/* Pending */}
          <div className="asgn-kpi-card">
            <div className="asgn-kpi-icon asgn-kpi-orange">
              <Clock size={22} />
            </div>
            <div className="asgn-kpi-info">
              <span className="asgn-kpi-label">Pending</span>
              <span className="asgn-kpi-value">{loading ? '—' : counts.pending}</span>
            </div>
          </div>

          {/* Submitted */}
          <div className="asgn-kpi-card">
            <div className="asgn-kpi-icon asgn-kpi-green">
              <CheckCircle size={22} />
            </div>
            <div className="asgn-kpi-info">
              <span className="asgn-kpi-label">Submitted</span>
              <span className="asgn-kpi-value">{loading ? '—' : counts.submitted}</span>
            </div>
          </div>
        </div>

        {/* Search + Subject Filter */}
        <div className="large-search-container">
          <div style={{ display: 'flex', alignItems: 'center', flex: 1, gap: '16px' }}>
            <Search size={20} className="large-search-icon" />
            <input
              type="text"
              placeholder="Search assignments by subject or title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="large-search-input"
            />
          </div>

          <div className="custom-dropdown-container" ref={dropdownRef}>
            <button
              type="button"
              className={`custom-dropdown-trigger ${selectedSubject !== 'All Subjects' ? 'active' : ''}`}
              onClick={() => setDropdownOpen(!dropdownOpen)}
            >
              <Filter size={16} className="subject-filter-icon" />
              <span className="dropdown-label">{selectedSubject}</span>
              <span className={`dropdown-arrow ${dropdownOpen ? 'rotated' : ''}`}>▼</span>
            </button>
            {dropdownOpen && (
              <ul className="custom-dropdown-menu">
                {subjectsList.map(sub => (
                  <li
                    key={sub}
                    className={`custom-dropdown-item ${selectedSubject === sub ? 'selected' : ''}`}
                    onClick={() => { setSelectedSubject(sub); setDropdownOpen(false) }}
                  >
                    {sub}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Filter Pills (All / Pending / Submitted only) + Refresh */}
        <div className="table-controls-section">
          <div className="filter-pills">
            {filters.map(filter => (
              <button
                key={filter}
                className={`filter-pill ${activeFilter === filter ? 'active' : ''}`}
                onClick={() => setActiveFilter(filter)}
              >
                {filter === 'All' ? 'All Assignments' : filter}
              </button>
            ))}
          </div>
          <button
            className="assignments-refresh-btn"
            onClick={loadAssignments}
            disabled={loading}
            title="Refresh assignments"
          >
            <RefreshCw size={15} className={loading ? 'spin-icon' : ''} />
          </button>
        </div>

        {/* Table */}
        <div className="assignments-table-container">
          <div className="table-responsive">
            {loading ? (
              <div className="assignments-loading-state">
                <div className="assignments-shimmer" />
                <div className="assignments-shimmer" style={{ width: '80%' }} />
                <div className="assignments-shimmer" style={{ width: '60%' }} />
              </div>
            ) : error ? (
              <div className="assignments-error-state">
                <AlertCircle size={32} className="error-icon" />
                <p>{error}</p>
                <button className="retry-btn" onClick={loadAssignments}>Retry</button>
              </div>
            ) : (
              <table className="assignments-table">
                <thead>
                  <tr>
                    <th>S.No.</th>
                    <th>Subject</th>
                    <th>Title</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAssignments.length > 0 ? (
                    filteredAssignments.map((assignment, index) => (
                      <tr key={assignment.id}>
                        <td>{index + 1}</td>
                        <td><span className="text-subject">{assignment.subject}</span></td>
                        <td className="text-title">{assignment.title}</td>
                        <td>
                          <div className="due-date-cell">
                            <Calendar size={14} className="date-icon" />
                            {formatDueDate(assignment.due_date)}
                          </div>
                        </td>
                        <td>
                          <span className={`status-badge ${statusClass(assignment.status)}`}>
                            {assignment.status}
                          </span>
                        </td>
                        <td>
                          <button
                            className={`action-btn ${actionStyle(assignment.status)}`}
                            onClick={() => {
                              if (actionText(assignment.status) === 'View Submission') {
                                setViewAssignment(assignment)
                                setViewModalOpen(true)
                              } else {
                                handleOpenSubmitModal(assignment)
                              }
                            }}
                          >
                            {actionText(assignment.status) === 'View Submission'
                              ? <><Eye size={14} style={{ marginRight: 6 }} />View Submission</>
                              : actionText(assignment.status)
                            }
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="empty-state">
                        No assignments found matching your criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Success Toast */}
        {showSuccessToast && createPortal(
          <div className="success-toast">
            <CheckCircle size={20} className="toast-icon" />
            <div className="toast-text">
              <strong>Success!</strong> &quot;{submittedTitle}&quot; submitted successfully.
            </div>
          </div>,
          document.body
        )}

        {/* ── Submit Modal ── */}
        {submitModalOpen && submitAssignment && createPortal(
          <div className="submit-modal-overlay" onClick={() => setSubmitModalOpen(false)}>
            <div className="submit-modal-container" onClick={(e) => e.stopPropagation()}>
              <div className="submit-modal-header">
                <h3>Submit Assignment</h3>
                <button type="button" className="close-modal-btn" onClick={() => setSubmitModalOpen(false)}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="submit-modal-form">
                <div className="modal-details-card">
                  <div className="detail-row">
                    <span className="detail-label">Subject:</span>
                    <span className="detail-value highlight-subject">{submitAssignment.subject}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Topic:</span>
                    <span className="detail-value">{submitAssignment.title}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Due Date:</span>
                    <span className="detail-value due-highlight">{formatDueDate(submitAssignment.due_date)}</span>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <Upload size={16} className="label-icon" />
                    Add Files <span className="required-star">*</span>
                  </label>
                  <div className={`file-upload-zone ${uploadedFile ? 'has-file' : ''}`}>
                    <input
                      type="file"
                      id="modal-file-input"
                      onChange={handleFileChange}
                      accept=".pdf,.ppt,.pptx,.doc,.docx"
                      className="hidden-file-input"
                    />
                    <label htmlFor="modal-file-input" className="file-upload-label">
                      {uploadedFile ? (
                        <div className="uploaded-file-info">
                          <FileText size={32} className="file-info-icon" />
                          <span className="file-name">{uploadedFile.name}</span>
                          <span className="file-size">({(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB)</span>
                        </div>
                      ) : (
                        <div className="upload-prompt">
                          <Upload size={32} className="upload-prompt-icon" />
                          <span className="upload-text">Click to browse or drag file here</span>
                          <span className="upload-types">Accepts PPT, PDF, Word Docs (Max 10 MB)</span>
                        </div>
                      )}
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <Link size={16} className="label-icon" />
                    Drive Link (Optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://drive.google.com/..."
                    value={driveLink}
                    onChange={(e) => setDriveLink(e.target.value)}
                    className="modal-text-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <MessageSquare size={16} className="label-icon" />
                    Comments
                  </label>
                  <textarea
                    placeholder="Add comments or notes for the teacher..."
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    className="modal-textarea"
                    rows={3}
                  />
                </div>
              </form>

              {fileError && (
                <div className="modal-error-message" style={{ margin: '0 24px' }}>
                  <AlertCircle size={14} style={{ marginRight: 6 }} />{fileError}
                </div>
              )}

              <div className="modal-actions">
                <button type="button" className="modal-btn-cancel" onClick={() => setSubmitModalOpen(false)} disabled={isSubmitting}>
                  Cancel
                </button>
                <button type="button" className="modal-btn-submit" onClick={handleSubmitClick} disabled={isSubmitting}>
                  {isSubmitting
                    ? <><span className="btn-spinner" /> Submitting…</>
                    : 'Submit Assignment'
                  }
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

        {/* ── View Submission Modal ── */}
        {viewModalOpen && viewAssignment && createPortal(
          <div className="submit-modal-overlay" onClick={() => setViewModalOpen(false)}>
            <div className="submit-modal-container" onClick={(e) => e.stopPropagation()}>
              <div className="submit-modal-header">
                <h3>Submission Details</h3>
                <button type="button" className="close-modal-btn" onClick={() => setViewModalOpen(false)}>
                  <X size={20} />
                </button>
              </div>

              <div className="submit-modal-form">
                <div className="modal-details-card">
                  <div className="detail-row">
                    <span className="detail-label">Subject:</span>
                    <span className="detail-value highlight-subject">{viewAssignment.subject}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Topic:</span>
                    <span className="detail-value">{viewAssignment.title}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Due Date:</span>
                    <span className="detail-value due-highlight">{formatDueDate(viewAssignment.due_date)}</span>
                  </div>
                </div>

                {viewAssignment.submission_data ? (
                  <>
                    {viewAssignment.submission_data.file_name && (
                      <div className="form-group">
                        <label className="form-label">
                          <FileText size={16} className="label-icon" />
                          Submitted File
                        </label>
                        <div className="view-file-card">
                          <div className="view-file-icon-wrap"><FileText size={28} /></div>
                          <div className="view-file-info">
                            <span className="view-file-name">{viewAssignment.submission_data.file_name}</span>
                            <span className="view-file-meta">
                              {viewAssignment.submission_data.file_size ?? '—'}
                              {' · '}
                              Submitted on {formatSubmittedOn(viewAssignment.submission_data.submitted_on)}
                            </span>
                          </div>
                          <button
                            className="download-file-btn"
                            onClick={() => handleDownload(viewAssignment)}
                            disabled={downloadingId === viewAssignment.id}
                            title="Download file"
                          >
                            {downloadingId === viewAssignment.id
                              ? <span className="btn-spinner" style={{ borderColor: 'rgba(95,53,104,0.3)', borderTopColor: '#5F3568' }} />
                              : <Download size={16} />
                            }
                          </button>
                        </div>
                      </div>
                    )}

                    {viewAssignment.submission_data.drive_link && (
                      <div className="form-group">
                        <label className="form-label">
                          <Link size={16} className="label-icon" />
                          Drive Link
                        </label>
                        <a
                          href={viewAssignment.submission_data.drive_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="view-drive-link"
                        >
                          <ExternalLink size={14} /> Open Link
                        </a>
                      </div>
                    )}

                    {viewAssignment.submission_data.comments && (
                      <div className="form-group">
                        <label className="form-label">
                          <MessageSquare size={16} className="label-icon" />
                          Student Comments
                        </label>
                        <div className="view-comments-box">
                          {viewAssignment.submission_data.comments}
                        </div>
                      </div>
                    )}

                    <div className="view-status-row">
                      <CheckCircle size={16} className="view-status-icon" />
                      <span className="view-status-text">This assignment has been successfully submitted.</span>
                    </div>
                  </>
                ) : (
                  <div className="assignments-empty-submission">
                    No submission data available.
                  </div>
                )}
              </div>

              <div className="modal-actions">
                <button type="button" className="modal-btn-cancel" onClick={() => setViewModalOpen(false)}>
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      </div>
    </>
  )
}
