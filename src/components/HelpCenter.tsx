import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  X, ArrowLeft, CalendarCheck, FileEdit, CalendarRange, HelpCircle,
  Clock, Send, Upload, File as FileIcon, CheckCircle, Search,
  MessageSquare, ChevronRight, AlertTriangle, Ticket, User, BookOpen
} from 'lucide-react'
import '../pages/styles/HelpCenter.css'

// ──────────────────────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────────────────────
type Screen =
  | 'menu'
  | 'attendance-query'
  | 'assessment-query'
  | 'leave-request'
  | 'leave-history'
  | 'general-support'
  | 'ticket-success'
  | 'ticket-history'
  | 'ticket-detail'

type TicketStatus =
  | 'Pending'
  | 'Under Review'
  | 'Waiting For Parent'
  | 'Approved'
  | 'Rejected'
  | 'Resolved'
  | 'Closed'
  | 'Escalated'

type TicketType = 'ATD' | 'ASM' | 'LEV' | 'GEN'

interface ConversationMessage {
  id: string
  sender: string
  role: 'Parent' | 'Teacher' | 'Admin'
  text: string
  timestamp: string
  attachments?: string[]
}

interface SupportTicket {
  id: string
  type: TicketType
  typeLabel: string
  status: TicketStatus
  subject: string
  description: string
  studentName: string
  studentAdmission: string
  studentClass: string
  studentSection: string
  submittedDate: string
  lastUpdated: string
  attachments: string[]
  conversation: ConversationMessage[]
  rating?: number
  feedbackComment?: string
  issueType?: string
  // Extra fields for specific types
  date?: string
  period?: string
  subjectName?: string
  assessmentName?: string
}

interface HelpCenterProps {
  isOpen: boolean
  onClose: () => void
}

// ──────────────────────────────────────────────────────────────
// Initial mock tickets
// ──────────────────────────────────────────────────────────────
const initialTickets: SupportTicket[] = [
  // Arjun's tickets
  {
    id: 'ATD-0001',
    type: 'ATD',
    typeLabel: 'Attendance Query',
    status: 'Resolved',
    subject: 'Physics Period - Marked Absent',
    description: 'Attendance for Physics period was marked absent even though my child attended class on 10th March 2026.',
    studentName: 'Arjun Kumar',
    studentAdmission: 'VID-2024-0156',
    studentClass: '5th Standard',
    studentSection: 'A',
    submittedDate: '2026-03-10',
    lastUpdated: '2026-03-12',
    attachments: [],
    issueType: 'Present Marked Absent',
    date: '2026-03-10',
    period: 'Period 3',
    subjectName: 'Physics',
    conversation: [
      {
        id: 'm1',
        sender: 'Arjun\'s Parent',
        role: 'Parent',
        text: 'Attendance for Physics period was marked absent even though my child attended class.',
        timestamp: '10 Mar 2026, 4:30 PM',
      },
      {
        id: 'm2',
        sender: 'Mrs. Priya Sharma',
        role: 'Teacher',
        text: 'Thank you for reporting the attendance issue. We are reviewing the records.',
        timestamp: '10 Mar 2026, 5:15 PM',
      },
      {
        id: 'm3',
        sender: 'Admin Office',
        role: 'Admin',
        text: 'The attendance has been corrected successfully. Your child\'s record now shows present for Physics on 10th March.',
        timestamp: '12 Mar 2026, 10:00 AM',
      },
    ],
    rating: 5,
    feedbackComment: '',
  },
  {
    id: 'ASM-0001',
    type: 'ASM',
    typeLabel: 'Assessment Query',
    status: 'Under Review',
    subject: 'FA2 Mathematics Marks Issue',
    description: 'My child\'s FA2 Mathematics marks show 72 but the answer sheet shows 78. Please verify.',
    studentName: 'Arjun Kumar',
    studentAdmission: 'VID-2024-0156',
    studentClass: '5th Standard',
    studentSection: 'A',
    submittedDate: '2026-06-12',
    lastUpdated: '2026-06-13',
    attachments: [],
    issueType: 'Incorrect Marks',
    assessmentName: 'FA 2',
    subjectName: 'Mathematics',
    conversation: [
      {
        id: 'm1',
        sender: 'Arjun\'s Parent',
        role: 'Parent',
        text: 'My child\'s FA2 Mathematics marks show 72 but the answer sheet shows 78. Please verify.',
        timestamp: '12 Jun 2026, 9:00 AM',
      },
      {
        id: 'm2',
        sender: 'Mrs. Priya Sharma',
        role: 'Teacher',
        text: 'We are reviewing the assessment records. Thank you for bringing this to our notice.',
        timestamp: '13 Jun 2026, 11:30 AM',
      },
    ],
  },
  {
    id: 'GEN-0001',
    type: 'GEN',
    typeLabel: 'General Support',
    status: 'Pending',
    subject: 'Bus Route Change Request',
    description: 'We have shifted to a new address and need to change the school bus route for our child.',
    studentName: 'Arjun Kumar',
    studentAdmission: 'VID-2024-0156',
    studentClass: '5th Standard',
    studentSection: 'A',
    submittedDate: '2026-06-15',
    lastUpdated: '2026-06-15',
    attachments: [],
    conversation: [
      {
        id: 'm1',
        sender: 'Arjun\'s Parent',
        role: 'Parent',
        text: 'We have shifted to a new address and need to change the school bus route for our child.',
        timestamp: '15 Jun 2026, 2:00 PM',
      },
    ],
  },
  // Rohan's tickets
  {
    id: 'ATD-0002',
    type: 'ATD',
    typeLabel: 'Attendance Query',
    status: 'Resolved',
    subject: 'Present Marked Absent - English',
    description: 'Rohan was present during the English period today but was marked absent. Please verify.',
    studentName: 'Rohan Kumar',
    studentAdmission: 'VID-2024-0284',
    studentClass: '4th Standard',
    studentSection: 'B',
    submittedDate: '2026-06-12',
    lastUpdated: '2026-06-13',
    attachments: [],
    issueType: 'Present Marked Absent',
    date: '2026-06-12',
    period: 'Period 1',
    subjectName: 'English',
    conversation: [
      {
        id: 'mr1',
        sender: 'Rohan\'s Parent',
        role: 'Parent',
        text: 'Rohan was present during the English period today but was marked absent.',
        timestamp: '12 Jun 2026, 3:30 PM',
      },
      {
        id: 'mr2',
        sender: 'Mrs. Anita Rao',
        role: 'Teacher',
        text: 'We will check the register. Thank you.',
        timestamp: '13 Jun 2026, 9:15 AM',
      },
    ],
    rating: 5,
    feedbackComment: '',
  },
  {
    id: 'ASM-0002',
    type: 'ASM',
    typeLabel: 'Assessment Query',
    status: 'Pending',
    subject: 'Science Unit Test Marks Verify',
    description: 'Rohan\'s Science unit test totaling has an issue. Total is 23/25, not 21/25.',
    studentName: 'Rohan Kumar',
    studentAdmission: 'VID-2024-0284',
    studentClass: '4th Standard',
    studentSection: 'B',
    submittedDate: '2026-06-16',
    lastUpdated: '2026-06-16',
    attachments: [],
    issueType: 'Incorrect Marks',
    assessmentName: 'Unit Test 1',
    subjectName: 'Science',
    conversation: [
      {
        id: 'mr3',
        sender: 'Rohan\'s Parent',
        role: 'Parent',
        text: 'Rohan\'s Science unit test totaling has an issue.',
        timestamp: '16 Jun 2026, 10:00 AM',
      },
    ],
  },
]

