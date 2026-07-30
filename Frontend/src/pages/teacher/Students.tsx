import { useState } from 'react'
import { 
  Search, 
  Users, 
  CalendarCheck, 
  UserMinus, 
  Filter, 
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Calendar,
  X,
  User
} from 'lucide-react'

import '../../styles/admin/ManageUsers.css'
import '../../styles/admin/Teachers.css'

export interface ParentInfo {
  name: string
  phone_number: string
  email: string
}

export interface TeacherStudent {
  id: number
  first_name: string
  last_name: string
  roll_no: string
  gender: 'Male' | 'Female'
  date_of_birth: string
  academic_year_id: number
  academic_year_title: string
  class_id: number
  class_name: string
  is_active: boolean
  parent_name: string
  parent_phone: string
  parent_email: string
  father?: ParentInfo
  mother?: ParentInfo
}

export interface TeacherClassOverview {
  id: number
  name: string
  academic_year_id: number
  academic_year_title: string
  total_students: number
  active_students: number
  inactive_students: number
}

// Default mock data for design preview (No Admin APIs called)
// TODO: Replace with Teacher-specific backend API calls when backend endpoint is ready
const MOCK_TEACHER_CLASSES_OVERVIEW: TeacherClassOverview[] = [
  { id: 1, name: 'Class 6', academic_year_id: 1, academic_year_title: '2025 - 2026', total_students: 32, active_students: 30, inactive_students: 2 },
  { id: 2, name: 'Class 7', academic_year_id: 1, academic_year_title: '2025 - 2026', total_students: 30, active_students: 29, inactive_students: 1 },
  { id: 3, name: 'Class 8', academic_year_id: 1, academic_year_title: '2025 - 2026', total_students: 34, active_students: 34, inactive_students: 0 },
  { id: 4, name: 'Class 9', academic_year_id: 2, academic_year_title: '2026 - 2027', total_students: 28, active_students: 27, inactive_students: 1 }
]

const MOCK_TEACHER_STUDENTS: TeacherStudent[] = [
  {
    id: 101,
    first_name: 'Aarav',
    last_name: 'Patel',
    roll_no: 'STD-601',
    gender: 'Male',
    date_of_birth: '2014-05-12',
    academic_year_id: 1,
    academic_year_title: '2025 - 2026',
    class_id: 1,
    class_name: 'Class 6',
    is_active: true,
    parent_name: 'Rajesh Patel',
    parent_phone: '9876543210',
    parent_email: 'rajesh.patel@gmail.com',
    father: { name: 'Rajesh Patel', phone_number: '9876543210', email: 'rajesh.patel@gmail.com' },
    mother: { name: 'Sunita Patel', phone_number: '9876543211', email: 'sunita.patel@gmail.com' }
  },
  {
    id: 102,
    first_name: 'Ananya',
    last_name: 'Sharma',
    roll_no: 'STD-602',
    gender: 'Female',
    date_of_birth: '2014-08-22',
    academic_year_id: 1,
    academic_year_title: '2025 - 2026',
    class_id: 1,
    class_name: 'Class 6',
    is_active: true,
    parent_name: 'Vikram Sharma',
    parent_phone: '9876543212',
    parent_email: 'vikram.sharma@gmail.com',
    father: { name: 'Vikram Sharma', phone_number: '9876543212', email: 'vikram.sharma@gmail.com' },
    mother: { name: 'Pooja Sharma', phone_number: '9876543213', email: 'pooja.sharma@gmail.com' }
  },
  {
    id: 103,
    first_name: 'Arjun',
    last_name: 'Singh',
    roll_no: 'STD-603',
    gender: 'Male',
    date_of_birth: '2014-03-15',
    academic_year_id: 1,
    academic_year_title: '2025 - 2026',
    class_id: 1,
    class_name: 'Class 6',
    is_active: false,
    parent_name: 'Harpreet Singh',
    parent_phone: '9876543214',
    parent_email: 'harpreet.singh@gmail.com',
    father: { name: 'Harpreet Singh', phone_number: '9876543214', email: 'harpreet.singh@gmail.com' },
    mother: { name: 'Simran Singh', phone_number: '9876543215', email: 'simran.singh@gmail.com' }
  },
  {
    id: 201,
    first_name: 'Bhavya',
    last_name: 'Reddy',
    roll_no: 'STD-701',
    gender: 'Female',
    date_of_birth: '2013-11-04',
    academic_year_id: 1,
    academic_year_title: '2025 - 2026',
    class_id: 2,
    class_name: 'Class 7',
    is_active: true,
    parent_name: 'Srinivas Reddy',
    parent_phone: '9876543216',
    parent_email: 'srinivas.reddy@gmail.com',
    father: { name: 'Srinivas Reddy', phone_number: '9876543216', email: 'srinivas.reddy@gmail.com' },
    mother: { name: 'Lakshmi Reddy', phone_number: '9876543217', email: 'lakshmi.reddy@gmail.com' }
  },
  {
    id: 301,
    first_name: 'Chetan',
    last_name: 'Kumar',
    roll_no: 'STD-801',
    gender: 'Male',
    date_of_birth: '2012-01-29',
    academic_year_id: 1,
    academic_year_title: '2025 - 2026',
    class_id: 3,
    class_name: 'Class 8',
    is_active: true,
    parent_name: 'Mahesh Kumar',
    parent_phone: '9876543218',
    parent_email: 'mahesh.kumar@gmail.com',
    father: { name: 'Mahesh Kumar', phone_number: '9876543218', email: 'mahesh.kumar@gmail.com' },
    mother: { name: 'Geeta Kumar', phone_number: '9876543219', email: 'geeta.kumar@gmail.com' }
  },
  {
    id: 401,
    first_name: 'Deepika',
    last_name: 'Nair',
    roll_no: 'STD-901',
    gender: 'Female',
    date_of_birth: '2011-06-18',
    academic_year_id: 2,
    academic_year_title: '2026 - 2027',
    class_id: 4,
    class_name: 'Class 9',
    is_active: true,
    parent_name: 'Ramesh Nair',
    parent_phone: '9876543220',
    parent_email: 'ramesh.nair@gmail.com',
    father: { name: 'Ramesh Nair', phone_number: '9876543220', email: 'ramesh.nair@gmail.com' },
    mother: { name: 'Shobha Nair', phone_number: '9876543221', email: 'shobha.nair@gmail.com' }
  }
]

