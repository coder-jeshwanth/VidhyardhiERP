import { useState, useEffect } from 'react'
import {
  ShieldAlert,
  Search,
  MessageSquare,
  Send,
  CheckCircle2,
  Clock,
  Paperclip,
  Loader2,
  AlertCircle,
  RefreshCw,
  UserCheck
} from 'lucide-react'
import '../../styles/admin/Queries.css'
import { getAllAdminComplaints, updateAdminComplaintStatus } from '../../utils/admin'
import { ADMIN_API_CONFIG } from '../../utils/adminConfig'

export interface AdminComplaintTicket {
  id: string
  ticketNo?: string
  studentName?: string
  studentClass?: string
  parentName?: string
  category: string
  subject: string
  description: string
  status: string
  createdAt?: string
  updatedAt?: string
  assignedTo?: string
  adminResponse?: string
  response?: string
  attachmentName?: string
}

export default function ManageComplaints() {
  const [complaints, setComplaints] = useState<AdminComplaintTicket[]>([])
  const [selectedTicket, setSelectedTicket] = useState<AdminComplaintTicket | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string>('')

  const [searchQuery, setSearchQuery] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<string>('All')

  // Response & Status Update Form State inside Detail Drawer
  const [newStatus, setNewStatus] = useState<string>('Open')
  const [responseText, setResponseText] = useState<string>('')
  const [assignedTo, setAssignedTo] = useState<string>('')
  const [updating, setUpdating] = useState<boolean>(false)
  const [updateMsg, setUpdateMsg] = useState<string>('')
  const [updateError, setUpdateError] = useState<string>('')

  const fetchComplaints = async () => {
    setLoading(true)
    setError('')
    try {
      // Endpoint source configured via ADMIN_API_CONFIG.COMPLAINTS.GET_ALL
      const endpoint = ADMIN_API_CONFIG.COMPLAINTS?.GET_ALL || ADMIN_API_CONFIG.GET_ALL_COMPLAINTS
      console.log('Fetching all complaints using endpoint:', endpoint)

      const res = await getAllAdminComplaints()
      const list: AdminComplaintTicket[] = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : [])
      setComplaints(list)

      if (list.length > 0) {
        setSelectedTicket(list[0])
        setNewStatus(list[0].status || 'Open')
        setResponseText(list[0].adminResponse || list[0].response || '')
        setAssignedTo(list[0].assignedTo || '')
      } else {
        setSelectedTicket(null)
        setResponseText('')
        setAssignedTo('')
      }
    } catch (err: any) {
      console.error('Error fetching complaints:', err)
      setError(err.message || 'Failed to fetch complaints list')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchComplaints()
  }, [])

  // Sync selectedTicket status & response to form state when selection changes
  const handleSelectTicket = (ticket: AdminComplaintTicket) => {
    setSelectedTicket(ticket)
    setNewStatus(ticket.status || 'Open')
    setResponseText(ticket.adminResponse || ticket.response || '')
    setAssignedTo(ticket.assignedTo || '')
    setUpdateMsg('')
    setUpdateError('')
  }

  // Handle Save Status & Official Response
  const handleSaveUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedTicket) return

    setUpdating(true)
    setUpdateMsg('')
    setUpdateError('')

    try {
      const payload = {
        status: newStatus,
        official_response: responseText.trim(),
        assigned_to: assignedTo.trim()
      }

      const res = await updateAdminComplaintStatus(selectedTicket.id, payload)
      const updatedTicket = res?.data || {
        ...selectedTicket,
        status: newStatus,
        adminResponse: responseText.trim(),
        response: responseText.trim(),
        assignedTo: assignedTo.trim(),
        updatedAt: 'Just Now'
      }

      setComplaints(prev => prev.map(t => t.id === selectedTicket.id ? { ...t, ...updatedTicket } : t))
      setSelectedTicket(prev => prev ? { ...prev, ...updatedTicket } : null)
      setUpdateMsg('Complaint status and official response updated successfully!')

      setTimeout(() => setUpdateMsg(''), 4000)
    } catch (err: any) {
      console.error('Error updating complaint status:', err)
      setUpdateError(err.message || 'Failed to update complaint status')
    } finally {
      setUpdating(false)
    }
  }

  // Filtered List
  const filteredComplaints = complaints.filter(c => {
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter
    const q = searchQuery.toLowerCase().trim()
    const matchesSearch = !q ||
      (c.subject && c.subject.toLowerCase().includes(q)) ||
      (c.parentName && c.parentName.toLowerCase().includes(q)) ||
      (c.studentName && c.studentName.toLowerCase().includes(q)) ||
      (c.ticketNo && c.ticketNo.toLowerCase().includes(q)) ||
      (c.category && c.category.toLowerCase().includes(q))
    return matchesStatus && matchesSearch
  })

  const getFilterCount = (st: string) => {
    if (st === 'All') return complaints.length
    return complaints.filter(c => {
      if (st === 'In Progress') {
        return c.status === 'In Progress' || c.status === 'inProcess'
      }
      return c.status === st
    }).length
  }

  const getStatusBadge = (st: string) => {
    switch (st) {
      case 'Resolved': return { bg: '#DCFCE7', color: '#15803D', border: '#86EFAC' }
      case 'In Progress': return { bg: '#DBEAFE', color: '#1D4ED8', border: '#93C5FD' }
      case 'Closed': return { bg: '#F1F5F9', color: '#475569', border: '#CBD5E1' }
      default: return { bg: '#F3E8FF', color: '#5F3568', border: '#D8B4FE' }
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
              <ShieldAlert size={20} />
            </div>
            <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#3B1845', margin: 0 }}>
              Parent Complaint Management Console
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#5F3568', margin: 0, fontWeight: 500 }}>
            Review, investigate, update ticket status, and respond to parent grievances directly.
          </p>
        </div>

        {/* Metric Quick Stats & Refresh */}
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button
            onClick={fetchComplaints}
            disabled={loading}
            title="Refresh Complaints List"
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
            <Clock size={16} style={{ color: '#5F3568' }} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Active Complaints</span>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                {complaints.filter(c => c.status !== 'Resolved' && c.status !== 'Closed').length} Pending
              </span>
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
            onClick={fetchComplaints}
            style={{ backgroundColor: '#991B1B', color: '#FFFFFF', border: 'none', borderRadius: '6px', padding: '4px 12px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
          >
            Retry
          </button>
        </div>
      )}

      {/* Main Grid: Complaints List (45%) | Active Resolution Pane (55%) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.25fr)', gap: '24px' }}>
        
        {/* LEFT COLUMN: Complaints List & Filters */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '20px', boxShadow: '0 4px 14px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              Parent Tickets ({filteredComplaints.length})
            </h3>
            
            <div style={{ display: 'flex', gap: '6px' }}>
              {(['All', 'Open', 'In Progress', 'Resolved'] as const).map(st => {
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
              placeholder="Search by student, parent, ticket no, or subject..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ width: '100%', padding: '9px 12px 9px 34px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
            />
          </div>

          {/* Complaints Scroll List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '640px', overflowY: 'auto', paddingRight: '4px' }}>
            {loading ? (
              <div style={{ padding: '60px 20px', textAlign: 'center', color: '#64748B', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                <Loader2 size={24} style={{ color: '#5F3568' }} className="spin" />
                <span style={{ fontSize: '13px', fontWeight: 600 }}>Loading complaint tickets...</span>
              </div>
            ) : filteredComplaints.length === 0 ? (
              <div style={{ padding: '40px 20px', textAlign: 'center', color: '#94A3B8', fontSize: '13px' }}>
                No complaint tickets match the filter.
              </div>
            ) : (
              filteredComplaints.map(ticket => {
                const isSelected = selectedTicket?.id === ticket.id
                const statusBadge = getStatusBadge(ticket.status)

                return (
                  <div
                    key={ticket.id}
                    onClick={() => handleSelectTicket(ticket)}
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
                        {ticket.ticketNo && (
                          <span style={{ fontSize: '10.5px', fontWeight: 800, padding: '2px 6px', borderRadius: '4px', backgroundColor: '#E2E8F0', color: '#334155' }}>
                            {ticket.ticketNo}
                          </span>
                        )}
                        <span style={{ fontSize: '11.5px', fontWeight: 700, padding: '3px 10px', borderRadius: '8px', backgroundColor: '#F3E8FF', color: '#5F3568' }}>
                          {ticket.category}
                        </span>
                      </div>

                      <span style={{ fontSize: '10.5px', fontWeight: 800, padding: '2px 8px', borderRadius: '6px', backgroundColor: statusBadge.bg, color: statusBadge.color, border: `1px solid ${statusBadge.border}` }}>
                        {ticket.status}
                      </span>
                    </div>

                    <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                      {ticket.subject}
                    </h4>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11.5px', color: '#64748B' }}>
                      <span>Parent: <strong>{ticket.parentName || 'N/A'}</strong> {ticket.studentName ? `(${ticket.studentName})` : ''}</span>
                      <span>{ticket.createdAt || ''}</span>
                    </div>
                  </div>
                )
              })
            )}
          </div>

        </div>

        {/* RIGHT COLUMN: Complaint Detail & Response Management Console */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '24px', boxShadow: '0 4px 14px rgba(0,0,0,0.03)' }}>
          {selectedTicket ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Header & Meta */}
              <div style={{ paddingBottom: '16px', borderBottom: '1px solid #F1F5F9' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {selectedTicket.ticketNo && (
                      <span style={{ fontSize: '11px', fontWeight: 800, padding: '3px 8px', borderRadius: '6px', backgroundColor: '#E2E8F0', color: '#1E293B' }}>
                        {selectedTicket.ticketNo}
                      </span>
                    )}
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#5F3568', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                      {selectedTicket.category}
                    </span>
                  </div>

                  <span style={{ fontSize: '11.5px', fontWeight: 800, padding: '4px 12px', borderRadius: '8px', backgroundColor: getStatusBadge(selectedTicket.status).bg, color: getStatusBadge(selectedTicket.status).color }}>
                    Status: {selectedTicket.status}
                  </span>
                </div>
                <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: '0 0 12px 0' }}>
                  {selectedTicket.subject}
                </h2>

                {/* Parent & Student Metadata Card */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', backgroundColor: '#F8FAFC', padding: '12px 16px', borderRadius: '10px', border: '1px solid #E2E8F0', fontSize: '12.5px' }}>
                  <div>
                    <span style={{ color: '#64748B', display: 'block', fontSize: '11px', fontWeight: 600 }}>Parent Name</span>
                    <strong style={{ color: '#0F172A' }}>{selectedTicket.parentName || 'N/A'}</strong>
                  </div>
                  <div>
                    <span style={{ color: '#64748B', display: 'block', fontSize: '11px', fontWeight: 600 }}>Student & Class</span>
                    <strong style={{ color: '#5F3568' }}>
                      {selectedTicket.studentName || 'N/A'} {selectedTicket.studentClass ? `(${selectedTicket.studentClass})` : ''}
                    </strong>
                  </div>
                  <div>
                    <span style={{ color: '#64748B', display: 'block', fontSize: '11px', fontWeight: 600 }}>Logged Timestamp</span>
                    <strong style={{ color: '#334155' }}>{selectedTicket.createdAt || 'N/A'}</strong>
                  </div>
                </div>
              </div>

              {/* Full Description */}
              <div>
                <span style={{ fontSize: '12px', fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.4px', display: 'block', marginBottom: '6px' }}>
                  Detailed Explanation from Parent
                </span>
                <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: '#FAF5FF', border: '1px solid #F0D9FF', fontSize: '13.5px', color: '#1E293B', lineHeight: '1.5' }}>
                  {selectedTicket.description}
                </div>
              </div>

              {/* Attachment if present */}
              {selectedTicket.attachmentName && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderRadius: '10px', backgroundColor: '#F1F5F9', border: '1px solid #CBD5E1', fontSize: '12.5px' }}>
                  <Paperclip size={16} style={{ color: '#5F3568' }} />
                  <span>Attached File: <strong>{selectedTicket.attachmentName}</strong></span>
                </div>
              )}

              {/* Status Update & Official Response Form */}
              <form onSubmit={handleSaveUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingTop: '16px', borderTop: '1px solid #F1F5F9' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MessageSquare size={18} style={{ color: '#5F3568' }} />
                  <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                    Admin Action & Official Response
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

                {/* Change Status Dropdown */}
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Update Ticket Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={e => setNewStatus(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', fontWeight: 600, color: '#0F172A', backgroundColor: '#FFFFFF', outline: 'none' }}
                  >
                    <option value="Open">Open (Under Initial Review)</option>
                    <option value="In Progress">In Progress (Investigating / Action Assigned)</option>
                    <option value="Resolved">Resolved (Issue Addressed & Verified)</option>
                  </select>
                </div>

                {/* Assigned To Person/Desk */}
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Assigned Officer / Department
                  </label>
                  <div style={{ position: 'relative' }}>
                    <UserCheck size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
                    <input
                      type="text"
                      placeholder="e.g. Transport In-charge (Mr. Rajesh), Maintenance Admin..."
                      value={assignedTo}
                      onChange={e => setAssignedTo(e.target.value)}
                      style={{ width: '100%', padding: '9px 12px 9px 34px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', color: '#0F172A', outline: 'none' }}
                    />
                  </div>
                </div>

                {/* Admin Message TextArea */}
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Official Response / Message for Parent
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Enter the official resolution message or status update that will be visible on the parent's portal..."
                    value={responseText}
                    onChange={e => setResponseText(e.target.value)}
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
                      <span>Updating Response...</span>
                    </>
                  ) : (
                    <>
                      <Send size={15} />
                      <span>Save & Publish Response to Parent</span>
                    </>
                  )}
                </button>
              </form>

            </div>
          ) : (
            <div style={{ padding: '60px 20px', textAlign: 'center', color: '#94A3B8' }}>
              Select a complaint ticket from the left list to view details and manage resolution responses.
            </div>
          )}
        </div>

      </div>

    </div>
  )
}
