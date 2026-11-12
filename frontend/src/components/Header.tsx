import { useEffect, useRef, useState } from 'react';
import type { TabType } from './Sidebar';
import type { UserRole } from '../pages/Login';
import { api } from '../lib/auth';
import { useApi } from '../lib/useApi';
import { ErrorLine, Modal, inputCss, primaryBtn } from '../lib/ui';

const titles: Record<TabType, string> = {
  dashboard: 'Dashboard',
  timetable: 'Timetable & Semester Planner',
  lessonplan: 'Lesson Plan & Course Delivery',
  attendance: 'Attendance Register',
  lab: 'Laboratory Work',
  projects: 'Projects & Seminars',
  hod: 'Department Oversight & Governance',
  reports: 'Reports & Accreditation'
};

interface HeaderProps {
  activeTab: TabType;
  userRole?: UserRole;
  userName?: string;
  onNavigate?: (tab: TabType) => void; // optional: lets "View in Projects & Seminars" switch tabs
}

interface Meeting {
  id: number; title: string; date: string; time: string; venue: string;
  attendees: string; agenda: string; level: string; convenor: string;
  my_response: { status: 'ACCEPTED' | 'DECLINED'; reason: string } | null;
  can_respond: boolean;
}

const fmtDate = (iso: string) => {
  const [y, m, d] = iso.split('-');
  return d && m && y ? `${d}/${m}/${y}` : iso;
};

