import { useState } from 'react'
import {
  ShieldAlert,
  Search,
  MessageSquare,
  Send,
  CheckCircle2,
  Clock,
  Paperclip
} from 'lucide-react'
import '../../styles/admin/Queries.css'

export interface AdminComplaintTicket {
  id: string
  studentName: string
  studentClass: string
  parentName: string
  category: string
  subject: string
  description: string
  status: 'Open' | 'In Progress' | 'Resolved'
  createdAt: string
  updatedAt: string
  assignedTo?: string
  adminResponse?: string
  attachmentName?: string
}

export default function ManageComplaints() {
  const [complaints, setComplaints] = useState<AdminComplaintTicket[]>([
    {
      id: 'cmp_1',
      studentName: 'Rohan Kumar',
      studentClass: '1st Standard',
      parentName: 'Suresh Kumar',
      category: 'Bus Transportation',
      subject: 'Delay in Evening Bus Route No. 12 Pickup',
      description: 'The bus has been arriving 25-30 minutes late consistently at Stop 4 for the past 3 days. Kindly look into the schedule management.',
      status: 'In Progress',
      createdAt: 'Aug 02, 2026 04:15 PM',
      updatedAt: 'Aug 03, 2026 09:30 AM',
      assignedTo: 'Transport In-charge (Mr. Rajesh)',
      adminResponse: 'Transport supervisor has been informed. Route 12 driver reassigned to avoid traffic bottlenecks during peak hours.',
      attachmentName: 'bus_route_delay_log.pdf'
    },
    {
      id: 'cmp_2',
      studentName: 'Aarav Sharma',
      studentClass: '3rd Standard',
      parentName: 'Priya Sharma',
      category: 'Canteen & Hygiene',
      subject: 'Drinking Water Cooler Quality on 2nd Floor',
      description: 'Water dispenser near Room 204 needs filter replacement and sanitization.',
      status: 'Resolved',
      createdAt: 'Jul 28, 2026 11:20 AM',
      updatedAt: 'Jul 29, 2026 02:45 PM',
      assignedTo: 'Maintenance Admin',
      adminResponse: 'Filter replaced with new RO membrane on July 29 morning. Water purity tested clean.'
    },
    {
      id: 'cmp_3',
      studentName: 'Ananya Verma',
      studentClass: '2nd Standard',
      parentName: 'Rajesh Verma',
      category: 'Fee & Billing Discrepancy',
      subject: 'Double Fee Charge Reflection in Term 2 Portal',
      description: 'Term 2 tuition fee was debited twice on July 25. Need receipt update and refund confirmation.',
      status: 'Open',
      createdAt: 'Aug 03, 2026 10:10 AM',
      updatedAt: 'Aug 03, 2026 10:10 AM',
      assignedTo: 'Accounts Desk'
    }
  ])

  const [selectedTicket, setSelectedTicket] = useState<AdminComplaintTicket | null>(complaints[0])
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<string>('All')

  // Response & Status Update Form State inside Detail Drawer
  const [newStatus, setNewStatus] = useState<'Open' | 'In Progress' | 'Resolved'>('In Progress')
  const [responseText, setResponseText] = useState<string>('')
  const [updating, setUpdating] = useState<boolean>(false)
  const [updateMsg, setUpdateMsg] = useState<string>('')

  // Sync selectedTicket status & response to form state when selection changes
  const handleSelectTicket = (ticket: AdminComplaintTicket) => {
    setSelectedTicket(ticket)
    setNewStatus(ticket.status === 'Resolved' ? 'Resolved' : ticket.status === 'In Progress' ? 'In Progress' : 'Open')
    setResponseText(ticket.adminResponse || '')
    setUpdateMsg('')
  }

  // Handle Save Status & Official Response
  const handleSaveUpdate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedTicket) return

    setUpdating(true)
    setTimeout(() => {
      const updatedList = complaints.map(t => {
        if (t.id === selectedTicket.id) {
          return {
            ...t,
            status: newStatus,
            adminResponse: responseText.trim(),
            updatedAt: 'Just Now'
          }
        }
        return t
      })

      setComplaints(updatedList)
      setSelectedTicket(prev => prev ? { ...prev, status: newStatus, adminResponse: responseText.trim(), updatedAt: 'Just Now' } : null)
      setUpdating(false)
      setUpdateMsg('Complaint status and official message updated successfully!')

      setTimeout(() => setUpdateMsg(''), 4000)
    }, 500)
  }

  // Filtered List
  const filteredComplaints = complaints.filter(c => {
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter
    const q = searchQuery.toLowerCase().trim()
    const matchesSearch = !q || c.subject.toLowerCase().includes(q) || c.parentName.toLowerCase().includes(q) || c.studentName.toLowerCase().includes(q)
    return matchesStatus && matchesSearch
  })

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

        {/* Metric Quick Stats */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Clock size={16} style={{ color: '#5F3568' }} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Active Complaints</span>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                {complaints.filter(c => c.status !== 'Resolved').length} Pending
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Complaints List (45%) | Active Resolution Pane (55%) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.25fr)', gap: '24px' }}>
        
        {/* LEFT COLUMN: Complaints List & Filters */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '20px', boxShadow: '0 4px 14px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              Parent Tickets ({filteredComplaints.length})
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

          {/* Search Bar */}
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
            <input
              type="text"
              placeholder="Search by student, parent, or issue..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ width: '100%', padding: '9px 12px 9px 34px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' }}
            />
          </div>

          {/* Complaints Scroll List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '640px', overflowY: 'auto', paddingRight: '4px' }}>
            {filteredComplaints.length === 0 ? (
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
                      <span style={{ fontSize: '11.5px', fontWeight: 700, padding: '3px 10px', borderRadius: '8px', backgroundColor: '#F3E8FF', color: '#5F3568' }}>
                        {ticket.category}
                      </span>
                      <span style={{ fontSize: '10.5px', fontWeight: 800, padding: '2px 8px', borderRadius: '6px', backgroundColor: statusBadge.bg, color: statusBadge.color, border: `1px solid ${statusBadge.border}` }}>
                        {ticket.status}
                      </span>
                    </div>

                    <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                      {ticket.subject}
                    </h4>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11.5px', color: '#64748B' }}>
                      <span>Student: <strong>{ticket.studentName}</strong> ({ticket.studentClass})</span>
                      <span>{ticket.createdAt}</span>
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
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#5F3568', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                    {selectedTicket.category}
                  </span>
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
                    <strong style={{ color: '#0F172A' }}>{selectedTicket.parentName}</strong>
                  </div>
                  <div>
                    <span style={{ color: '#64748B', display: 'block', fontSize: '11px', fontWeight: 600 }}>Student & Class</span>
                    <strong style={{ color: '#5F3568' }}>{selectedTicket.studentName} ({selectedTicket.studentClass})</strong>
                  </div>
                  <div>
                    <span style={{ color: '#64748B', display: 'block', fontSize: '11px', fontWeight: 600 }}>Logged Timestamp</span>
                    <strong style={{ color: '#334155' }}>{selectedTicket.createdAt}</strong>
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

                {/* Change Status Dropdown */}
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                    Update Ticket Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={e => setNewStatus(e.target.value as any)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', fontWeight: 600, color: '#0F172A', backgroundColor: '#FFFFFF', outline: 'none' }}
                  >
                    <option value="Open">Open (Under Initial Review)</option>
                    <option value="In Progress">In Progress (Investigating / Action Assigned)</option>
                    <option value="Resolved">Resolved (Issue Addressed & Verified)</option>
                  </select>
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
                  <Send size={15} />
                  <span>{updating ? 'Updating Response...' : 'Save & Publish Response to Parent'}</span>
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
