import React from 'react'

export default function ParentDashboard() {
  return (
    <div style={{ padding: '30px' }}>
      <h2>Dashboard</h2>
      <p>Welcome to your parent dashboard. Here you can view your child's progress and information.</p>
      
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '20px',
        marginTop: '20px'
      }}>
        <div style={{
          padding: '20px',
          background: '#f0f1f3',
          borderRadius: '8px',
          border: '1px solid #e5e7eb'
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#5F3568' }}>Attendance</h3>
          <p style={{ margin: 0, color: '#6b7280' }}>View attendance records</p>
        </div>
        
        <div style={{
          padding: '20px',
          background: '#f0f1f3',
          borderRadius: '8px',
          border: '1px solid #e5e7eb'
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#5F3568' }}>Assessments</h3>
          <p style={{ margin: 0, color: '#6b7280' }}>View assessment scores</p>
        </div>
        
        <div style={{
          padding: '20px',
          background: '#f0f1f3',
          borderRadius: '8px',
          border: '1px solid #e5e7eb'
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#5F3568' }}>Requests</h3>
          <p style={{ margin: 0, color: '#6b7280' }}>Manage leave requests</p>
        </div>
      </div>
    </div>
  )
}
