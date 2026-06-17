import { useState, useRef, useEffect } from 'react';
import { Search, ChevronLeft, Filter } from 'lucide-react';
import '../../styles/teacher/Classes.css';

interface ClassData {
  id: number;
  className: string;
  subject: string;
  section: string;
  sectionShort: string;
  studentsCount: number;
  academicYear: string;
}

interface StudentData {
  id: number;
  rollNo: string;
  name: string;
  gender: 'Male' | 'Female';
  dob: string;
}

const classesData: ClassData[] = [
  { id: 1, className: 'Class 6', subject: 'Mathematics', section: 'Section A', sectionShort: 'A', studentsCount: 32, academicYear: '2025-2026' },
  { id: 2, className: 'Class 7', subject: 'Mathematics', section: 'Section B', sectionShort: 'B', studentsCount: 30, academicYear: '2025-2026' },
  { id: 3, className: 'Class 8', subject: 'Mathematics', section: 'Section A', sectionShort: 'A', studentsCount: 34, academicYear: '2025-2026' },
  { id: 4, className: 'Class 9', subject: 'Mathematics', section: 'Section C', sectionShort: 'C', studentsCount: 28, academicYear: '2025-2026' },
];

const generateStudents = (): StudentData[] => {
  const students: StudentData[] = [];
  const maleNames = ['Aarav Patel', 'Arjun Singh', 'Chetan Kumar', 'Eshan Verma', 'Faizan Ali', 'Gaurav Gupta', 'Hari Jain', 'Ishaan Bose', 'Jai Das', 'Kabir Sen', 'Laksh Shah', 'Manav Rao', 'Naveen Iyer', 'Om Menon', 'Pranav Pillai', 'Rohan Desai'];
  const femaleNames = ['Ananya Sharma', 'Bhavya Reddy', 'Deepika Nair', 'Gauri Joshi', 'Heena Kapoor', 'Isha Mehra', 'Jiya Chopra', 'Kavya Malhotra', 'Leela Bhat', 'Meera Kaur', 'Neha Ahuja', 'Ojasvi Saxena', 'Pooja Tiwari', 'Riya Mishra', 'Sana Agarwal', 'Tara Pandey'];
  
  for (let i = 0; i < 32; i++) {
    const isMale = i % 2 === 0;
    const nameList = isMale ? maleNames : femaleNames;
    const name = nameList[Math.floor(i / 2) % nameList.length];
    
    students.push({
      id: i + 1,
      rollNo: String(i + 1).padStart(2, '0'),
      name: name,
      gender: isMale ? 'Male' : 'Female',
      dob: `${(i % 28) + 1}-${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i % 12]}-2014`
    });
  }
  return students;
};

const studentsData: StudentData[] = generateStudents();

export default function Classes() {
  const [selectedClass, setSelectedClass] = useState<ClassData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Pagination & Filter State
  const [currentPage, setCurrentPage] = useState(1);
  const [filterGender, setFilterGender] = useState<'All' | 'Male' | 'Female'>('All');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setShowFilterDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (selectedClass) {
    const filteredStudents = studentsData.filter(student => {
      const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) || student.rollNo.includes(searchQuery);
      const matchesGender = filterGender === 'All' || student.gender === filterGender;
      return matchesSearch && matchesGender;
    });

    const studentsPerPage = 8;
    const totalPages = Math.ceil(filteredStudents.length / studentsPerPage) || 1;
    const safeCurrentPage = Math.min(currentPage, totalPages);
    
    const indexOfLastStudent = safeCurrentPage * studentsPerPage;
    const indexOfFirstStudent = indexOfLastStudent - studentsPerPage;
    const currentStudents = filteredStudents.slice(indexOfFirstStudent, indexOfLastStudent);

    return (
      <div className="teacher-classes-container">
        <div className="view-students-header">
          <div className="header-top-row">
            <div className="header-title-container">
              <button className="back-button" onClick={() => setSelectedClass(null)}>
                <ChevronLeft size={16} />
                Back
              </button>
              <div className="divider"></div>
              <h2>{selectedClass.className} &ndash; {selectedClass.sectionShort} <span className="dot">&bull;</span> {selectedClass.subject}</h2>
            </div>
            <div className="header-subtitle-container">
              <span className="total-students-subtitle">Total Students: {selectedClass.studentsCount}</span>
              <span className="subtitle-divider">|</span>
              <span className="total-students-subtitle">Academic Year: 2025-26</span>
            </div>
          </div>
        </div>

        <div className="search-and-filter">
          <div className="search-container">
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              placeholder="Search by name or roll no..." 
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="search-input"
            />
          </div>
          <div className="filter-wrapper" ref={filterRef}>
            <button 
              className={`filter-btn ${filterGender !== 'All' ? 'active-filter' : ''}`}
              onClick={() => setShowFilterDropdown(!showFilterDropdown)}
            >
              <Filter size={18} />
            </button>
            {showFilterDropdown && (
              <div className="filter-dropdown">
                <div 
                  className={`filter-option ${filterGender === 'All' ? 'active' : ''}`} 
                  onClick={() => { setFilterGender('All'); setShowFilterDropdown(false); setCurrentPage(1); }}
                >
                  All Students
                </div>
                <div 
                  className={`filter-option ${filterGender === 'Male' ? 'active' : ''}`} 
                  onClick={() => { setFilterGender('Male'); setShowFilterDropdown(false); setCurrentPage(1); }}
                >
                  Boys Only
                </div>
                <div 
                  className={`filter-option ${filterGender === 'Female' ? 'active' : ''}`} 
                  onClick={() => { setFilterGender('Female'); setShowFilterDropdown(false); setCurrentPage(1); }}
                >
                  Girls Only
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Roll No.</th>
                <th>Student Name</th>
                <th>Gender</th>
                <th>Date of Birth</th>
              </tr>
            </thead>
            <tbody>
              {currentStudents.map((student) => (
                <tr key={student.id}>
                  <td>{student.rollNo}</td>
                  <td className="student-name">{student.name}</td>
                  <td>
                    <span className={`gender-pill ${student.gender.toLowerCase()}`}>
                      {student.gender}
                    </span>
                  </td>
                  <td className="dob-cell">{student.dob}</td>
                </tr>
              ))}
              {currentStudents.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: '30px', color: '#888' }}>
                    No students found matching the criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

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
    );
  }

  return (
    <div className="teacher-classes-container">
      <div className="table-container list-view-table">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Class</th>
              <th>Subject</th>
              <th>Section</th>
              <th>Academic Year</th>
              <th>Total Students</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {classesData.map((cls) => (
              <tr key={cls.id}>
                <td className="fw-600">{cls.className}</td>
                <td>{cls.subject}</td>
                <td>
                  <span className="section-pill">{cls.section}</span>
                </td>
                <td className="text-gray">{cls.academicYear}</td>
                <td className="text-gray">{cls.studentsCount}</td>
                <td>
                  <button 
                    className="view-btn"
                    onClick={() => {
                      setSelectedClass(cls);
                      setSearchQuery('');
                      setFilterGender('All');
                      setCurrentPage(1);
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
    </div>
  );
}
