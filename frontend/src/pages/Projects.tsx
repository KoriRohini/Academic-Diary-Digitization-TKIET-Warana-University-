import { useState } from 'react';
import { api } from '../lib/auth';
import { useApi } from '../lib/useApi';
import { Empty, ErrorLine, Modal, Status, fmt, inputCss, labelCss, primaryBtn, todayISO } from '../lib/ui';
import AcceptedMeetings from '../components/AcceptedMeetings';

interface Log { id: number; log_date: string; present: string; agenda: string; guide_remarks: string; signed: boolean }
interface Group { id: number; title: string; lead: string; members: string[]; phase: string; logs: Log[] }
interface Data { guide: string; groups: Group[] }

export default function Projects() {
  const { data, loading, error, reload } = useApi<Data>('/projects/groups');
  const [activeId, setActiveId] = useState<number | null>(null);
  const [msg, setMsg] = useState('');
  const [showGroup, setShowGroup] = useState(false);
  const [showLog, setShowLog] = useState(false);

  const [gTitle, setGTitle] = useState('');
  const [gMembers, setGMembers] = useState('');
  const [gLead, setGLead] = useState('');
  const [gPhase, setGPhase] = useState('Phase I');

  const [lDate, setLDate] = useState(todayISO());
  const [lPresent, setLPresent] = useState('');
  const [lAgenda, setLAgenda] = useState('');
  const [lRemarks, setLRemarks] = useState('');

  if (!data) return <Status loading={loading} error={error} onRetry={reload} />;

  const group = data.groups.find(g => g.id === activeId) ?? data.groups[0];
  const act = async (fn: () => Promise<unknown>, done?: () => void) => {
    setMsg('');
    try { await fn(); done?.(); reload(); } catch (e: any) { setMsg(e.message); }
  };

  const addGroup = (e: React.FormEvent) => {
    e.preventDefault();
    const members = gMembers.split(',').map(s => s.trim()).filter(Boolean);
    act(async () => {
      const g = await api<Group>('/projects/groups', { method: 'POST', body: JSON.stringify({ title: gTitle, lead_name: gLead, members, phase: gPhase }) });
      setActiveId(g.id);
    }, () => { setShowGroup(false); setGTitle(''); setGMembers(''); setGLead(''); });
  };
  const addLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!group) return;
    act(() => api(`/projects/groups/${group.id}/logs`, { method: 'POST', body: JSON.stringify({ log_date: lDate, present: lPresent, agenda: lAgenda, guide_remarks: lRemarks }) }),
      () => { setShowLog(false); setLAgenda(''); setLRemarks(''); setLPresent(''); });
  };
  const sign = (log: Log) => act(() => api(`/projects/logs/${log.id}/sign`, { method: 'PUT', body: JSON.stringify({ signed: !log.signed }) }));

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '18px', alignItems: 'start' }}>
      <div className="card" style={{ padding: '20px 24px' }}>
        {!group ? (
          <Empty>You are not guiding any project group yet.<br /><br /><button onClick={() => setShowGroup(true)} style={primaryBtn}>+ Create project group</button></Empty>
        ) : (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', gap: '12px' }}>
              <div>
                <h2 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '20px', margin: '0 0 6px', fontWeight: 600 }}>{group.title}</h2>
                <span className="badge done" style={{ fontSize: '11px' }}>{group.phase}</span>
                <span style={{ fontSize: '12.5px', color: '#586355', marginLeft: '10px' }}>Guide: {data.guide}</span>
              </div>
              <button onClick={() => setShowLog(true)} style={primaryBtn}>+ Log meeting</button>
            </div>
            <ErrorLine msg={msg} />
            {group.logs.length === 0 ? <Empty>No review meetings logged for this group yet.</Empty> : (
              <div style={{ overflowX: 'auto', border: '1px solid #DDE1D6', borderRadius: '6px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', background: '#fff' }}>
                  <thead><tr style={{ background: '#F8FAF7', borderBottom: '2px solid #D4DCD2' }}>
                    <th style={{ width: '80px', padding: '10px 12px', color: '#4E5A4B' }}>Date</th>
                    <th style={{ width: '85px', padding: '10px 12px', textAlign: 'center', color: '#4E5A4B', borderLeft: '1px solid #E2E6DF' }}>Present</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left', color: '#4E5A4B', borderLeft: '1px solid #E2E6DF' }}>Work Discussed &amp; Progress</th>
                    <th style={{ width: '260px', padding: '10px 14px', textAlign: 'left', color: '#4E5A4B', borderLeft: '1px solid #E2E6DF' }}>Guide's Recommendations</th>
                    <th style={{ width: '110px', padding: '10px 12px', textAlign: 'center', color: '#4E5A4B', borderLeft: '1px solid #E2E6DF' }}>Status</th>
                  </tr></thead>
                  <tbody>{group.logs.map(l => (
                    <tr key={l.id} style={{ borderBottom: '1px solid #EBEFE8', verticalAlign: 'top' }}>
                      <td className="mono" style={{ padding: '10px 12px', fontWeight: 600 }}>{fmt(l.log_date)}</td>
                      <td style={{ textAlign: 'center', padding: '10px' }}>{l.present || '—'}</td>
                      <td style={{ padding: '10px 14px' }}>{l.agenda}</td>
                      <td style={{ padding: '10px 14px', color: '#2B392F' }}>{l.guide_remarks || '—'}</td>
                      <td style={{ textAlign: 'center', padding: '10px' }}>
                        <span className={`badge ${l.signed ? 'done' : 'pending'}`} onClick={() => sign(l)} style={{ cursor: 'pointer' }} title="Click to toggle sign-off">{l.signed ? 'Signed' : 'Pending'}</span>
                      </td>
                    </tr>))}</tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600 }}>Project Groups</h3>
            <button onClick={() => setShowGroup(true)} className="btn" style={{ padding: '3px 9px', fontSize: '12px' }}>+ New</button>
          </div>
          {data.groups.length === 0 && <div style={{ color: '#788474', fontSize: '13px' }}>No groups yet.</div>}
          {data.groups.map(g => (
            <div key={g.id} onClick={() => setActiveId(g.id)} style={{ padding: '10px', marginBottom: '8px', borderRadius: '5px', cursor: 'pointer', border: g.id === group?.id ? '2px solid #2D5F45' : '1px solid #DDE1D6', background: g.id === group?.id ? '#F6FAF7' : '#fff' }}>
              <div style={{ fontWeight: 600, fontSize: '13px' }}>{g.title}</div>
              <div style={{ fontSize: '11.5px', color: '#586355' }}>{g.members.length} member{g.members.length === 1 ? '' : 's'} · {g.logs.length} log{g.logs.length === 1 ? '' : 's'}</div>
            </div>
          ))}
        </div>
        {group && (
          <div className="card" style={{ padding: '20px' }}>
            <h3 style={{ margin: '0 0 10px', fontSize: '15px', fontWeight: 600 }}>Team</h3>
            <div style={{ fontSize: '12.5px', color: '#586355', marginBottom: '6px' }}>Lead: <strong style={{ color: '#1F462F' }}>{group.lead || '—'}</strong></div>
            {group.members.map(m => <div key={m} style={{ fontSize: '13px', padding: '3px 0' }}>• {m}</div>)}
          </div>
        )}
      </div>

      {/* Meetings accepted from the notification bell. Spans both columns, below the project area. */}
      <div style={{ gridColumn: '1 / -1' }}>
        <AcceptedMeetings />
      </div>

      {showGroup && (
        <Modal title="New Project Group" onClose={() => setShowGroup(false)}>
          <form onSubmit={addGroup}>
            <div style={{ marginBottom: '12px' }}><label style={labelCss}>Project Title</label><input required value={gTitle} onChange={e => setGTitle(e.target.value)} style={inputCss} /></div>
            <div style={{ marginBottom: '12px' }}><label style={labelCss}>Members (comma separated)</label><input value={gMembers} onChange={e => setGMembers(e.target.value)} placeholder="Name 1, Name 2, Name 3" style={inputCss} /></div>
            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
              <div style={{ flex: 1 }}><label style={labelCss}>Group Lead</label><input value={gLead} onChange={e => setGLead(e.target.value)} style={inputCss} /></div>
              <div style={{ flex: 1 }}><label style={labelCss}>Phase</label><input value={gPhase} onChange={e => setGPhase(e.target.value)} style={inputCss} /></div>
            </div>
            <button type="submit" style={{ ...primaryBtn, width: '100%', padding: '10px' }}>Create group</button>
          </form>
        </Modal>
      )}
      {showLog && group && (
        <Modal title="Log Review Meeting" onClose={() => setShowLog(false)}>
          <form onSubmit={addLog}>
            <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
              <div style={{ flex: 1 }}><label style={labelCss}>Meeting Date</label><input type="date" required value={lDate} onChange={e => setLDate(e.target.value)} style={inputCss} /></div>
              <div style={{ flex: 1 }}><label style={labelCss}>Students Present</label><input value={lPresent} onChange={e => setLPresent(e.target.value)} placeholder={`e.g. ${group.members.length} / ${group.members.length}`} style={inputCss} /></div>
            </div>
            <div style={{ marginBottom: '12px' }}><label style={labelCss}>Progress &amp; Modules Evaluated</label><textarea required value={lAgenda} onChange={e => setLAgenda(e.target.value)} rows={3} style={inputCss} /></div>
            <div style={{ marginBottom: '16px' }}><label style={labelCss}>Guide's Action Items / Comments</label><textarea value={lRemarks} onChange={e => setLRemarks(e.target.value)} rows={2} style={inputCss} /></div>
            <button type="submit" style={{ ...primaryBtn, width: '100%', padding: '10px' }}>Save log</button>
          </form>
        </Modal>
      )}
    </div>
  );
}