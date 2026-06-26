import React, { useState } from 'react'
import { Plus, Calendar as CalendarIcon, MapPin, Users, X } from 'lucide-react'
import '../../styles/admin/Events.css'

interface EventData {
  id: string
  title: string
  type: 'school' | 'holiday' | 'sports' | 'exam'
  startDate: string
  endDate: string
  location: string
  description: string
  audience: string
}

const mockEvents: EventData[] = [
  {
    id: 'E1',
    title: 'Annual Sports Meet 2026',
    type: 'sports',
    startDate: '2026-08-15',
    endDate: '2026-08-17',
    location: 'Main Ground',
    description: 'The annual sports competition spanning three days across multiple track and field events.',
    audience: 'All Students & Teachers'
  },
  {
    id: 'E2',
    title: 'Diwali Holidays',
    type: 'holiday',
    startDate: '2026-10-22',
    endDate: '2026-10-26',
    location: 'N/A',
    description: 'School will remain closed for the Diwali festival celebrations.',
    audience: 'Everyone'
  },
  {
    id: 'E3',
    title: 'Parent-Teacher Meeting (Term 1)',
    type: 'school',
    startDate: '2026-09-30',
    endDate: '2026-09-30',
    location: 'Respective Classrooms',
    description: 'Mandatory meeting to discuss student performance and hand out Term 1 report cards.',
    audience: 'Parents & Teachers'
  }
]

export default function ManageEvents() {
  const [events, setEvents] = useState(mockEvents)
  const [showModal, setShowModal] = useState(false)

  return (
    <div className="manage-events-container">
      <div className="manage-events-header">
        <button className="primary-action-btn" onClick={() => setShowModal(true)}>
          <Plus size={18} />
          <span>Add New Event</span>
        </button>
      </div>

      <div className="events-grid">
        {events.map(event => (
          <div key={event.id} className="event-card">
            <div className={`event-banner ${event.type}`}></div>
            <div className="event-content">
              <span className={`event-type-badge ${event.type}`}>{event.type}</span>
              <h3 className="event-title">{event.title}</h3>
              
              <div className="event-meta">
                <div className="event-meta-row">
                  <CalendarIcon size={14} color="#6b7280" />
                  <span>{new Date(event.startDate).toLocaleDateString()} {event.endDate !== event.startDate && `- ${new Date(event.endDate).toLocaleDateString()}`}</span>
                </div>
                {event.location !== 'N/A' && (
                  <div className="event-meta-row">
                    <MapPin size={14} color="#6b7280" />
                    <span>{event.location}</span>
                  </div>
                )}
              </div>
              
              <p className="event-desc">{event.description}</p>
              
              <div className="event-audience">
                <Users size={14} />
                Target Audience: {event.audience}
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="layout-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="layout-modal-card" onClick={e => e.stopPropagation()}>
            <div className="layout-modal-header">
              <h3>Create New Event</h3>
              <button className="layout-modal-close" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="layout-modal-body">
              <div className="user-form-grid">
                <div className="modal-form-group form-group-full">
                  <label>Event Title</label>
                  <input type="text" placeholder="e.g. Science Fair" />
                </div>
                <div className="modal-form-group">
                  <label>Event Type</label>
                  <select>
                    <option>School Activity</option>
                    <option>Holiday</option>
                    <option>Sports</option>
                    <option>Examination</option>
                  </select>
                </div>
                <div className="modal-form-group">
                  <label>Target Audience</label>
                  <select>
                    <option>Everyone</option>
                    <option>Students Only</option>
                    <option>Teachers Only</option>
                    <option>Parents & Teachers</option>
                  </select>
                </div>
                <div className="modal-form-group">
                  <label>Start Date</label>
                  <input type="date" />
                </div>
                <div className="modal-form-group">
                  <label>End Date</label>
                  <input type="date" />
                </div>
                <div className="modal-form-group form-group-full">
                  <label>Description</label>
                  <textarea placeholder="Provide details about the event..." rows={4}></textarea>
                </div>
              </div>
            </div>
            <div className="layout-modal-footer">
              <button className="modal-cancel-btn" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="modal-submit-btn" onClick={() => setShowModal(false)}>Create Event</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
