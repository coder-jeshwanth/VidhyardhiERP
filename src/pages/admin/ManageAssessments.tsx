import React, { useState } from 'react'
import { Calendar, Plus, Save, Search } from 'lucide-react'
import '../../styles/admin/Assessments.css'

// Mock Data
const assessmentDefinitions = [
  {
    id: 'A1',
    name: 'Term 1 Midterms',
    startDate: '2026-09-15',
    endDate: '2026-09-25',
    status: 'completed',
    classes: ['1st Standard', '5th Standard', '8th Standard', '10th Standard']
  },
  {
    id: 'A2',
    name: 'Unit Test 2',
    startDate: '2026-11-10',
    endDate: '2026-11-15',
    status: 'ongoing',
    classes: ['5th Standard', '8th Standard']
  },
  {
    id: 'A3',
    name: 'Final Exams',
    startDate: '2027-03-01',
    endDate: '2027-03-15',
    status: 'upcoming',
    classes: ['1st Standard', '5th Standard', '8th Standard', '10th Standard']
  }
]

const subjectsList = ['Mathematics', 'Science', 'English', 'Social Studies']

const mockMarksData = [
  { id: 'S1', roll: '101', name: 'Arjun Kumar', marks: { 'Mathematics': 85, 'Science': 92, 'English': 78, 'Social Studies': 88 } },
  { id: 'S2', roll: '102', name: 'Priya Sharma', marks: { 'Mathematics': 42, 'Science': 55, 'English': 81, 'Social Studies': 70 } },
  { id: 'S3', roll: '103', name: 'Rohan Desai', marks: { 'Mathematics': 95, 'Science': 89, 'English': 90, 'Social Studies': 92 } },
]

export default function ManageAssessments() {
  const [activeTab, setActiveTab] = useState<'definitions' | 'marks'>('definitions')
  
  // Marks Filter State
  const [selectedAssessment, setSelectedAssessment] = useState('Term 1 Midterms')
  const [selectedClass, setSelectedClass] = useState('5th Standard')
  const [selectedSection, setSelectedSection] = useState('Section A')
  const [isDataLoaded, setIsDataLoaded] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)

  const handleLoadData = () => {
    setIsDataLoaded(true)
  }

  // Passing threshold
  const PASS_MARK = 50

  return (
    <div className="manage-assessments-container">
      <div className="manage-assessments-header">
        {activeTab === 'definitions' && (
          <button className="primary-action-btn">
            <Plus size={18} />
            <span>New Assessment</span>
          </button>
        )}
      </div>

      <div className="assessments-tabs">
        <button 
          className={`assessments-tab ${activeTab === 'definitions' ? 'active' : ''}`}
          onClick={() => setActiveTab('definitions')}
        >
          Assessment Definitions
        </button>
        <button 
          className={`assessments-tab ${activeTab === 'marks' ? 'active' : ''}`}
          onClick={() => { setActiveTab('marks'); setIsDataLoaded(false); }}
        >
          Marks Entry
        </button>
      </div>

      {activeTab === 'definitions' ? (
        <div className="assessments-grid">
          {assessmentDefinitions.map(assessment => (
            <div key={assessment.id} className="assessment-card">
              <div className="assessment-card-header">
                <h3 className="assessment-name">{assessment.name}</h3>
                <span className={`assessment-status ${assessment.status}`}>
                  {assessment.status}
                </span>
              </div>
              
              <div className="assessment-details">
                <div className="detail-row">
                  <Calendar size={14} />
                  <span>{new Date(assessment.startDate).toLocaleDateString()} - {new Date(assessment.endDate).toLocaleDateString()}</span>
                </div>
                <div style={{ marginTop: '8px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280' }}>APPLICABLE CLASSES:</span>
                  <div className="assessment-classes">
                    {assessment.classes.map(cls => (
                      <span key={cls} className="class-pill">{cls}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="filters-bar">
            <div className="filter-group">
              <span className="filter-label">Assessment</span>
              <select 
                className="filter-select"
                value={selectedAssessment}
                onChange={e => setSelectedAssessment(e.target.value)}
              >
                {assessmentDefinitions.map(a => (
                  <option key={a.id} value={a.name}>{a.name}</option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <span className="filter-label">Class</span>
              <select 
                className="filter-select"
                value={selectedClass}
                onChange={e => setSelectedClass(e.target.value)}
              >
                <option>1st Standard</option>
                <option>5th Standard</option>
                <option>8th Standard</option>
              </select>
            </div>
            <div className="filter-group">
              <span className="filter-label">Section</span>
              <select 
                className="filter-select"
                value={selectedSection}
                onChange={e => setSelectedSection(e.target.value)}
              >
                <option>Section A</option>
                <option>Section B</option>
              </select>
            </div>
            <button className="load-btn" onClick={handleLoadData}>
              Load Students
            </button>
          </div>

          {isDataLoaded && (
            <div className="marks-table-wrapper">
              <div style={{ padding: '16px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="search-wrapper" style={{ position: 'relative', width: '250px' }}>
                  <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input 
                    type="text" 
                    placeholder="Search student..." 
                    style={{ width: '100%', padding: '8px 12px 8px 36px', borderRadius: '8px', border: '1px solid #e5e7eb', outline: 'none' }}
                  />
                </div>
                
                <div className="edit-toggle-wrapper">
                  <span className="toggle-label">Edit Marks</span>
                  <label className="switch">
                    <input type="checkbox" checked={isEditMode} onChange={() => setIsEditMode(!isEditMode)} />
                    <span className="slider"></span>
                  </label>
                  {isEditMode && (
                    <button className="primary-action-btn" style={{ marginLeft: '12px', padding: '6px 12px' }} onClick={() => setIsEditMode(false)}>
                      <Save size={16} /> Save Changes
                    </button>
                  )}
                </div>
              </div>

              <table className="marks-table">
                <thead>
                  <tr>
                    <th style={{ width: '80px' }}>Roll No</th>
                    <th>Student Name</th>
                    {subjectsList.map(sub => (
                      <th key={sub} className="subject-header">{sub} (100)</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {mockMarksData.map(student => (
                    <tr key={student.id}>
                      <td style={{ fontWeight: 500 }}>{student.roll}</td>
                      <td style={{ fontWeight: 600 }}>{student.name}</td>
                      {subjectsList.map(sub => {
                        const mark = student.marks[sub as keyof typeof student.marks]
                        const isFail = mark < PASS_MARK
                        
                        return (
                          <td key={sub} style={{ textAlign: 'center' }}>
                            {isEditMode ? (
                              <input 
                                type="number" 
                                className={`marks-input ${isFail ? 'fail' : ''}`} 
                                defaultValue={mark} 
                                min="0" 
                                max="100" 
                              />
                            ) : (
                              <span className={`marks-display ${isFail ? 'fail' : ''}`}>
                                {mark}
                              </span>
                            )}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  )
}
