import { useState, useMemo } from 'react';
import { MapPin, Clock, Download, Image as ImageIcon, Users, X, Info, Search, Filter, Calendar as CalendarIcon } from 'lucide-react';
import '../../styles/Events.css';

interface EventData {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string;
  venue: string;
  organizer: string;
  description: string;
  dressCode: string;
  type: string;
  imageUrl: string;
}

const mockEvents: EventData[] = [
  {
    id: 'e1',
    title: 'Sports Day',
    date: '2026-07-25',
    time: '08:00 AM - 02:00 PM',
    venue: 'School Main Ground',
    organizer: 'Sports Department',
    description: 'Annual Sports Day featuring track and field events, relays, and team sports.',
    dressCode: 'House Uniform',
    type: 'Sports',
    imageUrl: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=600&q=80'
  },
  {
    id: 'e2',
    title: 'Annual Day',
    date: '2026-08-10',
    time: '05:00 PM - 09:00 PM',
    venue: 'School Auditorium',
    organizer: 'Management Committee',
    description: 'Celebrating academic and co-curricular achievements with cultural performances.',
    dressCode: 'Formal or Traditional',
    type: 'Cultural',
    imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&q=80'
  },
  {
    id: 'h1',
    title: 'Independence Day',
    date: '2026-08-15',
    time: '08:30 AM - 11:30 AM',
    venue: 'School Main Ground',
    organizer: 'School Administration',
    description: "Flag hoisting ceremony celebrating India's Independence. Followed by patriotic songs and march past by students.",
    dressCode: 'White Uniform',
    type: 'Holiday',
    imageUrl: '/images/events/india_flag_1781935623088.png'
  },
  {
    id: 'h2',
    title: 'Diwali Break',
    date: '2026-11-09',
    time: 'All Day',
    venue: 'School Closed',
    organizer: 'School Administration',
    description: 'School will remain closed for Diwali. Wishing everyone a prosperous festival of lights! Please celebrate safely with diyas and green crackers.',
    dressCode: 'N/A',
    type: 'Holiday',
    imageUrl: '/images/events/diwali_diyas_1781935636228.png'
  },
  {
    id: 'h3',
    title: 'Christmas Holidays',
    date: '2026-12-25',
    time: 'All Day',
    venue: 'School Closed',
    organizer: 'School Administration',
    description: 'Winter break begins with Christmas. Wishing all students and parents a Merry Christmas and a Happy New Year!',
    dressCode: 'N/A',
    type: 'Holiday',
    imageUrl: '/images/events/christmas_tree_1781935651741.png'
  },
  {
    id: 'h4',
    title: 'Republic Day',
    date: '2027-01-26',
    time: '08:30 AM - 11:30 AM',
    venue: 'School Main Ground',
    organizer: 'School Administration',
    description: "Republic Day flag hoisting and parade by the NCC cadets. Followed by a short cultural showcase of India's rich heritage.",
    dressCode: 'House Uniform',
    type: 'Holiday',
    imageUrl: '/images/events/india_flag_1781935623088.png'
  },
  {
    id: 'h5',
    title: 'Eid-ul-Fitr',
    date: '2027-03-10',
    time: 'All Day',
    venue: 'School Closed',
    organizer: 'School Administration',
    description: 'School will be closed on account of Eid. Eid Mubarak! May this festival bring peace, joy, and prosperity to all.',
    dressCode: 'N/A',
    type: 'Holiday',
    imageUrl: '/images/events/eid_lantern_1781935662632.png'
  },
  {
    id: 'h6',
    title: 'Holi Break',
    date: '2027-03-24',
    time: 'All Day',
    venue: 'School Closed',
    organizer: 'School Administration',
    description: 'School will remain closed for the vibrant festival of colors, Holi. Wishing everyone a safe and joyous celebration.',
    dressCode: 'N/A',
    type: 'Holiday',
    imageUrl: '/images/events/holi_colors_1781935675207.png'
  },
  {
    id: 'h7',
    title: 'Summer Vacation',
    date: '2027-04-15',
    time: 'April 15 - June 15',
    venue: 'School Closed',
    organizer: 'School Administration',
    description: 'School closes for the annual summer vacation. We wish all students a restful break and look forward to welcoming them back for the new academic year.',
    dressCode: 'Casual',
    type: 'Holiday',
    imageUrl: '/images/events/summer_vacation_1781935688261.png'
  }
];

const monthsList = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const categoriesList = ['All Categories', 'Sports', 'Cultural', 'Academic', 'Festival', 'Holiday'];

