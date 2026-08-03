import { useState, useEffect } from 'react'
import {
  MessageCircle,
  Star,
  Search,
  Send,
  CheckCircle2,
  ThumbsUp,
  Award,
  Loader2,
  AlertCircle,
  RefreshCw
} from 'lucide-react'
import '../../styles/admin/Queries.css'
import { getAllAdminFeedback, acknowledgeAdminFeedback } from '../../utils/admin'
import { ADMIN_API_CONFIG } from '../../utils/adminConfig'

export interface AdminFeedbackRecord {
  id: string
  feedbackNo?: string
  studentName?: string
  studentClass?: string
  parentName?: string
  category: string
  subject: string
  message: string
  rating: number
  targetRecipient?: string
  submittedAt?: string
  status: string
  adminAcknowledgement?: string
  acknowledgement?: string
  teacherName?: string
  teacherSubject?: string
  subjectHandling?: string
}

export default function ManageFeedback() {
  const [feedbackList, setFeedbackList] = useState<AdminFeedbackRecord[]>([])
  const [selectedFeedback, setSelectedFeedback] = useState<AdminFeedbackRecord | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string>('')

  const [searchQuery, setSearchQuery] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<string>('All')

  // Response & Status Update Form State
  const [acknowledgementText, setAcknowledgementText] = useState<string>('')
  const [updating, setUpdating] = useState<boolean>(false)
  const [updateMsg, setUpdateMsg] = useState<string>('')
  const [updateError, setUpdateError] = useState<string>('')

  const fetchFeedback = async () => {
    setLoading(true)
    setError('')
    try {
      // Endpoint source configured via ADMIN_API_CONFIG.FEEDBACK.GET_ALL
      const endpoint = ADMIN_API_CONFIG.FEEDBACK?.GET_ALL || ADMIN_API_CONFIG.GET_ALL_FEEDBACK
      console.log('Fetching all feedbacks using endpoint:', endpoint)

      const res = await getAllAdminFeedback()
      const list: AdminFeedbackRecord[] = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : [])
      setFeedbackList(list)

      if (list.length > 0) {
        setSelectedFeedback(list[0])
        setAcknowledgementText(list[0].adminAcknowledgement || list[0].acknowledgement || '')
      } else {
        setSelectedFeedback(null)
        setAcknowledgementText('')
      }
    } catch (err: any) {
      console.error('Error fetching feedback:', err)
      setError(err.message || 'Failed to retrieve feedback list')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFeedback()
  }, [])

  const handleSelectFeedback = (fb: AdminFeedbackRecord) => {
    setSelectedFeedback(fb)
    setAcknowledgementText(fb.adminAcknowledgement || fb.acknowledgement || '')
    setUpdateMsg('')
    setUpdateError('')
  }

  const handleSaveUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedFeedback) return

    setUpdating(true)
    setUpdateMsg('')
    setUpdateError('')

    try {
      const payload = {
        admin_acknowledgement: acknowledgementText.trim(),
        adminAcknowledgement: acknowledgementText.trim(),
        status: 'Acknowledged'
      }

      const res = await acknowledgeAdminFeedback(selectedFeedback.id, payload)
      const updatedData = res?.data || {
        ...selectedFeedback,
        status: 'Acknowledged',
        adminAcknowledgement: acknowledgementText.trim(),
        acknowledgement: acknowledgementText.trim()
      }

      setFeedbackList(prev => prev.map(item => item.id === selectedFeedback.id ? { ...item, ...updatedData } : item))
      setSelectedFeedback(prev => prev ? { ...prev, ...updatedData } : null)
      setUpdateMsg('School acknowledgement published successfully! Feedback status set to Acknowledged.')

      setTimeout(() => setUpdateMsg(''), 4000)
    } catch (err: any) {
      console.error('Error publishing acknowledgement:', err)
      setUpdateError(err.message || 'Failed to publish acknowledgement')
    } finally {
      setUpdating(false)
    }
  }

  const getFilterCount = (st: string) => {
    if (st === 'All') return feedbackList.length
    return feedbackList.filter(f => f.status === st).length
  }

  // Filtered List
  const filteredFeedback = feedbackList.filter(f => {
    const matchesStatus = statusFilter === 'All' || f.status === statusFilter
    const q = searchQuery.toLowerCase().trim()
    const matchesSearch = !q ||
      (f.subject && f.subject.toLowerCase().includes(q)) ||
      (f.parentName && f.parentName.toLowerCase().includes(q)) ||
      (f.studentName && f.studentName.toLowerCase().includes(q)) ||
      (f.feedbackNo && f.feedbackNo.toLowerCase().includes(q)) ||
      (f.category && f.category.toLowerCase().includes(q))
    return matchesStatus && matchesSearch
  })

  // Dynamic Overall Rating Calculation
  const overallRating = feedbackList.length > 0
    ? (feedbackList.reduce((acc, curr) => acc + (curr.rating || 0), 0) / feedbackList.length).toFixed(1)
    : '5.0'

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

        {/* Quick Satisfaction Card & Refresh */}
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button
            onClick={fetchFeedback}
            disabled={loading}
            title="Refresh Feedback List"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '8px 14px',
              fontSize: '12.5px',
              fontWeight: 600,
              color: '#5F3568',
              cursor: 'pointer'
            }}
          >
            <RefreshCw size={15} className={loading ? 'spin' : ''} />
            <span>Refresh</span>
          </button>

          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Award size={18} style={{ color: '#5F3568' }} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Overall Satisfaction</span>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>⭐ {overallRating} / 5.0 Rating</span>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div style={{ padding: '14px 18px', backgroundColor: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: '12px', color: '#991B1B', fontSize: '13px', fontWeight: 600, marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchFeedback}
            style={{ backgroundColor: '#991B1B', color: '#FFFFFF', border: 'none', borderRadius: '6px', padding: '4px 12px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
          >
            Retry
          </button>
        </div>
      )}

      {/* Main Grid: Feedback List (45%) | Active Detail & Response Pane (55%) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.25fr)', gap: '24px' }}>
        
        {/* LEFT COLUMN: Feedback List */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '20px', boxShadow: '0 4px 14px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              Parent Feedback Submissions ({filteredFeedback.length})
            </h3>
            
            <div style={{ display: 'flex', gap: '6px' }}>
              {(['All', 'Submitted', 'Acknowledged'] as const).map(st => {
                const count = getFilterCount(st)
                const isSelected = statusFilter === st

                return (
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
                      backgroundColor: isSelected ? '#5F3568' : '#F1F5F9',
                      color: isSelected ? '#FFFFFF' : '#64748B',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <span>{st}</span>
                    <span
                      style={{
                        backgroundColor: isSelected ? 'rgba(255, 255, 255, 0.25)' : '#CBD5E1',
                        color: isSelected ? '#FFFFFF' : '#1E293B',
                        borderRadius: '10px',
                        padding: '1px 6px',
                        fontSize: '10.5px',
                        fontWeight: 800,
                        minWidth: '18px',
                        textAlign: 'center',
                        lineHeight: '1.3'
                      }}
                    >
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Search Bar */}
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
            <input
              type="text"
              placeholder="Search by student, parent, feedback no, or subject..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ width: '100%', padding: '9px 12px 9px 34px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
            />
          </div>

          {/* Feedback Scroll List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '640px', overflowY: 'auto', paddingRight: '4px' }}>
            {loading ? (
              <div style={{ padding: '60px 20px', textAlign: 'center', color: '#64748B', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                <Loader2 size={24} style={{ color: '#5F3568' }} className="spin" />
                <span style={{ fontSize: '13px', fontWeight: 600 }}>Loading feedback entries...</span>
              </div>
            ) : filteredFeedback.length === 0 ? (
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
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        {item.feedbackNo && (
                          <span style={{ fontSize: '10.5px', fontWeight: 800, padding: '2px 6px', borderRadius: '4px', backgroundColor: '#E2E8F0', color: '#334155' }}>
                            {item.feedbackNo}
                          </span>
                        )}
                        <span style={{ fontSize: '11.5px', fontWeight: 700, padding: '3px 10px', borderRadius: '8px', backgroundColor: '#F3E8FF', color: '#5F3568' }}>
                          {item.category}
                        </span>
                      </div>

                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#FEF3C7', padding: '2px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: 700, color: '#D97706' }}>
                        <Star size={13} style={{ fill: '#F59E0B', color: '#F59E0B' }} />
                        <span>{item.rating || 5}.0</span>
                      </div>
                    </div>

                    <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                      {item.subject}
                    </h4>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11.5px', color: '#64748B' }}>
                      <span>
                        Parent: <strong>{item.parentName || 'N/A'}</strong> {item.studentName ? `(${item.studentName})` : ''}
                      </span>
                      <span>{item.submittedAt || ''}</span>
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
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {selectedFeedback.feedbackNo && (
                      <span style={{ fontSize: '11px', fontWeight: 800, padding: '3px 8px', borderRadius: '6px', backgroundColor: '#E2E8F0', color: '#1E293B' }}>
                        {selectedFeedback.feedbackNo}
                      </span>
                    )}
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#5F3568', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                      {selectedFeedback.category}
                    </span>
                  </div>

                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#FEF3C7', padding: '3px 10px', borderRadius: '12px', fontSize: '13px', fontWeight: 700, color: '#D97706' }}>
                    <Star size={14} style={{ fill: '#F59E0B', color: '#F59E0B' }} />
                    <span>{selectedFeedback.rating || 5}.0 Rating</span>
                  </div>
                </div>

                <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: '0 0 12px 0' }}>
                  {selectedFeedback.subject}
                </h2>

                {/* Metadata Card */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', backgroundColor: '#F8FAFC', padding: '12px 16px', borderRadius: '10px', border: '1px solid #E2E8F0', fontSize: '12.5px' }}>
                  <div>
                    <span style={{ color: '#64748B', display: 'block', fontSize: '11px', fontWeight: 600 }}>Parent Name</span>
                    <strong style={{ color: '#0F172A' }}>{selectedFeedback.parentName || 'N/A'}</strong>
                  </div>
                  <div>
                    <span style={{ color: '#64748B', display: 'block', fontSize: '11px', fontWeight: 600 }}>Student & Class</span>
                    <strong style={{ color: '#5F3568' }}>
                      {selectedFeedback.studentName || 'N/A'} {selectedFeedback.studentClass ? `(${selectedFeedback.studentClass})` : ''}
                    </strong>
                  </div>
                  <div>
                    <span style={{ color: '#64748B', display: 'block', fontSize: '11px', fontWeight: 600 }}>Target Recipient / Faculty</span>
                    <strong style={{ color: '#334155' }}>
                      {selectedFeedback.targetRecipient || selectedFeedback.teacherName || 'N/A'}
                    </strong>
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

              {/* Status Update & School Acknowledgement Section */}
              {selectedFeedback.status === 'Acknowledged' || selectedFeedback.adminAcknowledgement || selectedFeedback.acknowledgement ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingTop: '16px', borderTop: '1px solid #F1F5F9' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={18} style={{ color: '#16A34A' }} />
                    <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                      School Review & Acknowledgement
                    </h3>
                  </div>

                  <div style={{ padding: '12px 16px', backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '10px', color: '#15803D', fontSize: '13px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={16} />
                    <span>You have already replied to this feedback.</span>
                  </div>

                  <div>
                    <span style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                      Published Acknowledgement Response
                    </span>
                    <div style={{ padding: '14px 16px', borderRadius: '10px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: '13px', color: '#334155', lineHeight: '1.5', fontWeight: 500 }}>
                      {selectedFeedback.adminAcknowledgement || selectedFeedback.acknowledgement || acknowledgementText || 'Acknowledgement published.'}
                    </div>
                  </div>
                </div>
              ) : (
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

                  {updateError && (
                    <div style={{ padding: '10px 14px', backgroundColor: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: '8px', color: '#991B1B', fontSize: '12.5px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <AlertCircle size={16} />
                      <span>{updateError}</span>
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
                    {updating ? (
                      <>
                        <Loader2 size={15} className="spin" />
                        <span>Publishing...</span>
                      </>
                    ) : (
                      <>
                        <Send size={15} />
                        <span>Publish School Acknowledgement</span>
                      </>
                    )}
                  </button>
                </form>
              )}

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
