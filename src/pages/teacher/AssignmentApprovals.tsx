import { useState } from 'react'
import { Calendar as CalendarIcon, Clock, BookOpen, Users, FileText, CheckCircle, Download, ChevronLeft, Search, PlusCircle } from 'lucide-react'
import '../../styles/teacher/AssignmentApprovals.css'

// Types
interface Assignment {
  id: string
  title: string
  description: string
  classSection: string
  subject: string
  dueDate: string
  dueTime: string
  stats: {
    submitted: number
    pending: number
    late: number
  }
}

interface Submission {
  id: string
  studentName: string
  rollNo: string
  status: 'submitted' | 'pending' | 'late'
  submittedAt?: string
  evaluated: boolean
  fileName?: string
}

// Mock Data
const MOCK_ASSIGNMENTS: Assignment[] = [
  {
    id: 'A1',
    title: 'Algebra Chapter 4 Practice',
    description: 'Complete odd numbers from exercises 4.1 and 4.2.',
    classSection: '10-A',
    subject: 'Mathematics',
    dueDate: '2026-06-21',
    dueTime: '17:00',
    stats: { submitted: 25, pending: 5, late: 2 }
  },
  {
    id: 'A2',
    title: 'Science Project Draft',
    description: 'Upload the first draft of your science fair project.',
    classSection: '9-B',
    subject: 'Science',
    dueDate: '2026-06-18',
    dueTime: '15:00',
    stats: { submitted: 30, pending: 0, late: 5 }
  }
]

const MOCK_SUBMISSIONS: Record<string, Submission[]> = {
  'A1': [
    { id: 'S1', studentName: 'Aarav Sharma', rollNo: '101', status: 'submitted', submittedAt: '2026-06-20 14:30', evaluated: true, fileName: 'Aarav_Math.pdf' },
    { id: 'S2', studentName: 'Vivaan Patel', rollNo: '102', status: 'late', submittedAt: '2026-06-21 18:00', evaluated: false, fileName: 'Vivaan_Algebra.pdf' },
    { id: 'S3', studentName: 'Aditya Kumar', rollNo: '103', status: 'pending', evaluated: false },
    { id: 'S4', studentName: 'Diya Singh', rollNo: '104', status: 'submitted', submittedAt: '2026-06-19 10:15', evaluated: false, fileName: 'Diya_Math_HW.pdf' },
  ],
  'A2': [
    { id: 'S5', studentName: 'Rohan Bose', rollNo: '201', status: 'submitted', submittedAt: '2026-06-17 09:00', evaluated: true, fileName: 'Draft_Rohan.pdf' },
    { id: 'S6', studentName: 'Priya Nair', rollNo: '202', status: 'submitted', submittedAt: '2026-06-18 14:50', evaluated: false, fileName: 'Science_Priya.pdf' },
  ]
}

const TEACHER_SUBJECT = 'Mathematics'

const format12HourTime = (time24?: string) => {
  if (!time24) return '';
  const [hour, minute] = time24.split(':');
  const h = parseInt(hour, 10);
  const ampm = h >= 12 ? 'pm' : 'am';
  const h12 = h % 12 || 12;
  return `${h12}:${minute}${ampm}`;
};

const formatDateTime12Hour = (dateTimeStr?: string) => {
  if (!dateTimeStr) return '-';
  if (dateTimeStr.includes(' ')) {
    const [date, time] = dateTimeStr.split(' ');
    return `${date} ${format12HourTime(time)}`;
  }
  return dateTimeStr;
};

