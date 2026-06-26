import React, { useState } from 'react'
import { BookOpen } from 'lucide-react'
import '../../styles/admin/Assignments.css'

const mockAssignments = [
  { id: 1, title: 'Algebra Equations Practice', class: '5th Standard', section: 'Section A', subject: 'Mathematics', teacher: 'Jane Smith', dueDate: '2026-06-30', totalStudents: 30, submitted: 25, graded: 20 },
  { id: 2, title: 'Photosynthesis Essay', class: '5th Standard', section: 'Section A', subject: 'Science', teacher: 'Robert Lee', dueDate: '2026-06-28', totalStudents: 30, submitted: 30, graded: 30 },
  { id: 3, title: 'History Chapter 4 Q&A', class: '8th Standard', section: 'Section B', subject: 'Social Studies', teacher: 'Alice Brown', dueDate: '2026-07-02', totalStudents: 28, submitted: 10, graded: 0 },
]

export default function ManageAssignments() {
  const [selectedClass, setSelectedClass] = useState('All')
  const [selectedSubject, setSelectedSubject] = useState('All')

  const filteredAssignments = mockAssignments.filter(a => {
    const classMatch = selectedClass === 'All' || a.class === selectedClass
    const subjectMatch = selectedSubject === 'All' || a.subject === selectedSubject
    return classMatch && subjectMatch
  })

  return (
    <div className="manage-assignments-container">
      <div className="manage-assignments-header">
      </div>

      <div className="filters-bar">
        <div className="filter-group">
          <span className="filter-label">Class</span>
          <select className="filter-select" value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
            <option value="All">All Classes</option>
            <option value="5th Standard">5th Standard</option>
            <option value="8th Standard">8th Standard</option>
          </select>
        </div>
        <div className="filter-group">
          <span className="filter-label">Subject</span>
          <select className="filter-select" value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
            <option value="All">All Subjects</option>
            <option value="Mathematics">Mathematics</option>
            <option value="Science">Science</option>
            <option value="Social Studies">Social Studies</option>
          </select>
        </div>
      </div>

      <div className="assignments-table-wrapper">
        <table className="assignments-table">
          <thead>
            <tr>
              <th>Assignment Details</th>
              <th>Class & Subject</th>
              <th>Teacher</th>
              <th>Due Date</th>
              <th style={{ width: '200px' }}>Submissions</th>
              <th style={{ width: '200px' }}>Grading</th>
            </tr>
          </thead>
          <tbody>
            {filteredAssignments.length > 0 ? (
              filteredAssignments.map(assignment => {
                const subPercent = Math.round((assignment.submitted / assignment.totalStudents) * 100)
                const gradPercent = assignment.submitted === 0 ? 0 : Math.round((assignment.graded / assignment.submitted) * 100)
                
                return (
                  <tr key={assignment.id}>
                    <td>
                      <div className="assignment-title">{assignment.title}</div>
                      <div className="assignment-meta"><BookOpen size={12} style={{ display: 'inline', marginRight: '4px' }}/> {assignment.id.toString().padStart(4, '0')}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{assignment.class} - {assignment.section}</div>
                      <div className="assignment-meta">{assignment.subject}</div>
                    </td>
                    <td style={{ fontWeight: 500 }}>{assignment.teacher}</td>
                    <td>{new Date(assignment.dueDate).toLocaleDateString()}</td>
                    <td>
                      <div className="progress-container">
                        <div className="progress-header">
                          <span>{assignment.submitted} / {assignment.totalStudents}</span>
                          <span>{subPercent}%</span>
                        </div>
                        <div className="progress-bar-bg">
                          <div className="progress-bar-fill submission" style={{ width: `${subPercent}%` }}></div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="progress-container">
                        <div className="progress-header">
                          <span>{assignment.graded} / {assignment.submitted}</span>
                          <span>{gradPercent}%</span>
                        </div>
                        <div className="progress-bar-bg">
                          <div className="progress-bar-fill grading" style={{ width: `${gradPercent}%` }}></div>
                        </div>
                      </div>
                    </td>
                  </tr>
                )
              })
            ) : (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '32px', color: '#6b7280' }}>
                  No assignments match the selected filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
