import { Calendar as CalendarIcon, Clock, MapPin, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useGlobalState } from '../context/GlobalStateContext';

// Mock schedule data
const schedule = [
  {
    id: 1,
    time: '09:30 AM',
    title: 'Bail Hearing - Rajesh Kumar',
    type: 'Court Appearance',
    location: 'District Court, Saket - Room 402',
    duration: '2 hours',
    status: 'Upcoming'
  },
  {
    id: 2,
    time: '01:00 PM',
    title: 'Client Meeting: Priya Rao',
    type: 'Consultation',
    location: 'Office (Chamber 12)',
    duration: '45 mins',
    status: 'Upcoming'
  },
  {
    id: 3,
    time: '03:00 PM',
    title: 'Filing: Written Statement',
    type: 'Deadline',
    location: 'High Court E-Filing Portal',
    duration: 'N/A',
    status: 'Pending'
  }
];

export default function LawyerCalendar() {
  const { user } = useAuth();
  const { cases } = useGlobalState();

  const isDemo = ['arjun.sharma@gmail.com', 'rahul.k@lawyersdelhi.com', 'admin@mehtaassociates.in', 'registrar.pune@maharashtra.gov.in'].includes(user?.email?.toLowerCase());

  const displaySchedule = isDemo ? schedule : cases
    .filter(c => c.nextHearing && c.nextHearing !== 'Not Scheduled')
    .map((c, index) => ({
      id: c.id || index,
      time: '10:30 AM',
      title: `${c.stage || 'Hearing'} - ${c.title}`,
      type: 'Court Appearance',
      location: c.court || 'Scheduled Court Room',
      duration: '1 hour',
      status: 'Upcoming'
    }));
  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div className="page-header-icon"><CalendarIcon size={28} /></div>
          <h1 className="page-title">My Calendar</h1>
          <p className="page-subtitle">Track your daily hearings, meetings, and filing deadlines.</p>
        </div>
        <button className="btn btn-primary">
          <Plus size={18} />
          Add Event
        </button>
      </div>

      <div className="grid-2">
        {/* Simple mock calendar view on the left */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem' }}>November 2023</h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }}>&lt;</button>
              <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }}>&gt;</button>
            </div>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.5rem', textAlign: 'center', marginBottom: '1rem', fontWeight: 'bold', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <div>S</div><div>M</div><div>T</div><div>W</div><div>T</div><div>F</div><div>S</div>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.5rem', textAlign: 'center' }}>
            {/* Empty days for offset */}
            <div className="calendar-day empty"></div>
            <div className="calendar-day empty"></div>
            <div className="calendar-day empty"></div>
            {/* Days of month */}
            {Array.from({ length: 30 }).map((_, i) => (
              <div 
                key={i} 
                className="calendar-day" 
                style={{ 
                  padding: '0.75rem 0.5rem', 
                  borderRadius: '0.5rem', 
                  background: i + 1 === 15 ? 'var(--teal-600)' : 'var(--bg-secondary)',
                  color: i + 1 === 15 ? '#fff' : 'inherit',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  fontWeight: i + 1 === 15 ? 'bold' : 'normal',
                  position: 'relative'
                }}
              >
                {i + 1}
                {(i + 1 === 5 || i + 1 === 12 || i + 1 === 15 || i + 1 === 22) && (
                  <div style={{ position: 'absolute', bottom: 4, left: '50%', transform: 'translateX(-50%)', width: 4, height: 4, borderRadius: '50%', background: i + 1 === 15 ? '#fff' : 'var(--teal-500)' }} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Schedule list on the right */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{isDemo ? 'Schedule for Nov 15' : 'Hearing Schedule'}</h3>
          {displaySchedule.length === 0 ? (
            <div className="card text-center" style={{ padding: '2rem' }}>No hearings scheduled.</div>
          ) : (
            displaySchedule.map(event => (
              <div key={event.id} className="card" style={{ display: 'flex', gap: '1.5rem', padding: '1.25rem' }}>
                <div style={{ minWidth: '80px', textAlign: 'right' }}>
                  <div style={{ fontWeight: 'bold', color: 'var(--teal-600)', fontSize: '1.1rem' }}>{event.time.split(' ')[0]}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{event.time.split(' ')[1]}</div>
                </div>
                <div style={{ width: '2px', background: 'var(--border-light)', position: 'relative' }}>
                  <div style={{ position: 'absolute', top: 6, left: -4, width: 10, height: 10, borderRadius: '50%', background: 'var(--teal-500)' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: '0.25rem' }}>{event.title}</div>
                    <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{event.type}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '0.75rem', flexWrap: 'wrap', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}><MapPin size={14}/> {event.location}</div>
                    {event.duration !== 'N/A' && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}><Clock size={14}/> {event.duration}</div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
          
          <button className="btn btn-secondary" style={{ width: '100%', padding: '1rem', borderStyle: 'dashed' }}>
            <Plus size={18} /> Add Event
          </button>
        </div>
      </div>
    </div>
  );
}