export default function Header({ activeTab, userRole = 'Faculty', userName, onNavigate }: HeaderProps) {
  // Academic year and term come from the backend instead of being hardcoded.
  const ctx = useApi<{ term: string | null; year: string | null }>('/me/context');
  const termLabel = ctx.data?.year
    ? `AY ${ctx.data.year}${ctx.data.term ? ` · ${ctx.data.term}` : ''}`
    : '';

  // Meeting notifications for the user's department.
  const meetings = useApi<Meeting[]>('/me/meetings', 30000);
  const list = meetings.data ?? [];
  const awaiting = list.filter(mt => mt.can_respond && !mt.my_response).length;

  const [open, setOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<Meeting | null>(null);
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [justAccepted, setJustAccepted] = useState(false);

  // close the dropdown when clicking outside it
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const openMeeting = (mt: Meeting) => {
    setSelected(mt);
    setDeclining(false);
    setReason('');
    setErr('');
    setJustAccepted(false);
    setOpen(false);
  };

  const respond = async (status: 'ACCEPTED' | 'DECLINED') => {
    if (!selected) return;
    if (status === 'DECLINED' && reason.trim().length < 3) {
      setErr('Please write why you cannot attend.');
      return;
    }
    setBusy(true);
    setErr('');
    try {
      await api(`/meetings/${selected.id}/respond`, {
        method: 'PUT',
        body: JSON.stringify({ status, reason: reason.trim() }),
      });
      setSelected({ ...selected, my_response: { status, reason: status === 'DECLINED' ? reason.trim() : '' } });
      setDeclining(false);
      setJustAccepted(status === 'ACCEPTED');
      meetings.reload();
    } catch (e: any) {
      setErr(e.message || 'Could not save your response');
    } finally {
      setBusy(false);
    }
  };

  const profileName = userName || 'User';
  const profileInitials =
    profileName
      .replace(/^(Prof|Dr|Mr|Mrs|Ms)\.?\s+/i, '')
      .split(/[\s.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(w => w[0].toUpperCase())
      .join('') || 'U';

  return (
    <header style={{ height: '60px', backgroundColor: '#FFFFFF', borderBottom: '1px solid #DDE1D6', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px' }}>
      <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: '19px' }}>{titles[activeTab] || 'Dashboard'}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        {termLabel && (
          <span style={{ fontSize: '12px', color: '#586355', background: '#F6F6F2', border: '1px solid #DDE1D6', padding: '4px 10px', borderRadius: '20px' }}>
            {termLabel}
          </span>
        )}

        {/* Notification bell */}
        <div ref={bellRef} style={{ position: 'relative' }}>
          <button
            onClick={() => setOpen(o => !o)}
            title="Meeting notifications"
            style={{ position: 'relative', width: '34px', height: '34px', borderRadius: '50%', border: '1px solid #CCD4C7', background: '#FFFFFF', cursor: 'pointer', fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            🔔
            {awaiting > 0 && (
              <span style={{ position: 'absolute', top: '-4px', right: '-4px', minWidth: '17px', height: '17px', padding: '0 4px', borderRadius: '9px', background: '#A64B34', color: '#fff', fontSize: '10.5px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {awaiting}
              </span>
            )}
          </button>

          {open && (
            <div style={{ position: 'absolute', right: 0, top: '42px', width: '350px', maxHeight: '420px', overflowY: 'auto', background: '#fff', border: '1px solid #DDE1D6', borderRadius: '6px', boxShadow: '0 8px 24px rgba(30,42,34,0.12)', zIndex: 50 }}>
              <div style={{ padding: '12px 14px', borderBottom: '1px solid #EBEFE8', fontWeight: 600, fontSize: '13.5px', color: '#1F462F' }}>
                Upcoming meetings
              </div>
              {list.length === 0 ? (
                <div style={{ padding: '18px 14px', fontSize: '12.5px', color: '#788474' }}>No upcoming meetings.</div>
              ) : list.map(mt => (
                <div
                  key={mt.id}
                  onClick={() => openMeeting(mt)}
                  style={{ padding: '11px 14px', borderBottom: '1px solid #F1F3EE', cursor: 'pointer' }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#F6FAF7')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', alignItems: 'center' }}>
                    <strong style={{ fontSize: '13px', color: '#1E2A22' }}>{mt.title}</strong>
                    {mt.my_response?.status === 'ACCEPTED' && <span style={{ fontSize: '10.5px', color: '#2D5F45', fontWeight: 700 }}>✅ Accepted</span>}
                    {mt.my_response?.status === 'DECLINED' && <span style={{ fontSize: '10.5px', color: '#A64B34', fontWeight: 700 }}>❌ Declined</span>}
                    {mt.can_respond && !mt.my_response && (
                      <span style={{ fontSize: '10px', fontWeight: 700, background: '#A64B34', color: '#fff', padding: '1px 6px', borderRadius: '8px' }}>RESPOND</span>
                    )}
                  </div>
                  <div style={{ fontSize: '12px', color: '#586355', marginTop: '3px' }}>
                    📅 {fmtDate(mt.date)} {mt.time} · 📍 {mt.venue || 'Venue TBD'}
                  </div>
                  <div style={{ fontSize: '11px', color: '#788474', marginTop: '3px' }}>
                    Convened by {mt.convenor} · Click for details
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#1E2A22' }}>{profileName}</span>
            <span style={{ fontSize: '10.5px', color: '#788474' }}>{userRole}</span>
          </div>
          <div
            title={`Logged in as ${profileName}`}
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              backgroundColor: userRole === 'Dean Academic' ? '#F7EEDF' : userRole === 'Head of Department' ? '#E6EEE7' : '#E8EEF5',
              color: userRole === 'Dean Academic' ? '#705322' : userRole === 'Head of Department' ? '#1F462F' : '#2B4D68',
              border: '1px solid #CCD4C7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12.5px',
              fontWeight: 700
            }}
          >
            {profileInitials}
          </div>
        </div>
      </div>

      {/* Meeting detail + Accept / Decline */}
      {selected && (
        <Modal title={selected.title} onClose={() => setSelected(null)}>
          <div style={{ fontSize: '13px', lineHeight: 1.7, color: '#1E2A22' }}>
            <div>📅 <strong>{fmtDate(selected.date)}</strong> {selected.time}</div>
            <div>📍 {selected.venue || 'Venue TBD'}</div>
            <div>👥 {selected.attendees || '—'}</div>
            <div>🏷 {selected.level} meeting · Convened by {selected.convenor}</div>
            <div style={{ marginTop: '8px', padding: '10px 12px', background: '#F6FAF7', border: '1px solid #DDE1D6', borderRadius: '4px' }}>
              <div style={{ fontSize: '11.5px', color: '#788474', marginBottom: '2px' }}>AGENDA</div>
              {selected.agenda || 'No agenda given.'}
            </div>
          </div>

          {selected.can_respond ? (
            <div style={{ marginTop: '16px' }}>
              {selected.my_response && (
                <div style={{ marginBottom: '10px', fontSize: '12.5px', color: selected.my_response.status === 'ACCEPTED' ? '#2D5F45' : '#A64B34' }}>
                  {selected.my_response.status === 'ACCEPTED'
                    ? '✅ You accepted this meeting.'
                    : `❌ You declined. Reason sent to the HOD: ${selected.my_response.reason}`}
                </div>
              )}

              {justAccepted && (
                <div style={{ marginBottom: '10px', padding: '10px 12px', background: '#E6EEE7', border: '1px solid #C2D9C8', borderRadius: '4px', fontSize: '12.5px', color: '#1F462F' }}>
                  Added to your Projects &amp; Seminars page.
                  {onNavigate && (
                    <button
                      onClick={() => { setSelected(null); onNavigate('projects'); }}
                      style={{ ...primaryBtn, marginLeft: '10px', padding: '4px 10px', fontSize: '12px' }}
                    >
                      Open Projects &amp; Seminars
                    </button>
                  )}
                </div>
              )}

              {declining ? (
                <>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, marginBottom: '5px', color: '#4E5A4B' }}>
                    Why can't you attend? (the HOD will see this)
                  </label>
                  <textarea
                    value={reason}
                    onChange={e => setReason(e.target.value)}
                    rows={3}
                    placeholder="e.g. I have a lab session at that time"
                    style={inputCss}
                  />
                  <ErrorLine msg={err} />
                  <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                    <button disabled={busy} onClick={() => respond('DECLINED')} style={{ ...primaryBtn, backgroundColor: '#A64B34', flex: 1, padding: '9px' }}>
                      {busy ? 'Sending…' : 'Send reason & decline'}
                    </button>
                    <button disabled={busy} onClick={() => { setDeclining(false); setErr(''); }} style={{ flex: 1, padding: '9px', border: '1px solid #C6CCBE', background: '#fff', borderRadius: '4px', cursor: 'pointer' }}>
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <ErrorLine msg={err} />
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button disabled={busy} onClick={() => respond('ACCEPTED')} style={{ ...primaryBtn, flex: 1, padding: '9px' }}>
                      {busy ? 'Saving…' : '✅ Accept'}
                    </button>
                    <button disabled={busy} onClick={() => { setDeclining(true); setErr(''); }} style={{ flex: 1, padding: '9px', border: '1px solid #E8C3B8', background: '#FCEEEA', color: '#A64B34', fontWeight: 600, borderRadius: '4px', cursor: 'pointer' }}>
                      ❌ Can't attend
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div style={{ marginTop: '14px', fontSize: '12.5px', color: '#788474' }}>
              You convened this meeting, so no response is needed.
            </div>
          )}
        </Modal>
      )}
    </header>
  );
}