import React, { useState } from 'react'
import { Search, Plus, Edit2, Trash2, ChevronLeft, ArrowRight } from 'lucide-react'
import '../../styles/admin/Classes.css'

interface Section {
  id: string
  name: string
  classTeacher: string
  studentCount: number
}

interface Subject {
  id: string
  name: string
  teachers: string[]
}

interface ClassData {
  id: string
  name: string
  sections: Section[]
  subjects: Subject[]
}

const mockClasses: ClassData[] = [
  {
    id: 'CLS-1',
    name: '1st Standard',
    sections: [
      { id: 'SEC-1A', name: 'Section A', classTeacher: 'Jane Smith', studentCount: 30 },
      { id: 'SEC-1B', name: 'Section B', classTeacher: 'Robert Lee', studentCount: 28 },
    ],
    subjects: [
      { id: 'SUB-1', name: 'Mathematics', teachers: ['Jane Smith', 'John Doe'] },
      { id: 'SUB-2', name: 'English', teachers: ['Mary Johnson'] },
      { id: 'SUB-3', name: 'Environmental Science', teachers: ['Robert Lee'] },
    ]
  },
  {
    id: 'CLS-5',
    name: '5th Standard',
    sections: [
      { id: 'SEC-5A', name: 'Section A', classTeacher: 'Alice Brown', studentCount: 35 },
      { id: 'SEC-5B', name: 'Section B', classTeacher: 'Charlie Davis', studentCount: 34 },
      { id: 'SEC-5C', name: 'Section C', classTeacher: 'Eve White', studentCount: 32 },
    ],
    subjects: [
      { id: 'SUB-4', name: 'Advanced Mathematics', teachers: ['Alice Brown'] },
      { id: 'SUB-5', name: 'Science', teachers: ['Charlie Davis', 'Eve White'] },
      { id: 'SUB-6', name: 'Social Studies', teachers: ['Frank Green'] },
    ]
  }
]

export default function ManageClasses() {
  const [selectedClass, setSelectedClass] = useState<ClassData | null>(null)
  const [activeInnerTab, setActiveInnerTab] = useState<'Sections' | 'Subjects'>('Sections')
  const [searchQuery, setSearchQuery] = useState('')

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
  }

  const filteredClasses = mockClasses.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // -------------------------
  // Main Overview View
  // -------------------------
  if (!selectedClass) {
    return (
      <div className="manage-classes-container">
        <div className="manage-classes-header">
          <div className="manage-classes-actions">
            <div className="search-wrapper">
              <Search size={18} className="search-icon" />
              <input 
                type="text" 
                className="search-input" 
                placeholder="Search classes..."
                value={searchQuery}
                onChange={handleSearch}
              />
            </div>
            <button className="primary-action-btn">
              <Plus size={18} />
              <span>Add New Class</span>
            </button>
          </div>
        </div>

        <div className="classes-table-wrapper">
          <table className="classes-table">
            <thead>
              <tr>
                <th>Class Name</th>
                <th>Total Sections</th>
                <th>Total Students</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredClasses.length > 0 ? (
                filteredClasses.map(cls => {
                  const totalStudents = cls.sections.reduce((acc, sec) => acc + sec.studentCount, 0)
                  return (
                    <tr key={cls.id}>
                      <td className="class-name-cell">{cls.name}</td>
                      <td>
                        {cls.sections.map(s => <span key={s.id} className="section-badge">{s.name.replace('Section ', '')}</span>)}
                      </td>
                      <td>{totalStudents}</td>
                      <td>
                        <button 
                          className="action-btn view" 
                          onClick={() => { setSelectedClass(cls); setActiveInnerTab('Sections'); }}
                        >
                          Manage <ArrowRight size={14} />
                        </button>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: '32px', color: '#6b7280' }}>
                    No classes found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  // -------------------------
  // Detail View (Selected Class)
  // -------------------------
  return (
    <div className="manage-classes-container">
      <div className="manage-classes-header">
        <div>
          <button className="back-btn" onClick={() => setSelectedClass(null)} title="Back to Classes">
            <ChevronLeft size={24} />
          </button>
        </div>
        <div className="manage-classes-actions">
          <button className="primary-action-btn">
            <Plus size={18} />
            <span>Add {activeInnerTab.slice(0, -1)}</span>
          </button>
        </div>
      </div>

      <div className="inner-tabs">
        <button 
          className={`inner-tab ${activeInnerTab === 'Sections' ? 'active' : ''}`}
          onClick={() => setActiveInnerTab('Sections')}
        >
          Sections
        </button>
        <button 
          className={`inner-tab ${activeInnerTab === 'Subjects' ? 'active' : ''}`}
          onClick={() => setActiveInnerTab('Subjects')}
        >
          Subjects
        </button>
      </div>

      <div className="classes-table-wrapper">
        <table className="classes-table">
          {activeInnerTab === 'Sections' ? (
            <>
              <thead>
                <tr>
                  <th>Section Name</th>
                  <th>Class Teacher</th>
                  <th>Students</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {selectedClass.sections.map(section => (
                  <tr key={section.id}>
                    <td><span className="section-badge">{section.name}</span></td>
                    <td style={{ fontWeight: 500 }}>{section.classTeacher}</td>
                    <td>{section.studentCount}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="action-btn edit" title="Edit Section"><Edit2 size={16} /></button>
                        <button className="action-btn delete" title="Delete Section"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </>
          ) : (
            <>
              <thead>
                <tr>
                  <th>Subject Name</th>
                  <th>Assigned Teachers</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {selectedClass.subjects.map(subject => (
                  <tr key={subject.id}>
                    <td style={{ fontWeight: 600, color: '#1f2937' }}>{subject.name}</td>
                    <td>
                      {subject.teachers.map((t, i) => (
                        <span key={i} className="subject-badge">{t}</span>
                      ))}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button className="action-btn edit" title="Edit Subject"><Edit2 size={16} /></button>
                        <button className="action-btn delete" title="Delete Subject"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </>
          )}
        </table>
      </div>
    </div>
  )
}
