import { useApi } from '../lib/useApi';
import { Status } from '../lib/ui';
import type { TabType } from '../components/Sidebar';

interface Dash {
  user: { full_name: string; role: string };
  context: { course: string | null; class: string | null };
  stats: {
    total_lectures: number; conducted: number; overdue: number; avg_attendance: number;
    students: number; defaulters: number; project_groups: number; logs_this_week: number;
  };
  today_slots: { id: number; start_time: string; end_time: string; room: string; course: string; class: string }[];
  alerts: { tab: TabType; text: string; action: string }[];
}

const pad = (n: number) => String(n).padStart(2, '0');

export default function Dashboard({ setActiveTab }: { setActiveTab: (tab: TabType) => void }) {
  // refreshes itself every 30 s, so numbers stay live
  const { data, loading, error, reload } = useApi<Dash>('/me/dashboard', 30000);
  if (!data) return <Status loading={loading} error={error} onRetry={reload} />;

  const now = new Date();
  const hhmm = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const greet = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening';
  const dateText = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
  const s = data.stats;
  const complete = s.total_lectures > 0 && s.conducted >= s.total_lectures;

  const card = (value: string, label: string, badge: string, kind: 'done' | 'overdue' | 'pending') => (
    <div className="card">
      <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: '32px', marginBottom: '6px' }}>{value}</div>
      <div style={{ fontSize: '12.5px', color: '#586355' }}>{label}</div>
      <span className={`badge ${kind}`} style={{ marginTop: '8px' }}>{badge}</span>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '22px' }}>
        <div>
          <h1 style={{ fontSize: '23px', margin: '0 0 4px', fontWeight: 600, fontFamily: "'Source Serif 4', serif" }}>
            {greet}, {data.user.full_name}
          </h1>
          <div style={{ color: '#586355', fontSize: '13.5px' }}>
            {dateText} · {data.today_slots.length} lecture{data.today_slots.length === 1 ? '' : 's'} scheduled today
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn" onClick={() => setActiveTab('attendance')}>Mark today's attendance</button>
          <button className="btn solid" onClick={() => setActiveTab('lessonplan')}>Log a lecture</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '18px', marginBottom: '22px' }}>
        {card(`${s.conducted} / ${s.total_lectures}`, `Lectures conducted — ${data.context.course ?? 'no course'}`,
          complete ? 'Course complete' : s.total_lectures ? `${Math.round((s.conducted * 100) / s.total_lectures)}% of plan` : 'No lesson plan yet',
          complete ? 'done' : 'pending')}
        {card(String(s.overdue), 'Lesson plan entries awaiting a conducted date', s.overdue ? 'Update needed' : 'Up to date', s.overdue ? 'overdue' : 'done')}
        {card(s.students ? `${s.avg_attendance}%` : '—', `Average attendance${data.context.class ? `, ${data.context.class}` : ''}`,
          s.students ? (s.defaulters ? `${s.defaulters} defaulter${s.defaulters === 1 ? '' : 's'}` : 'No defaulters') : 'No attendance yet',
          s.defaulters ? 'overdue' : 'done')}
        {card(String(s.project_groups), 'Project groups you guide', `${s.logs_this_week} meeting log${s.logs_this_week === 1 ? '' : 's'} this week`, 'done')}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '18px' }}>
        <div className="card">
          <h3 style={{ fontSize: '14px', margin: '0 0 14px', fontWeight: 600 }}>
            Today's timetable <span onClick={() => setActiveTab('timetable')} style={{ color: '#2D5F45', cursor: 'pointer', float: 'right' }}>View full week →</span>
          </h3>
          {data.today_slots.length === 0 ? (
            <div style={{ padding: '16px 8px', color: '#788474', fontSize: '13px' }}>No classes scheduled today.</div>
          ) : (
            <table style={{ width: '100%', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #C6CCBE', color: '#586355' }}>
                  <th style={{ textAlign: 'left', padding: '8px' }}>Time</th>
                  <th style={{ textAlign: 'left', padding: '8px' }}>Course</th>
                  <th style={{ textAlign: 'left', padding: '8px' }}>Room</th>
                  <th style={{ textAlign: 'right', padding: '8px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.today_slots.map(sl => {
                  const state = hhmm >= sl.end_time ? 'done' : hhmm >= sl.start_time ? 'now' : 'next';
                  return (
                    <tr key={sl.id} style={{ borderBottom: '1px solid #DDE1D6' }}>
                      <td className="mono" style={{ padding: '8px' }}>{sl.start_time}–{sl.end_time}</td>
                      <td style={{ padding: '8px' }}>{sl.course} <span style={{ color: '#788474' }}>({sl.class})</span></td>
                      <td style={{ padding: '8px' }}>{sl.room || '—'}</td>
                      <td style={{ textAlign: 'right', padding: '8px' }}>
                        <span className={`badge ${state === 'done' ? 'done' : 'pending'}`}>
                          {state === 'done' ? 'Completed' : state === 'now' ? 'In progress' : `Upcoming, ${sl.start_time}`}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <div className="card">
          <h3 style={{ fontSize: '14px', margin: '0 0 14px', fontWeight: 600 }}>Needs your attention</h3>
          {data.alerts.length === 0 ? (
            <div style={{ color: '#788474', fontSize: '13px' }}>Nothing pending. All caught up.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {data.alerts.map((a, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', borderBottom: i < data.alerts.length - 1 ? '1px solid #DDE1D6' : 'none', paddingBottom: '10px' }}>
                  <span>{a.text}</span>
                  <a onClick={() => setActiveTab(a.tab)} style={{ color: '#2D5F45', cursor: 'pointer', fontWeight: 500 }}>{a.action}</a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}