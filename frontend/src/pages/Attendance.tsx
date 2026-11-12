import { useState } from 'react';
import { api } from '../lib/auth';
import { useApi } from '../lib/useApi';
import { Empty, ErrorLine, Modal, Status, downloadCSV, fmt, inputCss, labelCss, primaryBtn, todayISO } from '../lib/ui';

type Mark = 'P' | 'A' | null;
interface Register {
  course: string; course_code: string; class: string; target_lectures: number;
  sessions: string[];
  students: { student_id: number; roll_no: string; name: string; records: Mark[] }[];
}

const stats = (records: Mark[]) => {
  const conducted = records.filter(r => r).length;
  const present = records.filter(r => r === 'P').length;
  return { conducted, present, pct: conducted ? Math.round((present * 100) / conducted) : 0 };
};

export default function Attendance() {
  const { data, loading, error, reload, setData } = useApi<Register>('/attendance/register');
  const [filterMode, setFilterMode] = useState<'all' | 'defaulters'>('all');
  const [msg, setMsg] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [roll, setRoll] = useState('');
  const [name, setName] = useState('');

  if (!data) return <Status loading={loading} error={error} onRetry={reload} />;

  const { sessions, students } = data;
  const total = students.length;
  const defaulterCount = students.filter(s => stats(s.records).conducted > 0 && stats(s.records).pct < 75).length;
  const marked = students.filter(s => stats(s.records).conducted > 0);
  const overallAvg = marked.length ? Math.round(marked.reduce((a, s) => a + stats(s.records).pct, 0) / marked.length) : 0;
  const shown = filterMode === 'defaulters' ? students.filter(s => stats(s.records).conducted > 0 && stats(s.records).pct < 75) : students;

  const call = async (fn: () => Promise<unknown>) => {
    setMsg('');
    try { await fn(); } catch (e: any) { setMsg(e.message); reload(); }
  };

  // click cycles P -> A -> unmarked -> P; UI updates instantly, server saves in background
  const toggle = (studentId: number, col: number) => {
    const st = data.students.find(s => s.student_id === studentId)!;
    const cur = st.records[col];
    const next: Mark = cur === 'P' ? 'A' : cur === 'A' ? null : 'P';
    setData({ ...data, students: data.students.map(s => s.student_id === studentId ? { ...s, records: s.records.map((r, i) => (i === col ? next : r)) } : s) });
    call(() => api('/attendance/mark', { method: 'PUT', body: JSON.stringify({ student_id: studentId, lecture_date: sessions[col], status: next }) }));
  };

  const allPresent = (col: number) => {
    setData({ ...data, students: data.students.map(s => ({ ...s, records: s.records.map((r, i) => (i === col ? 'P' : r)) })) });
    call(() => api('/attendance/mark-all', { method: 'PUT', body: JSON.stringify({ lecture_date: sessions[col] }) }));
  };

  const addToday = () => call(async () => { await api('/attendance/sessions', { method: 'POST', body: JSON.stringify({ lecture_date: todayISO() }) }); reload(); });

  const addStudent = (e: React.FormEvent) => {
    e.preventDefault();
    call(async () => { await api('/students', { method: 'POST', body: JSON.stringify({ roll_no: roll, name }) }); setRoll(''); setName(''); setShowAdd(false); reload(); });
  };

  const exportCSV = () => {
    const rows: (string | number)[][] = [['Roll No', 'Student Name', ...sessions.map(fmt), 'Conducted', 'Present', 'Percentage']];
    students.forEach(s => { const x = stats(s.records); rows.push([s.roll_no, s.name, ...s.records.map(r => r ?? '—'), x.conducted, x.present, `${x.pct}%`]); });
    downloadCSV(`attendance_${data.course_code || 'register'}.csv`, rows);
  };

  const metric = (label: string, value: string, sub: ReactNodeLike, color?: string) => (
    <div className="card" style={{ padding: '16px' }}>
      <div style={{ fontSize: '12px', color: '#586355' }}>{label}</div>
      <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: '26px', fontWeight: 600, marginTop: '2px', color }}>{value}</div>
      <div style={{ marginTop: '4px' }}>{sub}</div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        {metric('Total Enrolled', `${total} Students`, <span style={{ fontSize: '11.5px', color: '#2D5F45' }}>{data.class}</span>)}
        {metric('Conducted Lectures', `${sessions.length} Slots`, <span style={{ fontSize: '11.5px', color: '#586355' }}>Planned in lesson plan: {data.target_lectures}</span>)}
        {metric('Class Average', marked.length ? `${overallAvg}%` : '—', <span className={`badge ${overallAvg >= 75 ? 'done' : 'overdue'}`} style={{ fontSize: '10.5px' }}>{overallAvg >= 75 ? 'Above 75% Norm' : 'Below 75% Norm'}</span>, '#1F462F')}
        {metric('Defaulters (<75%)', String(defaulterCount), <span className={`badge ${defaulterCount ? 'overdue' : 'done'}`} style={{ fontSize: '10.5px' }}>{defaulterCount ? 'Parents Letter Due' : 'All Clear'}</span>, defaulterCount ? '#A64B34' : '#2D5F45')}
      </div>

      <div className="card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '20px', margin: '0 0 4px', fontWeight: 600 }}>Roll Call &amp; Cumulative Attendance Sheet</h2>
            <div style={{ fontSize: '13px', color: '#586355' }}>Course: {data.course} ({data.course_code}) · Click any cell to toggle (P / A / —)</div>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', backgroundColor: '#F0F2EB', padding: '3px', borderRadius: '5px' }}>
              {(['all', 'defaulters'] as const).map(f => (
                <button key={f} onClick={() => setFilterMode(f)} style={{ padding: '5px 12px', border: 'none', borderRadius: '4px', fontSize: '12.5px', fontWeight: filterMode === f ? 600 : 400, background: filterMode === f ? '#fff' : 'transparent', color: filterMode === f ? (f === 'all' ? '#1F462F' : '#A64B34') : '#586355', cursor: 'pointer' }}>
                  {f === 'all' ? `All Students (${total})` : `Defaulters Only (${defaulterCount})`}
                </button>
              ))}
            </div>
            <button onClick={() => setShowAdd(true)} className="btn" style={{ padding: '7px 12px', fontSize: '12.5px' }}>+ Add Student</button>
            <button onClick={addToday} style={primaryBtn}>+ Add Today's Class</button>
            <button onClick={exportCSV} className="btn" style={{ padding: '7px 12px', fontSize: '12.5px' }}>📊 Export CSV</button>
          </div>
        </div>
        <ErrorLine msg={msg} />

        {students.length === 0 ? (
          <Empty>No students in this class yet. Click "Add Student" to build your roll list.</Empty>
        ) : (
          <div style={{ overflowX: 'auto', border: '1px solid #DDE1D6', borderRadius: '6px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', background: '#fff' }}>
              <thead>
                <tr style={{ background: '#F8FAF7', borderBottom: '2px solid #D4DCD2' }}>
                  <th style={{ width: '55px', padding: '10px 8px', textAlign: 'center', color: '#4E5A4B' }}>Roll</th>
                  <th style={{ minWidth: '200px', padding: '10px 14px', textAlign: 'left', color: '#4E5A4B' }}>Student Name</th>
                  {sessions.map((d, i) => (
                    <th key={d} style={{ padding: '8px 4px', textAlign: 'center', width: '50px', borderLeft: '1px solid #E2E6DF' }}>
                      <div className="mono" style={{ fontSize: '11px', color: '#2B392F' }}>{fmt(d)}</div>
                      <button onClick={() => allPresent(i)} title="Set all Present for this lecture" style={{ background: 'none', border: 'none', fontSize: '9.5px', color: '#2D5F45', cursor: 'pointer', padding: 0, fontWeight: 600, textDecoration: 'underline' }}>All P</button>
                    </th>
                  ))}
                  <th style={{ width: '80px', padding: '10px 8px', textAlign: 'center', borderLeft: '2px solid #D4DCD2', color: '#4E5A4B' }}>Attended</th>
                  <th style={{ width: '85px', padding: '10px 8px', textAlign: 'center', borderLeft: '1px solid #E2E6DF', color: '#4E5A4B' }}>Percentage</th>
                </tr>
              </thead>
              <tbody>
                {shown.map(st => {
                  const { conducted, present, pct } = stats(st.records);
                  const isDef = conducted > 0 && pct < 75;
                  return (
                    <tr key={st.student_id} style={{ borderBottom: '1px solid #EBEFE8', backgroundColor: isDef ? '#FDF8F7' : 'transparent' }}>
                      <td style={{ padding: '8px', textAlign: 'center', fontWeight: 600, color: '#687364' }}>{st.roll_no}</td>
                      <td style={{ padding: '8px 14px', fontWeight: 500 }}>
                        {st.name}
                        {isDef && <span style={{ marginLeft: '8px', fontSize: '10px', background: '#F5E5DE', color: '#A64B34', padding: '1px 5px', borderRadius: '3px' }}>Defaulter</span>}
                      </td>
                      {st.records.map((val, c) => (
                        <td key={c} onClick={() => toggle(st.student_id, c)} title={`Click to toggle: currently ${val ?? '—'}`}
                          style={{ textAlign: 'center', padding: '6px', borderLeft: '1px solid #EBEFE8', cursor: 'pointer', userSelect: 'none', fontWeight: 700, color: val === 'P' ? '#1F462F' : val === 'A' ? '#A64B34' : '#BAC2B6', backgroundColor: val === 'P' ? '#F2F8F4' : val === 'A' ? '#FCEEEA' : 'transparent' }}>
                          {val ?? '—'}
                        </td>
                      ))}
                      <td className="mono" style={{ textAlign: 'center', padding: '8px', borderLeft: '2px solid #D4DCD2', fontWeight: 600 }}>{present} / {conducted}</td>
                      <td style={{ textAlign: 'center', padding: '8px', borderLeft: '1px solid #E2E6DF' }}>
                        <span className={`badge ${isDef ? 'overdue' : 'done'}`} style={{ fontWeight: 600, fontSize: '11.5px' }}>{conducted ? `${pct}%` : '—'}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div style={{ display: 'flex', gap: '24px', marginTop: '16px', fontSize: '12px', color: '#586355', alignItems: 'center' }}>
          <span style={{ fontWeight: 600, color: '#2B392F' }}>Guide:</span>
          <span><strong style={{ color: '#1F462F' }}>P</strong> = Present</span>
          <span><strong style={{ color: '#A64B34' }}>A</strong> = Absent</span>
          <span><strong style={{ color: '#8B9385' }}>—</strong> = Unmarked / Leave</span>
          <span style={{ marginLeft: 'auto', fontStyle: 'italic' }}>* Red rows are below the mandatory 75% cutoff</span>
        </div>
      </div>

      {showAdd && (
        <Modal title="Add Student" onClose={() => setShowAdd(false)}>
          <form onSubmit={addStudent}>
            <div style={{ marginBottom: '12px' }}><label style={labelCss}>Roll Number</label><input required value={roll} onChange={e => setRoll(e.target.value)} style={inputCss} /></div>
            <div style={{ marginBottom: '16px' }}><label style={labelCss}>Student Name</label><input required value={name} onChange={e => setName(e.target.value)} style={inputCss} /></div>
            <button type="submit" style={{ ...primaryBtn, width: '100%', padding: '10px' }}>Add student</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

type ReactNodeLike = import('react').ReactNode;