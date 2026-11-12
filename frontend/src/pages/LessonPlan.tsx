import { useState } from 'react';
import { api } from '../lib/auth';
import { useApi } from '../lib/useApi';
import { Empty, ErrorLine, Modal, Status, fmtFull, inputCss, labelCss, primaryBtn, todayISO } from '../lib/ui';

interface Lecture {
  id: number; lecture_no: number; unit: string | null; topic: string; teaching_method: string;
  planned_date: string | null; conducted_date: string | null;
}
interface Outcome { id: number; code: string; description: string }
interface Result { id: number; exam_type: string; appeared: number; passed: number; pass_percent: number; remarks: string }

export default function LessonPlan() {
  const lessons = useApi<Lecture[]>('/lesson-plans/full');
  const outcomes = useApi<Outcome[]>('/courses/outcomes');
  const results = useApi<Result[]>('/results');

  const [filter, setFilter] = useState<'all' | 'pending' | 'conducted'>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [topic, setTopic] = useState('');
  const [method, setMethod] = useState('Lecture');
  const [planned, setPlanned] = useState(todayISO());
  const [editing, setEditing] = useState<number | null>(null);
  const [tempDate, setTempDate] = useState(todayISO());
  const [msg, setMsg] = useState('');

  const [coCode, setCoCode] = useState('');
  const [coDesc, setCoDesc] = useState('');
  const [exam, setExam] = useState('');
  const [appeared, setAppeared] = useState('');
  const [passed, setPassed] = useState('');

  if (!lessons.data) return <Status loading={lessons.loading} error={lessons.error} onRetry={lessons.reload} />;
  const list = lessons.data;
  const today = todayISO();
  const conductedCount = list.filter(l => l.conducted_date).length;
  const shown = list.filter(l => filter === 'all' || (filter === 'conducted' ? l.conducted_date : !l.conducted_date));

  const run = async (fn: () => Promise<unknown>, after: () => void) => {
    setMsg('');
    try { await fn(); after(); } catch (e: any) { setMsg(e.message); }
  };

  const addLecture = (e: React.FormEvent) => {
    e.preventDefault();
    run(() => api('/lesson-plans', { method: 'POST', body: JSON.stringify({ topic, teaching_method: method, planned_date: planned }) }),
      () => { setTopic(''); setShowAdd(false); lessons.reload(); });
  };
  const setConducted = (id: number, date: string | null) =>
    run(() => api(`/lesson-plans/${id}/conducted`, { method: 'PUT', body: JSON.stringify({ conducted_date: date }) }),
      () => { setEditing(null); lessons.reload(); });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      <div className="card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '20px', margin: '0 0 4px', fontWeight: 600 }}>Lecture-wise Lesson Plan</h2>
            <span className="badge done">{conductedCount} of {list.length} conducted</span>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <div style={{ display: 'flex', backgroundColor: '#F0F2EB', padding: '3px', borderRadius: '5px' }}>
              {(['all', 'pending', 'conducted'] as const).map(f => (
                <button key={f} onClick={() => setFilter(f)} style={{ padding: '5px 12px', border: 'none', borderRadius: '4px', fontSize: '12.5px', fontWeight: filter === f ? 600 : 400, background: filter === f ? '#fff' : 'transparent', color: filter === f ? '#1F462F' : '#586355', cursor: 'pointer', textTransform: 'capitalize' }}>{f}</button>
              ))}
            </div>
            <button onClick={() => setShowAdd(true)} style={primaryBtn}>+ Add lecture</button>
          </div>
        </div>
        <ErrorLine msg={msg} />

        {shown.length === 0 ? (
          <Empty>{list.length === 0 ? 'No lectures planned yet. Click "Add lecture" to start your lesson plan.' : 'Nothing matches this filter.'}</Empty>
        ) : (
          <div style={{ overflowX: 'auto', border: '1px solid #DDE1D6', borderRadius: '6px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', background: '#fff' }}>
              <thead>
                <tr style={{ background: '#F8FAF7', borderBottom: '2px solid #D4DCD2' }}>
                  <th style={{ width: '60px', padding: '10px 12px', textAlign: 'center', color: '#4E5A4B' }}>No.</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left', color: '#4E5A4B' }}>Planned Topic</th>
                  <th style={{ width: '130px', padding: '10px 12px', textAlign: 'left', color: '#4E5A4B' }}>Method</th>
                  <th style={{ width: '110px', padding: '10px 12px', textAlign: 'left', color: '#4E5A4B' }}>Planned</th>
                  <th style={{ width: '230px', padding: '10px 12px', textAlign: 'left', color: '#4E5A4B' }}>Conducted</th>
                  <th style={{ width: '100px', padding: '10px 12px', textAlign: 'center', color: '#4E5A4B' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {shown.map(l => {
                  const late = !l.conducted_date && l.planned_date && l.planned_date < today;
                  return (
                    <tr key={l.id} style={{ borderBottom: '1px solid #EBEFE8', background: late ? '#FDF8F7' : undefined }}>
                      <td className="mono" style={{ textAlign: 'center', padding: '10px', fontWeight: 600 }}>{l.lecture_no}</td>
                      <td style={{ padding: '10px 14px' }}>{l.topic}</td>
                      <td style={{ padding: '10px 12px' }}>{l.teaching_method}</td>
                      <td className="mono" style={{ padding: '10px 12px' }}>{fmtFull(l.planned_date)}</td>
                      <td style={{ padding: '8px 12px' }}>
                        {editing === l.id ? (
                          <span style={{ display: 'flex', gap: '6px' }}>
                            <input type="date" value={tempDate} max={today} onChange={e => setTempDate(e.target.value)} style={{ ...inputCss, padding: '4px 6px' }} />
                            <button onClick={() => setConducted(l.id, tempDate)} style={{ ...primaryBtn, padding: '4px 10px' }}>Save</button>
                            <button onClick={() => setEditing(null)} className="btn" style={{ padding: '4px 8px' }}>✕</button>
                          </span>
                        ) : l.conducted_date ? (
                          <span><span className="mono">{fmtFull(l.conducted_date)}</span>{' '}
                            <a onClick={() => setConducted(l.id, null)} style={{ color: '#A64B34', cursor: 'pointer', fontSize: '11.5px', marginLeft: '6px' }}>undo</a></span>
                        ) : (
                          <button className="btn" onClick={() => { setEditing(l.id); setTempDate(today); }} style={{ padding: '4px 10px', fontSize: '12px' }}>Mark conducted</button>
                        )}
                      </td>
                      <td style={{ textAlign: 'center', padding: '10px' }}>
                        <span className={`badge ${l.conducted_date ? 'done' : late ? 'overdue' : 'pending'}`}>{l.conducted_date ? 'Conducted' : late ? 'Overdue' : 'Planned'}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
        <div className="card">
          <h3 style={{ fontSize: '15px', margin: '0 0 14px', fontWeight: 600 }}>Course Outcomes</h3>
          {outcomes.data && outcomes.data.length === 0 && <div style={{ color: '#788474', fontSize: '13px', marginBottom: '10px' }}>No course outcomes added yet.</div>}
          {outcomes.data?.map(o => (
            <div key={o.id} style={{ display: 'flex', gap: '10px', padding: '6px 0', borderBottom: '1px solid #EBEFE8', fontSize: '13px' }}>
              <strong style={{ width: '48px', color: '#1F462F' }}>{o.code}</strong><span>{o.description}</span>
            </div>
          ))}
          <form onSubmit={e => { e.preventDefault(); run(() => api('/courses/outcomes', { method: 'POST', body: JSON.stringify({ code: coCode, description: coDesc }) }), () => { setCoCode(''); setCoDesc(''); outcomes.reload(); }); }}
            style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
            <input value={coCode} onChange={e => setCoCode(e.target.value)} placeholder="CO1" style={{ ...inputCss, width: '70px' }} />
            <input value={coDesc} onChange={e => setCoDesc(e.target.value)} placeholder="Outcome description" style={inputCss} />
            <button type="submit" style={primaryBtn}>Add</button>
          </form>
        </div>

        <div className="card">
          <h3 style={{ fontSize: '15px', margin: '0 0 14px', fontWeight: 600 }}>Result Analysis</h3>
          {results.data && results.data.length === 0 && <div style={{ color: '#788474', fontSize: '13px', marginBottom: '10px' }}>No results recorded yet.</div>}
          {results.data && results.data.length > 0 && (
            <table style={{ width: '100%', fontSize: '13px' }}>
              <thead><tr style={{ borderBottom: '1px solid #C6CCBE', color: '#586355' }}>
                <th style={{ textAlign: 'left', padding: '6px' }}>Exam</th><th style={{ padding: '6px' }}>Appeared</th><th style={{ padding: '6px' }}>Passed</th><th style={{ textAlign: 'right', padding: '6px' }}>Pass %</th></tr></thead>
              <tbody>{results.data.map(r => (
                <tr key={r.id} style={{ borderBottom: '1px solid #EBEFE8' }}>
                  <td style={{ padding: '6px' }}>{r.exam_type}</td><td style={{ textAlign: 'center' }}>{r.appeared}</td><td style={{ textAlign: 'center' }}>{r.passed}</td>
                  <td style={{ textAlign: 'right', padding: '6px' }}><span className={`badge ${r.pass_percent >= 75 ? 'done' : 'overdue'}`}>{r.pass_percent}%</span></td>
                </tr>))}</tbody>
            </table>
          )}
          <form onSubmit={e => { e.preventDefault(); run(() => api('/results', { method: 'POST', body: JSON.stringify({ exam_type: exam, appeared: Number(appeared), passed: Number(passed) }) }), () => { setExam(''); setAppeared(''); setPassed(''); results.reload(); }); }}
            style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
            <input value={exam} onChange={e => setExam(e.target.value)} placeholder="CIA1 / ESE" style={inputCss} />
            <input type="number" min={1} value={appeared} onChange={e => setAppeared(e.target.value)} placeholder="Appeared" style={{ ...inputCss, width: '90px' }} />
            <input type="number" min={0} value={passed} onChange={e => setPassed(e.target.value)} placeholder="Passed" style={{ ...inputCss, width: '80px' }} />
            <button type="submit" style={primaryBtn}>Add</button>
          </form>
        </div>
      </div>

      {showAdd && (
        <Modal title="Add Lecture to Lesson Plan" onClose={() => setShowAdd(false)}>
          <form onSubmit={addLecture}>
            <div style={{ marginBottom: '12px' }}><label style={labelCss}>Lecture Topic</label>
              <input required value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g. Subnetting & CIDR Calculation" style={inputCss} /></div>
            <div style={{ marginBottom: '12px' }}><label style={labelCss}>Teaching Method</label>
              <select value={method} onChange={e => setMethod(e.target.value)} style={inputCss}>
                <option>Lecture</option><option>Lecture + PPT</option><option>Chalk &amp; Board</option><option>Case Study</option><option>Live Demo / Simulation</option></select></div>
            <div style={{ marginBottom: '16px' }}><label style={labelCss}>Planned Date</label>
              <input type="date" required value={planned} onChange={e => setPlanned(e.target.value)} style={inputCss} /></div>
            <button type="submit" style={{ ...primaryBtn, width: '100%', padding: '10px' }}>Add to plan</button>
          </form>
        </Modal>
      )}
    </div>
  );
}