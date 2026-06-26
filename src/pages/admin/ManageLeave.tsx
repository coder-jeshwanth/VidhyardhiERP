import React, { useState } from 'react'
import { Calendar, Clock, Check, X } from 'lucide-react'
import '../../styles/admin/Leave.css'

type LeaveStatus = 'pending' | 'approved' | 'rejected'

interface LeaveRequest {
  id: string
  applicantName: string
  role: string
  startDate: string
  endDate: string
  duration: string
  reason: string
  status: LeaveStatus
  type: 'teacher' | 'student'
}

const mockLeaves: LeaveRequest[] = [
  { id: 'L1', applicantName: 'Jane Smith', role: 'Mathematics Teacher', startDate: '2026-06-26', endDate: '2026-06-27', duration: '2 Days', reason: 'Attending a family function out of station.', status: 'pending', type: 'teacher' },
  { id: 'L2', applicantName: 'Robert Lee', role: 'Science Teacher', startDate: '2026-07-01', endDate: '2026-07-05', duration: '5 Days', reason: 'Medical leave due to scheduled surgery.', status: 'approved', type: 'teacher' },
  { id: 'L3', applicantName: 'Arjun Kumar', role: '5th Standard (A)', startDate: '2026-06-28', endDate: '2026-06-28', duration: '1 Day', reason: 'Sick leave (Fever and cold).', status: 'pending', type: 'student' },
  { id: 'L4', applicantName: 'Priya Sharma', role: '8th Standard (B)', startDate: '2026-06-20', endDate: '2026-06-22', duration: '3 Days', reason: 'Sister\'s wedding.', status: 'rejected', type: 'student' },
]

export default function ManageLeave() {
  const [activeTab, setActiveTab] = useState<'teacher' | 'student'>('teacher')
  const [leaves, setLeaves] = useState(mockLeaves)

  const handleAction = (id: string, action: 'approved' | 'rejected') => {
    setLeaves(leaves.map(l => l.id === id ? { ...l, status: action } : l))
  }

  const currentLeaves = leaves.filter(l => l.type === activeTab)

  return (
    <div className="manage-leave-container">
      <div className="manage-leave-header">
      </div>

      <div className="leave-tabs">
        <button 
          className={`leave-tab ${activeTab === 'teacher' ? 'active' : ''}`}
          onClick={() => setActiveTab('teacher')}
        >
          Teacher Leaves
        </button>
        <button 
          className={`leave-tab ${activeTab === 'student' ? 'active' : ''}`}
          onClick={() => setActiveTab('student')}
        >
          Student Leaves
        </button>
      </div>

      <div className="leave-grid">
        {currentLeaves.length > 0 ? (
          currentLeaves.map(leave => (
            <div key={leave.id} className="leave-card">
              <div className="leave-card-header">
                <div className="applicant-info">
                  <div className="applicant-avatar">{leave.applicantName.charAt(0)}</div>
                  <div className="applicant-details">
                    <span className="applicant-name">{leave.applicantName}</span>
                    <span className="applicant-role">{leave.role}</span>
                  </div>
                </div>
                <span className={`leave-status ${leave.status}`}>{leave.status}</span>
              </div>

              <div className="leave-body">
                <div className="leave-meta-row">
                  <Calendar size={16} color="#6b7280" />
                  <span>{new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}</span>
                </div>
                <div className="leave-meta-row">
                  <Clock size={16} color="#6b7280" />
                  <span>{leave.duration}</span>
                </div>
                <div className="leave-reason">
                  <strong>Reason:</strong> {leave.reason}
                </div>
              </div>

              {leave.status === 'pending' && (
                <div className="leave-actions">
                  <button className="btn-approve" onClick={() => handleAction(leave.id, 'approved')}>
                    <Check size={16} /> Approve
                  </button>
                  <button className="btn-reject" onClick={() => handleAction(leave.id, 'rejected')}>
                    <X size={16} /> Reject
                  </button>
                </div>
              )}
            </div>
          ))
        ) : (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '48px', color: '#6b7280', backgroundColor: '#fff', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
            No leave requests found for this category.
          </div>
        )}
      </div>
    </div>
  )
}
