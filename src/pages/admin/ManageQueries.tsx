import React, { useState } from 'react'
import { MessageSquare, Send, CheckCircle } from 'lucide-react'
import '../../styles/admin/Queries.css'

interface Query {
  id: string
  subject: string
  senderName: string
  senderRole: string
  date: string
  message: string
  status: 'open' | 'resolved'
}

const mockQueries: Query[] = [
  {
    id: 'Q1',
    subject: 'Issue with Fee Payment Portal',
    senderName: 'Vikram Kumar',
    senderRole: 'Parent (Arjun Kumar - 5th Std)',
    date: 'Today, 10:30 AM',
    message: 'Hello, I am trying to pay the Term 2 fees for my son but the payment gateway keeps timing out. Can someone please look into this or provide an alternative bank account number?',
    status: 'open'
  },
  {
    id: 'Q2',
    subject: 'Request for Projector in Room 104',
    senderName: 'Jane Smith',
    senderRole: 'Mathematics Teacher',
    date: 'Yesterday, 02:15 PM',
    message: 'The projector in Room 104 has a color tint issue and makes it hard for students to read the presentations. I have requested a replacement last week, following up on the status.',
    status: 'open'
  },
  {
    id: 'Q3',
    subject: 'Bus Route Timing Change',
    senderName: 'Meera Kaur',
    senderRole: 'Parent (Simran - 8th Std)',
    date: 'Jun 22, 2026',
    message: 'The school bus for Route #4 has been arriving 15 minutes earlier than the scheduled time for the past 3 days. Please coordinate with the transport department.',
    status: 'resolved'
  }
]

export default function ManageQueries() {
  const [queries, setQueries] = useState(mockQueries)
  const [selectedQueryId, setSelectedQueryId] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')

  const selectedQuery = queries.find(q => q.id === selectedQueryId)

  const handleResolve = () => {
    if (!selectedQueryId) return
    setQueries(queries.map(q => q.id === selectedQueryId ? { ...q, status: 'resolved' } : q))
    setReplyText('')
  }

  return (
    <div className="manage-queries-container">
      <div className="manage-queries-header">
      </div>

      <div className="queries-split-pane">
        {/* Left Pane - List */}
        <div className="queries-list-pane">
          <div className="queries-list-header">
            <span style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-dark)' }}>Recent Tickets</span>
          </div>
          <div className="queries-list-scroll">
            {queries.map(query => (
              <div 
                key={query.id} 
                className={`query-item ${selectedQueryId === query.id ? 'active' : ''}`}
                onClick={() => setSelectedQueryId(query.id)}
              >
                <div className="query-item-top">
                  <h4 className="query-subject">{query.subject}</h4>
                  <span className={`query-status ${query.status}`}>{query.status}</span>
                </div>
                <div className="query-meta">
                  <span>{query.senderName}</span>
                  <span>{query.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Pane - Details */}
        <div className="query-detail-pane">
          {selectedQuery ? (
            <>
              <div className="query-detail-header">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <h2 className="detail-subject">{selectedQuery.subject}</h2>
                  <span className={`query-status ${selectedQuery.status}`} style={{ fontSize: '12px', padding: '4px 12px' }}>
                    {selectedQuery.status}
                  </span>
                </div>
                <div className="detail-sender-info">
                  <div className="sender-avatar">{selectedQuery.senderName.charAt(0)}</div>
                  <div className="sender-details">
                    <span className="sender-name">{selectedQuery.senderName}</span>
                    <span className="sender-role">{selectedQuery.senderRole} &bull; {selectedQuery.date}</span>
                  </div>
                </div>
              </div>
              
              <div className="query-detail-body">
                <div className="query-message">
                  {selectedQuery.message}
                </div>
              </div>

              {selectedQuery.status === 'open' && (
                <div className="query-detail-reply">
                  <textarea 
                    className="reply-textarea" 
                    rows={4} 
                    placeholder="Type your reply here..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                  ></textarea>
                  <div className="reply-actions">
                    <button className="primary-action-btn" onClick={handleResolve}>
                      <CheckCircle size={16} /> Mark as Resolved
                    </button>
                    <button className="primary-action-btn" style={{ backgroundColor: '#3b82f6' }}>
                      <Send size={16} /> Send Reply
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="query-detail-empty">
              <MessageSquare size={48} />
              <p>Select a ticket from the left to view details and reply.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