// ──────────────────────────────────────────────────────────────
// Existing Leave History (reused from LeaveRequest mock)
// ──────────────────────────────────────────────────────────────
const leaveHistory = [
  { id: 'LR001', type: 'Medical', from: '2026-02-15', to: '2026-02-16', applied: '2026-02-14', status: 'Approved' as const },
  { id: 'LR002', type: 'Family Emergency', from: '2026-03-05', to: '2026-03-05', applied: '2026-03-01', status: 'Approved' as const },
  { id: 'LR003', type: 'Personal', from: '2026-06-20', to: '2026-06-21', applied: '2026-06-10', status: 'Pending' as const },
]

// ──────────────────────────────────────────────────────────────
// Auto-reply templates
// ──────────────────────────────────────────────────────────────
const autoReplies: Record<TicketType, string> = {
  ATD: 'Thank you for reporting the attendance issue. We are reviewing the records.',
  ASM: 'We are reviewing the assessment records. Thank you for bringing this to our notice.',
  LEV: 'Your leave request has been received and is being processed.',
  GEN: 'Thank you for reaching out. Your query has been received and will be addressed shortly.',
}

// ──────────────────────────────────────────────────────────────
// Notification targets
// ──────────────────────────────────────────────────────────────
const notificationTargets: Record<TicketType, string> = {
  ATD: 'Class Teacher & Admin',
  ASM: 'Subject Teacher & Admin',
  LEV: 'Class Teacher & Admin',
  GEN: 'Admin',
}

