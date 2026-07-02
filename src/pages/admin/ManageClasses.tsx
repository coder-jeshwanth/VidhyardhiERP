import React, { useState } from 'react'
import { Search, Plus, Edit2, Trash2, X, AlertTriangle, BookOpen, Layers, Users } from 'lucide-react'
import '../../styles/admin/ManageUsers.css'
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
  const [classes, setClasses] = useState<ClassData[]>(mockClasses)
  const [searchQuery, setSearchQuery] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingClass, setEditingClass] = useState<ClassData | null>(null)
  const [deletingClass, setDeletingClass] = useState<ClassData | null>(null)

  // Form State
  const [className, setClassName] = useState('')
  const [sections, setSections] = useState<Section[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
  }

  const handleEditClick = (cls: ClassData) => {
    setEditingClass(cls)
    setClassName(cls.name)
    setSections([...cls.sections])
    setSubjects([...cls.subjects])
    setShowModal(true)
  }

  const handleDeleteClick = (cls: ClassData) => {
    setDeletingClass(cls)
  }

  const confirmDelete = () => {
    if (deletingClass) {
      setClasses(classes.filter(c => c.id !== deletingClass.id))
      setDeletingClass(null)
    }
  }

  const handleSaveClass = () => {
    if (editingClass) {
      const updatedClasses = classes.map(c => {
        if (c.id === editingClass.id) {
          return {
            ...c,
            name: className,
            sections: sections,
            subjects: subjects
          }
        }
        return c
      })
      setClasses(updatedClasses)
    } else {
      const newClass: ClassData = {
        id: `CLS-${classes.length + 10}`,
        name: className || 'New Class',
        sections: sections,
        subjects: subjects
      }
      setClasses([...classes, newClass])
    }
    closeModal()
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingClass(null)
    setClassName('')
    setSections([])
    setSubjects([])
  }

  // Dynamic Array Updates
  const updateSection = (id: string, field: keyof Section, value: any) => {
    setSections(sections.map(s => s.id === id ? { ...s, [field]: value } : s))
  }
  const removeSection = (id: string) => {
    setSections(sections.filter(s => s.id !== id))
  }
  const addSection = () => {
    setSections([...sections, { id: `sec-new-${Date.now()}`, name: '', classTeacher: '', studentCount: 0 }])
  }

  const updateSubject = (id: string, field: keyof Subject, value: any) => {
    setSubjects(subjects.map(s => s.id === id ? { ...s, [field]: value } : s))
  }
  const removeSubject = (id: string) => {
    setSubjects(subjects.filter(s => s.id !== id))
  }
  const addSubject = () => {
    setSubjects([...subjects, { id: `sub-new-${Date.now()}`, name: '', teachers: [] }])
  }

  const filteredClasses = classes.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const totalClasses = classes.length
  const totalSections = classes.reduce((acc, cls) => acc + cls.sections.length, 0)
  const totalSubjects = classes.reduce((acc, cls) => acc + cls.subjects.length, 0)

  return (
    <div className="manage-users-container">
      {/* Professional Stats Cards */}
      <div className="stats-cards-container">
        <div className="stat-card">
          <div className="stat-card-icon-wrapper primary">
            <Layers className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Total Classes</span>
            <span className="stat-card-value">{totalClasses}</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon-wrapper success">
            <Users className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Total Sections</span>
            <span className="stat-card-value">{totalSections}</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon-wrapper danger">
            <BookOpen className="stat-card-icon" />
          </div>
          <div className="stat-card-content">
            <span className="stat-card-title">Total Subjects</span>
            <span className="stat-card-value">{totalSubjects}</span>
          </div>
        </div>
      </div>

      <div className="manage-users-header">
        <div className="manage-users-actions">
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
          <button className="add-user-btn" onClick={() => { setEditingClass(null); setShowModal(true); }}>
            <Plus size={18} />
            <span>Add New Class</span>
          </button>
        </div>
      </div>

      <div className="users-table-wrapper">
        <table className="users-table">
          <thead>
            <tr>
              <th>Class Name</th>
              <th>Sections</th>
              <th>Subjects</th>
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
                    <td>
                      <div className="user-cell">
                        <span className="user-name" style={{ fontSize: '15px' }}>{cls.name}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {cls.sections.map(s => (
                          <span key={s.id} className="status-badge active" style={{ padding: '4px 8px', fontSize: '12px' }}>
                            {s.name.replace('Section ', '')}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {cls.subjects.slice(0, 3).map(s => (
                          <span key={s.id} className="status-badge inactive" style={{ padding: '4px 8px', fontSize: '12px' }}>
                            {s.name}
                          </span>
                        ))}
                        {cls.subjects.length > 3 && (
                          <span className="status-badge" style={{ padding: '4px 8px', fontSize: '12px', backgroundColor: '#f1f5f9', color: '#64748b' }}>
                            +{cls.subjects.length - 3}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span style={{ fontWeight: 600, color: '#475569' }}>{totalStudents}</span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button className="action-btn edit" title="Edit Class" onClick={() => handleEditClick(cls)}><Edit2 size={16} /></button>
                        <button className="action-btn delete" title="Delete Class" onClick={() => handleDeleteClick(cls)}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                )
              })
            ) : (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '32px', color: '#6b7280' }}>
                  No classes found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div className="layout-modal-overlay" onClick={closeModal}>
          <div className="layout-modal-card student-modal-card" style={{ maxWidth: '900px' }} onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header">
              <h3>{editingClass ? 'Edit Class & Subjects' : 'Add New Class'}</h3>
              <button className="layout-modal-close" onClick={closeModal}>
                <X size={18} />
              </button>
            </div>
            <div className="layout-modal-body" style={{ maxHeight: '75vh', overflowY: 'auto' }}>
              <div className="user-form-grid">
                
                <div className="form-section-title" style={{ marginTop: 0 }}>Class Details</div>
                <div className="modal-form-group form-group-full">
                  <label>Class Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. 5th Standard"
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                  />
                </div>

                {/* SECTIONS MANAGEMENT */}
                <div className="form-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Sections</span>
                  <button type="button" onClick={addSection} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontWeight: 600 }}>
                    <Plus size={14} /> Add Section
                  </button>
                </div>
                
                {sections.length === 0 && (
                  <div className="form-group-full" style={{ textAlign: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px', color: '#64748b', fontSize: '14px' }}>
                    No sections added yet. Click "Add Section" to create one.
                  </div>
                )}
                
                {sections.map((section, index) => (
                  <div key={section.id} className="form-group-full" style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', backgroundColor: '#f8fafc', padding: '16px', borderRadius: '8px', marginBottom: '8px' }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px', display: 'block' }}>Section Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Section A"
                        value={section.name}
                        onChange={(e) => updateSection(section.id, 'name', e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: '6px' }}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px', display: 'block' }}>Class Teacher</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Jane Smith"
                        value={section.classTeacher}
                        onChange={(e) => updateSection(section.id, 'classTeacher', e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: '6px' }}
                      />
                    </div>
                    <button 
                      type="button" 
                      onClick={() => removeSection(section.id)}
                      style={{ marginTop: '24px', padding: '8px', background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                      title="Remove Section"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}

                {/* SUBJECTS MANAGEMENT */}
                <div className="form-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px' }}>
                  <span>Subjects</span>
                  <button type="button" onClick={addSubject} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontWeight: 600 }}>
                    <Plus size={14} /> Add Subject
                  </button>
                </div>

                {subjects.length === 0 && (
                  <div className="form-group-full" style={{ textAlign: 'center', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px', color: '#64748b', fontSize: '14px' }}>
                    No subjects added yet. Click "Add Subject" to create one.
                  </div>
                )}

                {subjects.map((subject, index) => (
                  <div key={subject.id} className="form-group-full" style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', backgroundColor: '#f8fafc', padding: '16px', borderRadius: '8px', marginBottom: '8px' }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px', display: 'block' }}>Subject Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Mathematics"
                        value={subject.name}
                        onChange={(e) => updateSubject(subject.id, 'name', e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: '6px' }}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px', display: 'block' }}>Assigned Teachers (comma separated)</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Jane Smith, John Doe"
                        value={subject.teachers.join(', ')}
                        onChange={(e) => updateSubject(subject.id, 'teachers', e.target.value.split(',').map(t => t.trim()))}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: '6px' }}
                      />
                    </div>
                    <button 
                      type="button" 
                      onClick={() => removeSubject(subject.id)}
                      style={{ marginTop: '24px', padding: '8px', background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                      title="Remove Subject"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}

              </div>
            </div>
            <div className="layout-modal-footer">
              <button className="modal-cancel-btn" onClick={closeModal}>Cancel</button>
              <button className="modal-submit-btn" onClick={handleSaveClass}>
                {editingClass ? 'Save Changes' : 'Create Class'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingClass && (
        <div className="layout-modal-overlay" onClick={() => setDeletingClass(null)}>
          <div className="layout-modal-card" style={{ maxWidth: '400px', textAlign: 'center', padding: '32px' }} onClick={e => e.stopPropagation()}>
            <div style={{ margin: '0 auto 20px', width: '60px', height: '60px', backgroundColor: '#fee2e2', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444' }}>
              <AlertTriangle size={28} />
            </div>
            <h3 style={{ fontSize: '20px', marginBottom: '12px', color: '#1e293b' }}>Delete Class?</h3>
            <p style={{ color: '#64748b', marginBottom: '24px', lineHeight: '1.5', fontSize: '14px' }}>
              Are you sure you want to delete <strong>{deletingClass.name}</strong>? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button className="modal-cancel-btn" onClick={() => setDeletingClass(null)} style={{ flex: 1, padding: '10px 0' }}>Cancel</button>
              <button className="modal-submit-btn" onClick={confirmDelete} style={{ flex: 1, padding: '10px 0', backgroundColor: '#ef4444', borderColor: '#ef4444' }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
