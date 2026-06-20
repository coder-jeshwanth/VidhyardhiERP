import React, { useState } from 'react'
import type { SupportRequest } from '../../types/support'
import { X, UploadCloud } from 'lucide-react'
import { useSupport } from '../../hooks/useSupport'

interface AttendanceSupportModalProps {
  onClose: () => void
}

export default function AttendanceSupportModal({ onClose }: AttendanceSupportModalProps) {
  const { createRequest } = useSupport()
  const [formData, setFormData] = useState({
    title: 'Attendance Discrepancy',
    description: '',
    attendanceDate: '',
    period: 'Full Day',
    attendanceIssueType: 'Marked Absent Incorrectly'
  })

  const handleSubmit = () => {
    createRequest({
      type: 'Attendance',
      title: `${formData.title} - ${formData.attendanceDate}`,
      description: formData.description,
      createdBy: 'Parent',
      studentName: 'Rohan Kumar',
      attendanceDate: formData.attendanceDate,
      period: formData.period,
      attendanceIssueType: formData.attendanceIssueType
    })
    onClose()
  }

  return (
    <>
      <div className="support-overlay open" onClick={onClose}></div>
      <div className="support-drawer open">
        <div className="support-drawer-header">
          <div>
            <h2>Attendance Support</h2>
            <p>Report attendance discrepancies and request corrections.</p>
          </div>
          <button className="support-close-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="support-drawer-body">
          <div className="student-info-card">
            <div className="info-col">
              <span className="label">Student Name</span>
              <span className="value">Rohan Kumar</span>
            </div>
            <div className="info-col">
              <span className="label">Class</span>
              <span className="value">10th Grade</span>
            </div>
            <div className="info-col">
              <span className="label">Section</span>
              <span className="value">A</span>
            </div>
            <div className="info-col">
              <span className="label">Admission No.</span>
              <span className="value">V-2023-089</span>
            </div>
          </div>

          <div className="support-form-group">
            <label>Attendance Date</label>
            <input type="date" className="support-form-input" value={formData.attendanceDate} onChange={e => setFormData({...formData, attendanceDate: e.target.value})} />
          </div>

          <div className="support-form-group">
            <label>Period Selection</label>
            <select className="support-form-select" value={formData.period} onChange={e => setFormData({...formData, period: e.target.value})}>
              <option>Full Day</option>
              <option>Morning Session</option>
              <option>Afternoon Session</option>
              <option>Specific Period</option>
            </select>
          </div>

          <div className="support-form-group">
            <label>Issue Type</label>
            <select className="support-form-select" value={formData.attendanceIssueType} onChange={e => setFormData({...formData, attendanceIssueType: e.target.value})}>
              <option>Marked Absent Incorrectly</option>
              <option>Late Mark Issue</option>
              <option>System Error</option>
              <option>Other</option>
            </select>
          </div>

          <div className="support-form-group">
            <label>Description</label>
            <textarea className="support-form-textarea" placeholder="Describe the discrepancy in detail..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
          </div>

          <div className="support-form-group">
            <label>Attachment Upload</label>
            <div className="upload-dropzone">
              <UploadCloud size={32} className="upload-icon" />
              <p>Drag & drop or <span>Browse</span> to upload proof</p>
            </div>
          </div>
        </div>

        <div className="support-drawer-footer">
          <button className="support-btn secondary" onClick={onClose}>Cancel</button>
          <button className="support-btn primary" onClick={handleSubmit}>Submit Query</button>
        </div>
      </div>
    </>
  )
}
