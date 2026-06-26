import React from 'react'
import { Users, GraduationCap, BookOpen, Clock, TrendingUp, TrendingDown, Calendar, FileText, UserPlus, HelpCircle } from 'lucide-react'
import '../../styles/admin/Dashboard.css'

export default function AdminDashboard() {
  return (
    <div className="admin-dashboard-container">
      <p className="dashboard-welcome">
        Welcome back, Admin. Here is what's happening in your school today.
      </p>

      {/* Top Stats Grid */}
      <div className="stats-grid">
        <div className="stat-widget students">
          <div className="stat-content">
            <span className="stat-title">Total Students</span>
            <span className="stat-value">1,250</span>
            <span className="stat-trend positive"><TrendingUp size={14} /> +2% this month</span>
          </div>
          <div className="stat-icon"><Users size={24} /></div>
        </div>

        <div className="stat-widget teachers">
          <div className="stat-content">
            <span className="stat-title">Total Teachers</span>
            <span className="stat-value">84</span>
            <span className="stat-trend positive"><TrendingUp size={14} /> +1 this week</span>
          </div>
          <div className="stat-icon"><GraduationCap size={24} /></div>
        </div>

        <div className="stat-widget classes">
          <div className="stat-content">
            <span className="stat-title">Active Classes</span>
            <span className="stat-value">42</span>
            <span className="stat-trend neutral"><TrendingUp size={14} /> Same as last year</span>
          </div>
          <div className="stat-icon"><BookOpen size={24} /></div>
        </div>

        <div className="stat-widget leaves">
          <div className="stat-content">
            <span className="stat-title">Pending Leaves</span>
            <span className="stat-value">7</span>
            <span className="stat-trend negative"><TrendingDown size={14} /> Requires attention</span>
          </div>
          <div className="stat-icon"><Clock size={24} /></div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-content-grid">
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Attendance Widget */}
          <div className="widget-panel">
            <div className="widget-header">
              <h3 className="widget-title">Today's Attendance</h3>
              <button className="widget-action">View Full Report</button>
            </div>
            <div className="attendance-overview">
              <div className="attendance-chart-placeholder"></div>
              <div className="attendance-details">
                <div className="att-row">
                  <div className="att-label"><div className="att-dot present"></div> Present</div>
                  <div className="att-value">1,175 (94%)</div>
                </div>
                <div className="att-row">
                  <div className="att-label"><div className="att-dot absent"></div> Absent</div>
                  <div className="att-value">75 (6%)</div>
                </div>
                <div className="att-row" style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #e5e7eb' }}>
                  <div className="att-label" style={{ fontWeight: 600 }}>Total Enrolled</div>
                  <div className="att-value">1,250</div>
                </div>
              </div>
            </div>
          </div>

          {/* Upcoming Events Widget */}
          <div className="widget-panel">
            <div className="widget-header">
              <h3 className="widget-title">Upcoming Events</h3>
              <button className="widget-action">Calendar</button>
            </div>
            <div className="events-list">
              <div className="event-item sports">
                <div className="event-date-box">
                  <span className="event-date-month">Aug</span>
                  <span className="event-date-day">15</span>
                </div>
                <div className="event-info">
                  <h4>Annual Sports Meet 2026</h4>
                  <p><Calendar size={12} /> Aug 15 - Aug 17 &bull; Main Ground</p>
                </div>
              </div>
              <div className="event-item school">
                <div className="event-date-box">
                  <span className="event-date-month">Sep</span>
                  <span className="event-date-day">30</span>
                </div>
                <div className="event-info">
                  <h4>Parent-Teacher Meeting (Term 1)</h4>
                  <p><Calendar size={12} /> Sep 30 &bull; Respective Classrooms</p>
                </div>
              </div>
              <div className="event-item holiday">
                <div className="event-date-box">
                  <span className="event-date-month">Oct</span>
                  <span className="event-date-day">22</span>
                </div>
                <div className="event-info">
                  <h4>Diwali Holidays</h4>
                  <p><Calendar size={12} /> Oct 22 - Oct 26</p>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column */}
        <div className="widget-panel">
          <div className="widget-header">
            <h3 className="widget-title">Recent Activity</h3>
            <button className="widget-action">View All</button>
          </div>
          <div className="activity-timeline">
            <div className="activity-item">
              <div className="activity-icon green"><FileText size={16} /></div>
              <div className="activity-content">
                <p className="activity-text"><strong>Jane Smith</strong> submitted grades for Mathematics Term 1.</p>
                <span className="activity-time">10 mins ago</span>
              </div>
            </div>
            <div className="activity-item">
              <div className="activity-icon yellow"><Clock size={16} /></div>
              <div className="activity-content">
                <p className="activity-text">New leave request from <strong>Robert Lee</strong> (Medical Leave).</p>
                <span className="activity-time">1 hour ago</span>
              </div>
            </div>
            <div className="activity-item">
              <div className="activity-icon blue"><UserPlus size={16} /></div>
              <div className="activity-content">
                <p className="activity-text"><strong>Arjun Kumar</strong> was newly enrolled in 5th Standard.</p>
                <span className="activity-time">3 hours ago</span>
              </div>
            </div>
            <div className="activity-item">
              <div className="activity-icon purple"><HelpCircle size={16} /></div>
              <div className="activity-content">
                <p className="activity-text"><strong>Vikram Kumar</strong> raised a support ticket regarding Fee Payment.</p>
                <span className="activity-time">Yesterday, 10:30 AM</span>
              </div>
            </div>
            <div className="activity-item">
              <div className="activity-icon green"><Calendar size={16} /></div>
              <div className="activity-content">
                <p className="activity-text"><strong>Super Admin</strong> published "Annual Sports Meet 2026" event.</p>
                <span className="activity-time">Jun 20, 2026</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
