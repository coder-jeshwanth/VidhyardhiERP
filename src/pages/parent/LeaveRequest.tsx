import React from 'react'

export default function ParentLeaveRequest() {
  return (
    <div style={{ padding: '30px' }}>
      <h2>Leave Request</h2>
      <p>Submit and manage leave requests here.</p>
      
      <div style={{
        marginTop: '20px',
        padding: '20px',
        background: '#f0f1f3',
        borderRadius: '8px',
        border: '1px solid #e5e7eb'
      }}>
        <p style={{ color: '#6b7280' }}>Leave request content will be displayed here.</p>
      </div>
    </div>
  )
}