// ──────────────────────────────────────────────────────────────
// Helper: format today as YYYY-MM-DD
// ──────────────────────────────────────────────────────────────
const todayStr = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const formatDate = (dateStr: string) => {
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

// ──────────────────────────────────────────────────────────────
// Component
// ──────────────────────────────────────────────────────────────
export default function HelpCenter({ isOpen, onClose }: HelpCenterProps) {
  const navigate = useNavigate()

  // Load active student details from localStorage
  const activeStudent = (() => {
    const saved = localStorage.getItem('activeStudent')
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch (e) {
        console.error(e)
      }
    }
    return {
      id: 'arjun',
      name: 'Arjun Kumar',
      admission: 'VID-2024-0156',
      class: '5th Standard',
      section: 'A',
      standard: '5',
    }
  })()

  // Screen state machine
  const [screen, setScreen] = useState<Screen>('menu')
  const [screenHistory, setScreenHistory] = useState<Screen[]>([])

  // Tickets
  const [tickets, setTickets] = useState<SupportTicket[]>(initialTickets)
  const counters = useRef({ ATD: 1, ASM: 1, LEV: 0, GEN: 1 })

  // Selected ticket for detail view
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null)

  // Form states – Attendance Query
  const [atdDate, setAtdDate] = useState('')
  const [atdPeriod, setAtdPeriod] = useState('')
  const [atdSubject, setAtdSubject] = useState('')
  const [atdIssueType, setAtdIssueType] = useState('')
  const [atdDescription, setAtdDescription] = useState('')
  const [atdFiles, setAtdFiles] = useState<{ file: File; url: string | null }[]>([])

  // Form states – Assessment Query
  const [asmSubject, setAsmSubject] = useState('')
  const [asmAssessment, setAsmAssessment] = useState('')
  const [asmDate, setAsmDate] = useState('')
  const [asmIssueType, setAsmIssueType] = useState('')
  const [asmComments, setAsmComments] = useState('')
  const [asmFiles, setAsmFiles] = useState<{ file: File; url: string | null }[]>([])

  // Form states – General Support
  const [genSubject, setGenSubject] = useState('')
  const [genDescription, setGenDescription] = useState('')
  const [genFiles, setGenFiles] = useState<{ file: File; url: string | null }[]>([])

  // Ticket history filters
  const [historyFilter, setHistoryFilter] = useState('all')
  const [historyStatusFilter, setHistoryStatusFilter] = useState('all')
  const [historySearch, setHistorySearch] = useState('')

  // Conversation input
  const [newMessage, setNewMessage] = useState('')

  // Satisfaction survey
  const [surveyRating, setSurveyRating] = useState<number | null>(null)
  const [surveyFeedback, setSurveyFeedback] = useState('')
  const [surveySubmitted, setSurveySubmitted] = useState(false)

  // Loading state for submission
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Last created ticket ID (for success screen)
  const [lastCreatedTicketId, setLastCreatedTicketId] = useState('')
  const [lastCreatedTicketType, setLastCreatedTicketType] = useState<TicketType>('ATD')

  // File input refs
  const atdFileRef = useRef<HTMLInputElement>(null)
  const asmFileRef = useRef<HTMLInputElement>(null)
  const genFileRef = useRef<HTMLInputElement>(null)

  // Reset screen when closing
  useEffect(() => {
    if (!isOpen) {
      setTimeout(() => {
        setScreen('menu')
        setScreenHistory([])
      }, 350)
    }
  }, [isOpen])

  // ────────────────────────────────────────────
  // Navigation helpers
  // ────────────────────────────────────────────
  const navigateTo = (next: Screen) => {
    setScreenHistory((prev) => [...prev, screen])
    setScreen(next)
  }

  const goBack = () => {
    const prev = [...screenHistory]
    const last = prev.pop()
    setScreenHistory(prev)
    setScreen(last || 'menu')
  }

  const resetForms = () => {
    setAtdDate(''); setAtdPeriod(''); setAtdSubject(''); setAtdIssueType(''); setAtdDescription(''); setAtdFiles([])
    setAsmSubject(''); setAsmAssessment(''); setAsmDate(''); setAsmIssueType(''); setAsmComments(''); setAsmFiles([])
    setGenSubject(''); setGenDescription(''); setGenFiles([])
    setSurveyRating(null); setSurveyFeedback(''); setSurveySubmitted(false)
  }

  // ────────────────────────────────────────────
  // File handling
  // ────────────────────────────────────────────
  const handleFileAdd = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: React.Dispatch<React.SetStateAction<{ file: File; url: string | null }[]>>
  ) => {
    const files = Array.from(e.target.files || [])
    const newFiles = files.map((file) => ({
      file,
      url: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
    }))
    setter((prev) => [...prev, ...newFiles])
    e.target.value = ''
  }

  const handleFileRemove = (
    index: number,
    setter: React.Dispatch<React.SetStateAction<{ file: File; url: string | null }[]>>
  ) => {
    setter((prev) => {
      const next = [...prev]
      const removed = next.splice(index, 1)[0]
      if (removed.url) URL.revokeObjectURL(removed.url)
      return next
    })
  }

  // ────────────────────────────────────────────
  // Ticket creation
  // ────────────────────────────────────────────
  const createTicket = (
    type: TicketType,
    typeLabel: string,
    subject: string,
    description: string,
    extra: Partial<SupportTicket> = {}
  ) => {
    counters.current[type]++
    const ticketId = `${type}-${String(counters.current[type]).padStart(4, '0')}`
    const now = todayStr()

    const ticket: SupportTicket = {
      id: ticketId,
      type,
      typeLabel,
      status: 'Pending',
      subject,
      description,
      studentName: activeStudent.name,
      studentAdmission: activeStudent.admission,
      studentClass: activeStudent.class,
      studentSection: activeStudent.section,
      submittedDate: now,
      lastUpdated: now,
      attachments: [],
      conversation: [
        {
          id: `m-${Date.now()}`,
          sender: `${activeStudent.name}'s Parent`,
          role: 'Parent',
          text: description,
          timestamp: new Date().toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
        },
        {
          id: `m-${Date.now() + 1}`,
          sender: type === 'ASM' ? 'Subject Teacher' : type === 'GEN' ? 'Admin Office' : 'Class Teacher',
          role: type === 'GEN' ? 'Admin' : 'Teacher',
          text: autoReplies[type],
          timestamp: new Date().toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
        },
      ],
      ...extra,
    }

    setTickets((prev) => [ticket, ...prev])
    setLastCreatedTicketId(ticketId)
    setLastCreatedTicketType(type)
    return ticketId
  }

  // ────────────────────────────────────────────
  // Submission handlers
  // ────────────────────────────────────────────
  const handleSubmitAttendance = (e: React.FormEvent) => {
    e.preventDefault()
    if (!atdDate || !atdIssueType || !atdDescription.trim()) return
    setIsSubmitting(true)
    setTimeout(() => {
      createTicket('ATD', 'Attendance Query', `${atdIssueType} - ${atdSubject || 'General'}`, atdDescription, {
        issueType: atdIssueType,
        date: atdDate,
        period: atdPeriod,
        subjectName: atdSubject,
      })
      resetForms()
      setIsSubmitting(false)
      setScreen('ticket-success')
      setScreenHistory(['menu'])
    }, 1200)
  }

  const handleSubmitAssessment = (e: React.FormEvent) => {
    e.preventDefault()
    if (!asmSubject || !asmIssueType || !asmComments.trim()) return
    setIsSubmitting(true)
    setTimeout(() => {
      createTicket('ASM', 'Assessment Query', `${asmIssueType} - ${asmSubject}`, asmComments, {
        issueType: asmIssueType,
        assessmentName: asmAssessment,
        subjectName: asmSubject,
        date: asmDate,
      })
      resetForms()
      setIsSubmitting(false)
      setScreen('ticket-success')
      setScreenHistory(['menu'])
    }, 1200)
  }

  const handleSubmitGeneral = (e: React.FormEvent) => {
    e.preventDefault()
    if (!genSubject.trim() || !genDescription.trim()) return
    setIsSubmitting(true)
    setTimeout(() => {
      createTicket('GEN', 'General Support', genSubject, genDescription)
      resetForms()
      setIsSubmitting(false)
      setScreen('ticket-success')
      setScreenHistory(['menu'])
    }, 1200)
  }

  // ────────────────────────────────────────────
  // Conversation
  // ────────────────────────────────────────────
  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedTicket) return
    const msg: ConversationMessage = {
      id: `m-${Date.now()}`,
      sender: `${activeStudent.name}'s Parent`,
      role: 'Parent',
      text: newMessage,
      timestamp: new Date().toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
    }
    setTickets((prev) =>
      prev.map((t) =>
        t.id === selectedTicket ? { ...t, conversation: [...t.conversation, msg], lastUpdated: todayStr() } : t
      )
    )
    setNewMessage('')
  }

  // ────────────────────────────────────────────
  // Satisfaction Survey
  // ────────────────────────────────────────────
  const handleSurveySubmit = () => {
    if (surveyRating === null || !selectedTicket) return
    setSurveySubmitted(true)

    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== selectedTicket) return t
        const updates: Partial<SupportTicket> = {
          rating: surveyRating,
          feedbackComment: surveyFeedback,
        }
        if (surveyRating === 1) {
          updates.status = 'Escalated'
          updates.conversation = [
            ...t.conversation,
            {
              id: `m-${Date.now()}`,
              sender: 'System',
              role: 'Admin',
              text: 'This ticket has been escalated to the Admin for further review due to parent dissatisfaction.',
              timestamp: new Date().toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
            },
          ]
        } else if (surveyRating === 5) {
          updates.status = 'Closed'
        }
        return { ...t, ...updates }
      })
    )
  }

  // ────────────────────────────────────────────
  // Filtered tickets
  // ────────────────────────────────────────────
  const filteredTickets = tickets.filter((t) => {
    if (t.studentName !== activeStudent.name) return false
    if (historyFilter !== 'all' && t.type !== historyFilter) return false
    if (historyStatusFilter !== 'all' && t.status !== historyStatusFilter) return false
    if (historySearch && !t.id.toLowerCase().includes(historySearch.toLowerCase()) && !t.subject.toLowerCase().includes(historySearch.toLowerCase())) return false
    return true
  })

  // ────────────────────────────────────────────
  // Get current ticket for detail view
  // ────────────────────────────────────────────
  const currentTicket = tickets.find((t) => t.id === selectedTicket)

  // ────────────────────────────────────────────
  // Screen titles
  // ────────────────────────────────────────────
  const getScreenTitle = (): { title: string; subtitle: string } => {
    switch (screen) {
      case 'menu': return { title: 'Help & Support', subtitle: 'Vidhyardhi ERP Support Center' }
      case 'attendance-query': return { title: 'Attendance Query', subtitle: 'Report attendance issues' }
      case 'assessment-query': return { title: 'Assessment Query', subtitle: 'Report assessment issues' }
      case 'leave-request': return { title: 'Leave Request', subtitle: 'Manage leave requests' }
      case 'leave-history': return { title: 'Leave History', subtitle: 'View submitted requests' }
      case 'general-support': return { title: 'General Support', subtitle: 'Submit a general query' }
      case 'ticket-success': return { title: 'Ticket Created', subtitle: 'Your query has been submitted' }
      case 'ticket-history': return { title: 'Ticket History', subtitle: 'View all your queries' }
      case 'ticket-detail': return { title: currentTicket?.id || 'Ticket', subtitle: currentTicket?.typeLabel || '' }
      default: return { title: 'Help', subtitle: '' }
    }
  }

  const { title, subtitle } = getScreenTitle()
  const showBack = screen !== 'menu'

  // ────────────────────────────────────────────
  // Status badge helper
  // ────────────────────────────────────────────
  const getStatusClass = (status: TicketStatus) => {
    const map: Record<TicketStatus, string> = {
      'Pending': 'pending',
      'Under Review': 'under-review',
      'Waiting For Parent': 'waiting-for-parent',
      'Approved': 'approved',
      'Rejected': 'rejected',
      'Resolved': 'resolved',
      'Closed': 'closed',
      'Escalated': 'escalated',
    }
    return map[status] || 'pending'
  }

  // ────────────────────────────────────────────
  // Render: File Upload Zone (reusable)
  // ────────────────────────────────────────────
  const renderFileUpload = (
    files: { file: File; url: string | null }[],
    setter: React.Dispatch<React.SetStateAction<{ file: File; url: string | null }[]>>,
    inputRef: React.RefObject<HTMLInputElement | null>,
    label = 'SUPPORTING DOCUMENT'
  ) => (
    <div className="help-form-group">
      <label className="help-form-label">{label} <span style={{ color: '#9ca3af', fontSize: '11px', textTransform: 'none' }}>(optional)</span></label>
      <div className="help-file-upload-zone" onClick={() => inputRef.current?.click()}>
        <input
          type="file"
          ref={inputRef}
          style={{ display: 'none' }}
          accept="image/png,image/jpeg,application/pdf"
          onChange={(e) => handleFileAdd(e, setter)}
          multiple
        />
        <div className="help-upload-content">
          <Upload size={22} className="help-upload-icon" />
          <span>Click to upload documents</span>
          <span className="help-upload-formats">JPG, PNG, PDF (max 5 MB)</span>
        </div>
      </div>
      {files.length > 0 && (
        <div className="help-file-preview-list">
          {files.map((item, i) => (
            <div key={i} className="help-file-preview-item">
              {item.url ? (
                <img src={item.url} alt="Preview" className="help-file-preview-img" />
              ) : (
                <div className="help-file-preview-img" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f3f4f6' }}>
                  <FileIcon size={18} color="#6b7280" />
                </div>
              )}
              <div className="help-file-preview-info">
                <span className="help-file-preview-name">{item.file.name}</span>
                <span className="help-file-preview-size">{(item.file.size / 1024 / 1024).toFixed(2)} MB</span>
              </div>
              <button type="button" className="help-file-remove-btn" onClick={(e) => { e.stopPropagation(); handleFileRemove(i, setter) }}>
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )

  // ────────────────────────────────────────────
  // Render: Student Info Section (reusable)
  // ────────────────────────────────────────────
  const renderStudentInfo = () => (
    <div className="help-form-section">
      <h4 className="help-form-section-title">
        <span className="section-icon"><User size={15} /></span>
        Student Details
      </h4>
      <div className="help-form-row">
        <div className="help-form-group">
          <label className="help-form-label">Student Name</label>
          <input className="help-form-input auto-filled" value={activeStudent.name} disabled />
        </div>
        <div className="help-form-group">
          <label className="help-form-label">Admission No.</label>
          <input className="help-form-input auto-filled" value={activeStudent.admission} disabled />
        </div>
      </div>
      <div className="help-form-row">
        <div className="help-form-group">
          <label className="help-form-label">Class</label>
          <input className="help-form-input auto-filled" value={activeStudent.class} disabled />
        </div>
        <div className="help-form-group">
          <label className="help-form-label">Section</label>
          <input className="help-form-input auto-filled" value={activeStudent.section} disabled />
        </div>
      </div>
    </div>
  )

  // ────────────────────────────────────────────
  // RENDER
  // ────────────────────────────────────────────
  return (
    <>
      {/* Overlay */}
      <div className={`help-overlay ${isOpen ? 'open' : ''}`} onClick={onClose} />

      {/* Drawer */}
      <div className={`help-drawer ${isOpen ? 'open' : ''}`}>
        {/* Header */}
        <div className="help-drawer-header">
          <div className="help-header-left">
            {showBack && (
              <button className="help-back-btn" onClick={goBack} title="Back">
                <ArrowLeft size={18} />
              </button>
            )}
            <div>
              <div className="help-header-title">{title}</div>
              {subtitle && <div className="help-header-subtitle">{subtitle}</div>}
            </div>
          </div>
          <button className="help-close-btn" onClick={onClose} title="Close">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="help-drawer-body">

          {/* ─── MAIN MENU ─── */}
          {screen === 'menu' && (
            <>
              <div className="help-menu-greeting">
                <h2>How can we help you today?</h2>
                <p>Select a category to get started</p>
              </div>

              <div className="help-menu-cards">
                <div className="help-menu-card" onClick={() => navigateTo('attendance-query')}>
                  <div className="help-card-icon attendance">
                    <CalendarCheck size={26} />
                  </div>
                  <h4 className="help-card-title">Attendance Query</h4>
                  <p className="help-card-desc">Report attendance discrepancies</p>
                </div>

                <div className="help-menu-card" onClick={() => navigateTo('assessment-query')}>
                  <div className="help-card-icon assessment">
                    <FileEdit size={26} />
                  </div>
                  <h4 className="help-card-title">Assessment Query</h4>
                  <p className="help-card-desc">Report marks or grading issues</p>
                </div>

                <div className="help-menu-card" onClick={() => navigateTo('leave-request')}>
                  <div className="help-card-icon leave">
                    <CalendarRange size={26} />
                  </div>
                  <h4 className="help-card-title">Leave Request</h4>
                  <p className="help-card-desc">Apply or track leave requests</p>
                </div>

                <div className="help-menu-card" onClick={() => navigateTo('general-support')}>
                  <div className="help-card-icon general">
                    <HelpCircle size={26} />
                  </div>
                  <h4 className="help-card-title">General Support</h4>
                  <p className="help-card-desc">Ask any general question</p>
                </div>
              </div>

              <div className="help-menu-footer">
                <button className="help-history-link" onClick={() => navigateTo('ticket-history')}>
                  <Ticket size={16} />
                  View Ticket History
                  <ChevronRight size={16} />
                </button>
              </div>
            </>
          )}

          {/* ─── ATTENDANCE QUERY FORM ─── */}
          {screen === 'attendance-query' && (
            <form className="help-form" onSubmit={handleSubmitAttendance}>
              {renderStudentInfo()}

              <div className="help-form-section">
                <h4 className="help-form-section-title">
                  <span className="section-icon"><CalendarCheck size={15} /></span>
                  Attendance Details
                </h4>
                <div className="help-form-group">
                  <label className="help-form-label">Date <span className="required">*</span></label>
                  <input type="date" className="help-form-input" value={atdDate} onChange={(e) => setAtdDate(e.target.value)} required />
                </div>
                <div className="help-form-row">
                  <div className="help-form-group">
                    <label className="help-form-label">Period</label>
                    <select className="help-form-select" value={atdPeriod} onChange={(e) => setAtdPeriod(e.target.value)}>
                      <option value="">Select Period</option>
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((p) => (
                        <option key={p} value={`Period ${p}`}>Period {p}</option>
                      ))}
                    </select>
                  </div>
                  <div className="help-form-group">
                    <label className="help-form-label">Subject</label>
                    <select className="help-form-select" value={atdSubject} onChange={(e) => setAtdSubject(e.target.value)}>
                      <option value="">Select Subject</option>
                      {['Mathematics', 'Physics', 'Chemistry', 'English', 'Biology', 'Computer Science', 'Hindi', 'Social Studies'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="help-form-section">
                <h4 className="help-form-section-title">
                  <span className="section-icon"><AlertTriangle size={15} /></span>
                  Issue Details
                </h4>
                <div className="help-form-group">
                  <label className="help-form-label">Issue Type <span className="required">*</span></label>
                  <select className="help-form-select" value={atdIssueType} onChange={(e) => setAtdIssueType(e.target.value)} required>
                    <option value="">Select Issue Type</option>
                    <option value="Present Marked Absent">Present Marked Absent</option>
                    <option value="Absent Marked Present">Absent Marked Present</option>
                    <option value="Attendance Missing">Attendance Missing</option>
                    <option value="Attendance Not Updated">Attendance Not Updated</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="help-form-group">
                  <label className="help-form-label">Description <span className="required">*</span></label>
                  <textarea
                    className="help-form-textarea"
                    placeholder="Please explain the issue in detail..."
                    value={atdDescription}
                    onChange={(e) => setAtdDescription(e.target.value)}
                    required
                  />
                </div>
                {renderFileUpload(atdFiles, setAtdFiles, atdFileRef, 'EVIDENCE UPLOAD')}
              </div>

              <button type="submit" className="help-submit-btn" disabled={isSubmitting}>
                {isSubmitting ? <><span className="help-spinner" /> Submitting...</> : <><Send size={16} /> Submit Attendance Query</>}
              </button>
            </form>
          )}

          {/* ─── ASSESSMENT QUERY FORM ─── */}
          {screen === 'assessment-query' && (
            <form className="help-form" onSubmit={handleSubmitAssessment}>
              {renderStudentInfo()}

              <div className="help-form-section">
                <h4 className="help-form-section-title">
                  <span className="section-icon"><BookOpen size={15} /></span>
                  Assessment Details
                </h4>
                <div className="help-form-group">
                  <label className="help-form-label">Subject <span className="required">*</span></label>
                  <select className="help-form-select" value={asmSubject} onChange={(e) => setAsmSubject(e.target.value)} required>
                    <option value="">Select Subject</option>
                    {['Mathematics', 'Physics', 'Chemistry', 'English', 'Biology', 'Computer Science', 'Hindi'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div className="help-form-row">
                  <div className="help-form-group">
                    <label className="help-form-label">Assessment Name</label>
                    <select className="help-form-select" value={asmAssessment} onChange={(e) => setAsmAssessment(e.target.value)}>
                      <option value="">Select Assessment</option>
                      <option value="FA 1">FA 1 - Formative</option>
                      <option value="FA 2">FA 2 - Formative</option>
                      <option value="SA 1">SA 1 - Summative</option>
                      <option value="SA 2">SA 2 - Summative</option>
                    </select>
                  </div>
                  <div className="help-form-group">
                    <label className="help-form-label">Assessment Date</label>
                    <input type="date" className="help-form-input" value={asmDate} onChange={(e) => setAsmDate(e.target.value)} />
                  </div>
                </div>
              </div>

              <div className="help-form-section">
                <h4 className="help-form-section-title">
                  <span className="section-icon"><AlertTriangle size={15} /></span>
                  Issue Details
                </h4>
                <div className="help-form-group">
                  <label className="help-form-label">Issue Type <span className="required">*</span></label>
                  <select className="help-form-select" value={asmIssueType} onChange={(e) => setAsmIssueType(e.target.value)} required>
                    <option value="">Select Issue Type</option>
                    <option value="Marks Not Updated">Marks Not Updated</option>
                    <option value="Incorrect Marks">Incorrect Marks</option>
                    <option value="Assessment Missing">Assessment Missing</option>
                    <option value="Re-evaluation Request">Re-evaluation Request</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="help-form-group">
                  <label className="help-form-label">Comments <span className="required">*</span></label>
                  <textarea
                    className="help-form-textarea"
                    placeholder="Describe the issue with the assessment..."
                    value={asmComments}
                    onChange={(e) => setAsmComments(e.target.value)}
                    required
                  />
                </div>
                {renderFileUpload(asmFiles, setAsmFiles, asmFileRef)}
              </div>

              <button type="submit" className="help-submit-btn" disabled={isSubmitting}>
                {isSubmitting ? <><span className="help-spinner" /> Submitting...</> : <><Send size={16} /> Submit Assessment Query</>}
              </button>
            </form>
          )}

          {/* ─── LEAVE REQUEST ─── */}
          {screen === 'leave-request' && (
            <div className="help-leave-options">
              <div
                className="help-leave-option-card"
                onClick={() => {
                  onClose()
                  setTimeout(() => navigate('/parent/leave-request'), 350)
                }}
              >
                <div className="help-leave-option-icon">
                  <CalendarRange size={24} />
                </div>
                <div className="help-leave-option-content">
                  <h4 className="help-leave-option-title">New Leave Request</h4>
                  <p className="help-leave-option-desc">Apply for a new leave for your child</p>
                </div>
                <ChevronRight size={20} style={{ color: '#9ca3af' }} />
              </div>

              <div className="help-leave-option-card" onClick={() => navigateTo('leave-history')}>
                <div className="help-leave-option-icon" style={{ background: 'linear-gradient(135deg, #dcfce7, #bbf7d0)', color: '#22c55e' }}>
                  <Clock size={24} />
                </div>
                <div className="help-leave-option-content">
                  <h4 className="help-leave-option-title">Existing Leave Requests</h4>
                  <p className="help-leave-option-desc">View and track submitted requests</p>
                </div>
                <ChevronRight size={20} style={{ color: '#9ca3af' }} />
              </div>
            </div>
          )}

          {/* ─── LEAVE HISTORY ─── */}
          {screen === 'leave-history' && (
            <div className="help-leave-history-list">
              {leaveHistory.map((leave) => (
                <div key={leave.id} className="help-leave-history-item">
                  <div className="help-leave-history-header">
                    <span className="help-leave-history-type">{leave.type}</span>
                    <span className={`help-status-badge ${leave.status === 'Approved' ? 'approved' : leave.status === 'Rejected' ? 'rejected' : 'pending'}`}>
                      {leave.status}
                    </span>
                  </div>
                  <div className="help-leave-history-dates">
                    <span>{formatDate(leave.from)}</span>
                    <span className="help-leave-date-arrow">→</span>
                    <span>{formatDate(leave.to)}</span>
                  </div>
                  <div className="help-leave-history-footer">
                    <span>ID: {leave.id}</span>
                    <span>Applied: {formatDate(leave.applied)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ─── GENERAL SUPPORT FORM ─── */}
          {screen === 'general-support' && (
            <form className="help-form" onSubmit={handleSubmitGeneral}>
              <div className="help-form-section">
                <h4 className="help-form-section-title">
                  <span className="section-icon"><HelpCircle size={15} /></span>
                  Your Query
                </h4>
                <div className="help-form-group">
                  <label className="help-form-label">Subject <span className="required">*</span></label>
                  <input
                    className="help-form-input"
                    placeholder="Brief subject of your query..."
                    value={genSubject}
                    onChange={(e) => setGenSubject(e.target.value)}
                    required
                  />
                </div>
                <div className="help-form-group">
                  <label className="help-form-label">Description <span className="required">*</span></label>
                  <textarea
                    className="help-form-textarea"
                    placeholder="Describe your query in detail..."
                    value={genDescription}
                    onChange={(e) => setGenDescription(e.target.value)}
                    required
                  />
                </div>
                {renderFileUpload(genFiles, setGenFiles, genFileRef, 'ATTACHMENT')}
              </div>

              <button type="submit" className="help-submit-btn" disabled={isSubmitting}>
                {isSubmitting ? <><span className="help-spinner" /> Submitting...</> : <><Send size={16} /> Submit to Admin</>}
              </button>
            </form>
          )}

          {/* ─── TICKET SUCCESS ─── */}
          {screen === 'ticket-success' && (
            <div className="help-success-screen">
              <div className="help-success-animation">
                <CheckCircle size={40} color="#22c55e" />
              </div>
              <h3 className="help-success-title">Query Submitted Successfully!</h3>
              <p className="help-success-subtitle">Your support ticket has been created</p>
              <div className="help-ticket-id-display">
                <Ticket size={20} />
                {lastCreatedTicketId}
              </div>
              <p className="help-notified-info">
                Notifications sent to: <strong>{notificationTargets[lastCreatedTicketType]}</strong>
              </p>
              <div className="help-success-actions">
                <button
                  className="help-view-ticket-btn"
                  onClick={() => {
                    setSelectedTicket(lastCreatedTicketId)
                    setScreen('ticket-detail')
                    setScreenHistory(['menu', 'ticket-history'])
                  }}
                >
                  View Ticket
                </button>
                <button className="help-back-menu-btn" onClick={() => { resetForms(); setScreen('menu'); setScreenHistory([]) }}>
                  Back to Menu
                </button>
              </div>
            </div>
          )}

          {/* ─── TICKET HISTORY ─── */}
          {screen === 'ticket-history' && (
            <>
              <div className="help-ticket-filters">
                <input
                  className="help-ticket-search"
                  placeholder="Search by Ticket ID or subject..."
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                />
                <select className="help-ticket-filter-select" value={historyFilter} onChange={(e) => setHistoryFilter(e.target.value)}>
                  <option value="all">All Types</option>
                  <option value="ATD">Attendance</option>
                  <option value="ASM">Assessment</option>
                  <option value="LEV">Leave</option>
                  <option value="GEN">General</option>
                </select>
                <select className="help-ticket-filter-select" value={historyStatusFilter} onChange={(e) => setHistoryStatusFilter(e.target.value)}>
                  <option value="all">All Status</option>
                  <option value="Pending">Pending</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Waiting For Parent">Waiting For Parent</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                  <option value="Escalated">Escalated</option>
                </select>
              </div>

              <div className="help-ticket-list">
                {filteredTickets.length === 0 && (
                  <div className="help-empty-state">
                    <Search size={40} style={{ opacity: 0.3 }} />
                    <p>No tickets found matching your filters</p>
                  </div>
                )}
                {filteredTickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="help-ticket-item"
                    onClick={() => {
                      setSelectedTicket(ticket.id)
                      setSurveyRating(ticket.rating ?? null)
                      setSurveySubmitted(ticket.rating !== undefined)
                      navigateTo('ticket-detail')
                    }}
                  >
                    <div className="help-ticket-item-header">
                      <span className="help-ticket-item-id">{ticket.id}</span>
                      <span className={`help-status-badge ${getStatusClass(ticket.status)}`}>{ticket.status}</span>
                    </div>
                    <div className="help-ticket-item-body">{ticket.subject} — {ticket.description}</div>
                    <div className="help-ticket-item-footer">
                      <span className="help-ticket-item-type">{ticket.typeLabel}</span>
                      <span>{formatDate(ticket.submittedDate)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ─── TICKET DETAIL ─── */}
          {screen === 'ticket-detail' && currentTicket && (
            <div className="help-ticket-detail">
              {/* Header Info */}
              <div className="help-ticket-detail-header">
                <div className="help-ticket-detail-top">
                  <div>
                    <div className="help-ticket-detail-id">{currentTicket.id}</div>
                    <div className="help-ticket-detail-type">{currentTicket.typeLabel}</div>
                  </div>
                  <span className={`help-status-badge ${getStatusClass(currentTicket.status)}`}>{currentTicket.status}</span>
                </div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: '#1f2937', marginBottom: 4 }}>{currentTicket.subject}</div>
                <div style={{ fontSize: '13px', color: '#6b7280', lineHeight: 1.5 }}>{currentTicket.description}</div>

                <div className="help-ticket-detail-meta">
                  <div className="help-ticket-meta-item">
                    <span className="help-ticket-meta-label">Student</span>
                    <span className="help-ticket-meta-value">{currentTicket.studentName}</span>
                  </div>
                  <div className="help-ticket-meta-item">
                    <span className="help-ticket-meta-label">Admission No.</span>
                    <span className="help-ticket-meta-value">{currentTicket.studentAdmission}</span>
                  </div>
                  <div className="help-ticket-meta-item">
                    <span className="help-ticket-meta-label">Submitted</span>
                    <span className="help-ticket-meta-value">{formatDate(currentTicket.submittedDate)}</span>
                  </div>
                  <div className="help-ticket-meta-item">
                    <span className="help-ticket-meta-label">Last Updated</span>
                    <span className="help-ticket-meta-value">{formatDate(currentTicket.lastUpdated)}</span>
                  </div>
                  {currentTicket.issueType && (
                    <div className="help-ticket-meta-item">
                      <span className="help-ticket-meta-label">Issue Type</span>
                      <span className="help-ticket-meta-value">{currentTicket.issueType}</span>
                    </div>
                  )}
                  {currentTicket.subjectName && (
                    <div className="help-ticket-meta-item">
                      <span className="help-ticket-meta-label">Subject</span>
                      <span className="help-ticket-meta-value">{currentTicket.subjectName}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Conversation */}
              <div className="help-conversation-section">
                <h4 className="help-conversation-title">
                  <MessageSquare size={16} />
                  Conversation
                </h4>
                <div className="help-conversation-thread">
                  {currentTicket.conversation.map((msg) => (
                    <div key={msg.id} className={`help-message ${msg.role === 'Parent' ? 'parent' : 'staff'}`}>
                      <div className="help-message-sender">
                        {msg.sender}
                        <span className="help-message-role-tag">{msg.role}</span>
                      </div>
                      <div className="help-message-bubble">{msg.text}</div>
                      <span className="help-message-time">{msg.timestamp}</span>
                    </div>
                  ))}
                </div>

                {/* Message Input - only if ticket is open */}
                {!['Closed', 'Resolved'].includes(currentTicket.status) && (
                  <div className="help-message-input-area">
                    <input
                      className="help-message-input"
                      placeholder="Type your message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage() } }}
                    />
                    <button className="help-send-msg-btn" onClick={handleSendMessage} title="Send">
                      <Send size={16} />
                    </button>
                  </div>
                )}
              </div>

              {/* Satisfaction Survey - only for Resolved tickets */}
              {currentTicket.status === 'Resolved' && !surveySubmitted && (
                <div className="help-survey-section">
                  <h4 className="help-survey-title">Are you satisfied with the resolution?</h4>
                  <div className="help-survey-emojis">
                    <button
                      className={`help-survey-emoji-btn ${surveyRating === 5 ? 'selected' : ''}`}
                      onClick={() => setSurveyRating(5)}
                    >
                      <span className="help-survey-emoji">😊</span>
                      <span className="help-survey-emoji-label">Yes, Satisfied</span>
                    </button>
                    <button
                      className={`help-survey-emoji-btn ${surveyRating === 3 ? 'selected' : ''}`}
                      onClick={() => setSurveyRating(3)}
                    >
                      <span className="help-survey-emoji">😐</span>
                      <span className="help-survey-emoji-label">Partially</span>
                    </button>
                    <button
                      className={`help-survey-emoji-btn ${surveyRating === 1 ? 'selected' : ''}`}
                      onClick={() => setSurveyRating(1)}
                    >
                      <span className="help-survey-emoji">☹️</span>
                      <span className="help-survey-emoji-label">Not Satisfied</span>
                    </button>
                  </div>

                  {surveyRating === 3 && (
                    <div className="help-survey-feedback">
                      <textarea
                        placeholder="Please tell us how we can improve..."
                        value={surveyFeedback}
                        onChange={(e) => setSurveyFeedback(e.target.value)}
                      />
                    </div>
                  )}

                  {surveyRating !== null && (
                    <button className="help-survey-submit-btn" onClick={handleSurveySubmit} style={{ marginTop: 16 }}>
                      Submit Feedback
                    </button>
                  )}
                </div>
              )}

              {/* Survey already submitted */}
              {surveySubmitted && currentTicket.rating !== undefined && (
                <>
                  {currentTicket.rating === 5 && (
                    <div className="help-survey-thank-you">
                      <h3>✅ Thank you for your feedback!</h3>
                      <p>We're glad the issue was resolved to your satisfaction.</p>
                    </div>
                  )}
                  {currentTicket.rating === 3 && (
                    <div className="help-survey-thank-you">
                      <h3>Thank you for your feedback</h3>
                      <p>Your input helps us improve our services.</p>
                    </div>
                  )}
                  {currentTicket.rating === 1 && (
                    <div className="help-survey-escalated">
                      <h3>⚠️ Ticket Escalated</h3>
                      <p>We are sorry the issue was not resolved. The ticket has been escalated to Admin for further review.</p>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

        </div>
      </div>
    </>
  )
}
