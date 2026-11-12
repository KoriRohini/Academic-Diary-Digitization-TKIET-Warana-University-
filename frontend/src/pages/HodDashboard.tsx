import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/auth';
import type { UserRole } from '../lib/auth';
import { useApi } from '../lib/useApi';
import { Empty, ErrorLine, Modal, Status, fmtFull, inputCss, labelCss, primaryBtn, todayISO } from '../lib/ui';

interface LessonRef { lecture_no: number; topic: string; date: string }
interface Faculty {
  id: number; name: string; email: string; course: string; class: string;
  planned: number; conducted: number; delivery_percent: number; avg_attendance: number; students: number; status: string;
  yesterday: LessonRef | null; today_conducted: LessonRef | null; today_planned: LessonRef | null; tomorrow: LessonRef | null;
  today_slots: { start_time: string; end_time: string; room: string }[];
}
interface Dept {
  id: number; code: string; name: string; hod: { name: string; email: string; employee_code: string | null } | null;
  faculty_count: number; avg_delivery: number; avg_attendance: number; faculty: Faculty[];
}
interface Overview { viewer: { name: string; role: string }; departments: Dept[] }
interface MeetingSummary { invited: number; accepted: string[]; declined: { name: string; reason: string; at: string | null }[]; pending: string[] }
interface Meeting { id: number; title: string; date: string; time: string; venue: string; attendees: string; agenda: string; level: string; convenor: string; summary?: MeetingSummary }

