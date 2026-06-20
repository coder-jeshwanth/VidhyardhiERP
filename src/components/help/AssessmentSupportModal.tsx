import React, { useState } from 'react'
import type { SupportRequest } from '../../types/support'
import { X, UploadCloud } from 'lucide-react'
import { useSupport } from '../../hooks/useSupport'

interface AssessmentSupportModalProps {
  onClose: () => void
}

export default function AssessmentSupportModal({ onClose }: AssessmentSupportModalProps) {
  const { createRequest } = useSupport()
  const [formData, setFormData] = useState({
    title: 'Assessment Query',
    description: '',
    subject: 'Mathematics',
    assessmentType: 'Mid Term',
    assessmentIssueType: 'Marks Discrepancy'
  })

  const handleSubmit = () => {
    createRequest({
      type: 'Assessment',
      title: `${formData.title} - ${formData.subject}`,
      description: formData.description,
      createdBy: 'Parent',
      studentName: 'Rohan Kumar',
      subject: formData.subject,
      assessmentType: formData.assessmentType,
      assessmentIssueType: formData.assessmentIssueType
    })
    onClose()
  }

  return (
    <>
      <div className="support-overlay open" onClick={onClose}></div>
      <div className="support-drawer open">
        <div className="support-drawer-header">
          <div>
            <h2>Assessment Support</h2>
            <p>Report issues regarding marks, grading, or report cards.</p>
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

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
            <div className="support-form-group" style={{ marginBottom: 0 }}>
              <label>Subject</label>
              <select className="support-form-select" value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})}>
                <option>Mathematics</option>
                <option>Science</option>
                <option>English</option>
                <option>Social Studies</option>
              </select>
            </div>
            <div className="support-form-group" style={{ marginBottom: 0 }}>
              <label>Assessment Type</label>
              <select className="support-form-select" value={formData.assessmentType} onChange={e => setFormData({...formData, assessmentType: e.target.value})}>
                <option>Unit Test</option>
                <option>Mid Term</option>
                <option>Final Exam</option>
                <option>Project</option>
              </select>
            </div>
          </div>

          <div className="support-form-group">
            <label>Issue Type</label>
            <select className="support-form-select" value={formData.assessmentIssueType} onChange={e => setFormData({...formData, assessmentIssueType: e.target.value})}>
              <option>Marks Discrepancy</option>
              <option>Re-evaluation Request</option>
              <option>Missing Grades</option>
              <option>Other</option>
            </select>
          </div>

          <div className="support-form-group">
            <label>Description</label>
            <textarea className="support-form-textarea" placeholder="Describe the issue in detail..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
          </div>

          <div className="support-form-group">
            <label>Attachment Upload</label>
            <div className="upload-dropzone">
              <UploadCloud size={32} className="upload-icon" />
              <p>Drag & drop or <span>Browse</span> to upload answer sheet</p>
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
