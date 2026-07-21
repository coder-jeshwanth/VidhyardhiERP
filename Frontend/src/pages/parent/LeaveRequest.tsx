import React, { useState, useRef, useEffect } from 'react'
import { Paperclip, X, File as FileIcon, Clock, CheckCircle, XCircle } from 'lucide-react'
import '../styles/LeaveRequest.css'
interface LeaveHistory {
  id: string
  type: string
  fromDate: string
  toDate: string
  reason: string
  appliedOn: string
  status: 'Pending' | 'Approved' | 'Rejected'
  attachment?: string
}

export default function ParentLeaveRequest() {
  const [activeTab, setActiveTab] = useState<'new' | 'history'>('new')
  const [leaveType, setLeaveType] = useState('Medical')
  const [otherLeaveType, setOtherLeaveType] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [reason, setReason] = useState('')
  
  const [selectedFiles, setSelectedFiles] = useState<{file: File, url: string | null}[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  // We intentionally don't revoke all URLs immediately on re-render, 
  // they will be cleaned up on component unmount or when removed explicitly.
  useEffect(() => {
    return () => {
      selectedFiles.forEach(f => {
        if (f.url) URL.revokeObjectURL(f.url)
      })
    }
  }, []) // Empty dependency array, clean up on unmount

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length > 0) {
      const newFiles = files.map(file => {
        let url = null
        if (file.type.startsWith('image/')) {
          url = URL.createObjectURL(file)
        }
        return { file, url }
      })
      setSelectedFiles(prev => [...prev, ...newFiles])
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleRemoveFile = (e: React.MouseEvent, indexToRemove: number) => {
    e.stopPropagation()
    setSelectedFiles(prev => {
      const newFiles = [...prev]
      const removed = newFiles.splice(indexToRemove, 1)[0]
      if (removed.url) {
        URL.revokeObjectURL(removed.url)
      }
      return newFiles
    })
  }

  const leaveTypes = ['Medical', 'Personal', 'Family Emergency', 'Examination', 'Other']

  const mockHistory: LeaveHistory[] = [
    {
      id: 'LR001',
      type: 'Medical',
      fromDate: '2026-02-15',
      toDate: '2026-02-16',
      reason: 'Viral fever, doctor prescribed 2 days of complete rest.',
      appliedOn: '2026-02-14',
      status: 'Approved',
      attachment: 'https://images.unsplash.com/photo-1583324113626-70df0f4deaab?w=150&q=80'
    },
    {
      id: 'LR002',
      type: 'Family Emergency',
      fromDate: '2026-03-05',
      toDate: '2026-03-05',
      reason: 'Attending a close relatives wedding ceremony out of town.',
      appliedOn: '2026-03-01',
      status: 'Approved'
    },
    {
      id: 'LR003',
      type: 'Personal',
      fromDate: '2026-06-20',
      toDate: '2026-06-21',
      reason: 'Personal family matters',
      appliedOn: '2026-06-10',
      status: 'Pending'
    }
  ]

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'Approved':
        return <span className="status-badge approved"><CheckCircle size={14} /> Approved</span>
      case 'Rejected':
        return <span className="status-badge rejected"><XCircle size={14} /> Rejected</span>
      default:
        return <span className="status-badge pending"><Clock size={14} /> Pending</span>
    }
  }

  return (
    <div className="leave-container">
      {/* Tabs */}
      <div className="leave-tabs-container">
        <button 
          className={`leave-tab ${activeTab === 'new' ? 'active' : ''}`}
          onClick={() => setActiveTab('new')}
        >
          New Request
        </button>
        <button 
          className={`leave-tab ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          History
        </button>
      </div>

      <div className="parent-leave-card">
        {activeTab === 'new' ? (
          <form onSubmit={(e) => e.preventDefault()}>
          {/* Leave Type */}
          <div className="form-group">
            <label className="form-label">
              LEAVE TYPE <span className="required">*</span>
            </label>
            <div className="leave-type-group">
              {leaveTypes.map((type) => (
                <button
                  key={type}
                  type="button"
                  className={`leave-type-pill ${leaveType === type ? 'active' : ''}`}
                  onClick={() => {
                    setLeaveType(type)
                    if (type !== 'Other') setOtherLeaveType('')
                  }}
                >
                  {type}
                </button>
              ))}
            </div>
            {leaveType === 'Other' && (
              <div style={{ marginTop: '16px' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Please specify the leave type..."
                  value={otherLeaveType}
                  onChange={(e) => setOtherLeaveType(e.target.value)}
                  required
                />
              </div>
            )}
          </div>

          {/* Dates */}
          <div className="date-grid">
            <div className="form-group">
              <label className="form-label">
                FROM DATE <span className="required">*</span>
              </label>
              <div className="input-with-icon">
                <input
                  type="date"
                  className="form-input"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  required
                />
              </div>
            </div>
            
            <div className="form-group">
              <label className="form-label">
                TO DATE <span className="required">*</span>
              </label>
              <div className="input-with-icon">
                <input
                  type="date"
                  className="form-input"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          {/* Reason */}
          <div className="form-group">
            <label className="form-label">
              REASON FOR LEAVE <span className="required">*</span>
            </label>
            <div className="textarea-wrapper">
              <textarea
                className="form-textarea"
                placeholder="Describe the reason for your leave request in detail (minimum 10 characters)..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
                minLength={10}
              />
              <span className="char-count">{reason.length} chars</span>
            </div>
          </div>

          {/* Supporting Document */}
          <div className="form-group">
            <label className="form-label">
              SUPPORTING DOCUMENT <span className="optional">(optional)</span>
            </label>
            <div 
              className="file-upload-zone"
              onClick={() => fileInputRef.current?.click()}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                style={{ display: 'none' }} 
                accept="image/png, image/jpeg, application/pdf"
                onChange={handleFileChange}
                multiple
              />
              
              <div className="upload-content">
                <Paperclip size={20} />
                <span>Click to upload medical certificate, prescription, etc.</span>
              </div>
              <span className="file-formats">Accepted formats: PDF, JPG, PNG (max 5 MB)</span>
            </div>

            {selectedFiles.length > 0 && (
              <div className="selected-files-list" style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {selectedFiles.map((item, index) => (
                  <div key={index} className="file-preview-container" style={{ border: '1px solid #e5e7eb', padding: '12px', borderRadius: '8px' }}>
                    {item.url ? (
                      <img src={item.url} alt="Preview" className="file-preview-image" />
                    ) : (
                      <div className="file-preview-icon">
                        <FileIcon size={24} />
                      </div>
                    )}
                    <div className="file-preview-info">
                      <span className="file-preview-name">{item.file.name}</span>
                      <span className="file-preview-size">{(item.file.size / 1024 / 1024).toFixed(2)} MB</span>
                    </div>
                    <button type="button" className="file-remove-btn" onClick={(e) => handleRemoveFile(e, index)} title="Remove file">
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="submit-btn-wrapper">
            <button type="submit" className="submit-btn">Submit Request</button>
          </div>
        </form>
        ) : (
          <div className="history-container">
            {mockHistory.map((leave) => (
              <div key={leave.id} className="history-card">
                <div className="history-header">
                  <div className="history-type">{leave.type}</div>
                  {getStatusBadge(leave.status)}
                </div>
                <div className="history-dates">
                  <div className="date-block">
                    <span className="date-label">From</span>
                    <span className="date-value">{leave.fromDate}</span>
                  </div>
                  <div className="date-divider"></div>
                  <div className="date-block">
                    <span className="date-label">To</span>
                    <span className="date-value">{leave.toDate}</span>
                  </div>
                </div>
                <div className="history-reason">
                  <span className="reason-label">Reason:</span>
                  <p>{leave.reason}</p>
                  {leave.attachment && (
                    <div className="history-attachment">
                      <img src={leave.attachment} alt="Attachment" className="history-attachment-img" />
                    </div>
                  )}
                </div>
                <div className="history-footer">
                  Applied on: {leave.appliedOn}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