export default function HodDashboard({ userRole }: { userRole: UserRole }) {
  const isPrincipal = userRole === 'Dean Academic';
  const ov = useApi<Overview>('/hod/overview', 30000);   // live: refreshes every 30 s
  const mt = useApi<Meeting[]>('/hod/meetings', 30000);   // live: new responses appear within 30 s
  const [deptId, setDeptId] = useState<number | null>(null);
  const [facId, setFacId] = useState<number | null>(null);
  const [showMeeting, setShowMeeting] = useState(false);
  const [msg, setMsg] = useState('');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayISO());
  const [time, setTime] = useState('03:30 PM');
  const [venue, setVenue] = useState('');
  const [attendees, setAttendees] = useState(isPrincipal ? 'All Department Heads (HODs)' : 'All Department Faculty');
  const [agenda, setAgenda] = useState('');

  // When a faculty row is clicked, scroll the inspector panel into view.
  const inspectorRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (facId !== null) {
      // wait one tick so the panel exists in the DOM before scrolling
      setTimeout(() => inspectorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
    }
  }, [facId]);

  if (!ov.data) return <Status loading={ov.loading} error={ov.error} onRetry={ov.reload} />;
  const depts = ov.data.departments;
  const dept = depts.find(d => d.id === deptId) ?? depts[0];
  const fac = dept?.faculty.find(f => f.id === facId) ?? null;

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    try {
      await api('/hod/meetings', { method: 'POST', body: JSON.stringify({ title, meeting_date: date, meeting_time: time, venue, attendees, agenda }) });
      setShowMeeting(false); setTitle(''); setAgenda('');
      mt.reload();
    } catch (err: any) { setMsg(err.message); }
  };

  const lessonLine = (l: LessonRef | null, empty: string) => l ? <span>Lecture {l.lecture_no}: {l.topic}</span> : <span style={{ color: '#788474' }}>{empty}</span>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      <div className="card" style={{ padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#FAFCF9', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '20px', margin: 0, fontWeight: 600 }}>
              {isPrincipal ? 'Principal & Academic Council Control Room' : `${dept?.name ?? 'Department'} — Oversight`}
            </h2>
            <span className="badge done" style={{ fontSize: '11px' }}>{isPrincipal ? 'Institutional Governance' : 'Departmental Governance'}</span>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#586355' }}>Live data from faculty diaries · refreshes every 30 seconds</p>
        </div>
        <button onClick={() => setShowMeeting(true)} style={{ ...primaryBtn, backgroundColor: '#1F462F', padding: '8px 16px' }}>
          📅 {isPrincipal ? 'Convene Principal / HODs Meeting' : 'Convene Faculty Meeting'}
        </button>
      </div>

      {depts.length === 0 ? <Empty>No departments found.</Empty> : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
            {depts.map(d => {
              const sel = d.id === dept.id;
              return (
                <div key={d.id} onClick={() => { setDeptId(d.id); setFacId(null); }} className="card"
                  style={{ cursor: 'pointer', padding: '18px 20px', border: sel ? '2px solid #2D5F45' : '1px solid #DDE1D6', backgroundColor: sel ? '#F6FAF7' : '#fff' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '4px', background: sel ? '#1F462F' : '#E6EEE7', color: sel ? '#fff' : '#1F462F' }}>{d.code}</span>
                    <span className="badge done" style={{ fontSize: '10px' }}>{d.avg_delivery}% Delivery</span>
                  </div>
                  <h4 style={{ margin: '0 0 4px', fontSize: '14.5px' }}>{d.name}</h4>
                  <div style={{ fontSize: '12.5px', color: '#586355', marginBottom: '12px' }}>HOD: <strong style={{ color: '#1F462F' }}>{d.hod?.name ?? 'Not assigned'}</strong></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #EBEFE8', paddingTop: '10px', fontSize: '11.5px', color: '#788474' }}>
                    <span>👥 {d.faculty_count} Faculty</span><span>Avg Attn: {d.avg_attendance}%</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="card" style={{ padding: '22px 24px' }}>
            <div style={{ paddingBottom: '16px', borderBottom: '1px solid #DDE1D6', marginBottom: '18px' }}>
              <h3 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '19px', margin: 0, fontWeight: 600 }}>
                {dept.hod?.name ?? 'No HOD assigned'} <span className="badge done" style={{ fontSize: '10.5px' }}>Head of Department</span>
              </h3>
              <div style={{ fontSize: '13px', color: '#586355', marginTop: '2px' }}>
                {dept.name}{dept.hod && ` · ✉ ${dept.hod.email}`}{dept.hod?.employee_code && ` · ID ${dept.hod.employee_code}`}
              </div>
            </div>

            <h4 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '16px', margin: '0 0 2px', fontWeight: 600 }}>Supervised Faculty &amp; Lecture Tracker</h4>
            <div style={{ fontSize: '12px', color: '#586355', marginBottom: '14px' }}>💡 Click a faculty row to see yesterday's, today's and tomorrow's lectures.</div>

            {dept.faculty.length === 0 ? <Empty>No faculty have a course allocation in this department yet.</Empty> : (
              <div style={{ overflowX: 'auto', border: '1px solid #DDE1D6', borderRadius: '6px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', background: '#fff' }}>
                  <thead><tr style={{ background: '#F8FAF7', borderBottom: '2px solid #D4DCD2' }}>
                    <th style={{ padding: '10px 14px', textAlign: 'left', color: '#4E5A4B' }}>Faculty Member</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left', color: '#4E5A4B' }}>Course &amp; Class</th>
                    <th style={{ width: '170px', padding: '10px 12px', textAlign: 'left', color: '#4E5A4B' }}>Syllabus Delivery</th>
                    <th style={{ width: '170px', padding: '10px 12px', textAlign: 'left', color: '#4E5A4B' }}>Today</th>
                    <th style={{ width: '90px', padding: '10px', textAlign: 'center', color: '#4E5A4B' }}>Attn %</th>
                    <th style={{ width: '130px', padding: '10px 12px', textAlign: 'center', color: '#4E5A4B' }}>Status</th>
                  </tr></thead>
                  <tbody>{dept.faculty.map(f => (
                    <tr key={f.id} onClick={() => setFacId(f.id)} style={{ borderBottom: '1px solid #EBEFE8', cursor: 'pointer', backgroundColor: fac?.id === f.id ? '#F2F6F3' : 'transparent' }}>
                      <td style={{ padding: '12px 14px' }}><div style={{ fontWeight: 600, color: '#1F462F' }}>👤 {f.name}</div><div style={{ fontSize: '11px', color: '#788474' }}>{f.email}</div></td>
                      <td style={{ padding: '12px 14px' }}><div style={{ fontWeight: 500 }}>{f.course}</div><div style={{ fontSize: '11.5px', color: '#586355' }}>{f.class}</div></td>
                      <td style={{ padding: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', marginBottom: '3px' }}><span>{f.conducted} / {f.planned}</span><strong>{f.delivery_percent}%</strong></div>
                        <div style={{ height: 6, background: '#F0F2EB', borderRadius: 3, overflow: 'hidden' }}><div style={{ width: `${f.delivery_percent}%`, height: '100%', backgroundColor: f.delivery_percent >= 90 ? '#2D5F45' : f.delivery_percent >= 75 ? '#A9895F' : '#A64B34' }} /></div>
                      </td>
                      <td style={{ padding: '12px', fontSize: '12px' }}>
                        {f.today_slots.length ? f.today_slots.map((s, i) => <div key={i}>{s.start_time}–{s.end_time} {s.room && `(${s.room})`}</div>) : <span style={{ color: '#788474' }}>No class</span>}
                      </td>
                      <td style={{ textAlign: 'center', padding: '12px' }}><span className={`badge ${f.students && f.avg_attendance < 75 ? 'overdue' : 'done'}`}>{f.students ? `${f.avg_attendance}%` : '—'}</span></td>
                      <td style={{ textAlign: 'center', padding: '12px' }}><span className={`badge ${f.status === 'Compliant' ? 'done' : f.status === 'Lagging' ? 'overdue' : 'pending'}`}>{f.status}</span></td>
                    </tr>))}</tbody>
                </table>
              </div>
            )}

            {fac && (
              <div ref={inspectorRef} style={{ marginTop: '18px', padding: '16px 18px', border: '1px solid #C2D9C8', borderRadius: '6px', background: '#FAFCF9' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <strong style={{ fontSize: '14.5px' }}>{fac.name} — lecture inspector</strong>
                  <a onClick={() => setFacId(null)} style={{ color: '#2D5F45', cursor: 'pointer', fontSize: '12.5px' }}>Close</a>
                </div>
                <div style={{ fontSize: '12.5px', color: '#586355', marginBottom: '12px' }}>
                  {fac.course} · {fac.class} · {fac.conducted}/{fac.planned} lectures conducted ({fac.delivery_percent}%)
                  {fac.students ? ` · Avg attendance ${fac.avg_attendance}%` : ''} · {fac.status}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px', fontSize: '13px' }}>
                  <div><div style={{ fontSize: '11.5px', color: '#788474', marginBottom: '3px' }}>YESTERDAY (conducted)</div>{lessonLine(fac.yesterday, 'No lecture recorded')}</div>
                  <div><div style={{ fontSize: '11.5px', color: '#788474', marginBottom: '3px' }}>TODAY</div>
                    {fac.today_conducted ? <>{lessonLine(fac.today_conducted, '')} <span className="badge done" style={{ fontSize: '10px' }}>Conducted</span></> : lessonLine(fac.today_planned, 'Nothing planned')}</div>
                  <div><div style={{ fontSize: '11.5px', color: '#788474', marginBottom: '3px' }}>TOMORROW (planned)</div>{lessonLine(fac.tomorrow, 'Nothing planned')}</div>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      <div className="card" style={{ padding: '20px 24px' }}>
        <h3 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '17px', margin: '0 0 14px', fontWeight: 600 }}>Scheduled Meetings</h3>
        {!mt.data || mt.data.length === 0 ? <Empty>No meetings scheduled.</Empty> : mt.data.map(m => (
          <div key={m.id} style={{ padding: '12px 0', borderBottom: '1px solid #EBEFE8' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><strong style={{ fontSize: '14px' }}>{m.title}</strong><span className="badge done" style={{ fontSize: '10.5px' }}>{m.level}</span></div>
            <div style={{ fontSize: '12.5px', color: '#586355', margin: '3px 0' }}>📅 {fmtFull(m.date)} {m.time} · 📍 {m.venue || 'Venue TBD'} · 👥 {m.attendees}</div>
            <div style={{ fontSize: '13px' }}>{m.agenda}</div>
            {m.summary && (
              <div style={{ marginTop: '8px' }}>
                <div style={{ fontSize: '12px', display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                  <span style={{ color: '#2D5F45' }} title={m.summary.accepted.join(', ')}>✅ {m.summary.accepted.length} accepted</span>
                  <span style={{ color: '#A64B34' }}>❌ {m.summary.declined.length} not attending</span>
                  <span style={{ color: '#788474' }}>⏳ {m.summary.pending.length} awaiting response</span>
                  <span style={{ color: '#788474' }}>of {m.summary.invited} invited</span>
                </div>
                {m.summary.declined.map((d, i) => (
                  <div key={i} style={{ fontSize: '12.5px', background: '#FCEEEA', border: '1px solid #E8C3B8', borderRadius: '4px', padding: '6px 10px', marginTop: '5px' }}>
                    <strong>{d.name}</strong> will not attend. Reason: {d.reason}
                  </div>
                ))}
                {m.summary.pending.length > 0 && (
                  <div style={{ fontSize: '11.5px', color: '#788474', marginTop: '4px' }}>Awaiting response: {m.summary.pending.join(', ')}</div>
                )}
              </div>
            )}
            <div style={{ fontSize: '11.5px', color: '#788474', marginTop: '3px' }}>Convened by {m.convenor}</div>
          </div>
        ))}
      </div>

      {showMeeting && (
        <Modal title={isPrincipal ? 'Convene Institutional Meeting' : 'Convene Department Meeting'} onClose={() => setShowMeeting(false)}>
          <form onSubmit={create}>
            <div style={{ marginBottom: '12px' }}><label style={labelCss}>Meeting Title</label><input required value={title} onChange={e => setTitle(e.target.value)} style={inputCss} /></div>
            <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
              <div style={{ flex: 1 }}><label style={labelCss}>Date</label><input type="date" required value={date} onChange={e => setDate(e.target.value)} style={inputCss} /></div>
              <div style={{ flex: 1 }}><label style={labelCss}>Time</label><input value={time} onChange={e => setTime(e.target.value)} style={inputCss} /></div>
            </div>
            <div style={{ marginBottom: '12px' }}><label style={labelCss}>Venue</label><input value={venue} onChange={e => setVenue(e.target.value)} style={inputCss} /></div>
            <div style={{ marginBottom: '12px' }}><label style={labelCss}>Attendees</label><input value={attendees} onChange={e => setAttendees(e.target.value)} style={inputCss} /></div>
            <div style={{ marginBottom: '16px' }}><label style={labelCss}>Agenda</label><textarea value={agenda} onChange={e => setAgenda(e.target.value)} rows={3} style={inputCss} /></div>
            <ErrorLine msg={msg} />
            <button type="submit" style={{ ...primaryBtn, width: '100%', padding: '10px' }}>Schedule meeting</button>
          </form>
        </Modal>
      )}
    </div>
  );
}