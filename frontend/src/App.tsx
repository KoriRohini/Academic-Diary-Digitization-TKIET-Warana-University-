import { useEffect, useState } from 'react';
import Sidebar, { type TabType } from './components/Sidebar';
import Header from './components/Header';
import Login, { type UserRole } from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Timetable from './pages/Timetable';
import LessonPlan from './pages/LessonPlan';
import Attendance from './pages/Attendance';
import Laboratory from './pages/Laboratory';
import Projects from './pages/Projects';
import HodDashboard from './pages/HodDashboard';
import Reports from './pages/Reports';
import { getSession, getContext, clearSession, canAccess, defaultTab } from './lib/auth';

export default function App() {
  // Restore an existing login after page refresh
  const saved = getSession();

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(!!saved);
  const [userRole, setUserRole] = useState<UserRole>(saved?.role ?? 'Faculty');
  const [userName, setUserName] = useState<string>(saved?.user.full_name ?? '');
  const [department, setDepartment] = useState<string | null>(saved?.user.department ?? null);
  const [activeTab, setActiveTab] = useState<TabType>(saved ? defaultTab(saved.role) : 'dashboard');

  const [screen, setScreen] = useState<'login' | 'register'>('login');
  const [notice, setNotice] = useState('');

  const handleLogin = (selectedRole: UserRole) => {
    setUserRole(selectedRole);
    const fresh = getSession();
    setUserName(fresh?.user.full_name ?? '');
    setDepartment(fresh?.user.department ?? getContext()?.department ?? null);
    setActiveTab(defaultTab(selectedRole));
    setNotice('');
    setIsLoggedIn(true);
  };

  const handleSignOut = () => {
    clearSession();
    setIsLoggedIn(false);
    setScreen('login');
    setActiveTab('dashboard');
  };

  // Token expired / invalid (401 from any API call) -> back to login
  useEffect(() => {
    const onExpired = () => {
      setNotice('Session expired, please sign in again');
      setScreen('login');
      setIsLoggedIn(false);
    };
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, []);

  if (!isLoggedIn) {
    if (screen === 'register') {
      return (
        <Register
          onGoLogin={() => setScreen('login')}
          onRegistered={() => {
            setNotice('Registration successful, please sign in');
            setScreen('login');
          }}
        />
      );
    }
    return (
      <Login
        onLoginSuccess={handleLogin}
        onGoRegister={() => setScreen('register')}
        notice={notice}
      />
    );
  }

  // RBAC guard: a role can never render a tab it is not allowed to open
  const currentTab: TabType = canAccess(userRole, activeTab) ? activeTab : defaultTab(userRole);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', backgroundColor: '#F6F6F2', color: '#1E2A22', fontFamily: "'IBM Plex Sans', sans-serif" }}>
      <Sidebar
        activeTab={currentTab}
        setActiveTab={setActiveTab}
        userRole={userRole}
        userName={userName}
        department={department}
        onSignOut={handleSignOut}
      />

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Header activeTab={currentTab} userRole={userRole} userName={userName} />

        <main style={{ padding: '28px 32px 60px', overflowY: 'auto' }}>
          {currentTab === 'dashboard' && <Dashboard setActiveTab={setActiveTab} />}
          {currentTab === 'timetable' && <Timetable />}
          {currentTab === 'lessonplan' && <LessonPlan />}
          {currentTab === 'attendance' && <Attendance />}
          {currentTab === 'lab' && <Laboratory />}
          {currentTab === 'projects' && <Projects />}
          {currentTab === 'hod' && <HodDashboard userRole={userRole} />}
          {currentTab === 'reports' && <Reports userRole={userRole} />}
        </main>
      </div>
    </div>
  );
}