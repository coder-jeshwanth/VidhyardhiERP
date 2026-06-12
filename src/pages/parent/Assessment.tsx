import React from 'react'

export default function ParentAssessment() {
  return (
    <div style={{ padding: '30px' }}>
      <h2>Assessment</h2>
      <p>View your child's assessment results and progress here.</p>
      
      <div style={{
        marginTop: '20px',
        padding: '20px',
        background: '#f0f1f3',
        borderRadius: '8px',
        border: '1px solid #e5e7eb'
      }}>
        <p style={{ color: '#6b7280' }}>Assessment content will be displayed here.</p>
      </div>
    </div>
  )
}
