import type { UserRole } from '../pages/Login';

export type TabType = 'dashboard' | 'timetable' | 'lessonplan' | 'attendance' | 'lab' | 'projects' | 'hod' | 'reports';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  userRole: UserRole;
  userName?: string;
  department?: string | null;
  onSignOut: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, userRole, userName, department, onSignOut }: SidebarProps) {
  const isFaculty = userRole === 'Faculty';
  const isHOD = userRole === 'Head of Department' || userRole === 'Dean Academic';

  const navItemStyle = (tab: TabType) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '9px 20px',
    fontSize: '13.5px',
    color: activeTab === tab ? '#fff' : '#CBD8CF',
    border: 'none',
    background: activeTab === tab ? 'rgba(255,255,255,0.09)' : 'none',
    borderLeft: `3px solid ${activeTab === tab ? '#A9895F' : 'transparent'}`,
    textAlign: 'left' as const,
    width: '100%',
    cursor: 'pointer'
  });

  return (
    <aside style={{ width: '240px', backgroundColor: '#1F462F', color: '#DDE6DF', display: 'flex', flexDirection: 'column', padding: '20px 0 16px', flexShrink: 0 }}>
      {/* Brand Header with Warana Emblem Logo */}
      <div style={{ padding: '0 20px 18px', borderBottom: '1px solid rgba(255,255,255,0.12)', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Circular Seal Logo */}
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              backgroundColor: '#FFFFFF',
              padding: '3px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
              flexShrink: 0,
            }}
          >
            <img
              src="/warana-logo.jpg"
              alt="Warana University"
              style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
            />
          </div>

          <div>
            <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: '20px', color: '#fff', lineHeight: 1.1 }}>
              Ledger<span style={{ color: '#A9895F' }}>.</span>
            </div>
            <div
              style={{
                fontSize: '9.5px',
                color: '#A9895F',
                letterSpacing: '0.8px',
                marginTop: '3px',
                textTransform: 'uppercase',
                fontWeight: 600,
              }}
            >
              Warana University
            </div>
          </div>
        </div>

        {/* Role Portal Tag */}
        <div
          style={{
            marginTop: '10px',
            fontSize: '10.5px',
            color: '#B2C5B8',
            background: 'rgba(255,255,255,0.06)',
            padding: '3px 8px',
            borderRadius: '3px',
            display: 'inline-block',
            letterSpacing: '0.4px',
            fontWeight: 500,
          }}
        >
          {userRole.toUpperCase()} PORTAL
        </div>
      </div>

      {/* Main Workspace Tabs */}
      <div style={{ fontSize: '11px', color: '#8FA396', padding: '14px 20px 6px', letterSpacing: '0.5px' }}>
        {isFaculty ? 'MY TEACHING DIARY' : 'EXECUTIVE CONTROL'}
      </div>

      {/* Primary Dashboard */}
      {isFaculty && (
        <button onClick={() => setActiveTab('dashboard')} style={navItemStyle('dashboard')}>
          <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: activeTab === 'dashboard' ? '#A9895F' : '#4E6D5A' }} />
          My Dashboard
        </button>
      )}

      {isHOD && (
        <button onClick={() => setActiveTab('hod')} style={navItemStyle('hod')}>
          <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: activeTab === 'hod' ? '#A9895F' : '#4E6D5A' }} />
          Department Oversight
        </button>
      )}

      {/* Academic Delivery (Faculty View) */}
      {isFaculty && (
        <>
          <div style={{ fontSize: '11px', color: '#8FA396', padding: '14px 20px 6px', letterSpacing: '0.5px' }}>
            ACADEMIC DELIVERY
          </div>
          <button onClick={() => setActiveTab('timetable')} style={navItemStyle('timetable')}>
            <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: activeTab === 'timetable' ? '#A9895F' : '#4E6D5A' }} />
            Timetable &amp; Planner
          </button>
          <button onClick={() => setActiveTab('lessonplan')} style={navItemStyle('lessonplan')}>
            <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: activeTab === 'lessonplan' ? '#A9895F' : '#4E6D5A' }} />
            Lesson Plan &amp; Delivery
          </button>
          <button onClick={() => setActiveTab('attendance')} style={navItemStyle('attendance')}>
            <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: activeTab === 'attendance' ? '#A9895F' : '#4E6D5A' }} />
            Attendance Register
          </button>
          <button onClick={() => setActiveTab('lab')} style={navItemStyle('lab')}>
            <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: activeTab === 'lab' ? '#A9895F' : '#4E6D5A' }} />
            Laboratory Work
          </button>
          <button onClick={() => setActiveTab('projects')} style={navItemStyle('projects')}>
            <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: activeTab === 'projects' ? '#A9895F' : '#4E6D5A' }} />
            Projects &amp; Seminars
          </button>
        </>
      )}

      {/* Reports */}
      <div style={{ fontSize: '11px', color: '#8FA396', padding: '14px 20px 6px', letterSpacing: '0.5px' }}>
        AUDIT &amp; ACCREDITATION
      </div>
      <button onClick={() => setActiveTab('reports')} style={navItemStyle('reports')}>
        <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: activeTab === 'reports' ? '#A9895F' : '#4E6D5A' }} />
        {isFaculty ? 'My Course Reports' : 'Departmental Audit (NBA/NAAC)'}
      </button>

      {/* Profile Box */}
      <div style={{ marginTop: 'auto', padding: '16px 20px 0', borderTop: '1px solid rgba(255,255,255,0.12)', fontSize: '12px', color: '#8FA396' }}>
        Signed in as<br />
        <strong style={{ color: '#DDE6DF' }}>
          {userName || '—'}
        </strong>
        <br />
        <span style={{ fontSize: '11px', color: '#A9895F' }}>
          {[isFaculty ? 'Faculty' : userRole === 'Head of Department' ? 'Head of Dept.' : 'Dean Academic', department].filter(Boolean).join(' · ')}
        </span>
        <br />
        <button onClick={onSignOut} style={{ background: 'none', border: 'none', color: '#A9895F', fontSize: '12px', padding: 0, marginTop: '8px', cursor: 'pointer', textDecoration: 'underline' }}>
          Sign out
        </button>
      </div>
    </aside>
  );
}