export default function Events() {
  const [selectedEvent, setSelectedEvent] = useState<EventData | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchDate, setSearchDate] = useState('');
  const [searchCategory, setSearchCategory] = useState('All Categories');
  const [showCategoryFilter, setShowCategoryFilter] = useState(false);

  const filteredUpcomingEvents = useMemo(() => {
    return mockEvents.filter(e => {
      if (searchCategory !== 'All Categories' && e.type !== searchCategory) return false;
      if (searchQuery && !e.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      if (searchDate && e.date !== searchDate) return false;
      return true;
    }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [searchQuery, searchDate, searchCategory]);

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Sports': return 'var(--color-sports, #8b5cf6)';
      case 'Cultural': return 'var(--color-cultural, #f97316)';
      case 'Academic': return 'var(--color-academic, #3b82f6)';
      case 'Festival': return 'var(--color-festival, #eab308)';
      case 'Holiday': return 'var(--color-holiday, #10b981)';
      default: return '#6b7280';
    }
  };

  return (
    <div className="events-container minimalistic-theme">

      {/* Hero Banner with Search Overlay */}
      <div className="events-hero-section">
        <div className="hero-background" style={{ backgroundImage: 'url("/images/events/dark_hero_banner_1781935934275.png")' }}>
          <div className="hero-overlay"></div>
        </div>

        <div className="hero-content">
          <h1>Search Events</h1>
          <div className="hero-search-bar">
            <div className="hero-search-input">
              <Search size={20} style={{ color: '#94a3b8' }} />
              <input
                type="text"
                placeholder="Search events..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="hero-search-divider"></div>

            <div className="hero-filter-wrapper">
              <button
                className="hero-filter-btn"
                onClick={() => {
                  const el = document.getElementById('hidden-date-picker') as HTMLInputElement;
                  if (el && el.showPicker) el.showPicker();
                }}
              >
                <CalendarIcon size={20} />
              </button>
              <input
                id="hidden-date-picker"
                type="date"
                value={searchDate}
                onChange={e => setSearchDate(e.target.value)}
                style={{ position: 'absolute', opacity: 0, bottom: 0, right: 0, width: 0, height: 0, pointerEvents: 'none' }}
              />
            </div>

            <div className="hero-search-divider"></div>

            <div className="hero-filter-wrapper">
              <button
                className="hero-filter-btn"
                onClick={() => setShowCategoryFilter(!showCategoryFilter)}
              >
                <Filter size={20} />
              </button>

              {showCategoryFilter && (
                <div className="hero-filter-dropdown">
                  {categoriesList.map(c => (
                    <div
                      key={c}
                      className={`filter-option ${searchCategory === c ? 'active' : ''}`}
                      onClick={() => { setSearchCategory(c); setShowCategoryFilter(false); }}
                    >
                      {c}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {(searchQuery || searchDate || searchCategory !== 'All Categories') && (
              <>
                <div className="hero-search-divider"></div>
                <button
                  className="hero-filter-btn"
                  onClick={() => {
                    setSearchQuery('');
                    setSearchDate('');
                    setSearchCategory('All Categories');
                  }}
                  title="Clear all filters"
                  style={{ color: '#ef4444' }}
                >
                  <X size={20} />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main List Section */}
      <div className="minimal-events-list">
        {filteredUpcomingEvents.length === 0 ? (
          <div className="no-events-minimal">No events match your search criteria.</div>
        ) : (
          filteredUpcomingEvents.map(event => {
            const dateObj = new Date(event.date);
            const monthStr = dateObj.toLocaleString('en-US', { month: 'short' }).toUpperCase();
            const dayStr = String(dateObj.getDate()).padStart(2, '0');
            const yearStr = dateObj.getFullYear();

            return (
              <div
                key={event.id}
                className="minimal-event-item"
                onClick={() => setSelectedEvent(event)}
              >
                <div className="minimal-event-date">
                  <span className="month">{monthStr}</span>
                  <span className="day">{dayStr}</span>
                </div>

                <div className="minimal-event-content">
                  <span className="event-category-italic">{event.type}</span>
                  <h3 className="event-title-link">
                    {event.title}
                  </h3>
                  <p className="event-datetime">
                    {dateObj.toLocaleString('en-US', { month: 'long', day: 'numeric' })}, {yearStr} at {event.time}
                  </p>
                  <p className="event-location">{event.venue}</p>
                  <p className="event-short-desc">{event.description}</p>
                </div>

                <div className="minimal-event-image">
                  <img src={event.imageUrl} alt={event.title} />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Event Details Modal (Movie Banner Style) */}
      {selectedEvent && (
        <div className="events-modal-overlay movie-style-modal" onClick={() => setSelectedEvent(null)}>
          <div className="events-modal-content dark-theme" onClick={e => e.stopPropagation()}>
            <button className="movie-close-btn" onClick={() => setSelectedEvent(null)}>
              <X size={24} color="#ffffff" strokeWidth={2.5} />
            </button>

            {/* Blurred background banner */}
            <div
              className="modal-movie-bg"
              style={{ backgroundImage: `url(${selectedEvent.imageUrl})` }}
            ></div>
            <div className="modal-movie-overlay"></div>

            <div className="modal-movie-content">
              {/* Left Poster */}
              <div className="modal-poster">
                <img src={selectedEvent.imageUrl} alt={selectedEvent.title} />
                <div className="poster-label">{selectedEvent.type} Event</div>
              </div>

              {/* Right Details */}
              <div className="modal-details-right">
                <h2 className="movie-title">{selectedEvent.title}</h2>

                <div className="movie-rating-pill">
                  <Users size={16} className="text-yellow" />
                  <span className="rating-text">Organized by {selectedEvent.organizer}</span>
                </div>

                <div className="movie-subtitle">
                  {selectedEvent.time} &bull; {selectedEvent.venue} &bull; {new Date(selectedEvent.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                </div>

                <div className="movie-badges">
                  <span className="movie-badge">{selectedEvent.type}</span>
                  <span className="movie-badge">{selectedEvent.dressCode}</span>
                </div>

                <div className="movie-description">
                  <p>{selectedEvent.description}</p>
                </div>

                <div className="movie-actions">
                  <button
                    className="movie-primary-btn"
                    onClick={() => alert(`Downloading circular for ${selectedEvent.title}...`)}
                  >
                    <Download size={18} /> Download Circular
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