export default function AssignmentApprovals() {
  const [activeTab, setActiveTab] = useState<'create' | 'list'>('list')
  const [assignments, setAssignments] = useState<Assignment[]>(MOCK_ASSIGNMENTS)
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null)
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    classSection: '',
    dueDate: '',
    dueTime: ''
  })

  // Submissions State
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title || !formData.classSection || !formData.dueDate) {
      alert("Please fill out all required fields.")
      return
    }

    const newAssignment: Assignment = {
      id: `A${assignments.length + 1}`,
      title: formData.title,
      description: formData.description,
      classSection: formData.classSection,
      subject: TEACHER_SUBJECT,
      dueDate: formData.dueDate,
      dueTime: formData.dueTime,
      stats: { submitted: 0, pending: 32, late: 0 } // Assuming 32 students initially
    }

    setAssignments([newAssignment, ...assignments])
    // Mock empty submissions for the new assignment
    MOCK_SUBMISSIONS[newAssignment.id] = []
    
    alert("Assignment created successfully!")
    setFormData({ title: '', description: '', classSection: '', dueDate: '', dueTime: '' })
    setActiveTab('list')
  }

  const viewSubmissions = (assignment: Assignment) => {
    setSelectedAssignment(assignment)
    setSubmissions(MOCK_SUBMISSIONS[assignment.id] || [])
    setSearchQuery('')
  }

  const backToList = () => {
    setSelectedAssignment(null)
  }

  const downloadDocument = (fileName?: string) => {
    if (!fileName) return
    alert(`Simulating download for ${fileName}...\n(In a real app, this would download the uploaded document)`)
  }

  const toggleEvaluation = (submissionId: string) => {
    setSubmissions(submissions.map(s => {
      if (s.id === submissionId) {
        return { ...s, evaluated: !s.evaluated }
      }
      return s
    }))
  }

  const filteredSubmissions = submissions.filter(sub => 
    sub.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sub.rollNo.includes(searchQuery)
  )

  return (
    <div className="assignment-approvals-container">
      {/* View Assignment Submissions Mode */}
      {selectedAssignment ? (
        <div className="submissions-view">
          <div className="submissions-header">
            <div className="submissions-title-area">
              <button className="btn-back" onClick={backToList}>
                <ChevronLeft size={18} /> Back to Assignments
              </button>
              <h2 style={{ marginTop: '12px' }}>{selectedAssignment.title}</h2>
              <p>{selectedAssignment.classSection} • {selectedAssignment.subject}</p>
            </div>
            <div className="assignment-stats top-stats" style={{ border: 'none', padding: 0 }}>
              <div className="stat-item neutral">
                <span className="stat-value">{selectedAssignment.stats.submitted + selectedAssignment.stats.pending + selectedAssignment.stats.late}</span>
                <span className="stat-label">Total</span>
              </div>
              <div className="stat-item success">
                <span className="stat-value">{selectedAssignment.stats.submitted}</span>
                <span className="stat-label">Submitted</span>
              </div>
              <div className="stat-item warning">
                <span className="stat-value">{selectedAssignment.stats.pending}</span>
                <span className="stat-label">Pending</span>
              </div>
              <div className="stat-item danger">
                <span className="stat-value">{selectedAssignment.stats.late}</span>
                <span className="stat-label">Late</span>
              </div>
            </div>
          </div>

          <div className="submissions-controls">
            <div className="search-bar">
              <Search size={18} className="search-icon" />
              <input 
                type="text" 
                placeholder="Search by student name or roll no..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="submissions-table-container">
            <table className="submissions-table">
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Student Name</th>
                  <th>Submission Time</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubmissions.length > 0 ? filteredSubmissions.map((sub) => (
                  <tr key={sub.id}>
                    <td className="roll-no-col">{sub.rollNo}</td>
                    <td>
                      <span className="student-name" style={{ fontWeight: 600 }}>{sub.studentName}</span>
                    </td>
                    <td>
                      {formatDateTime12Hour(sub.submittedAt)}
                    </td>
                    <td>
                      <span className={`status-pill ${sub.status}`}>
                        {sub.status.charAt(0).toUpperCase() + sub.status.slice(1)}
                      </span>
                    </td>
                    <td>
                      <div className="submission-actions">
                        <button 
                          className="btn-icon" 
                          title="Download Scan"
                          disabled={!sub.fileName}
                          onClick={() => downloadDocument(sub.fileName)}
                        >
                          <Download size={18} />
                        </button>
                        <button 
                          className={`btn-evaluate ${sub.evaluated ? 'evaluated' : ''}`}
                          onClick={() => toggleEvaluation(sub.id)}
                          disabled={sub.status === 'pending'}
                        >
                          <CheckCircle size={16} />
                          {sub.evaluated ? 'Evaluated' : 'Mark Evaluated'}
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                      No submissions found for this assignment yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <>
          {/* Main Tabs */}
          <div className="assignment-tabs-container">
            <button 
              className={`assignment-tab ${activeTab === 'list' ? 'active' : ''}`}
              onClick={() => setActiveTab('list')}
            >
              Assignments
            </button>
            <button 
              className={`assignment-tab ${activeTab === 'create' ? 'active' : ''}`}
              onClick={() => setActiveTab('create')}
            >
              Create New
            </button>
          </div>

          {activeTab === 'create' ? (
            <div className="assignment-form-card">
              <div className="form-group full-width">
                <label>Assignment Title *</label>
                <input 
                  type="text" 
                  name="title"
                  className="form-input" 
                  placeholder="e.g. Science Project Phase 1"
                  value={formData.title}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group full-width">
                <label>Description</label>
                <textarea 
                  name="description"
                  className="form-input" 
                  placeholder="Instructions for the students..."
                  value={formData.description}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>Class & Section *</label>
                <select name="classSection" className="form-input" value={formData.classSection} onChange={handleInputChange}>
                  <option value="">Select Class</option>
                  <option value="10-A">10 - A</option>
                  <option value="10-B">10 - B</option>
                  <option value="9-A">9 - A</option>
                </select>
              </div>

              <div className="form-group">
                <label>Subject</label>
                <select disabled className="form-input disabled">
                  <option>{TEACHER_SUBJECT}</option>
                </select>
              </div>

              <div className="form-group">
                <label>Due Date *</label>
                <input 
                  type="date" 
                  name="dueDate"
                  className="form-input" 
                  value={formData.dueDate}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>Due Time</label>
                <input 
                  type="time" 
                  name="dueTime"
                  className="form-input" 
                  value={formData.dueTime}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group full-width" style={{ marginTop: '10px' }}>
                <button className="btn-primary" onClick={handleCreateSubmit}>
                  <PlusCircle size={18} /> Create Assignment
                </button>
              </div>
            </div>
          ) : (
            /* Assignments List View */
            assignments.length > 0 ? (
              <div className="assignments-list-grid">
                {assignments.map(assignment => (
                  <div key={assignment.id} className="assignment-card" onClick={() => viewSubmissions(assignment)}>
                    <div>
                      <div className="assignment-header">
                        <h3 className="assignment-title">{assignment.title}</h3>
                        <span className="assignment-badge">{assignment.classSection}</span>
                      </div>
                      <div className="assignment-subtitle">
                        <BookOpen size={14} /> {assignment.subject}
                      </div>
                    </div>

                    <div className="assignment-subtitle" style={{ color: '#ef4444', fontWeight: 500 }}>
                      <Clock size={14} /> Due: {assignment.dueDate} {assignment.dueTime ? `at ${format12HourTime(assignment.dueTime)}` : ''}
                    </div>

                    <div className="assignment-stats">
                      <div className="stat-item success">
                        <span className="stat-value">{assignment.stats.submitted}</span>
                        <span className="stat-label">Submitted</span>
                      </div>
                      <div className="stat-item warning">
                        <span className="stat-value">{assignment.stats.pending}</span>
                        <span className="stat-label">Pending</span>
                      </div>
                      <div className="stat-item danger">
                        <span className="stat-value">{assignment.stats.late}</span>
                        <span className="stat-label">Late</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <FileText size={48} />
                </div>
                <h3>No Assignments Found</h3>
                <p>You haven't created any assignments yet. Switch to the 'Create New' tab to add one.</p>
              </div>
            )
          )}
        </>
      )}
    </div>
  )
}
