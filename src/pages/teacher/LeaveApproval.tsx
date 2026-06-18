import { useState } from 'react';
import { X, CheckCircle, Clock, XCircle, FileText, Eye, Calendar, MessageSquare, Paperclip, Search } from 'lucide-react';
import '../../styles/teacher/LeaveApproval.css';

interface LeaveRequest {
  id: number;
  rollNo: string;
  name: string;
  className: string;
  section: string;
  academicYear: string;
  leaveType: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Declined';
}

const leaveRequests: LeaveRequest[] = [
  { id: 1, rollNo: '01', name: 'Aarav Patel', className: 'Class 6', section: 'A', academicYear: '2025-26', leaveType: 'Medical Leave', fromDate: '10-Oct-2025', toDate: '12-Oct-2025', reason: 'Suffering from viral fever. Doctor advised 3 days rest.', status: 'Pending' },
  { id: 2, rollNo: '02', name: 'Ananya Sharma', className: 'Class 7', section: 'B', academicYear: '2025-26', leaveType: 'Casual Leave', fromDate: '15-Oct-2025', toDate: '16-Oct-2025', reason: 'Attending a family wedding out of station.', status: 'Pending' },
  { id: 3, rollNo: '03', name: 'Arjun Singh', className: 'Class 8', section: 'A', academicYear: '2025-26', leaveType: 'Medical Leave', fromDate: '01-Sep-2025', toDate: '02-Sep-2025', reason: 'Dental appointment and minor procedure.', status: 'Approved' },
  { id: 4, rollNo: '04', name: 'Bhavya Reddy', className: 'Class 6', section: 'C', academicYear: '2025-26', leaveType: 'Casual Leave', fromDate: '05-Sep-2025', toDate: '05-Sep-2025', reason: 'Personal emergency at home.', status: 'Declined' },
  { id: 5, rollNo: '05', name: 'Chetan Kumar', className: 'Class 9', section: 'A', academicYear: '2025-26', leaveType: 'Medical Leave', fromDate: '20-Oct-2025', toDate: '25-Oct-2025', reason: 'Recovering from minor surgery.', status: 'Pending' },
  { id: 6, rollNo: '06', name: 'Deepika Nair', className: 'Class 6', section: 'B', academicYear: '2025-26', leaveType: 'Casual Leave', fromDate: '22-Oct-2025', toDate: '22-Oct-2025', reason: 'Attending a religious ceremony.', status: 'Approved' },
  { id: 7, rollNo: '07', name: 'Ethan Davis', className: 'Class 7', section: 'A', academicYear: '2025-26', leaveType: 'Sick Leave', fromDate: '18-Oct-2025', toDate: '19-Oct-2025', reason: 'Flu and severe cold.', status: 'Approved' },
  { id: 8, rollNo: '08', name: 'Farida Khan', className: 'Class 8', section: 'B', academicYear: '2025-26', leaveType: 'Casual Leave', fromDate: '25-Oct-2025', toDate: '26-Oct-2025', reason: 'Attending cousin\'s birthday celebration.', status: 'Pending' },
  { id: 9, rollNo: '09', name: 'Gauri Joshi', className: 'Class 9', section: 'C', academicYear: '2025-26', leaveType: 'Medical Leave', fromDate: '08-Oct-2025', toDate: '09-Oct-2025', reason: 'Eye checkup appointment scheduled.', status: 'Declined' },
  { id: 10, rollNo: '10', name: 'Harshit Verma', className: 'Class 6', section: 'C', academicYear: '2025-26', leaveType: 'Casual Leave', fromDate: '28-Oct-2025', toDate: '29-Oct-2025', reason: 'Family visit to grandparents place.', status: 'Approved' },
];

