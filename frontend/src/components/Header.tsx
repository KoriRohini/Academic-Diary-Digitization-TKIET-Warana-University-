import type { TabType } from './Sidebar';
import type { UserRole } from '../pages/Login';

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
}

export default function Header({ activeTab, userRole = 'Faculty' }: HeaderProps) {
  const profileInitials = userRole === 'Faculty' ? 'SP' : userRole === 'Head of Department' ? 'KS' : 'PK';
  const profileName = userRole === 'Faculty' ? 'Prof. S. B. Patil' : userRole === 'Head of Department' ? 'Dr. K. R. Sharma (HOD)' : 'Dr. P. V. Kulkarni (Principal/Dean)';

  return (
    <header style={{ height: '60px', backgroundColor: '#FFFFFF', borderBottom: '1px solid #DDE1D6', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px' }}>
      <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: '19px' }}>{titles[activeTab] || 'Dashboard'}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <span style={{ fontSize: '12px', color: '#586355', background: '#F6F6F2', border: '1px solid #DDE1D6', padding: '4px 10px', borderRadius: '20px' }}>
          AY 2026–27 · Term II
        </span>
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
    </header>
  );
}