import { useState } from 'react';
import { api } from '../lib/auth';
import { useApi } from '../lib/useApi';
import { Empty, ErrorLine, Status, fmt, inputCss, primaryBtn, todayISO } from '../lib/ui';

interface Exp { id: number; no: number; title: string; plan_a: string | null; done_a: string | null; plan_b: string | null; done_b: string | null }
interface LabStudent { student_id: number; roll_no: string; name: string; batch: 'A1' | 'A2' | 'B1'; e1: number; e2: number; e3: number; e4: number; journal: number; viva: number }
interface Lab { course: string; experiments: Exp[]; students: LabStudent[] }

const FIELDS: { key: 'e1' | 'e2' | 'e3' | 'e4' | 'journal' | 'viva'; label: string; max: number }[] = [
  { key: 'e1', label: 'Exp 1', max: 10 }, { key: 'e2', label: 'Exp 2', max: 10 }, { key: 'e3', label: 'Exp 3', max: 10 },
  { key: 'e4', label: 'Exp 4', max: 10 }, { key: 'journal', label: 'Journal', max: 15 }, { key: 'viva', label: 'Viva', max: 10 },
];
const BATCHES = ['A1', 'A2', 'B1'] as const;

export default function Laboratory() {
  const { data, loading, error, reload } = useApi<Lab>('/lab');
  const [batch, setBatch] = useState<(typeof BATCHES)[number]>('A1');
  const [msg, setMsg] = useState('');
  const [title, setTitle] = useState('');
  const [planA, setPlanA] = useState('');
  const [planB, setPlanB] = useState('');

  if (!data) return <Status loading={loading} error={error} onRetry={reload} />;

  const act = async (fn: () => Promise<unknown>) => {
    setMsg('');
    try { await fn(); reload(); } catch (e: any) { setMsg(e.message); }
  };
  const setDone = (id: number, group: 'A' | 'B', done: string | null) =>
    act(() => api(`/lab/experiments/${id}/done`, { method: 'PUT', body: JSON.stringify({ group, done_date: done }) }));
  const setMark = (sid: number, field: string, raw: string) =>
    act(() => api(`/lab/marks/${sid}`, { method: 'PATCH', body: JSON.stringify({ field, value: Number(raw) || 0 }) }));
  const setBatchFor = (sid: number, b: string) =>
    act(() => api(`/lab/marks/${sid}/batch`, { method: 'PUT', body: JSON.stringify({ batch: b }) }));
  const addExp = (e: React.FormEvent) => {
    e.preventDefault();
    act(async () => {
      await api('/lab/experiments', { method: 'POST', body: JSON.stringify({ title, plan_a: planA || null, plan_b: planB || null }) });
      setTitle(''); setPlanA(''); setPlanB('');
    });
  };

  const doneCount = data.experiments.filter(e => e.done_a && e.done_b).length;
  const inBatch = data.students.filter(s => s.batch === batch);
  const doneCell = (e: Exp, g: 'A' | 'B') => {
    const d = g === 'A' ? e.done_a : e.done_b;
    return d ? (
      <span><span className="badge done">{fmt(d)}</span> <a onClick={() => setDone(e.id, g, null)} style={{ color: '#A64B34', cursor: 'pointer', fontSize: '11px' }}>undo</a></span>
    ) : (
      <button className="btn" onClick={() => setDone(e.id, g, todayISO())} style={{ padding: '3px 8px', fontSize: '11.5px' }}>Mark done today</button>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      <div className="card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h2 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '20px', margin: '0 0 4px', fontWeight: 600 }}>Laboratory Plan — {data.course}</h2>
            <span style={{ fontSize: '12.5px', color: '#586355' }}>Batch A = A1 + A2 · Batch B = B1</span>
          </div>
          <span className="badge done">{doneCount} of {data.experiments.length} completed (both batches)</span>
        </div>
        <ErrorLine msg={msg} />
        {data.experiments.length === 0 ? <Empty>No experiments planned yet. Add the first one below.</Empty> : (
          <div style={{ overflowX: 'auto', border: '1px solid #DDE1D6', borderRadius: '6px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', background: '#fff' }}>
              <thead><tr style={{ background: '#F8FAF7', borderBottom: '2px solid #D4DCD2' }}>
                <th style={{ width: '50px', padding: '10px', color: '#4E5A4B' }}>No.</th>
                <th style={{ padding: '10px 14px', textAlign: 'left', color: '#4E5A4B' }}>Experiment Title</th>
                <th style={{ padding: '10px', color: '#4E5A4B' }}>Batch A plan</th><th style={{ padding: '10px', color: '#4E5A4B' }}>Batch A done</th>
                <th style={{ padding: '10px', color: '#4E5A4B' }}>Batch B plan</th><th style={{ padding: '10px', color: '#4E5A4B' }}>Batch B done</th>
              </tr></thead>
              <tbody>{data.experiments.map(e => (
                <tr key={e.id} style={{ borderBottom: '1px solid #EBEFE8' }}>
                  <td className="mono" style={{ textAlign: 'center', padding: '10px', fontWeight: 600 }}>{e.no}</td>
                  <td style={{ padding: '10px 14px' }}>{e.title}</td>
                  <td className="mono" style={{ textAlign: 'center' }}>{fmt(e.plan_a)}</td><td style={{ textAlign: 'center' }}>{doneCell(e, 'A')}</td>
                  <td className="mono" style={{ textAlign: 'center' }}>{fmt(e.plan_b)}</td><td style={{ textAlign: 'center' }}>{doneCell(e, 'B')}</td>
                </tr>))}</tbody>
            </table>
          </div>
        )}
        <form onSubmit={addExp} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '10px', marginTop: '14px', alignItems: 'end' }}>
          <input required value={title} onChange={e => setTitle(e.target.value)} placeholder="New experiment title" style={inputCss} />
          <input type="date" value={planA} onChange={e => setPlanA(e.target.value)} title="Batch A planned date" style={inputCss} />
          <input type="date" value={planB} onChange={e => setPlanB(e.target.value)} title="Batch B planned date" style={inputCss} />
          <button type="submit" style={primaryBtn}>+ Add experiment</button>
        </form>
      </div>

      <div className="card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '20px', margin: 0, fontWeight: 600 }}>Continuous Assessment Marks</h2>
          <div style={{ display: 'flex', backgroundColor: '#F0F2EB', padding: '3px', borderRadius: '5px' }}>
            {BATCHES.map(b => (
              <button key={b} onClick={() => setBatch(b)} style={{ padding: '5px 14px', border: 'none', borderRadius: '4px', fontSize: '12.5px', fontWeight: batch === b ? 600 : 400, background: batch === b ? '#fff' : 'transparent', color: batch === b ? '#1F462F' : '#586355', cursor: 'pointer' }}>
                Batch {b} ({data.students.filter(s => s.batch === b).length})
              </button>
            ))}
          </div>
        </div>
        {inBatch.length === 0 ? <Empty>No students in this batch. Move students here with the Batch dropdown.</Empty> : (
          <div style={{ overflowX: 'auto', border: '1px solid #DDE1D6', borderRadius: '6px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', background: '#fff' }}>
              <thead><tr style={{ background: '#F8FAF7', borderBottom: '2px solid #D4DCD2' }}>
                <th style={{ width: '50px', padding: '10px', color: '#4E5A4B' }}>Roll</th>
                <th style={{ minWidth: '180px', padding: '10px 14px', textAlign: 'left', color: '#4E5A4B' }}>Student Name</th>
                <th style={{ width: '80px', padding: '10px', color: '#4E5A4B' }}>Batch</th>
                {FIELDS.map(f => <th key={f.key} style={{ width: '72px', padding: '10px 4px', textAlign: 'center', color: '#4E5A4B', borderLeft: '1px solid #E2E6DF' }}>{f.label} ({f.max})</th>)}
                <th style={{ width: '95px', padding: '10px', textAlign: 'center', color: '#1F462F', borderLeft: '2px solid #D4DCD2' }}>Total (/{FIELDS.reduce((a, f) => a + f.max, 0)})</th>
              </tr></thead>
              <tbody>{inBatch.map(s => {
                const total = FIELDS.reduce((a, f) => a + (s[f.key] || 0), 0);
                return (
                  <tr key={s.student_id} style={{ borderBottom: '1px solid #EBEFE8' }}>
                    <td style={{ textAlign: 'center', padding: '8px', fontWeight: 600, color: '#687364' }}>{s.roll_no}</td>
                    <td style={{ padding: '8px 14px', fontWeight: 500 }}>{s.name}</td>
                    <td style={{ textAlign: 'center' }}>
                      <select value={s.batch} onChange={e => setBatchFor(s.student_id, e.target.value)} style={{ ...inputCss, padding: '3px 4px', width: '64px' }}>{BATCHES.map(b => <option key={b}>{b}</option>)}</select>
                    </td>
                    {FIELDS.map(f => (
                      <td key={f.key} style={{ textAlign: 'center', borderLeft: '1px solid #EBEFE8', padding: '4px' }}>
                        <input type="number" min={0} max={f.max} defaultValue={s[f.key]} key={`${s.student_id}-${f.key}-${s[f.key]}`}
                          onBlur={e => { if (Number(e.target.value) !== s[f.key]) setMark(s.student_id, f.key, e.target.value); }}
                          style={{ ...inputCss, width: '58px', textAlign: 'center', padding: '4px' }} />
                      </td>
                    ))}
                    <td style={{ textAlign: 'center', borderLeft: '2px solid #D4DCD2' }}><span className="badge done" style={{ fontWeight: 700 }}>{total}</span></td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}