export default function LeaveApproval() {
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'Approved' | 'Pending' | 'Declined'>('all');
  const [currentPage, setCurrentPage] = useState(1);

  const totalCount = leaveRequests.length;
  const approvedCount = leaveRequests.filter(l => l.status === 'Approved').length;
  const pendingCount = leaveRequests.filter(l => l.status === 'Pending').length;
  const declinedCount = leaveRequests.filter(l => l.status === 'Declined').length;

  // Filter data based on search term and selected status
  const filteredRequests = leaveRequests.filter(leave => {
    const matchesSearch = 
      leave.rollNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      leave.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = selectedFilter === 'all' || leave.status === selectedFilter;
    
    return matchesSearch && matchesFilter;
  });

  // Pagination logic
  const itemsPerPage = 8;
  const totalPages = Math.ceil(filteredRequests.length / itemsPerPage) || 1;
  const safeCurrentPage = Math.min(currentPage, totalPages);
  
  const indexOfLastItem = safeCurrentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentRequests = filteredRequests.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <div className="leave-approval-container">
      {/* 1) 4 Cards: Total, Approved, Pending, Declined */}
      <div className="leave-cards-container">
        <div 
          className={`leave-card total ${selectedFilter === 'all' ? 'active' : ''}`}
          onClick={() => setSelectedFilter('all')}
        >
          <div className="leave-card-icon"><FileText size={24} /></div>
          <div className="leave-card-content">
            <h3>Total Leaves</h3>
            <span className="leave-count">{totalCount}</span>
          </div>
        </div>
        <div 
          className={`leave-card approved ${selectedFilter === 'Approved' ? 'active' : ''}`}
          onClick={() => setSelectedFilter('Approved')}
        >
          <div className="leave-card-icon"><CheckCircle size={24} /></div>
          <div className="leave-card-content">
            <h3>Approved</h3>
            <span className="leave-count">{approvedCount}</span>
          </div>
        </div>
        <div 
          className={`leave-card pending ${selectedFilter === 'Pending' ? 'active' : ''}`}
          onClick={() => setSelectedFilter('Pending')}
        >
          <div className="leave-card-icon"><Clock size={24} /></div>
          <div className="leave-card-content">
            <h3>Pending</h3>
            <span className="leave-count">{pendingCount}</span>
          </div>
        </div>
        <div 
          className={`leave-card declined ${selectedFilter === 'Declined' ? 'active' : ''}`}
          onClick={() => setSelectedFilter('Declined')}
        >
          <div className="leave-card-icon"><XCircle size={24} /></div>
          <div className="leave-card-content">
            <h3>Declined</h3>
            <span className="leave-count">{declinedCount}</span>
          </div>
        </div>
      </div>

      {/* 2) Search Bar */}
      <div className="search-and-filter">
        <div className="search-container">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search by Roll No or Student Name..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="search-input"
          />
        </div>
      </div>

      {/* 3) Table showing roll no, name, class and section, academic year, leave type */}
      <div className="table-container">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Roll No.</th>
              <th>Student Name</th>
              <th>Class & Section</th>
              <th>Academic Year</th>
              <th>Leave Type</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {currentRequests.length > 0 ? (
              currentRequests.map((leave) => (
                <tr key={leave.id} onClick={() => setSelectedLeave(leave)} className="clickable-row">
                  <td>{leave.rollNo}</td>
                  <td className="fw-600">{leave.name}</td>
                  <td>{leave.className} - {leave.section}</td>
                  <td className="text-gray">{leave.academicYear}</td>
                  <td>{leave.leaveType}</td>
                  <td>
                    <span className={`status-badge ${leave.status.toLowerCase()}`}>{leave.status}</span>
                  </td>
                  <td>
                    <button className="view-action-btn" title="View Details">
                      <Eye size={18} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="no-data-message">
                  No leave requests found
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pagination-container">
            <button 
              className="page-btn" 
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={safeCurrentPage === 1}
            >
              Previous
            </button>
            <span className="page-info">
              Page {safeCurrentPage} of {totalPages}
            </span>
            <button 
              className="page-btn" 
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={safeCurrentPage === totalPages}
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* 3 & 4) Modal window */}
      {selectedLeave && (
        <div className="modal-overlay" onClick={() => setSelectedLeave(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            {/* Close symbol in the top right corner */}
            <div className="modal-header">
              <h2>Leave Details</h2>
              <button className="close-icon-btn" onClick={() => setSelectedLeave(null)}>
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-body">
              <div className="modal-student-profile">
                <div className="student-avatar">{selectedLeave.name.charAt(0)}</div>
                <div className="student-details-text">
                  <h3 className="student-name-large">{selectedLeave.name}</h3>
                  <p className="student-meta">Roll No: {selectedLeave.rollNo} &bull; {selectedLeave.className} - {selectedLeave.section}</p>
                </div>
                <div className={`status-badge-large ${selectedLeave.status.toLowerCase()}`}>
                  {selectedLeave.status}
                </div>
              </div>
              
              <div className="modal-detail-grid">
                <div className="detail-group">
                  <label><Calendar size={14} /> From Date</label>
                  <span>{selectedLeave.fromDate}</span>
                </div>
                <div className="detail-group">
                  <label><Calendar size={14} /> To Date</label>
                  <span>{selectedLeave.toDate}</span>
                </div>
              </div>
              
              <div className="detail-group full-width">
                <label><MessageSquare size={14} /> Reason for Leave</label>
                <div className="reason-text">
                  {selectedLeave.reason}
                </div>
              </div>

              <div className="detail-group full-width">
                <label><Paperclip size={14} /> Supporting Document</label>
                <button className="document-link">
                  <FileText size={16} />
                  <span>View Document</span>
                </button>
              </div>
            </div>

            {/* Below I need approve, decline and close button */}
            <div className="modal-footer">
              <button className="modal-btn close-btn" onClick={() => setSelectedLeave(null)}>Close</button>
              <div className="action-buttons">
                {selectedLeave.status === 'Pending' && (
                  <>
                    <button className="modal-btn decline-btn" onClick={() => setSelectedLeave(null)}>Decline</button>
                    <button className="modal-btn approve-btn" onClick={() => setSelectedLeave(null)}>Approve</button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
