import React, { useState } from 'react'
import { HelpCircle, FileText, FileSpreadsheet, CheckCircle, Search, ClipboardList } from 'lucide-react'
import { useSupport } from '../../hooks/useSupport'
import type { SupportStatus, SupportRequest } from '../../types/support'

import SupportFilters from '../../components/help/SupportFilters'
import SupportRequestCard from '../../components/help/SupportRequestCard'
import SupportConversation from '../../components/help/SupportConversation'
import AttendanceSupportModal from '../../components/help/AttendanceSupportModal'
import AssessmentSupportModal from '../../components/help/AssessmentSupportModal'
import GeneralSupportModal from '../../components/help/GeneralSupportModal'

import '../styles/HelpQueries.css'

export default function HelpQueries() {
  const { requests } = useSupport()
  const [activeModal, setActiveModal] = useState<'Attendance' | 'Assessment' | 'General' | null>(null)
  const [selectedRequest, setSelectedRequest] = useState<SupportRequest | null>(null)
  const [filter, setFilter] = useState<SupportStatus | 'All'>('All')
  const [searchQuery, setSearchQuery] = useState('')

  const handleLeaveRequestClick = () => {
    window.location.href = '/parent/leave-request'
  }

  const supportCategories = [
    {
      id: 'attendance',
      icon: <CheckCircle size={32} />,
      title: 'Attendance Support',
      desc: 'Report attendance discrepancies and request corrections.',
      status: 'Available',
      onClick: () => setActiveModal('Attendance')
    },
    {
      id: 'assessment',
      icon: <FileText size={32} />,
      title: 'Assessment Support',
      desc: 'Report issues regarding marks, grading, or report cards.',
      status: 'Available',
      onClick: () => setActiveModal('Assessment')
    },
    {
      id: 'leave',
      icon: <FileSpreadsheet size={32} />,
      title: 'Leave Request',
      desc: 'Apply for or track student leave requests.',
      status: 'Direct Link',
      onClick: handleLeaveRequestClick
    },
    {
      id: 'general',
      icon: <HelpCircle size={32} />,
      title: 'General Support',
      desc: 'Ask questions regarding transport, fees, or other matters.',
      status: 'Available',
      onClick: () => setActiveModal('General')
    }
  ]

  // Filter requests
  const filteredRequests = requests.filter(req => {
    const matchesFilter = filter === 'All' || req.status === filter
    const matchesSearch = req.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          req.id.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesFilter && matchesSearch
  }).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())

  return (
    <div className="support-center-wrapper">
      
      {/* Top Header */}
      <div className="support-header">
        <div className="support-title-row">
          <h1>Help & Support</h1>
          <HelpCircle size={24} className="title-icon" />
        </div>
        <p className="support-subtitle">
          Get assistance regarding attendance, assessments, leave requests, and school-related concerns.
        </p>
      </div>

      {/* Categories Grid */}
      <div className="support-categories-grid">
        {supportCategories.map(cat => (
          <div key={cat.id} className="support-category-card" onClick={cat.onClick}>
            <div className="support-card-icon">{cat.icon}</div>
            <h3>{cat.title}</h3>
            <p>{cat.desc}</p>
            
            <div className="support-card-footer">
              <span className="support-card-status">{cat.status}</span>
              <button className="support-card-action">Open</button>
            </div>
          </div>
        ))}
      </div>

      {/* History Section */}
      <div className="support-history-section">
        <div className="history-header">
          <h2>My Requests</h2>
          <div className="history-controls">
            <div className="history-search">
              <Search size={18} />
              <input 
                type="text" 
                placeholder="Search requests..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        <SupportFilters currentFilter={filter} onFilterChange={setFilter} />

        <div className="support-requests-list">
          {filteredRequests.length === 0 ? (
            <div className="support-empty-state">
              <ClipboardList size={64} className="empty-icon" />
              <h3>No support requests yet</h3>
              <p>When you create a support request, it will appear here.</p>
            </div>
          ) : (
            filteredRequests.map(req => (
              <SupportRequestCard 
                key={req.id} 
                request={req} 
                onClick={(request) => setSelectedRequest(request)} 
              />
            ))
          )}
        </div>
      </div>

      {/* Drawers */}
      {activeModal === 'Attendance' && <AttendanceSupportModal onClose={() => setActiveModal(null)} />}
      {activeModal === 'Assessment' && <AssessmentSupportModal onClose={() => setActiveModal(null)} />}
      {activeModal === 'General' && <GeneralSupportModal onClose={() => setActiveModal(null)} />}

      {selectedRequest && (
        <SupportConversation 
          request={selectedRequest} 
          onClose={() => setSelectedRequest(null)} 
        />
      )}

    </div>
  )
}