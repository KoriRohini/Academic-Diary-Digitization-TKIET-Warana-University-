import React, { useState } from 'react';

interface SlotData {
  code: string;
  type: 'lab' | 'lecture' | 'tutorial';
  room: string;
  batch?: string;
}

type DaySchedule = {
  [day: string]: SlotData | null;
};

export default function Timetable() {
  const [activeView, setActiveView] = useState<'all' | 'theory' | 'labs'>('all');

  const timeSlots = [
    { hour: 1, time: '09:30 – 10:30' },
    { hour: 2, time: '10:30 – 11:30' },
    { hour: 3, time: '11:45 – 12:45' },
    { hour: 4, time: '12:45 – 01:45' },
    { hour: 5, time: '02:15 – 03:15' },
    { hour: 6, time: '03:15 – 04:15' },
  ];

  const schedule: Record<number, DaySchedule> = {
    1: {
      Mon: { code: 'JP – Lab', type: 'lab', room: 'Lab 1', batch: 'B1' },
      Tue: { code: 'NT', type: 'lecture', room: 'C-104' },
      Wed: null,
      Thu: null,
      Fri: null,
      Sat: { code: 'NT', type: 'lecture', room: 'C-104' },
    },
    2: {
      Mon: { code: 'JP – Lab', type: 'lab', room: 'Lab 1', batch: 'B1' },
      Tue: null,
      Wed: { code: 'B2 – Tutorial', type: 'tutorial', room: 'Lab 2', batch: 'B2' },
      Thu: null,
      Fri: { code: 'NT', type: 'lecture', room: 'C-104' },
      Sat: null,
    },
    3: {
      Mon: { code: 'NT', type: 'lecture', room: 'C-104' },
      Tue: null,
      Wed: { code: 'A1 – Tutorial', type: 'tutorial', room: 'C-104', batch: 'A1' },
      Thu: null,
      Fri: null,
      Sat: null,
    },
    4: {
      Mon: null,
      Tue: null,
      Wed: null,
      Thu: null,
      Fri: null,
      Sat: null,
    },
    5: {
      Mon: { code: 'JP – Lab', type: 'lab', room: 'Lab 1', batch: 'B2' },
      Tue: { code: 'JP – Lab', type: 'lab', room: 'Lab 1', batch: 'A1' },
      Wed: null,
      Thu: { code: 'NT', type: 'lecture', room: 'C-104' },
      Fri: { code: 'JP – Lab', type: 'lab', room: 'Lab 1', batch: 'A2' },
      Sat: { code: 'NT', type: 'lecture', room: 'C-104' },
    },
    6: {
      Mon: { code: 'JP – Lab', type: 'lab', room: 'Lab 1', batch: 'B2' },
      Tue: { code: 'JP – Lab', type: 'lab', room: 'Lab 1', batch: 'A1' },
      Wed: { code: 'NT', type: 'lecture', room: 'C-104' },
      Thu: null,
      Fri: { code: 'JP – Lab', type: 'lab', room: 'Lab 1', batch: 'A2' },
      Sat: null,
    },
  };

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const renderCellBadge = (slot: SlotData | null) => {
    if (!slot) {
      return (
        <div style={{ color: '#BAC2B6', fontSize: '13px', textAlign: 'center', userSelect: 'none' }}>
          —
        </div>
      );
    }

    if (activeView === 'theory' && slot.type !== 'lecture') {
      return <div style={{ opacity: 0.25, textAlign: 'center', color: '#8B9385' }}>—</div>;
    }
    if (activeView === 'labs' && slot.type !== 'lab') {
      return <div style={{ opacity: 0.25, textAlign: 'center', color: '#8B9385' }}>—</div>;
    }

    const typeStyles = {
      lab: {
        bg: '#EDF4EE',
        border: '#C2D9C8',
        tagBg: '#D2E6D9',
        tagColor: '#1F462F',
        subColor: '#2C5A3E',
      },
      lecture: {
        bg: '#FBF6EE',
        border: '#E7D8BF',
        tagBg: '#EFE1CA',
        tagColor: '#6B4F1B',
        subColor: '#7A5B22',
      },
      tutorial: {
        bg: '#F2F5F8',
        border: '#CBD8E2',
        tagBg: '#DAE4EC',
        tagColor: '#2E506B',
        subColor: '#3B607D',
      },
    }[slot.type];

    return (
      <div
        style={{
          backgroundColor: typeStyles.bg,
          border: `1px solid ${typeStyles.border}`,
          borderRadius: '5px',
          padding: '6px 8px',
          display: 'flex',
          flexDirection: 'column',
          gap: '3px',
          transition: 'all 0.15s ease',
          boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <strong style={{ fontSize: '12.5px', color: typeStyles.subColor, letterSpacing: '0.2px' }}>
            {slot.code}
          </strong>
          {slot.batch && (
            <span
              style={{
                fontSize: '10px',
                fontWeight: 600,
                padding: '1px 5px',
                borderRadius: '10px',
                background: typeStyles.tagBg,
                color: typeStyles.tagColor,
              }}
            >
              {slot.batch}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#687364' }}>
          <span>{slot.room}</span>
          <span style={{ textTransform: 'capitalize', fontSize: '10.5px', opacity: 0.85 }}>
            {slot.type}
          </span>
        </div>
      </div>
    );
  };

  const calendarEvents = [
    { title: 'In-Semester Exam I (ISE-I)', dept: 'All UG & PG', date: '12 – 14 Mar', status: 'Completed', tag: 'done' },
    { title: 'Project Review III', dept: 'Final Year MCA', date: '28 Mar', status: 'Upcoming', tag: 'pending' },
    { title: 'In-Semester Exam II (ISE-II)', dept: 'All UG & PG', date: '23 – 25 Apr', status: 'Scheduled', tag: 'pending' },
    { title: 'End Semester Examination (ESE)', dept: 'Warana University', date: '22 Jun – 15 Jul', status: 'Term End', tag: 'overdue' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {/* Top Header Card */}
      <div className="card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '20px', margin: '0 0 4px', fontWeight: 600 }}>
              Master Weekly Schedule
            </h2>
            <p style={{ margin: 0, fontSize: '13px', color: '#586355' }}>
              Term II · MCA Department · 16 Teaching Hours / Week
            </p>
          </div>

          <div style={{ display: 'flex', gap: '6px', backgroundColor: '#F0F2EB', padding: '3px', borderRadius: '5px' }}>
            <button
              onClick={() => setActiveView('all')}
              style={{
                padding: '5px 12px',
                border: 'none',
                borderRadius: '4px',
                fontSize: '12.5px',
                fontWeight: activeView === 'all' ? 600 : 400,
                background: activeView === 'all' ? '#FFFFFF' : 'transparent',
                color: activeView === 'all' ? '#1F462F' : '#586355',
                boxShadow: activeView === 'all' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                cursor: 'pointer',
              }}
            >
              All Slots
            </button>
            <button
              onClick={() => setActiveView('theory')}
              style={{
                padding: '5px 12px',
                border: 'none',
                borderRadius: '4px',
                fontSize: '12.5px',
                fontWeight: activeView === 'theory' ? 600 : 400,
                background: activeView === 'theory' ? '#FFFFFF' : 'transparent',
                color: activeView === 'theory' ? '#1F462F' : '#586355',
                boxShadow: activeView === 'theory' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                cursor: 'pointer',
              }}
            >
              Lectures (NT)
            </button>
            <button
              onClick={() => setActiveView('labs')}
              style={{
                padding: '5px 12px',
                border: 'none',
                borderRadius: '4px',
                fontSize: '12.5px',
                fontWeight: activeView === 'labs' ? 600 : 400,
                background: activeView === 'labs' ? '#FFFFFF' : 'transparent',
                color: activeView === 'labs' ? '#1F462F' : '#586355',
                boxShadow: activeView === 'labs' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                cursor: 'pointer',
              }}
            >
              Practical Labs
            </button>
          </div>
        </div>

        {/* Timetable Table Grid */}
        <div style={{ overflowX: 'auto', border: '1px solid #DDE1D6', borderRadius: '6px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', background: '#FFFFFF' }}>
            <thead>
              <tr style={{ background: '#F8FAF7', borderBottom: '2px solid #D4DCD2' }}>
                <th style={{ width: '120px', padding: '12px 14px', textAlign: 'left', fontWeight: 600, color: '#4E5A4B' }}>
                  Period &amp; Time
                </th>
                {days.map((day) => (
                  <th
                    key={day}
                    style={{
                      padding: '12px 10px',
                      textAlign: 'center',
                      fontWeight: 600,
                      color: '#243428',
                      borderLeft: '1px solid #E2E6DF',
                      width: '14.5%',
                    }}
                  >
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Hour 1 */}
              <tr style={{ borderBottom: '1px solid #EBEFE8' }}>
                <td style={{ padding: '10px 14px', background: '#FAFCF9', borderRight: '1px solid #E2E6DF' }}>
                  <div style={{ fontWeight: 600, color: '#1F462F' }}>Hour 1</div>
                  <div className="mono" style={{ fontSize: '11px', color: '#788474' }}>{timeSlots[0].time}</div>
                </td>
                {days.map((day) => (
                  <td key={day} style={{ padding: '8px', borderLeft: '1px solid #EBEFE8', verticalAlign: 'middle' }}>
                    {renderCellBadge(schedule[1][day])}
                  </td>
                ))}
              </tr>

              {/* Hour 2 */}
              <tr style={{ borderBottom: '1px solid #E2E6DF' }}>
                <td style={{ padding: '10px 14px', background: '#FAFCF9', borderRight: '1px solid #E2E6DF' }}>
                  <div style={{ fontWeight: 600, color: '#1F462F' }}>Hour 2</div>
                  <div className="mono" style={{ fontSize: '11px', color: '#788474' }}>{timeSlots[1].time}</div>
                </td>
                {days.map((day) => (
                  <td key={day} style={{ padding: '8px', borderLeft: '1px solid #EBEFE8', verticalAlign: 'middle' }}>
                    {renderCellBadge(schedule[2][day])}
                  </td>
                ))}
              </tr>

              {/* Tea Break */}
              <tr style={{ background: '#F5F5ED', borderTop: '1px dashed #D6D8CC', borderBottom: '1px dashed #D6D8CC' }}>
                <td
                  colSpan={7}
                  style={{
                    padding: '6px 16px',
                    textAlign: 'center',
                    fontSize: '12px',
                    color: '#847864',
                    letterSpacing: '0.8px',
                    textTransform: 'uppercase',
                    fontWeight: 600,
                  }}
                >
                  ☕ Tea Break · 11:30 – 11:45 AM
                </td>
              </tr>

              {/* Hour 3 */}
              <tr style={{ borderBottom: '1px solid #EBEFE8' }}>
                <td style={{ padding: '10px 14px', background: '#FAFCF9', borderRight: '1px solid #E2E6DF' }}>
                  <div style={{ fontWeight: 600, color: '#1F462F' }}>Hour 3</div>
                  <div className="mono" style={{ fontSize: '11px', color: '#788474' }}>{timeSlots[2].time}</div>
                </td>
                {days.map((day) => (
                  <td key={day} style={{ padding: '8px', borderLeft: '1px solid #EBEFE8', verticalAlign: 'middle' }}>
                    {renderCellBadge(schedule[3][day])}
                  </td>
                ))}
              </tr>

              {/* Hour 4 */}
              <tr style={{ borderBottom: '1px solid #E2E6DF' }}>
                <td style={{ padding: '10px 14px', background: '#FAFCF9', borderRight: '1px solid #E2E6DF' }}>
                  <div style={{ fontWeight: 600, color: '#1F462F' }}>Hour 4</div>
                  <div className="mono" style={{ fontSize: '11px', color: '#788474' }}>{timeSlots[3].time}</div>
                </td>
                {days.map((day) => (
                  <td key={day} style={{ padding: '8px', borderLeft: '1px solid #EBEFE8', verticalAlign: 'middle' }}>
                    {renderCellBadge(schedule[4][day])}
                  </td>
                ))}
              </tr>

              {/* Lunch Break */}
              <tr style={{ background: '#ECEFEA', borderTop: '1px solid #CCD4C7', borderBottom: '1px solid #CCD4C7' }}>
                <td
                  colSpan={7}
                  style={{
                    padding: '8px 16px',
                    textAlign: 'center',
                    fontSize: '12px',
                    color: '#556653',
                    letterSpacing: '1px',
                    textTransform: 'uppercase',
                    fontWeight: 600,
                  }}
                >
                  🥪 Recess &amp; Lunch Break · 01:45 – 02:15 PM
                </td>
              </tr>

              {/* Hour 5 */}
              <tr style={{ borderBottom: '1px solid #EBEFE8' }}>
                <td style={{ padding: '10px 14px', background: '#FAFCF9', borderRight: '1px solid #E2E6DF' }}>
                  <div style={{ fontWeight: 600, color: '#1F462F' }}>Hour 5</div>
                  <div className="mono" style={{ fontSize: '11px', color: '#788474' }}>{timeSlots[4].time}</div>
                </td>
                {days.map((day) => (
                  <td key={day} style={{ padding: '8px', borderLeft: '1px solid #EBEFE8', verticalAlign: 'middle' }}>
                    {renderCellBadge(schedule[5][day])}
                  </td>
                ))}
              </tr>

              {/* Hour 6 */}
              <tr>
                <td style={{ padding: '10px 14px', background: '#FAFCF9', borderRight: '1px solid #E2E6DF' }}>
                  <div style={{ fontWeight: 600, color: '#1F462F' }}>Hour 6</div>
                  <div className="mono" style={{ fontSize: '11px', color: '#788474' }}>{timeSlots[5].time}</div>
                </td>
                {days.map((day) => (
                  <td key={day} style={{ padding: '8px', borderLeft: '1px solid #EBEFE8', verticalAlign: 'middle' }}>
                    {renderCellBadge(schedule[6][day])}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* Legend Footnote */}
        <div style={{ display: 'flex', gap: '20px', marginTop: '16px', fontSize: '12px', color: '#586355', alignItems: 'center' }}>
          <span style={{ fontWeight: 600, color: '#2B392F' }}>Color Index:</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: 12, height: 12, borderRadius: 3, background: '#EDF4EE', border: '1px solid #C2D9C8' }} />
            Practical Lab (JP)
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: 12, height: 12, borderRadius: 3, background: '#FBF6EE', border: '1px solid #E7D8BF' }} />
            Theory Lecture (NT)
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: 12, height: 12, borderRadius: 3, background: '#F2F5F8', border: '1px solid #CBD8E2' }} />
            Tutorial Session
          </span>
        </div>
      </div>

      {/* Academic Calendar Timeline Card */}
      <div className="card" style={{ padding: '22px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h3 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '17px', margin: '0 0 2px', fontWeight: 600 }}>
              Academic Calendar Milestones — Term II
            </h3>
            <span style={{ fontSize: '12.5px', color: '#586355' }}>Approved University Schedule for AY 2026–27</span>
          </div>
          <span className="badge done">On Track</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px' }}>
          {calendarEvents.map((evt, idx) => (
            <div
              key={idx}
              style={{
                background: '#FAFCF9',
                border: '1px solid #DDE3DA',
                borderRadius: '6px',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '8px',
              }}
            >
              <div>
                <span className={`badge ${evt.tag}`} style={{ fontSize: '10.5px', marginBottom: '6px' }}>
                  {evt.status}
                </span>
                <div style={{ fontWeight: 600, fontSize: '13.5px', color: '#1E2A22' }}>{evt.title}</div>
                <div style={{ fontSize: '11.5px', color: '#687364', marginTop: '2px' }}>{evt.dept}</div>
              </div>
              <div
                className="mono"
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#1F462F',
                  paddingTop: '8px',
                  borderTop: '1px dashed #DDE3DA',
                }}
              >
                📅 {evt.date}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}