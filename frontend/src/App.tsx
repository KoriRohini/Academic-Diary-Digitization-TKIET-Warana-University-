import { useState } from 'react';
import Sidebar, { type TabType } from './components/Sidebar';
import Header from './components/Header';
import Login, { type UserRole } from './pages/Login';
import Dashboard from './pages/Dashboard';
import Timetable from './pages/Timetable';
import LessonPlan from './pages/LessonPlan';
import Attendance from './pages/Attendance';
import Laboratory from './pages/Laboratory';
import Projects from './pages/Projects';
import HodDashboard from './pages/HodDashboard';
import Reports from './pages/Reports';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<UserRole>('Faculty');
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');

  const handleLogin = (selectedRole: UserRole) => {
    setUserRole(selectedRole);
    setIsLoggedIn(true);
    if (selectedRole === 'Head of Department' || selectedRole === 'Dean Academic') {
      setActiveTab('hod');
    } else {
      setActiveTab('dashboard');
    }
  };

  const handleSignOut = () => {
    setIsLoggedIn(false);
    setActiveTab('dashboard');
  };

  if (!isLoggedIn) {
    return <Login onLoginSuccess={handleLogin} />;
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', backgroundColor: '#F6F6F2', color: '#1E2A22', fontFamily: "'IBM Plex Sans', sans-serif" }}>
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        userRole={userRole}
        onSignOut={handleSignOut} 
      />

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Header activeTab={activeTab} userRole={userRole} />

        <main style={{ padding: '28px 32px 60px', overflowY: 'auto' }}>
          {activeTab === 'dashboard' && <Dashboard setActiveTab={setActiveTab} />}
          {activeTab === 'timetable' && <Timetable />}
          {activeTab === 'lessonplan' && <LessonPlan />}
          {activeTab === 'attendance' && <Attendance />}
          {activeTab === 'lab' && <Laboratory />}
          {activeTab === 'projects' && <Projects />}
          {activeTab === 'hod' && <HodDashboard userRole={userRole} />}
          {activeTab === 'reports' && <Reports />}
        </main>
      </div>
    </div>
  );
}