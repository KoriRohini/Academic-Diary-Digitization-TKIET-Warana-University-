import { useApi } from '../lib/useApi';
import { Empty, fmtFull } from '../lib/ui';

interface Meeting {
  id: number; title: string; date: string; time: string; venue: string;
  attendees: string; agenda: string; level: string; convenor: string;
}

/** Lists the meetings / seminars this user accepted. Drop it into the Projects & Seminars page. */
export default function AcceptedMeetings() {
  const acc = useApi<Meeting[]>('/me/meetings/accepted', 30000);
  const list = acc.data ?? [];

  return (
    <div className="card" style={{ padding: '20px 24px' }}>
      <h3 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '17px', margin: '0 0 4px', fontWeight: 600 }}>
        Meetings &amp; Seminars I'm attending
      </h3>
      <div style={{ fontSize: '12px', color: '#586355', marginBottom: '12px' }}>
        Meetings you accepted from the notification bell appear here.
      </div>
      {list.length === 0 ? <Empty>No accepted meetings yet.</Empty> : list.map(mt => (
        <div key={mt.id} style={{ padding: '12px 0', borderBottom: '1px solid #EBEFE8' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
            <strong style={{ fontSize: '14px' }}>{mt.title}</strong>
            <span className="badge done" style={{ fontSize: '10.5px' }}>{mt.level}</span>
          </div>
          <div style={{ fontSize: '12.5px', color: '#586355', margin: '3px 0' }}>
            📅 {fmtFull(mt.date)} {mt.time} · 📍 {mt.venue || 'Venue TBD'} · 👥 {mt.attendees}
          </div>
          {mt.agenda && <div style={{ fontSize: '13px' }}>{mt.agenda}</div>}
          <div style={{ fontSize: '11.5px', color: '#788474', marginTop: '3px' }}>Convened by {mt.convenor}</div>
        </div>
      ))}
    </div>
  );
}