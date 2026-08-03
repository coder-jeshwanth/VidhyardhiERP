import { useState } from 'react'
import {
  MessageCircle,
  Star,
  Search,
  Send,
  CheckCircle2,
  ThumbsUp,
  Award
} from 'lucide-react'
import '../../styles/admin/Queries.css'

export interface AdminFeedbackRecord {
  id: string
  studentName: string
  studentClass: string
  parentName: string
  category: string
  subject: string
  message: string
  rating: number
  targetRecipient: string
  submittedAt: string
  status: 'Submitted' | 'Acknowledged'
  adminAcknowledgement?: string
}

export default function ManageFeedback() {
  const [feedbackList, setFeedbackList] = useState<AdminFeedbackRecord[]>([
    {
      id: 'fb_1',
      studentName: 'Rohan Kumar',
      studentClass: '1st Standard',
      parentName: 'Suresh Kumar',
      category: 'Teaching & Faculty Appreciation',
      subject: 'Excellent Progress in Mathematics Interactive Sessions',
      message: 'We appreciate the innovative teaching methods used in 1st Standard Mathematics. The visual activities have really boosted student engagement!',
      rating: 5,
      targetRecipient: 'Mathematics Department / Class Teacher',
      submittedAt: 'Jul 30, 2026 02:30 PM',
      status: 'Acknowledged',
      adminAcknowledgement: 'Thank you for your valuable feedback! The teaching team is delighted to hear about your child progress.'
    },
    {
      id: 'fb_2',
      studentName: 'Priya Nambiar',
      studentClass: '4th Standard',
      parentName: 'Ramesh Nambiar',
      category: 'School Co-Curricular & Sports',
      subject: 'Suggestion for Swimming & Outdoor Sports Timings',
      message: 'Great effort on sports day preparations. Suggesting an additional 15-minute hydration break during afternoon outdoor activities.',
      rating: 4,
      targetRecipient: 'Sports & Co-Curricular Committee',
      submittedAt: 'Jul 20, 2026 10:15 AM',
      status: 'Submitted',
      adminAcknowledgement: 'Suggestion reviewed by sports coordinator. Additional hydration breaks incorporated into outdoor slots.'
    },
    {
      id: 'fb_3',
      studentName: 'Karan Patel',
      studentClass: '2nd Standard',
      parentName: 'Nitin Patel',
      category: 'Infrastructure & Environment',
      subject: 'Library Book Selection Expansion Feedback',
      message: 'Happy with overall library atmosphere. Requesting addition of more junior science encyclopedia sets.',
      rating: 4,
      targetRecipient: 'Academic Coordinator',
      submittedAt: 'Aug 01, 2026 03:40 PM',
      status: 'Submitted'
    }
  ])

  const [selectedFeedback, setSelectedFeedback] = useState<AdminFeedbackRecord | null>(feedbackList[0])
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<string>('All')

  // Response & Status Update Form State
  const [acknowledgementText, setAcknowledgementText] = useState<string>('')
  const [updating, setUpdating] = useState<boolean>(false)
  const [updateMsg, setUpdateMsg] = useState<string>('')

  const handleSelectFeedback = (fb: AdminFeedbackRecord) => {
    setSelectedFeedback(fb)
    setAcknowledgementText(fb.adminAcknowledgement || '')
    setUpdateMsg('')
  }

  const handleSaveUpdate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedFeedback) return

    setUpdating(true)
    setTimeout(() => {
      const updatedList = feedbackList.map(item => {
        if (item.id === selectedFeedback.id) {
          return {
            ...item,
            status: 'Acknowledged' as const,
            adminAcknowledgement: acknowledgementText.trim()
          }
        }
        return item
      })

      setFeedbackList(updatedList)
      setSelectedFeedback(prev => prev ? { ...prev, status: 'Acknowledged', adminAcknowledgement: acknowledgementText.trim() } : null)
      setUpdating(false)
      setUpdateMsg('School acknowledgement published successfully! Feedback status set to Acknowledged.')

      setTimeout(() => setUpdateMsg(''), 4000)
    }, 500)
  }

  // Filtered List
  const filteredFeedback = feedbackList.filter(f => {
    const matchesStatus = statusFilter === 'All' || f.status === statusFilter
    const q = searchQuery.toLowerCase().trim()
    const matchesSearch = !q || f.subject.toLowerCase().includes(q) || f.parentName.toLowerCase().includes(q) || f.studentName.toLowerCase().includes(q)
    return matchesStatus && matchesSearch
  })

  return (
    <div style={{ padding: '24px', backgroundColor: '#FFFFFF', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      
      {/* Top Banner Header */}
      <div
        style={{
          backgroundColor: '#FDF4FF',
          border: '1px solid #F0D9FF',
          borderRadius: '16px',
          padding: '24px 28px',
          marginBottom: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          boxShadow: '0 4px 16px rgba(95, 53, 104, 0.05)'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: '#5F3568', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <MessageCircle size={20} />
            </div>
            <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#3B1845', margin: 0 }}>
              Parent Feedback & Rating Management Console
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#5F3568', margin: 0, fontWeight: 500 }}>
            Review parent satisfaction scores, faculty appreciation notes, and publish official school acknowledgements.
          </p>
        </div>

        {/* Quick Satisfaction Card */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Award size={18} style={{ color: '#5F3568' }} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Overall Satisfaction</span>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>⭐ 4.8 / 5.0 Rating</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Feedback List (45%) | Active Detail & Response Pane (55%) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.25fr)', gap: '24px' }}>
        
        {/* LEFT COLUMN: Feedback List */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '20px', boxShadow: '0 4px 14px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              Parent Feedback Submissions ({filteredFeedback.length})
            </h3>
            
            <div style={{ display: 'flex', gap: '6px' }}>
              {(['All', 'Submitted', 'Acknowledged'] as const).map(st => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  style={{
                    padding: '5px 10px',
                    borderRadius: '8px',
                    border: 'none',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    backgroundColor: statusFilter === st ? '#5F3568' : '#F1F5F9',
                    color: statusFilter === st ? '#FFFFFF' : '#64748B'
                  }}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Search Bar */}
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
            <input
              type="text"
              placeholder="Search by student, parent, or message..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ width: '100%', padding: '9px 12px 9px 34px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
            />
          </div>

          {/* Feedback Scroll List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '640px', overflowY: 'auto', paddingRight: '4px' }}>
            {filteredFeedback.length === 0 ? (
              <div style={{ padding: '40px 20px', textAlign: 'center', color: '#94A3B8', fontSize: '13px' }}>
                No feedback submissions match your filter.
              </div>
            ) : (
              filteredFeedback.map(item => {
                const isSelected = selectedFeedback?.id === item.id

                return (
                  <div
                    key={item.id}
                    onClick={() => handleSelectFeedback(item)}
                    style={{
                      padding: '16px',
                      borderRadius: '12px',
                      border: isSelected ? '2px solid #5F3568' : '1px solid #E2E8F0',
                      backgroundColor: isSelected ? '#FAF5FF' : '#FFFFFF',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '11.5px', fontWeight: 700, padding: '3px 10px', borderRadius: '8px', backgroundColor: '#F3E8FF', color: '#5F3568' }}>
                        {item.category}
                      </span>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#FEF3C7', padding: '2px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: 700, color: '#D97706' }}>
                        <Star size={13} style={{ fill: '#F59E0B', color: '#F59E0B' }} />
                        <span>{item.rating}.0</span>
                      </div>
                    </div>

                    <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                      {item.subject}
                    </h4>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11.5px', color: '#64748B' }}>
                      <span>Student: <strong>{item.studentName}</strong> ({item.studentClass})</span>
                      <span>{item.submittedAt}</span>
                    </div>
                  </div>
                )
              })
            )}
          </div>

        </div>

        {/* RIGHT COLUMN: Feedback Detail & School Acknowledgement Console */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '24px', boxShadow: '0 4px 14px rgba(0,0,0,0.03)' }}>
          {selectedFeedback ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Header & Meta */}
              <div style={{ paddingBottom: '16px', borderBottom: '1px solid #F1F5F9' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '8px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#5F3568', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                    {selectedFeedback.category}
                  </span>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#FEF3C7', padding: '3px 10px', borderRadius: '12px', fontSize: '13px', fontWeight: 700, color: '#D97706' }}>
                    <Star size={14} style={{ fill: '#F59E0B', color: '#F59E0B' }} />
                    <span>{selectedFeedback.rating}.0 Rating</span>
                  </div>
                </div>

                <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: '0 0 12px 0' }}>
                  {selectedFeedback.subject}
                </h2>

                {/* Metadata Card */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', backgroundColor: '#F8FAFC', padding: '12px 16px', borderRadius: '10px', border: '1px solid #E2E8F0', fontSize: '12.5px' }}>
                  <div>
                    <span style={{ color: '#64748B', display: 'block', fontSize: '11px', fontWeight: 600 }}>Parent Name</span>
                    <strong style={{ color: '#0F172A' }}>{selectedFeedback.parentName}</strong>
                  </div>
                  <div>
                    <span style={{ color: '#64748B', display: 'block', fontSize: '11px', fontWeight: 600 }}>Student & Class</span>
                    <strong style={{ color: '#5F3568' }}>{selectedFeedback.studentName} ({selectedFeedback.studentClass})</strong>
                  </div>
                  <div>
                    <span style={{ color: '#64748B', display: 'block', fontSize: '11px', fontWeight: 600 }}>Target Recipient</span>
                    <strong style={{ color: '#334155' }}>{selectedFeedback.targetRecipient}</strong>
                  </div>
                </div>
              </div>

              {/* Feedback Message */}
              <div>
                <span style={{ fontSize: '12px', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.4px', display: 'block', marginBottom: '6px' }}>
                  Parent Feedback Note
                </span>
                <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: '#FAF5FF', border: '1px solid #F0D9FF', fontSize: '13.5px', color: '#1E293B', lineHeight: '1.5' }}>
                  {selectedFeedback.message}
                </div>
              </div>

              {/* Status Update & School Acknowledgement Form */}
              <form onSubmit={handleSaveUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingTop: '16px', borderTop: '1px solid #F1F5F9' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ThumbsUp size={18} style={{ color: '#5F3568' }} />
                  <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                    School Review & Acknowledgement
                  </h3>
                </div>

                {updateMsg && (
                  <div style={{ padding: '10px 14px', backgroundColor: '#DCFCE7', border: '1px solid #86EFAC', borderRadius: '8px', color: '#15803D', fontSize: '12.5px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={16} />
                    <span>{updateMsg}</span>
                  </div>
                )}

                {/* Acknowledgement Text Area */}
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    School Acknowledgement / Appreciation Message
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Enter an appreciation or acknowledgement response to display to the parent..."
                    value={acknowledgementText}
                    onChange={e => setAcknowledgementText(e.target.value)}
                    style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', color: '#0F172A', outline: 'none', resize: 'vertical' }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={updating}
                  style={{
                    padding: '11px 20px',
                    borderRadius: '10px',
                    backgroundColor: '#5F3568',
                    color: '#FFFFFF',
                    border: 'none',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    boxShadow: '0 4px 12px rgba(95, 53, 104, 0.2)'
                  }}
                >
                  <Send size={15} />
                  <span>{updating ? 'Publishing...' : 'Publish School Acknowledgement'}</span>
                </button>
              </form>

            </div>
          ) : (
            <div style={{ padding: '60px 20px', textAlign: 'center', color: '#94A3B8' }}>
              Select a feedback entry from the left list to view notes and publish school acknowledgements.
            </div>
          )}
        </div>

      </div>

    </div>
  )
}