const MOCK_ACADEMIC_YEARS = [
  { id: 'All', title: 'All Academic Years' },
  { id: '1', title: '2025 - 2026' },
  { id: '2', title: '2026 - 2027' }
]

export default function Students() {
  const [classesList] = useState<TeacherClassOverview[]>(MOCK_TEACHER_CLASSES_OVERVIEW)
  const [studentsList] = useState<TeacherStudent[]>(MOCK_TEACHER_STUDENTS)

  // Filters State
  const [searchQuery, setSearchQuery] = useState('')
  const [academicYearFilter, setAcademicYearFilter] = useState('All')
  const [genderFilter, setGenderFilter] = useState('All')
  
  // Selection View State
  const [selectedClass, setSelectedClass] = useState<TeacherClassOverview | null>(null)
  const [viewingStudent, setViewingStudent] = useState<TeacherStudent | null>(null)

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1)
  const studentsPerPage = 7

  // Filtered Students Calculation
  const filteredStudents = studentsList.filter(s => {
    const q = searchQuery.toLowerCase().trim()
    const fullName = `${s.first_name} ${s.last_name}`.toLowerCase()
    const rollNo = s.roll_no.toLowerCase()
    const matchesSearch = !q || fullName.includes(q) || rollNo.includes(q)
    const matchesAY = academicYearFilter === 'All' || String(s.academic_year_id) === String(academicYearFilter)
    const matchesClass = !selectedClass || s.class_id === selectedClass.id
    const matchesGender = genderFilter === 'All' || s.gender === genderFilter
    return matchesSearch && matchesAY && matchesClass && matchesGender
  })

  // Pagination Math
  const totalPages = Math.ceil(filteredStudents.length / studentsPerPage) || 1
  const safeCurrentPage = Math.min(currentPage, totalPages)
  const indexOfLastStudent = safeCurrentPage * studentsPerPage
  const indexOfFirstStudent = indexOfLastStudent - studentsPerPage
  const currentStudents = filteredStudents.slice(indexOfFirstStudent, indexOfLastStudent)

  // Overall Stats
  const displayStudentsList = studentsList.filter(s => {
    const matchesAY = academicYearFilter === 'All' || String(s.academic_year_id) === String(academicYearFilter)
    const matchesClass = !selectedClass || s.class_id === selectedClass.id
    return matchesAY && matchesClass
  })

  const totalStudentsCount = displayStudentsList.length
  const activeStudentsCount = displayStudentsList.filter(s => s.is_active).length
  const inactiveStudentsCount = displayStudentsList.filter(s => !s.is_active).length

  return (
    <div className="manage-users-container">
      {/* 3 KPI Metric Cards (Matching Admin Design) */}
      <div className="stats-cards-container">
        <div className="stat-card total-classes-card">
          <div className="stat-card-left" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div className="stat-card-icon-wrapper primary">
              <Users className="stat-card-icon" />
            </div>
            <div className="stat-card-content">
              <span className="stat-card-title">Total Students</span>
              <span className="stat-card-value">{totalStudentsCount}</span>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon-wrapper success">
            <CalendarCheck className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Active Students</span>
            <span className="stat-card-value">{activeStudentsCount}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon-wrapper danger">
            <UserMinus className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Inactive Students</span>
            <span className="stat-card-value">{inactiveStudentsCount}</span>
          </div>
        </div>
      </div>

      {/* RENDER VIEW HIERARCHY: Level 1 (Classes Overview) vs Level 2 (Student Roster) */}
      {selectedClass ? (
        /* LEVEL 2: STUDENTS ROSTER FOR SELECTED CLASS */
        <div className="inside-table-container">
          <div className="inside-table-header">
            <button className="back-to-classes-btn" onClick={() => { setSelectedClass(null); setCurrentPage(1); }}>
              <ArrowLeft size={16} /> Back to Classes Overview
            </button>

            <div className="inside-header-meta">
              <h2 className="inside-class-name">
                {selectedClass.name} Student Roster
              </h2>
              <div className="inside-badge-group">
                <span className="meta-badge purple">
                  <Calendar size={13} /> {selectedClass.academic_year_title}
                </span>
                <span className="meta-badge green">
                  <Users size={13} /> {filteredStudents.length} Enrolled Students
                </span>
              </div>
            </div>
          </div>

          {/* Search & Gender Filter Toolbar */}
          <div className="academic-actions-bar" style={{ margin: '16px 0 20px', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '280px' }}>
              <div className="search-box-wrapper" style={{ flex: 1, maxWidth: '100%' }}>
                <Search size={18} className="search-icon" />
                <input 
                  type="text" 
                  className="academic-search-input" 
                  placeholder="Search student by name or roll no..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                  style={{ width: '100%' }}
                />
              </div>
            </div>

            <div className="academic-filter-wrapper">
              <Filter size={16} className="filter-icon" />
              <select 
                value={genderFilter}
                onChange={(e) => { setGenderFilter(e.target.value); setCurrentPage(1); }}
                className="academic-filter-select"
              >
                <option value="All">All Genders</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
          </div>

          {/* Students Table */}
          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>Student Name</th>
                  <th style={{ textAlign: 'left' }}>Roll No / ID</th>
                  <th style={{ textAlign: 'left' }}>Gender & DOB</th>
                  <th style={{ textAlign: 'left' }}>Parent Contact</th>
                  <th style={{ textAlign: 'center', width: '100px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {currentStudents.length > 0 ? (
                  currentStudents.map(student => (
                    <tr 
                      key={student.id} 
                      className="clickable-class-row" 
                      onClick={() => setViewingStudent(student)}
                      title="Click to view student details"
                    >
                      <td style={{ textAlign: 'left' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div className="user-avatar-placeholder" style={{ backgroundColor: '#5F3568', color: '#fff', width: '34px', height: '34px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '13.5px' }}>
                            {student.first_name ? student.first_name.charAt(0) : 'S'}
                          </div>
                          <span className="user-name" style={{ fontWeight: 600, color: '#1e293b', fontSize: '14px' }}>
                            {student.first_name} {student.last_name}
                          </span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'left', fontWeight: 600, color: '#475569' }}>
                        {student.roll_no}
                      </td>
                      <td style={{ textAlign: 'left' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span style={{ fontSize: '13.5px', color: '#334155', fontWeight: 500 }}>{student.gender}</span>
                          <span style={{ fontSize: '12px', color: '#64748b' }}>DOB: {student.date_of_birth}</span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'left' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span style={{ fontSize: '13.5px', color: '#1e293b', fontWeight: 600 }}>{student.parent_name}</span>
                          <span style={{ fontSize: '12px', color: '#5F3568', fontWeight: 500 }}>{student.parent_phone}</span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span className={`assignments-status-pill ${student.is_active ? 'active' : 'inactive'}`} style={{
                          padding: '4px 10px',
                          borderRadius: '12px',
                          fontSize: '11.5px',
                          fontWeight: 600,
                          background: student.is_active ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                          color: student.is_active ? '#10b981' : '#ef4444'
                        }}>
                          {student.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '36px', color: '#6b7280' }}>
                      No students found matching your criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {filteredStudents.length > 0 && (
            <div className="users-pagination" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '20px', padding: '12px 16px', background: '#fff', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.06)' }}>
              <div style={{ fontSize: '13.5px', color: '#64748b' }}>
                Showing {indexOfFirstStudent + 1} to {Math.min(indexOfLastStudent, filteredStudents.length)} of {filteredStudents.length} students
              </div>

              {totalPages > 1 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button 
                    disabled={safeCurrentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', background: safeCurrentPage === 1 ? '#f8fafc' : '#ffffff', cursor: safeCurrentPage === 1 ? 'not-allowed' : 'pointer', fontSize: '13px', color: '#475569' }}
                  >
                    <ChevronLeft size={16} />
                    <span>Previous</span>
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNum => (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: pageNum === safeCurrentPage ? '1px solid #5F3568' : '1px solid #e2e8f0',
                        background: pageNum === safeCurrentPage ? '#5F3568' : '#ffffff',
                        color: pageNum === safeCurrentPage ? '#ffffff' : '#475569',
                        fontWeight: pageNum === safeCurrentPage ? 600 : 400,
                        cursor: 'pointer',
                        fontSize: '13px'
                      }}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button 
                    disabled={safeCurrentPage === totalPages}
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', background: safeCurrentPage === totalPages ? '#f8fafc' : '#ffffff', cursor: safeCurrentPage === totalPages ? 'not-allowed' : 'pointer', fontSize: '13px', color: '#475569' }}
                  >
                    <span>Next</span>
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* LEVEL 1: MAIN CLASSES OVERVIEW TABLE */
        <>
          <div className="manage-users-header">
            <div className="manage-users-actions" style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '280px' }}>
                <div className="search-box-wrapper" style={{ flex: 1, maxWidth: '100%' }}>
                  <Search size={18} className="search-icon" />
                  <input 
                    type="text" 
                    className="academic-search-input" 
                    placeholder="Search class by name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ width: '100%' }}
                  />
                </div>
              </div>

              <div className="academic-filter-wrapper">
                <Filter size={16} className="filter-icon" />
                <select 
                  value={academicYearFilter}
                  onChange={(e) => setAcademicYearFilter(e.target.value)}
                  className="academic-filter-select"
                >
                  {MOCK_ACADEMIC_YEARS.map(ay => (
                    <option key={ay.id} value={ay.id}>{ay.title}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>Class Name</th>
                  {academicYearFilter === 'All' && <th style={{ textAlign: 'left' }}>Academic Year</th>}
                  <th style={{ textAlign: 'center' }}>Total Enrolled</th>
                  <th style={{ textAlign: 'center' }}>Active Students</th>
                  <th style={{ textAlign: 'center' }}>Inactive Students</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {classesList.map(cls => (
                  <tr 
                    key={cls.id} 
                    className="clickable-class-row" 
                    onClick={() => { setSelectedClass(cls); setCurrentPage(1); }}
                    title="Click to view student roster"
                  >
                    <td style={{ textAlign: 'left' }}>
                      <div className="user-cell">
                        <span className="user-name class-link-text">{cls.name}</span>
                      </div>
                    </td>
                    {academicYearFilter === 'All' && (
                      <td style={{ textAlign: 'left' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', color: '#475569' }}>
                          <Calendar size={14} style={{ color: '#5F3568' }} />
                          <span>{cls.academic_year_title}</span>
                        </div>
                      </td>
                    )}
                    <td style={{ textAlign: 'center' }}>
                      <span style={{ fontWeight: 600, color: '#1e293b' }}>{cls.total_students} Students</span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{ fontWeight: 600, color: '#10b981' }}>{cls.active_students}</span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{ fontWeight: 600, color: '#ef4444' }}>{cls.inactive_students}</span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button 
                        className="table-search-btn" 
                        style={{ padding: '6px 14px', backgroundColor: '#5F3568', color: '#ffffff', border: 'none', fontWeight: 600, fontSize: '12.5px', borderRadius: '6px', cursor: 'pointer' }}
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedClass(cls)
                          setCurrentPage(1)
                        }}
                      >
                        View Students
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* STUDENT PROFILE VIEW MODAL (Matching Admin ManageStudents Design) */}
      {viewingStudent && (
        <div className="layout-modal-overlay" onClick={() => setViewingStudent(null)}>
          <div className="layout-modal-card teacher-modal-card" onClick={e => e.stopPropagation()} style={{ maxWidth: '750px' }}>
            <div className="layout-modal-header">
              <div className="modal-header-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Users size={20} className="header-icon" style={{ color: '#5F3568' }} />
                <h3 style={{ margin: 0 }}>Student Profile Details</h3>
              </div>
              <button className="layout-modal-close" onClick={() => setViewingStudent(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="layout-modal-body" style={{ maxHeight: '76vh', overflowY: 'auto', padding: '24px' }}>
              <div className="teacher-modal-grid">
                {/* Left Column: Student Information */}
                <div className="teacher-modal-left-col">
                  <h4 className="section-subtitle" style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px', color: '#5F3568', borderBottom: '2px solid #5F3568', paddingBottom: '8px' }}>
                    <User size={16} /> Personal & Academic Info
                  </h4>

                  <div className="view-detail-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px', background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                      <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Full Name:</span>
                      <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '14px' }}>{viewingStudent.first_name} {viewingStudent.last_name}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                      <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Roll / ID No:</span>
                      <span style={{ fontWeight: 700, color: '#5F3568', background: 'rgba(95,53,104,0.1)', padding: '2px 8px', borderRadius: '4px', fontSize: '13px' }}>{viewingStudent.roll_no}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                      <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Gender:</span>
                      <span style={{ textTransform: 'capitalize', fontWeight: 600, color: '#334155', fontSize: '13px' }}>{viewingStudent.gender}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                      <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Date of Birth:</span>
                      <span style={{ fontWeight: 600, color: '#334155', fontSize: '13px' }}>{viewingStudent.date_of_birth || 'N/A'}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                      <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Class:</span>
                      <span style={{ fontWeight: 600, color: '#334155', fontSize: '13px' }}>{viewingStudent.class_name}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                      <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Academic Year:</span>
                      <span style={{ fontWeight: 600, color: '#334155', fontSize: '13px' }}>{viewingStudent.academic_year_title}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#64748b', fontSize: '13px', fontWeight: 500 }}>Account Status:</span>
                      <span className={`status-badge ${viewingStudent.is_active ? 'active' : 'inactive'}`} style={{
                        padding: '3px 10px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: 600,
                        background: viewingStudent.is_active ? '#dcfce7' : '#fee2e2',
                        color: viewingStudent.is_active ? '#15803d' : '#b91c1c'
                      }}>
                        {viewingStudent.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Column: Parent & Guardian Details */}
                <div className="teacher-modal-right-col">
                  <h4 className="section-subtitle" style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px', color: '#5F3568', borderBottom: '2px solid #5F3568', paddingBottom: '8px' }}>
                    <Users size={16} /> Parent & Guardian Information
                  </h4>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {/* Father Info Card */}
                    {viewingStudent.father && viewingStudent.father.name ? (
                      <div style={{ background: '#ffffff', padding: '14px', borderRadius: '8px', border: '1px solid #cbd5e1', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                        <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '14px', marginBottom: '8px' }}>
                          Father: {viewingStudent.father.name}
                        </div>
                        <div style={{ fontSize: '13px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <div><strong>Phone:</strong> {viewingStudent.father.phone_number || 'N/A'}</div>
                          <div><strong>Email:</strong> {viewingStudent.father.email || 'N/A'}</div>
                        </div>
                      </div>
                    ) : null}

                    {/* Mother Info Card */}
                    {viewingStudent.mother && viewingStudent.mother.name ? (
                      <div style={{ background: '#ffffff', padding: '14px', borderRadius: '8px', border: '1px solid #cbd5e1', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                        <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '14px', marginBottom: '8px' }}>
                          Mother: {viewingStudent.mother.name}
                        </div>
                        <div style={{ fontSize: '13px', color: '#475569', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <div><strong>Phone:</strong> {viewingStudent.mother.phone_number || 'N/A'}</div>
                          <div><strong>Email:</strong> {viewingStudent.mother.email || 'N/A'}</div>
                        </div>
                      </div>
                    ) : null}

                    {(!viewingStudent.father || !viewingStudent.father.name) && (!viewingStudent.mother || !viewingStudent.mother.name) && (
                      <div style={{ padding: '24px', textAlign: 'center', background: '#f8fafc', borderRadius: '8px', color: '#94a3b8', fontSize: '13.5px' }}>
                        No parent details recorded for this student.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="layout-modal-footer">
              <button className="modal-cancel-btn" onClick={() => setViewingStudent(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
