import { useState } from 'react'
import { 
  Search, 
  BookOpen, 
  Layers, 
  Calendar,
  Users,
  Filter,
  UserCheck,
  ArrowLeft,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'

import '../../styles/admin/ManageUsers.css'
import '../../styles/admin/Classes.css'

export interface ClassSubjectDetail {
  id: number
  subject_name: string
  teacher_name?: string | null
}

export interface TeacherClassData {
  id: number
  name: string
  academic_year_id: number
  academic_year_title: string
  class_teacher: string
  subjects: string[]
  studentCount: number
  subjectDetails: ClassSubjectDetail[]
}

// Default mock data for design preview (No Admin APIs called)
// TODO: Replace with Teacher-specific backend API calls when backend endpoint is ready
const MOCK_TEACHER_CLASSES: TeacherClassData[] = [
  {
    id: 1,
    name: 'Class 6',
    academic_year_id: 1,
    academic_year_title: '2025 - 2026',
    class_teacher: 'Nikil R',
    subjects: ['Mathematics', 'Science', 'English', 'Kannada'],
    studentCount: 32,
    subjectDetails: [
      { id: 101, subject_name: 'Mathematics', teacher_name: 'Nikil R' },
      { id: 102, subject_name: 'Science', teacher_name: 'Sunita Sharma' },
      { id: 103, subject_name: 'English', teacher_name: 'Rahul V' },
      { id: 104, subject_name: 'Kannada', teacher_name: 'Anand Kumar' }
    ]
  },
  {
    id: 2,
    name: 'Class 7',
    academic_year_id: 1,
    academic_year_title: '2025 - 2026',
    class_teacher: 'Sunita Sharma',
    subjects: ['Mathematics', 'Social Studies', 'Telugu', 'Hindi'],
    studentCount: 30,
    subjectDetails: [
      { id: 201, subject_name: 'Mathematics', teacher_name: 'Nikil R' },
      { id: 202, subject_name: 'Social Studies', teacher_name: 'Priya Reddy' },
      { id: 203, subject_name: 'Telugu', teacher_name: 'Venkatesh Rao' },
      { id: 204, subject_name: 'Hindi', teacher_name: 'Meena Kumari' }
    ]
  },
  {
    id: 3,
    name: 'Class 8',
    academic_year_id: 1,
    academic_year_title: '2025 - 2026',
    class_teacher: 'Priya Reddy',
    subjects: ['Physics', 'Chemistry', 'Mathematics', 'Computer Science'],
    studentCount: 34,
    subjectDetails: [
      { id: 301, subject_name: 'Physics', teacher_name: 'Priya Reddy' },
      { id: 302, subject_name: 'Chemistry', teacher_name: 'Sunita Sharma' },
      { id: 303, subject_name: 'Mathematics', teacher_name: 'Nikil R' },
      { id: 304, subject_name: 'Computer Science', teacher_name: 'Amit Patel' }
    ]
  },
  {
    id: 4,
    name: 'Class 9',
    academic_year_id: 2,
    academic_year_title: '2026 - 2027',
    class_teacher: 'Rahul V',
    subjects: ['Mathematics', 'Biology', 'English', 'History'],
    studentCount: 28,
    subjectDetails: [
      { id: 401, subject_name: 'Mathematics', teacher_name: 'Nikil R' },
      { id: 402, subject_name: 'Biology', teacher_name: 'Dr. Ramesh' },
      { id: 403, subject_name: 'English', teacher_name: 'Rahul V' },
      { id: 404, subject_name: 'History', teacher_name: 'Kavita Roy' }
    ]
  }
]

const MOCK_ACADEMIC_YEARS = [
  { id: 'All', title: 'All Academic Years' },
  { id: '1', title: '2025 - 2026' },
  { id: '2', title: '2026 - 2027' }
]

export default function Classes() {
  const [classesList] = useState<TeacherClassData[]>(MOCK_TEACHER_CLASSES)
  const [searchQuery, setSearchQuery] = useState('')
  const [academicYearFilter, setAcademicYearFilter] = useState('All')
  
  // Level 2: Selected Class Detail View State
  const [selectedClassDetail, setSelectedClassDetail] = useState<TeacherClassData | null>(null)
  const [subjectSearchQuery, setSubjectSearchQuery] = useState('')
  const [currentSubjectPage, setCurrentSubjectPage] = useState(1)

  // Filtered List based on Search & Academic Year Dropdown
  const filteredClasses = classesList.filter(c => {
    const q = searchQuery.toLowerCase().trim()
    const matchesSearch = c.name.toLowerCase().includes(q) || c.class_teacher.toLowerCase().includes(q)
    const matchesAY = academicYearFilter === 'All' || String(c.academic_year_id) === String(academicYearFilter)
    return matchesSearch && matchesAY
  })

  // Filtered Class Subjects for the selected class detail view
  const classSubjectDetails = selectedClassDetail ? selectedClassDetail.subjectDetails : []
  const filteredClassSubjects = classSubjectDetails.filter(sub => {
    const q = subjectSearchQuery.toLowerCase().trim()
    const subName = (sub.subject_name || '').toLowerCase()
    const tName = (sub.teacher_name || '').toLowerCase()
    return !q || subName.includes(q) || tName.includes(q)
  })

  const subjectsPerPage = 7
  const totalSubjectPages = Math.ceil(filteredClassSubjects.length / subjectsPerPage) || 1
  const safeCurrentSubjectPage = Math.min(currentSubjectPage, totalSubjectPages)
  const indexOfLastSubject = safeCurrentSubjectPage * subjectsPerPage
  const indexOfFirstSubject = indexOfLastSubject - subjectsPerPage
  const currentClassSubjects = filteredClassSubjects.slice(indexOfFirstSubject, indexOfLastSubject)

  const classesForSelectedAY = classesList.filter(c => 
    academicYearFilter === 'All' || String(c.academic_year_id) === String(academicYearFilter)
  )

  const totalClasses = classesForSelectedAY.length
  const totalSubjects = Array.from(new Set(classesForSelectedAY.flatMap(cls => cls.subjects || []))).length
  const totalStudents = classesForSelectedAY.reduce((acc, cls) => acc + cls.studentCount, 0)

  return (
    <div className="manage-users-container">
      {/* 3 KPI Metric Cards (Matching Admin Design) */}
      <div className="stats-cards-container">
        <div className="stat-card total-classes-card">
          <div className="stat-card-left" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div className="stat-card-icon-wrapper primary">
              <Layers className="stat-card-icon" />
            </div>
            <div className="stat-card-content">
              <span className="stat-card-title">Total Classes</span>
              <span className="stat-card-value">{totalClasses}</span>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon-wrapper success">
            <BookOpen className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Total Subjects</span>
            <span className="stat-card-value">{totalSubjects}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon-wrapper danger">
            <Users className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Total Number of Students</span>
            <span className="stat-card-value">{totalStudents}</span>
          </div>
        </div>
      </div>

      {/* RENDER VIEW HIERARCHY: Level 1 (Classes Table) -> Level 2 (Subjects Table) */}
      {selectedClassDetail ? (
        /* LEVEL 2: SUBJECTS LIST FOR SELECTED CLASS */
        <div className="inside-table-container">
          <div className="inside-table-header">
            <button className="back-to-classes-btn" onClick={() => { setSelectedClassDetail(null); setCurrentSubjectPage(1); }}>
              <ArrowLeft size={16} /> Back to Classes
            </button>

            <div className="inside-header-meta">
              <h2 className="inside-class-name">
                {selectedClassDetail.name} Subjects
              </h2>
              <div className="inside-badge-group">
                <span className="meta-badge purple">
                  <Calendar size={13} /> {selectedClassDetail.academic_year_title || '2025 - 2026'}
                </span>
                <span className="meta-badge purple">
                  <UserCheck size={13} /> Class Teacher: {selectedClassDetail.class_teacher || 'Unassigned'}
                </span>
                <span className="meta-badge green">
                  <BookOpen size={13} /> {classSubjectDetails.length} Total Subjects
                </span>
              </div>
            </div>
          </div>

          <div className="inside-table-toolbar">
            <div className="search-wrapper">
              <Search size={18} className="search-icon" />
              <input 
                type="text" 
                className="search-input" 
                placeholder="Search subject or assigned teacher..."
                value={subjectSearchQuery}
                onChange={(e) => { setSubjectSearchQuery(e.target.value); setCurrentSubjectPage(1); }}
              />
            </div>
          </div>

          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>Subject Name</th>
                  <th style={{ textAlign: 'left' }}>Assigned Teacher</th>
                </tr>
              </thead>
              <tbody>
                {currentClassSubjects.length > 0 ? (
                  currentClassSubjects.map((sub, idx) => (
                    <tr key={sub.id || idx}>
                      <td style={{ textAlign: 'left' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div className="user-avatar-placeholder" style={{ backgroundColor: '#5F3568', color: '#fff', width: '34px', height: '34px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '13.5px' }}>
                            {sub.subject_name ? sub.subject_name.charAt(0) : 'S'}
                          </div>
                          <span className="user-name" style={{ fontWeight: 600, color: '#1e293b', fontSize: '14px' }}>
                            {sub.subject_name}
                          </span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'left' }}>
                        {sub.teacher_name ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'rgba(95, 53, 104, 0.1)', color: '#5F3568', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '12px' }}>
                              {sub.teacher_name.charAt(0)}
                            </div>
                            <span style={{ fontWeight: 600, color: '#5F3568', fontSize: '13.5px' }}>
                              {sub.teacher_name}
                            </span>
                          </div>
                        ) : (
                          <span style={{ color: '#94a3b8', fontStyle: 'italic', fontSize: '13px' }}>
                            Unassigned
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={2} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                      No subjects mapped for {selectedClassDetail.name}.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {filteredClassSubjects.length > 0 && (
            <div className="users-pagination" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '20px', padding: '12px 16px', background: '#fff', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.06)' }}>
              <div style={{ fontSize: '13.5px', color: '#64748b' }}>
                Showing {indexOfFirstSubject + 1} to {Math.min(indexOfLastSubject, filteredClassSubjects.length)} of {filteredClassSubjects.length} subjects
              </div>

              {totalSubjectPages > 1 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button 
                    disabled={safeCurrentSubjectPage === 1}
                    onClick={() => setCurrentSubjectPage(prev => Math.max(prev - 1, 1))}
                    style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', background: safeCurrentSubjectPage === 1 ? '#f8fafc' : '#ffffff', cursor: safeCurrentSubjectPage === 1 ? 'not-allowed' : 'pointer', fontSize: '13px', color: '#475569' }}
                  >
                    <ChevronLeft size={16} />
                    <span>Previous</span>
                  </button>

                  {Array.from({ length: totalSubjectPages }, (_, i) => i + 1).map(pageNum => (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentSubjectPage(pageNum)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: pageNum === safeCurrentSubjectPage ? '1px solid #5F3568' : '1px solid #e2e8f0',
                        background: pageNum === safeCurrentSubjectPage ? '#5F3568' : '#ffffff',
                        color: pageNum === safeCurrentSubjectPage ? '#ffffff' : '#475569',
                        fontWeight: pageNum === safeCurrentSubjectPage ? 600 : 400,
                        cursor: 'pointer',
                        fontSize: '13px'
                      }}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button 
                    disabled={safeCurrentSubjectPage === totalSubjectPages}
                    onClick={() => setCurrentSubjectPage(prev => Math.min(prev + 1, totalSubjectPages))}
                    style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', background: safeCurrentSubjectPage === totalSubjectPages ? '#f8fafc' : '#ffffff', cursor: safeCurrentSubjectPage === totalSubjectPages ? 'not-allowed' : 'pointer', fontSize: '13px', color: '#475569' }}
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
        /* LEVEL 1: MAIN CLASSES TABLE (Matching Admin Design) */
        <>
          <div className="manage-users-header">
            <div className="manage-users-actions" style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '280px' }}>
                <div className="search-box-wrapper" style={{ flex: 1, maxWidth: '100%' }}>
                  <Search size={18} className="search-icon" />
                  <input 
                    type="text" 
                    className="academic-search-input" 
                    placeholder="Search classes by name or teacher..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ width: '100%' }}
                  />
                </div>
                <button type="button" className="table-search-btn" style={{ padding: '9px 18px', backgroundColor: '#5F3568', color: '#ffffff', border: 'none', fontWeight: 600, fontSize: '13.5px', cursor: 'pointer', whiteSpace: 'nowrap', borderRadius: '8px' }}>
                  Search
                </button>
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
                  <th>Class Name</th>
                  {academicYearFilter === 'All' && <th>Academic Year</th>}
                  <th>Class Teacher</th>
                  <th>Subjects Config</th>
                  <th>Total Students</th>
                </tr>
              </thead>
              <tbody>
                {filteredClasses.length > 0 ? (
                  filteredClasses.map(cls => (
                    <tr 
                      key={cls.id} 
                      className="clickable-class-row" 
                      onClick={() => { setSelectedClassDetail(cls); setCurrentSubjectPage(1); }}
                      title="Click to view class subjects"
                    >
                      <td>
                        <div className="user-cell">
                          <span className="user-name class-link-text">{cls.name}</span>
                        </div>
                      </td>
                      {academicYearFilter === 'All' && (
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', color: '#475569' }}>
                            <Calendar size={14} style={{ color: '#5F3568' }} />
                            <span>{cls.academic_year_title || '2025 - 2026'}</span>
                          </div>
                        </td>
                      )}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', color: '#4b5563' }}>
                          <UserCheck size={14} style={{ color: '#5F3568' }} />
                          <span>{cls.class_teacher || 'Unassigned'}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                          {cls.subjects.slice(0, 3).map(s => (
                            <span key={s} className="subject-pill-tag">{s}</span>
                          ))}
                          {cls.subjects.length > 3 && (
                            <span className="subject-pill-tag more">+{cls.subjects.length - 3}</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="total-students-cell">
                          <Users size={14} style={{ color: '#059669' }} />
                          <span>{cls.studentCount} Students</span>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={academicYearFilter === 'All' ? 5 : 4} style={{ textAlign: 'center', padding: '36px', color: '#6b7280' }}>
                      No classes found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
