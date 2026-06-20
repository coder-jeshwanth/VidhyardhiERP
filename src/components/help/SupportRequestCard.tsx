import React from 'react'
import type { SupportRequest } from '../../types/support'
import { CalendarCheck, FileEdit, HelpCircle, CalendarRange, Clock } from 'lucide-react'

interface SupportRequestCardProps {
  request: SupportRequest
  onClick: (request: SupportRequest) => void
}

export default function SupportRequestCard({ request, onClick }: SupportRequestCardProps) {
  const getIcon = () => {
    switch (request.type) {
      case 'Attendance': return <CalendarCheck size={24} />
      case 'Assessment': return <FileEdit size={24} />
      case 'Leave': return <CalendarRange size={24} />
      case 'General': return <HelpCircle size={24} />
      default: return <HelpCircle size={24} />
    }
  }

  const d = new Date(request.createdAt)
  const formattedDate = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

  const getStatusClass = (status: string) => {
    return status.toLowerCase().replace(' ', '-')
  }

  return (
    <div className="support-req-card">
      <div className={`req-icon-wrap ${request.type.toLowerCase()}`}>
        {getIcon()}
      </div>
      
      <div className="req-content">
        <div className="req-header-row">
          <h4>{request.title}</h4>
          <span className={`status-badge ${getStatusClass(request.status)}`}>
            {request.status}
          </span>
        </div>
        
        <p className="req-desc">{request.description}</p>
        
        <div className="req-meta">
          <span><Clock size={14} /> {formattedDate}</span>
          <span>ID: {request.id}</span>
        </div>
      </div>
      
      <div className="req-actions">
        <button className="view-btn" onClick={() => onClick(request)}>View Thread</button>
      </div>
    </div>
  )
}
