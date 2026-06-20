import {
  CalendarCheck,
  FileEdit,
  HelpCircle,
  CalendarRange,
  Ticket
} from 'lucide-react'

import '../styles/HelpQueries.css'

export default function HelpQueries() {
  const cards = [
    {
      icon: <CalendarCheck size={28} />,
      title: 'Attendance Query',
      desc: 'Report attendance discrepancies'
    },
    {
      icon: <FileEdit size={28} />,
      title: 'Assessment Query',
      desc: 'Report marks or grading issues'
    },
    {
      icon: <CalendarRange size={28} />,
      title: 'Leave Request',
      desc: 'Apply or track leave requests'
    },
    {
      icon: <HelpCircle size={28} />,
      title: 'General Support',
      desc: 'Ask any general question'
    }
  ]

  return (
    <div className="help-page">
      <div className="help-header">
        <h1>Help & Queries</h1>
        <p>Raise tickets, track requests and communicate with school staff.</p>
      </div>

      <div className="help-stats">
        <div className="stat-card">
          <h2>12</h2>
          <span>Total Tickets</span>
        </div>

        <div className="stat-card">
          <h2>3</h2>
          <span>Pending</span>
        </div>

        <div className="stat-card">
          <h2>7</h2>
          <span>Resolved</span>
        </div>

        <div className="stat-card">
          <h2>2</h2>
          <span>In Review</span>
        </div>
      </div>

      <div className="query-grid">
        {cards.map((card, index) => (
          <div className="query-card" key={index}>
            <div className="query-icon">
              {card.icon}
            </div>

            <h3>{card.title}</h3>

            <p>{card.desc}</p>

            <button className="query-btn">
              Create Ticket
            </button>
          </div>
        ))}
      </div>

      <div className="ticket-history">
        <div className="history-header">
          <Ticket size={20} />
          <h2>Recent Tickets</h2>
        </div>

        <table>
          <thead>
            <tr>
              <th>Ticket ID</th>
              <th>Category</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>ATD-1001</td>
              <td>Attendance</td>
              <td><span className="status-pill pending">Pending</span></td>
              <td>18-06-2026</td>
            </tr>

            <tr>
              <td>ASM-1002</td>
              <td>Assessment</td>
              <td><span className="status-pill review">In Review</span></td>
              <td>16-06-2026</td>
            </tr>

            <tr>
              <td>GEN-1003</td>
              <td>General Support</td>
              <td><span className="status-pill resolved">Resolved</span></td>
              <td>12-06-2026</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}