import { useState } from 'react';
import { api } from '../lib/auth';
import { useApi } from '../lib/useApi';
import { Empty, ErrorLine, Status, inputCss, labelCss, primaryBtn } from '../lib/ui';

interface Entry {
  id: number; day: string; start_time: string; end_time: string; room: string;
  course: string; course_type: string; class: string;
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Timetable() {
  const { data, loading, error, reload } = useApi<Entry[]>('/timetable/week');
  const [view, setView] = useState<'all' | 'theory' | 'labs'>('all');
  const [day, setDay] = useState('Mon');
  const [start, setStart] = useState('09:00');
  const [end, setEnd] = useState('10:00');
  const [room, setRoom] = useState('');
  const [formError, setFormError] = useState('');

  if (!data) return <Status loading={loading} error={error} onRetry={reload} />;

  const entries = data.filter(e => view === 'all' || (view === 'labs' ? e.course_type === 'LAB' : e.course_type !== 'LAB'));
  const rows = Array.from(new Set(data.map(e => `${e.start_time}|${e.end_time}`))).sort();
  const todayName = DAYS[(new Date().getDay() + 6) % 7];

  const add = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setFormError('');
    try {
      await api('/timetable/entries', { method: 'POST', body: JSON.stringify({ day, start_time: start, end_time: end, room }) });
      setRoom('');
      reload();
    } catch (e: any) {
      setFormError(e.message);
    }
  };

  const remove = async (id: number) => {
    if (!confirm('Remove this slot from your timetable?')) return;
    try {
      await api(`/timetable/entries/${id}`, { method: 'DELETE' });
      reload();
    } catch (e: any) {
      setFormError(e.message);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      <div className="card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '20px', margin: '0 0 4px', fontWeight: 600 }}>Weekly Timetable</h2>
            <span style={{ fontSize: '12.5px', color: '#586355' }}>{data.length} slot{data.length === 1 ? '' : 's'} per week</span>
          </div>
          <div style={{ display: 'flex', backgroundColor: '#F0F2EB', padding: '3px', borderRadius: '5px' }}>
            {(['all', 'theory', 'labs'] as const).map(v => (
              <button key={v} onClick={() => setView(v)} style={{ padding: '5px 12px', border: 'none', borderRadius: '4px', fontSize: '12.5px', fontWeight: view === v ? 600 : 400, background: view === v ? '#fff' : 'transparent', color: view === v ? '#1F462F' : '#586355', cursor: 'pointer', textTransform: 'capitalize' }}>
                {v}
              </button>
            ))}
          </div>
        </div>

        {rows.length === 0 ? (
          <Empty>No timetable yet. Add your first slot below.</Empty>
        ) : (
          <div style={{ overflowX: 'auto', border: '1px solid #DDE1D6', borderRadius: '6px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', background: '#fff' }}>
              <thead>
                <tr style={{ background: '#F8FAF7', borderBottom: '2px solid #D4DCD2' }}>
                  <th style={{ padding: '10px 12px', textAlign: 'left', width: '130px', color: '#4E5A4B' }}>Time</th>
                  {DAYS.map(d => (
                    <th key={d} style={{ padding: '10px 8px', textAlign: 'center', color: d === todayName ? '#1F462F' : '#4E5A4B', background: d === todayName ? '#EAF2EC' : undefined }}>
                      {d}{d === todayName ? ' · today' : ''}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(key => {
                  const [s, e] = key.split('|');
                  return (
                    <tr key={key} style={{ borderBottom: '1px solid #EBEFE8' }}>
                      <td className="mono" style={{ padding: '10px 12px', fontWeight: 600, color: '#1F462F' }}>{s}–{e}</td>
                      {DAYS.map(d => {
                        const cell = entries.filter(x => x.day === d && x.start_time === s);
                        return (
                          <td key={d} style={{ padding: '6px', borderLeft: '1px solid #EBEFE8', verticalAlign: 'top', minWidth: '120px' }}>
                            {cell.map(c => (
                              <div key={c.id} style={{ background: c.course_type === 'LAB' ? '#F7EEDF' : '#E6EEE7', borderRadius: '4px', padding: '6px 8px', marginBottom: '4px', position: 'relative' }}>
                                <div style={{ fontWeight: 600, fontSize: '12px', color: '#1E2A22' }}>{c.course}</div>
                                <div style={{ fontSize: '11px', color: '#586355' }}>{c.room || 'Room not set'} · {c.class}</div>
                                <button onClick={() => remove(c.id)} title="Remove slot" style={{ position: 'absolute', top: 2, right: 4, background: 'none', border: 'none', color: '#A64B34', cursor: 'pointer', fontSize: '12px' }}>✕</button>
                              </div>
                            ))}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <form onSubmit={add} className="card" style={{ padding: '18px 24px' }}>
        <h3 style={{ fontSize: '15px', margin: '0 0 12px', fontWeight: 600 }}>Add a slot</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1.5fr auto', gap: '12px', alignItems: 'end' }}>
          <div><label style={labelCss}>Day</label>
            <select value={day} onChange={e => setDay(e.target.value)} style={inputCss}>{DAYS.map(d => <option key={d}>{d}</option>)}</select></div>
          <div><label style={labelCss}>Start</label><input type="time" value={start} onChange={e => setStart(e.target.value)} style={inputCss} /></div>
          <div><label style={labelCss}>End</label><input type="time" value={end} onChange={e => setEnd(e.target.value)} style={inputCss} /></div>
          <div><label style={labelCss}>Room</label><input value={room} onChange={e => setRoom(e.target.value)} placeholder="e.g. CA-201" style={inputCss} /></div>
          <button type="submit" style={primaryBtn}>+ Add slot</button>
        </div>
        <ErrorLine msg={formError} />
      </form>
    </div>
  );
}