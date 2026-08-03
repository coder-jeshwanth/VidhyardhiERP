import { useState, useEffect } from 'react'
import {
  MessageCircle,
  Star,
  Send,
  CheckCircle2,
  ThumbsUp,
  Award,
  Sparkles,
  Loader2,
  AlertCircle
} from 'lucide-react'
import {
  getParentFeedback,
  createParentFeedback,
  type ParentFeedbackItem
} from '../../utils/student'
import '../styles/Dashboard.css'

export default function Feedback() {
  // Saved active student details
  const savedStudent = localStorage.getItem('activeStudent')
  const activeStudent = savedStudent ? JSON.parse(savedStudent) : null
  const studentId = activeStudent?.id || activeStudent?.studentId || 1
  const studentName = activeStudent?.name || activeStudent?.student_name || 'Student'
  const studentClass = activeStudent?.class || activeStudent?.class_name || '1st Standard'

  // Feedback State
  const [feedbackList, setFeedbackList] = useState<ParentFeedbackItem[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  // Form State
  const [category, setCategory] = useState<string>('Teaching & Faculty Appreciation')
  const [rating, setRating] = useState<number>(5)
  const [hoverRating, setHoverRating] = useState<number>(0)
  const [subject, setSubject] = useState<string>('')
  const [message, setMessage] = useState<string>('')
  const [submitting, setSubmitting] = useState<boolean>(false)
  const [successMsg, setSuccessMsg] = useState<string>('')
  const [selectedFeedback, setSelectedFeedback] = useState<ParentFeedbackItem | null>(null)

  const categoriesList = [
    'Teaching & Faculty Appreciation',
    'Curriculum & Homework Pace',
    'School Co-Curricular & Sports',
    'Infrastructure & Environment',
    'Parent-Teacher Communication',
    'General School Experience & Suggestion'
  ]

  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getParentFeedback(studentId)
      setFeedbackList(data || [])
    } catch (err: any) {
      console.error('Error loading parent feedback:', err)
      setError(err.message || 'Failed to load feedback list')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [studentId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!subject.trim() || !message.trim()) return

    setSubmitting(true)
    setSuccessMsg('')
    setError(null)

    try {
      await createParentFeedback({
        category,
        subject: subject.trim(),
        message: message.trim(),
        rating,
        student_id: studentId
      })

      setSuccessMsg(`Feedback submitted successfully! Thank you for helping us improve.`)
      setSubject('')
      setMessage('')
      setRating(5)

      await loadData()
      setTimeout(() => setSuccessMsg(''), 6000)
    } catch (err: any) {
      console.error('Error submitting feedback:', err)
      setError(err.message || 'Failed to submit feedback')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ padding: '24px', backgroundColor: '#FFFFFF', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      
      {/* Top Banner Header */}
      <div
        style={{
          backgroundColor: '#FDF4FF',
          border: '1px solid #F0D9FF',
          borderRadius: '16px',
          padding: '24px 28px',
          marginBottom: '28px',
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
              Parent Feedback & Appreciation Hub
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#5F3568', margin: 0, fontWeight: 500 }}>
            Share constructive feedback, ratings, and appreciation for teachers and school facilities handling <strong>{studentName}</strong> ({studentClass}).
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Award size={18} style={{ color: '#5F3568' }} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Parent Satisfaction</span>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>⭐ 4.9 / 5.0 Rating</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Feedback Form Left (55%) | Submitted Feedback Right (45%) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 1fr)', gap: '28px' }}>
        
        {/* LEFT COLUMN: Share Feedback Form */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '28px', boxShadow: '0 4px 14px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid #F1F5F9' }}>
            <Sparkles size={20} style={{ color: '#5F3568' }} />
            <h2 style={{ fontSize: '17px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              Share Your Feedback & Experience
            </h2>
          </div>

          {successMsg && (
            <div style={{ marginBottom: '20px', padding: '12px 16px', backgroundColor: '#DCFCE7', border: '1px solid #86EFAC', borderRadius: '10px', color: '#15803D', fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '10px' }}>
              <CheckCircle2 size={18} />
              <span>{successMsg}</span>
            </div>
          )}

          {error && (
            <div style={{ marginBottom: '20px', padding: '12px 16px', backgroundColor: '#FEE2E2', border: '1px solid #FCA5A5', borderRadius: '10px', color: '#B91C1C', fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '10px' }}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            
            {/* Interactive Rating Bar */}
            <div style={{ backgroundColor: '#FAF5FF', border: '1px solid #F0D9FF', padding: '16px', borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#5F3568' }}>
                Overall Satisfaction Rating
              </span>
              <div style={{ display: 'flex', gap: '8px' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={28}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    style={{
                      cursor: 'pointer',
                      fill: (hoverRating || rating) >= star ? '#F59E0B' : 'transparent',
                      color: (hoverRating || rating) >= star ? '#F59E0B' : '#CBD5E1',
                      transition: 'all 0.15s ease',
                      transform: (hoverRating || rating) >= star ? 'scale(1.15)' : 'scale(1)'
                    }}
                  />
                ))}
              </div>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748B' }}>
                {rating === 5 ? '🌟 Excellent Experience' : rating === 4 ? '👍 Very Good' : rating === 3 ? '👌 Satisfactory' : 'Needs Improvement'}
              </span>
            </div>

            {/* Category Selector */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Feedback Category <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                style={{ width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13.5px', color: '#0F172A', backgroundColor: '#FFFFFF', outline: 'none' }}
                required
              >
                {categoriesList.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Subject Line */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Subject / Title <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input
                type="text"
                placeholder="Title for your feedback or appreciation note"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                style={{ width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13.5px', color: '#0F172A', outline: 'none' }}
                required
              />
            </div>

            {/* Detailed Message */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Feedback Message <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <textarea
                rows={5}
                placeholder="Share your detailed feedback, positive suggestions, or appreciation note..."
                value={message}
                onChange={e => setMessage(e.target.value)}
                style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13.5px', color: '#0F172A', outline: 'none', resize: 'vertical' }}
                required
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              style={{
                marginTop: '6px',
                padding: '12px 24px',
                borderRadius: '12px',
                backgroundColor: '#5F3568',
                color: '#FFFFFF',
                border: 'none',
                fontSize: '14px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(95, 53, 104, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.2s ease'
              }}
            >
              <Send size={16} />
              <span>{submitting ? 'Submitting Feedback...' : 'Send Feedback & Appreciation'}</span>
            </button>

          </form>
        </div>

        {/* RIGHT COLUMN: Submitted Feedback History */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '24px', boxShadow: '0 4px 14px rgba(0,0,0,0.03)' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: '0 0 16px 0' }}>
              My Feedback History ({feedbackList.length})
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxHeight: '620px', overflowY: 'auto', paddingRight: '2px' }}>
              {loading ? (
                <div style={{ padding: '40px 20px', textAlign: 'center', color: '#64748B', fontSize: '13px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                  <Loader2 size={24} style={{ animation: 'spin 1s linear infinite', color: '#5F3568' }} />
                  <span>Loading feedback history...</span>
                </div>
              ) : feedbackList.length === 0 ? (
                <div style={{ padding: '40px 20px', textAlign: 'center', color: '#94A3B8', fontSize: '13px' }}>
                  No feedback submitted yet.
                </div>
              ) : (
                feedbackList.map(fb => (
                  <div
                    key={fb.id}
                    onClick={() => setSelectedFeedback(fb)}
                    style={{
                      padding: '18px',
                      borderRadius: '14px',
                      border: '1px solid #E2E8F0',
                      backgroundColor: '#FFFFFF',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '11.5px', fontWeight: 700, padding: '3px 10px', borderRadius: '8px', backgroundColor: '#F3E8FF', color: '#5F3568' }}>
                        {fb.category}
                      </span>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#FEF3C7', padding: '2px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: 700, color: '#D97706' }}>
                        <Star size={13} style={{ fill: '#F59E0B', color: '#F59E0B' }} />
                        <span>{fb.rating}.0</span>
                      </div>
                    </div>

                    <h4 style={{ margin: 0, fontSize: '14.5px', fontWeight: 700, color: '#0F172A' }}>
                      {fb.subject}
                    </h4>

                    <p style={{ margin: 0, fontSize: '12.5px', color: '#475569', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {fb.message}
                    </p>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '8px', borderTop: '1px dashed #F1F5F9', fontSize: '11.5px', color: '#64748B' }}>
                      <span>Submitted: {fb.submittedAt}</span>
                      <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '6px', backgroundColor: fb.status === 'Acknowledged' ? '#DCFCE7' : '#F1F5F9', color: fb.status === 'Acknowledged' ? '#15803D' : '#475569' }}>
                        {fb.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

      {/* FEEDBACK DETAILS MODAL */}
      {selectedFeedback && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }} onClick={() => setSelectedFeedback(null)}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', maxWidth: '580px', width: '100%', border: '1px solid #E2E8F0', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
            
            <div style={{ padding: '20px 24px', backgroundColor: '#FAF5FF', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>{selectedFeedback.subject}</h3>
              </div>
              <button onClick={() => setSelectedFeedback(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', fontSize: '18px', fontWeight: 700 }}>✕</button>
            </div>

            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F8FAFC', padding: '12px 16px', borderRadius: '10px', fontSize: '12.5px', color: '#475569' }}>
                <div>Category: <strong>{selectedFeedback.category}</strong></div>
                <div style={{ display: 'flex', gap: '2px', alignItems: 'center' }}>
                  <span>Rating:</span>
                  {[...Array(selectedFeedback.rating)].map((_, i) => (
                    <Star key={i} size={14} style={{ fill: '#F59E0B', color: '#F59E0B' }} />
                  ))}
                </div>
              </div>

              <div>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Feedback Details</span>
                <p style={{ margin: '6px 0 0 0', fontSize: '13.5px', color: '#1E293B', lineHeight: '1.5' }}>{selectedFeedback.message}</p>
              </div>

              {(selectedFeedback.acknowledgement || selectedFeedback.adminAcknowledgement) && (
                <div style={{ backgroundColor: '#FDF4FF', border: '1px solid #F0D9FF', padding: '14px', borderRadius: '10px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#5F3568', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <ThumbsUp size={14} /> School Acknowledgement:
                  </span>
                  <p style={{ margin: '6px 0 0 0', fontSize: '13px', color: '#3B1845', fontWeight: 500 }}>{selectedFeedback.acknowledgement || selectedFeedback.adminAcknowledgement}</p>
                </div>
              )}
            </div>

            <div style={{ padding: '16px 24px', borderTop: '1px solid #E2E8F0', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setSelectedFeedback(null)} style={{ padding: '8px 18px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#F8FAFC', color: '#334155', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>Close</button>
            </div>

          </div>
        </div>
      )}

    </div>
  )
}
