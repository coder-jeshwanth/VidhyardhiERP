import React, { useState } from 'react'
import type { SupportRequest, PriorityLevel } from '../../types/support'
import { X, UploadCloud } from 'lucide-react'
import { useSupport } from '../../hooks/useSupport'

interface GeneralSupportModalProps {
  onClose: () => void
}

export default function GeneralSupportModal({ onClose }: GeneralSupportModalProps) {
  const { createRequest } = useSupport()
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Transport',
    priority: 'Low' as PriorityLevel
  })

  const categories = ['Transport', 'Fees', 'Events', 'Portal Access', 'Technical Support', 'Other']

  const handleSubmit = () => {
    createRequest({
      type: 'General',
      title: formData.title || `General Query - ${formData.category}`,
      description: formData.description,
      createdBy: 'Parent',
      studentName: 'Rohan Kumar',
      category: formData.category,
      priority: formData.priority
    })
    onClose()
  }

  return (
    <>
      <div className="support-overlay open" onClick={onClose}></div>
      <div className="support-drawer open">
        <div className="support-drawer-header">
          <div>
            <h2>General Support</h2>
            <p>Ask questions regarding transport, fees, or other matters.</p>
          </div>
          <button className="support-close-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="support-drawer-body">
          <div className="support-form-group">
            <label>Category</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {categories.map(cat => (
                <button 
                  key={cat}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '20px',
                    border: '1px solid',
                    borderColor: formData.category === cat ? '#5F3568' : '#e2e8f0',
                    background: formData.category === cat ? '#fdf4ff' : '#f8fafc',
                    color: formData.category === cat ? '#5F3568' : '#64748b',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '13px'
                  }}
                  onClick={() => setFormData({...formData, category: cat})}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="support-form-group">
            <label>Subject Title</label>
            <input type="text" className="support-form-input" placeholder="Brief title for your query" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
          </div>

          <div className="support-form-group">
            <label>Description</label>
            <textarea className="support-form-textarea" placeholder="Describe your query in detail..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
          </div>

          <div className="support-form-group">
            <label>Priority</label>
            <select className="support-form-select" value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value as PriorityLevel})}>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>

          <div className="support-form-group">
            <label>Attachment Upload</label>
            <div className="upload-dropzone">
              <UploadCloud size={32} className="upload-icon" />
              <p>Drag & drop or <span>Browse</span> to upload file</p>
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
