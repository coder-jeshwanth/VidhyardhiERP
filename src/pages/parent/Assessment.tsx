import React, { useState } from 'react'
import '../styles/Assessment.css'

interface Subject {
  name: string
  marks: number
  total: number
  grade: string
  percentage: number
}

interface Assessment {
  id: string
  name: string
  type: string
  date: string
  isRecent: boolean
  totalMarks: number
  totalObtained: number
  percentage: number
  subjects: Subject[]
}

export default function ParentAssessment() {
  const [activeTab, setActiveTab] = useState('SA 1')

  const assessmentData: Record<string, Assessment> = {
    'FA 1': {
      id: 'fa1',
      name: 'Formative Assessment 1',
      type: 'Formative',
      date: 'February 2026',
      isRecent: false,
      totalMarks: 700,
      totalObtained: 580,
      percentage: 83,
      subjects: [
        { name: 'Mathematics', marks: 85, total: 100, grade: 'A', percentage: 85 },
        { name: 'Physics', marks: 74, total: 100, grade: 'B+', percentage: 74 },
        { name: 'Chemistry', marks: 80, total: 100, grade: 'A', percentage: 80 },
        { name: 'English', marks: 89, total: 100, grade: 'A+', percentage: 89 },
        { name: 'Biology', marks: 76, total: 100, grade: 'B+', percentage: 76 },
        { name: 'Computer Science', marks: 93, total: 100, grade: 'A+', percentage: 93 },
        { name: 'Hindi', marks: 83, total: 100, grade: 'A', percentage: 83 },
      ]
    },
    'FA 2': {
      id: 'fa2',
      name: 'Formative Assessment 2',
      type: 'Formative',
      date: 'January 2026',
      isRecent: false,
      totalMarks: 700,
      totalObtained: 570,
      percentage: 81,
      subjects: [
        { name: 'Mathematics', marks: 83, total: 100, grade: 'A', percentage: 83 },
        { name: 'Physics', marks: 72, total: 100, grade: 'B+', percentage: 72 },
        { name: 'Chemistry', marks: 78, total: 100, grade: 'B+', percentage: 78 },
        { name: 'English', marks: 87, total: 100, grade: 'A+', percentage: 87 },
        { name: 'Biology', marks: 74, total: 100, grade: 'B+', percentage: 74 },
        { name: 'Computer Science', marks: 91, total: 100, grade: 'A+', percentage: 91 },
        { name: 'Hindi', marks: 81, total: 100, grade: 'A', percentage: 81 },
      ]
    },
    'SA 1': {
      id: 'sa1',
      name: 'Summative Assessment 1',
      type: 'Summative',
      date: 'March 2026',
      isRecent: true,
      totalMarks: 700,
      totalObtained: 595,
      percentage: 85,
      subjects: [
        { name: 'Mathematics', marks: 88, total: 100, grade: 'A', percentage: 88 },
        { name: 'Physics', marks: 76, total: 100, grade: 'B+', percentage: 76 },
        { name: 'Chemistry', marks: 82, total: 100, grade: 'A', percentage: 82 },
        { name: 'English', marks: 91, total: 100, grade: 'A+', percentage: 91 },
        { name: 'Biology', marks: 78, total: 100, grade: 'B+', percentage: 78 },
        { name: 'Computer Science', marks: 95, total: 100, grade: 'A+', percentage: 95 },
        { name: 'Hindi', marks: 85, total: 100, grade: 'A', percentage: 85 },
      ]
    }
  }

  const currentAssessment = assessmentData[activeTab]

  const getGradeColor = (grade: string): string => {
    const gradeColors: Record<string, string> = {
      'A+': '#22c55e',
      'A': '#8b5cf6',
      'B+': '#3b82f6',
      'B': '#f59e0b',
      'C': '#ef4444'
    }
    return gradeColors[grade] || '#6b7280'
  }

  const getGradeBackgroundColor = (grade: string): string => {
    const gradeColors: Record<string, string> = {
      'A+': '#dcfce7',
      'A': '#ede9fe',
      'B+': '#dbeafe',
      'B': '#fef3c7',
      'C': '#fee2e2'
    }
    return gradeColors[grade] || '#f3f4f6'
  }

  return (
    <div className="assessment-container">

      {/* Tabs */}
      <div className="assessment-tabs">
        {Object.keys(assessmentData).map((tab) => (
          <button
            key={tab}
            className={`tab-button ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            <span className="tab-label">{tab}</span>
            <span className="tab-type">
              {assessmentData[tab].type}
            </span>
          </button>
        ))}
      </div>

      {/* Assessment Card */}
      <div className="assessment-card">
        <div className="card-header">
          <div className="card-title-section">
            <div className="assessment-icon">📋</div>
            <div>
              <h2>{currentAssessment.name}</h2>
              {currentAssessment.isRecent && (
                <div className="recently-updated">
                  ✨ Recently Updated
                </div>
              )}
              <p className="assessment-date">Conducted: {currentAssessment.date}</p>
            </div>
          </div>
          <div className="score-section">
            <div className="total-score">
              <div className="score-value">{currentAssessment.totalObtained}</div>
              <div className="score-total">/{currentAssessment.totalMarks}</div>
            </div>
            <div className="percentage-badge">
              <div className="percentage-value">{currentAssessment.percentage}%</div>
            </div>
          </div>
        </div>

        {/* Subjects Grid */}
        <div className="subjects-grid">
          {currentAssessment.subjects.map((subject, index) => (
            <div key={index} className="subject-card">
              <div className="subject-header">
                <h3 className="subject-name">{subject.name}</h3>
                <div
                  className="grade-badge"
                  style={{
                    backgroundColor: getGradeBackgroundColor(subject.grade),
                  }}
                >
                  <span
                    className="grade-text"
                    style={{ color: getGradeColor(subject.grade) }}
                  >
                    {subject.grade}
                  </span>
                </div>
              </div>
              <p className="subject-marks">
                {subject.marks} / {subject.total} marks
              </p>
              <div className="progress-container">
                <div className="progress-bar-background">
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${subject.percentage}%`,
                      backgroundColor: getGradeColor(subject.grade),
                    }}
                  ></div>
                </div>
                <span className="percentage-text">{subject.percentage}%</span>
              </div>
            </div>
          ))}
        </div>

        {/* Grade Scale */}
        <div className="grade-scale">
          <span className="grade-scale-label">Grade Scale:</span>
          <div className="grades-container">
            {['A+', 'A', 'B+', 'B'].map((grade) => (
              <div key={grade} className="grade-item">
                <span
                  className="grade-dot"
                  style={{ backgroundColor: getGradeColor(grade) }}
                ></span>
                <span className="grade-name">{grade}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
