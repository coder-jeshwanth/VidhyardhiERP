import { useState, useEffect } from 'react'
import {
  ShieldAlert,
  Send,
  CheckCircle2,
  Clock,
  MessageSquare,
  Search,
  Sparkles,
  Camera,
  Loader2,
  AlertCircle
} from 'lucide-react'
import {
  getParentComplaints,
  createParentComplaint,
  type ParentComplaintItem
} from '../../utils/student'
import '../styles/Dashboard.css'

export default function RaiseComplaint() {
  // Saved active student details
  const savedStudent = localStorage.getItem('activeStudent')
  const activeStudent = savedStudent ? JSON.parse(savedStudent) : null
  const studentId = activeStudent?.id || activeStudent?.studentId || 2
  const studentName = activeStudent?.name || activeStudent?.student_name || 'Student'
  const studentClass = activeStudent?.class || activeStudent?.class_name || '1st Standard'

  // Complaints state
  const [complaints, setComplaints] = useState<ParentComplaintItem[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  // Form State
  const [category, setCategory] = useState<string>('Academics & Teaching')
  const [subject, setSubject] = useState<string>('')
  const [description, setDescription] = useState<string>('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [attachmentName, setAttachmentName] = useState<string>('')
  const [submitting, setSubmitting] = useState<boolean>(false)
  const [successMsg, setSuccessMsg] = useState<string>('')
  const [selectedTicket, setSelectedTicket] = useState<ParentComplaintItem | null>(null)

  // Filters State
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('All')

  const categoriesList = [
    'Academics & Teaching',
    'Bus Transportation',
    'Fee & Billing Discrepancy',
    'Canteen & Hygiene',
    'Infrastructure & Facilities',
    'Discipline & Bullying Concerns',
    'Other School Matters'
  ]

  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getParentComplaints(studentId)
      setComplaints(data || [])
    } catch (err: any) {
      console.error('Error loading parent complaints:', err)
      setError(err.message || 'Failed to load complaints list')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [studentId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!subject.trim() || !description.trim()) return

    setSubmitting(true)
    setSuccessMsg('')
    setError(null)

    try {
      await createParentComplaint({
        category,
        subject: subject.trim(),
        description: description.trim(),
        studentId,
        image1: selectedFile || undefined
      })

      setSuccessMsg(`Complaint ticket logged successfully!`)
      setSubject('')
      setDescription('')
      setSelectedFile(null)
      setAttachmentName('')

      await loadData()
      setTimeout(() => setSuccessMsg(''), 6000)
    } catch (err: any) {
      console.error('Error creating complaint:', err)
      setError(err.message || 'Failed to submit complaint ticket')
    } finally {
      setSubmitting(false)
    }
  }

  // Filtered tickets list
  const filteredTickets = complaints.filter(t => {
    const matchesStatus = statusFilter === 'All' || t.status === statusFilter
    const q = searchQuery.toLowerCase().trim()
    const matchesSearch = !q || (t.ticketNo && t.ticketNo.toLowerCase().includes(q)) || t.subject.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)
    return matchesStatus && matchesSearch
  })

  const getStatusBadge = (st: string) => {
    switch (st) {
      case 'Resolved': return { bg: '#DCFCE7', color: '#15803D' }
      case 'In Progress': return { bg: '#DBEAFE', color: '#1D4ED8' }
      case 'Closed': return { bg: '#F1F5F9', color: '#475569' }
      default: return { bg: '#F3E8FF', color: '#5F3568' }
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
              <ShieldAlert size={20} />
            </div>
            <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#3B1845', margin: 0 }}>
              Parent Complaint & Grievance Portal
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#5F3568', margin: 0, fontWeight: 500 }}>
            Lodge official complaints, track ticket progress, and receive direct resolution updates regarding <strong>{studentName}</strong> ({studentClass}).
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Clock size={16} style={{ color: '#5F3568' }} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Avg Resolution Time</span>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>24 - 48 Hours</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Form Left (55%) | Logged Complaints Right (45%) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 1fr)', gap: '28px' }}>
        
        {/* LEFT COLUMN: Raise New Complaint Form */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '28px', boxShadow: '0 4px 14px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid #F1F5F9' }}>
            <Sparkles size={20} style={{ color: '#5F3568' }} />
            <h2 style={{ fontSize: '17px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              Submit a New Complaint Ticket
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
            
            {/* Category Selector */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Complaint Category <span style={{ color: '#EF4444' }}>*</span>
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
                Complaint Subject <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input
                type="text"
                placeholder="Brief summary of the issue (e.g. Bus delay on Morning Route 4)"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                style={{ width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13.5px', color: '#0F172A', outline: 'none' }}
                required
              />
            </div>

            {/* Detailed Description */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Detailed Explanation <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <textarea
                rows={5}
                placeholder="Provide complete details including date, time, location, or names involved so the school administration can take swift action..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13.5px', color: '#0F172A', outline: 'none', resize: 'vertical' }}
                required
              />
            </div>

            {/* Attachment Optional Photo Upload */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                Attach Supporting Photo (Optional)
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '9px 16px',
                    borderRadius: '10px',
                    backgroundColor: '#F1F5F9',
                    border: '1px solid #CBD5E1',
                    color: '#334155',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <Camera size={15} style={{ color: '#5F3568' }} /> Select Photo
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/jpg"
                    style={{ display: 'none' }}
                    onChange={e => {
                      if (e.target.files && e.target.files[0]) {
                        const file = e.target.files[0]
                        if (!file.type.startsWith('image/')) {
                          alert('Invalid file format. Please upload an image file only (.png, .jpg, .jpeg).')
                          return
                        }
                        setSelectedFile(file)
                        setAttachmentName(file.name)
                      }
                    }}
                  />
                </label>
                <span style={{ fontSize: '12.5px', color: attachmentName ? '#0F172A' : '#94A3B8', fontWeight: attachmentName ? 600 : 400 }}>
                  {attachmentName || 'No photo chosen (.png, .jpg, .jpeg)'}
                </span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              style={{
                marginTop: '10px',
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
              <span>{submitting ? 'Logging Ticket...' : 'Submit Official Complaint'}</span>
            </button>

          </form>
        </div>

        {/* RIGHT COLUMN: Complaint History & Ticket Tracker */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '24px', boxShadow: '0 4px 14px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                My Complaint Tickets ({complaints.length})
              </h3>

              <div style={{ display: 'flex', gap: '6px' }}>
                {(['All', 'Open', 'In Progress', 'Resolved'] as const).map(st => (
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

            {/* Search Input */}
            <div style={{ position: 'relative', marginBottom: '16px' }}>
              <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
              <input
                type="text"
                placeholder="Search ticket no or subject..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '12.5px', outline: 'none' }}
              />
            </div>

            {/* Tickets Cards List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '560px', overflowY: 'auto', paddingRight: '2px' }}>
              {loading ? (
                <div style={{ padding: '40px 20px', textAlign: 'center', color: '#64748B', fontSize: '13px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                  <Loader2 size={24} style={{ animation: 'spin 1s linear infinite', color: '#5F3568' }} />
                  <span>Loading complaint tickets...</span>
                </div>
              ) : filteredTickets.length === 0 ? (
                <div style={{ padding: '40px 20px', textAlign: 'center', color: '#94A3B8', fontSize: '13px' }}>
                  No complaint tickets found.
                </div>
              ) : (
                filteredTickets.map(ticket => {
                  const statusBadge = getStatusBadge(ticket.status)

                  return (
                    <div
                      key={ticket.id}
                      onClick={() => setSelectedTicket(ticket)}
                      style={{
                        padding: '16px',
                        borderRadius: '12px',
                        border: '1px solid #E2E8F0',
                        backgroundColor: '#FFFFFF',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '11.5px', fontWeight: 700, padding: '3px 10px', borderRadius: '8px', backgroundColor: '#F3E8FF', color: '#5F3568' }}>
                          {ticket.category}
                        </span>
                        <span style={{ fontSize: '10.5px', fontWeight: 800, padding: '2px 8px', borderRadius: '6px', backgroundColor: statusBadge.bg, color: statusBadge.color }}>
                          {ticket.status}
                        </span>
                      </div>

                      <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                        {ticket.subject}
                      </h4>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11.5px', color: '#64748B' }}>
                        <span>Logged: {ticket.createdAt}</span>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>

        </div>

      </div>

      {/* TICKET DETAILS MODAL */}
      {selectedTicket && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }} onClick={() => setSelectedTicket(null)}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', maxWidth: '580px', width: '100%', border: '1px solid #E2E8F0', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
            
            <div style={{ padding: '20px 24px', backgroundColor: '#FAF5FF', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>{selectedTicket.subject}</h3>
              </div>
              <button onClick={() => setSelectedTicket(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', fontSize: '18px', fontWeight: 700 }}>✕</button>
            </div>

            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', gap: '16px', fontSize: '12.5px', color: '#475569', backgroundColor: '#F8FAFC', padding: '12px 16px', borderRadius: '10px' }}>
                <div>Category: <strong>{selectedTicket.category}</strong></div>
                <div>Status: <strong style={{ color: getStatusBadge(selectedTicket.status).color }}>{selectedTicket.status}</strong></div>
                <div>Assigned To: <strong>{selectedTicket.assignedTo || 'Admin Desk'}</strong></div>
              </div>

              <div>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Issue Description</span>
                <p style={{ margin: '6px 0 0 0', fontSize: '13.5px', color: '#1E293B', lineHeight: '1.5' }}>{selectedTicket.description}</p>
              </div>

              {(selectedTicket.image1Url || selectedTicket.image2Url) && (
                <div>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>Attached Supporting Photo</span>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    {selectedTicket.image1Url && (
                      <img src={selectedTicket.image1Url} alt="Complaint Attachment 1" style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #E2E8F0' }} />
                    )}
                    {selectedTicket.image2Url && (
                      <img src={selectedTicket.image2Url} alt="Complaint Attachment 2" style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #E2E8F0' }} />
                    )}
                  </div>
                </div>
              )}

              {(selectedTicket.response || selectedTicket.adminResponse) && (
                <div style={{ backgroundColor: '#FDF4FF', border: '1px solid #F0D9FF', padding: '14px', borderRadius: '10px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#5F3568', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MessageSquare size={14} /> Official Response from Administration:
                  </span>
                  <p style={{ margin: '6px 0 0 0', fontSize: '13px', color: '#3B1845', fontWeight: 500 }}>{selectedTicket.response || selectedTicket.adminResponse}</p>
                </div>
              )}
            </div>

            <div style={{ padding: '16px 24px', borderTop: '1px solid #E2E8F0', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setSelectedTicket(null)} style={{ padding: '8px 18px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#F8FAFC', color: '#334155', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>Close Details</button>
            </div>

          </div>
        </div>
      )}

    </div>
  )
}
