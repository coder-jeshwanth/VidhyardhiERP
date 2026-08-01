import { useState, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { Calendar, Search, BookOpen, FileText, CheckCircle, Clock, Filter, X, Upload, Link, MessageSquare, Eye, ExternalLink } from 'lucide-react'
import '../styles/Assignments.css'

export default function Assignments() {
  const [activeFilter, setActiveFilter] = useState('All Assignments')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSubject, setSelectedSubject] = useState('All Subjects')
  const [dropdownOpen, setDropdownOpen] = useState(false)

  // Modal Submission states
  const [submitModalOpen, setSubmitModalOpen] = useState(false)
  const [submitAssignment, setSubmitAssignment] = useState<any>(null)
  const [driveLink, setDriveLink] = useState('')
  const [comments, setComments] = useState('')
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState('')
  const [showSuccessToast, setShowSuccessToast] = useState(false)
  const [submittedTitle, setSubmittedTitle] = useState('')

  // View Submission modal
  const [viewModalOpen, setViewModalOpen] = useState(false)
  const [viewAssignment, setViewAssignment] = useState<any>(null)

  const [assignmentsList, setAssignmentsList] = useState([
    {
      id: 1,
      subject: 'Mathematics',
      title: 'Project - Golden Ratio',
      dueDate: '25 June 2026',
      status: 'Submitted',
      statusClass: 'status-submitted',
      actionText: 'View Submission',
      actionStyle: 'action-btn-outline',
      submissionData: {
        fileName: 'Golden_Ratio_Project.pdf',
        fileSize: '4.2 MB',
        driveLink: 'https://drive.google.com/file/d/example1',
        submittedOn: '22 June 2026, 10:45 AM',
        comments: 'Completed all sections including the Fibonacci spiral analysis.'
      }
    },
    {
      id: 2,
      subject: 'Science',
      title: 'Experiment - Plant Growth Log',
      dueDate: '18 June 2026',
      status: 'Pending',
      statusClass: 'status-pending',
      actionText: 'Submit Now',
      actionStyle: 'action-btn-solid',
      submissionData: null
    },
    {
      id: 3,
      subject: 'English',
      title: 'Essay - Shakespearean Sonnets',
      dueDate: '10 June 2026',
      status: 'Evaluated',
      statusClass: 'status-evaluated',
      actionText: 'View Submission',
      actionStyle: 'action-btn-outline',
      submissionData: {
        fileName: 'Shakespearean_Sonnets_Essay.docx',
        fileSize: '1.8 MB',
        driveLink: '',
        submittedOn: '8 June 2026, 3:20 PM',
        comments: 'Referenced sonnets 18, 29, and 130 with comparative analysis.'
      }
    },
    {
      id: 4,
      subject: 'History',
      title: 'Essay - The Silk Road',
      dueDate: '30 June 2026',
      status: 'Past Due',
      statusClass: 'status-past-due',
      actionText: 'Submit Late',
      actionStyle: 'action-btn-warning',
      submissionData: null
    }
  ])

  const filters = ['All Assignments', 'Pending', 'Submitted', 'Evaluated', 'Past Due']

  const subjectsList = useMemo(() => {
    return ['All Subjects', ...Array.from(new Set(assignmentsList.map(a => a.subject)))]
  }, [assignmentsList])

  const filteredAssignments = useMemo(() => {
    return assignmentsList.filter(assignment => {
      const matchesFilter = activeFilter === 'All Assignments' || assignment.status === activeFilter
      const matchesSearch = assignment.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        assignment.subject.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesSubject = selectedSubject === 'All Subjects' || assignment.subject === selectedSubject

      return matchesFilter && matchesSearch && matchesSubject
    })
  }, [activeFilter, searchQuery, selectedSubject, assignmentsList])

  const handleOpenSubmitModal = (assignment: any) => {
    setSubmitAssignment(assignment)
    setDriveLink('')
    setComments('')
    setUploadedFile(null)
    setFileError('')
    setSubmitModalOpen(true)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setFileError('File size exceeds the 10 MB limit.')
        return
      }
      
      const allowedExtensions = ['pdf', 'ppt', 'pptx', 'doc', 'docx']
      const fileExtension = file.name.split('.').pop()?.toLowerCase() || ''
      
      if (!allowedExtensions.includes(fileExtension)) {
        setFileError('Invalid file type. Please upload a PDF, PPT, or Word document.')
        return
      }
      
      setUploadedFile(file)
      setFileError('')
    }
  }

  const handleSubmitClick = () => {
    if (!uploadedFile && !driveLink.trim()) {
      setFileError('Please upload a file or provide a drive link.')
      return
    }

    setAssignmentsList(prev => prev.map(a => {
      if (a.id === submitAssignment.id) {
        return {
          ...a,
          status: 'Submitted',
          statusClass: 'status-submitted',
          actionText: 'View Submission',
          actionStyle: 'action-btn-outline'
        }
      }
      return a
    }))

    setSubmittedTitle(submitAssignment.title)
    setSubmitModalOpen(false)
    setShowSuccessToast(true)
    setTimeout(() => setShowSuccessToast(false), 4000)
  }

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleSubmitClick()
  }

  return (
    <>
      <div className="assignments-container">
      {/* Header Row */}
      <div className="assignments-header-row">
        {/* Title removed as requested */}
      </div>

      {/* Real-Time Summary Cards acting as Filters */}
      <div className="summary-cards-container">
        <div 
          className={`summary-card clickable ${activeFilter === 'All Assignments' ? 'active-kpi' : ''}`}
          onClick={() => setActiveFilter('All Assignments')}
        >
          <div className="summary-icon-wrapper active-icon">
            <BookOpen size={24} />
          </div>
          <div className="summary-content">
            <div className="summary-title">Active Tasks</div>
            <div className="summary-value">12</div>
          </div>
        </div>
        <div 
          className={`summary-card clickable ${activeFilter === 'Pending' ? 'active-kpi' : ''}`}
          onClick={() => setActiveFilter('Pending')}
        >
          <div className="summary-icon-wrapper due-icon">
            <Clock size={24} />
          </div>
          <div className="summary-content">
            <div className="summary-title">Due This Week</div>
            <div className="summary-value">4</div>
          </div>
        </div>
        <div 
          className={`summary-card clickable ${activeFilter === 'Submitted' ? 'active-kpi' : ''}`}
          onClick={() => setActiveFilter('Submitted')}
        >
          <div className="summary-icon-wrapper submitted-icon">
            <FileText size={24} />
          </div>
          <div className="summary-content">
            <div className="summary-title">Submitted</div>
            <div className="summary-value">18</div>
          </div>
        </div>
        <div 
          className={`summary-card clickable ${activeFilter === 'Evaluated' ? 'active-kpi' : ''}`}
          onClick={() => setActiveFilter('Evaluated')}
        >
          <div className="summary-icon-wrapper evaluated-icon">
            <CheckCircle size={24} />
          </div>
          <div className="summary-content">
            <div className="summary-title">Evaluated</div>
            <div className="summary-value">15</div>
          </div>
        </div>
      </div>

      {/* Search Section */}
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
        
        {/* Custom Subject Filter Dropdown */}
        <div className="custom-dropdown-container">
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
                  onClick={() => {
                    setSelectedSubject(sub)
                    setDropdownOpen(false)
                  }}
                >
                  {sub}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Filtering Controls */}
      <div className="table-controls-section">
        <div className="filter-pills">
          {filters.map(filter => (
            <button
              key={filter}
              className={`filter-pill ${activeFilter === filter ? 'active' : ''}`}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Detailed Assignment Table */}
      <div className="assignments-table-container">
        <div className="table-responsive">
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
                    <td>
                      <span className="text-subject">{assignment.subject}</span>
                    </td>
                    <td className="text-title">{assignment.title}</td>
                    <td>
                      <div className="due-date-cell">
                        <Calendar size={14} className="date-icon" />
                        {assignment.dueDate}
                      </div>
                    </td>
                    <td>
                      <span className={`status-badge ${assignment.statusClass}`}>
                        {assignment.status}
                      </span>
                    </td>
                    <td>
                      <button 
                        className={`action-btn ${assignment.actionStyle}`}
                        onClick={() => {
                          if (assignment.actionText === 'Submit Now' || assignment.actionText === 'Submit Late') {
                            handleOpenSubmitModal(assignment)
                          } else if (assignment.actionText === 'View Submission') {
                            setViewAssignment(assignment)
                            setViewModalOpen(true)
                          }
                        }}
                      >
                        {assignment.actionText === 'View Submission' ? (
                          <><Eye size={14} style={{ marginRight: 6 }} />{assignment.actionText}</>
                        ) : assignment.actionText}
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
        </div>
      </div>

      {/* Success Toast - rendered via portal to bypass layout overflow */}
      {showSuccessToast && createPortal(
        <div className="success-toast">
          <CheckCircle size={20} className="toast-icon" />
          <div className="toast-text">
            <strong>Success!</strong> &quot;{submittedTitle}&quot; submitted successfully.
          </div>
        </div>,
        document.body
      )}

      {/* Submission Modal - rendered via portal to bypass layout overflow */}
      {submitModalOpen && submitAssignment && createPortal(
        <div className="submit-modal-overlay" onClick={() => setSubmitModalOpen(false)}>
          <div className="submit-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="submit-modal-header">
              <h3>Submit Assignment</h3>
              <button 
                type="button" 
                className="close-modal-btn" 
                onClick={() => setSubmitModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleFormSubmit} className="submit-modal-form">
              {/* Subject & Topic Details */}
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
                  <span className="detail-value due-highlight">{submitAssignment.dueDate}</span>
                </div>
              </div>

              {/* File Upload Field */}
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

              {/* Link Option (Optional) */}
              <div className="form-group">
                <label className="form-label">
                  <Link size={16} className="label-icon" />
                  Link (Optional)
                </label>
                <input 
                  type="url" 
                  placeholder="https://drive.google.com/..." 
                  value={driveLink}
                  onChange={(e) => setDriveLink(e.target.value)}
                  className="modal-text-input"
                />
              </div>

              {/* Comments Field */}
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

            {/* Error + Submit Buttons - pinned at bottom outside scrollable form */}
            {fileError && <div className="modal-error-message" style={{ margin: '0 24px' }}>{fileError}</div>}
            <div className="modal-actions">
              <button 
                type="button" 
                className="modal-btn-cancel" 
                onClick={() => setSubmitModalOpen(false)}
              >
                Cancel
              </button>
              <button type="button" className="modal-btn-submit" onClick={handleSubmitClick}>
                Submit Assignment
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
      </div>

      {/* View Submission Modal via Portal */}
      {viewModalOpen && viewAssignment && createPortal(
        <div className="submit-modal-overlay" onClick={() => setViewModalOpen(false)}>
          <div className="submit-modal-container" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="submit-modal-header">
              <h3>Submission Details</h3>
              <button type="button" className="close-modal-btn" onClick={() => setViewModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="submit-modal-form">
              {/* Assignment Info */}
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
                  <span className="detail-value due-highlight">{viewAssignment.dueDate}</span>
                </div>
              </div>

              {viewAssignment.submissionData && (
                <>
                  {/* Submitted File */}
                  <div className="form-group">
                    <label className="form-label">
                      <FileText size={16} className="label-icon" />
                      Submitted File
                    </label>
                    <div className="view-file-card">
                      <div className="view-file-icon-wrap">
                        <FileText size={28} />
                      </div>
                      <div className="view-file-info">
                        <span className="view-file-name">{viewAssignment.submissionData.fileName}</span>
                        <span className="view-file-meta">{viewAssignment.submissionData.fileSize} &bull; Submitted on {viewAssignment.submissionData.submittedOn}</span>
                      </div>
                    </div>
                  </div>

                  {/* Link */}
                  {viewAssignment.submissionData.driveLink && (
                    <div className="form-group">
                      <label className="form-label">
                        <Link size={16} className="label-icon" />
                        Link
                      </label>
                      <a 
                        href={viewAssignment.submissionData.driveLink} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="view-drive-link"
                      >
                        <ExternalLink size={14} />
                        Open Link
                      </a>
                    </div>
                  )}

                  {/* Comments */}
                  {viewAssignment.submissionData.comments && (
                    <div className="form-group">
                      <label className="form-label">
                        <MessageSquare size={16} className="label-icon" />
                        Student Comments
                      </label>
                      <div className="view-comments-box">
                        {viewAssignment.submissionData.comments}
                      </div>
                    </div>
                  )}

                  {/* Status Badge */}
                  <div className="view-status-row">
                    <CheckCircle size={16} className="view-status-icon" />
                    <span className="view-status-text">This assignment has been successfully submitted.</span>
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="modal-actions">
              <button type="button" className="modal-btn-cancel" onClick={() => setViewModalOpen(false)}>
                Close
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  )
}


