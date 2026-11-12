import { useState } from 'react';
import { loginRequest, API_TO_UI } from '../lib/auth';
import type { UserRole } from '../lib/auth';

// Re-exported so existing imports like `import type { UserRole } from './Login'` keep working
export type { UserRole } from '../lib/auth';

interface LoginProps {
  onLoginSuccess: (role: UserRole) => void;
  onGoRegister?: () => void;
  notice?: string; // e.g. "Registration successful, please sign in"
}

const DEMO_EMAIL: Record<UserRole, string> = {
  'Faculty': 'patil.sb@tkietwarana.ac.in',
  'Head of Department': 'hod.mca@tkietwarana.ac.in',
  'Dean Academic': 'dean.academics@tkietwarana.ac.in',
};

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  border: '1px solid #C6CCBE',
  borderRadius: '4px',
  background: '#fff',
  fontSize: '13.5px',
} as const;

export default function Login({ onLoginSuccess, onGoRegister, notice }: LoginProps) {
  const [role, setRole] = useState<UserRole>('Faculty');
  const [email, setEmail] = useState(DEMO_EMAIL['Faculty']);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    setEmail(DEMO_EMAIL[newRole]);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Enter your email and password');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const user = await loginRequest(email, password, role);
      onLoginSuccess(API_TO_UI[user.role] ?? role);
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const part1 = 'Every lecture, every attendance mark, every project meeting —'.split(' ');
  const part2 = 'kept the way it always was, found the way it never could be.'.split(' ');
  let wordCounter = 0;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: "'IBM Plex Sans', sans-serif", background: '#F6F6F2', color: '#1E2A22' }}>
      {/* Left Forest Panel */}
      <div style={{ flex: '1.1', backgroundColor: '#1F462F', color: '#EFF3EE', padding: '64px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0 41px, rgba(255,255,255,0.045) 41px 42px)', pointerEvents: 'none' }} />

        <div className="animate-fade-in-up" style={{ display: 'flex', alignItems: 'center', gap: '12px', zIndex: 1 }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '50%', backgroundColor: '#FFFFFF', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
            <img src="/warana-logo.jpg" alt="Warana University" style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }} />
          </div>
          <div>
            <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: '24px', letterSpacing: '0.3px', lineHeight: 1 }}>
              Ledger<span style={{ color: '#A9895F' }}>.</span>
            </div>
            <div style={{ fontSize: '10.5px', color: '#A9895F', letterSpacing: '0.8px', marginTop: '3px', textTransform: 'uppercase', fontWeight: 600 }}>
              Warana University
            </div>
          </div>
        </div>

        <div style={{ maxWidth: '430px', fontFamily: "'Source Serif 4', serif", fontSize: '30px', lineHeight: 1.35, zIndex: 1 }}>
          {part1.map((word, i) => (
            <span key={`p1-${i}`} className="animate-word" style={{ animationDelay: `${wordCounter++ * 0.07}s`, marginRight: '0.28em' }}>{word}</span>
          ))}
          <em style={{ fontStyle: 'italic', color: '#A9895F' }}>
            {part2.map((word, i) => (
              <span key={`p2-${i}`} className="animate-word" style={{ animationDelay: `${wordCounter++ * 0.07}s`, marginRight: '0.28em' }}>{word}</span>
            ))}
          </em>
        </div>

        <div className="animate-fade-in-up delay-200" style={{ fontSize: '12px', color: '#B9C6BC', display: 'flex', gap: '24px', zIndex: 1 }}>
          <span>Tatyasaheb Kore Institute (TKIET)</span>
          <span>NBA &amp; NAAC A+</span>
          <span>AY 2026–27 · Term II</span>
        </div>
      </div>

      {/* Right Login Form */}
      <div style={{ flex: '1', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' }}>
        <form onSubmit={handleSubmit} style={{ width: '100%', maxWidth: '380px' }}>
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <img src="/warana-logo.jpg" alt="Warana University" style={{ width: '250px', height: 'auto', objectFit: 'contain', margin: '0 auto', display: 'block' }} />
          </div>

          <h1 className="animate-fade-in-up delay-100" style={{ fontFamily: "'Source Serif 4', serif", fontSize: '32px', letterSpacing: '-0.4px', margin: '0 0 6px', fontWeight: 700, textAlign: 'center', color: '#1E2A22' }}>
            Sign in to Ledger
          </h1>
          <p className="animate-fade-in-up delay-200" style={{ color: '#586355', margin: '0 0 24px', fontSize: '13.5px', textAlign: 'center', lineHeight: 1.4 }}>
            Institutional Academic Diary &amp; Continuous Assessment
          </p>

          {notice && (
            <div style={{ marginBottom: '16px', padding: '10px 12px', background: '#E6EEE7', border: '1px solid #B9CDBF', borderRadius: '4px', fontSize: '12.5px', color: '#1F462F' }}>
              {notice}
            </div>
          )}

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '12.5px', color: '#4E5A4B', marginBottom: '5px', fontWeight: 600 }}>Sign in as Role</label>
            <select
              value={role}
              onChange={e => handleRoleChange(e.target.value as UserRole)}
              style={{ ...inputStyle, fontSize: '14px', fontWeight: 600, color: '#1F462F' }}
            >
              <option value="Faculty">Faculty (Assistant Professor)</option>
              <option value="Head of Department">Head of Department (HOD)</option>
              <option value="Dean Academic">Dean Academic / Principal</option>
            </select>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '12.5px', color: '#4E5A4B', marginBottom: '5px', fontWeight: 600 }}>Institutional Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" style={inputStyle} />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '12.5px', color: '#4E5A4B', marginBottom: '5px', fontWeight: 600 }}>Security Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password" style={inputStyle} />
          </div>

          {error && (
            <div role="alert" style={{ marginBottom: '14px', padding: '10px 12px', background: '#FCEEEA', border: '1px solid #E8C3B8', borderRadius: '4px', fontSize: '12.5px', color: '#A64B34' }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{ width: '100%', backgroundColor: loading ? '#6F8F7E' : '#2D5F45', color: '#fff', border: 'none', padding: '12px 16px', borderRadius: '4px', fontSize: '14.5px', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', letterSpacing: '0.2px' }}
          >
            {loading ? 'Signing in…' : `Sign in as ${role.split(' ')[0]}`}
          </button>

          {onGoRegister && (
            <div style={{ marginTop: '18px', textAlign: 'center', fontSize: '13px', color: '#586355' }}>
              New to Ledger?{' '}
              <a onClick={onGoRegister} style={{ color: '#2D5F45', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}>
                Create an account
              </a>
            </div>
          )}

          <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #DDE1D6', fontSize: '11.5px', color: '#788474', textAlign: 'center' }}>
            Role-Based Access Control active: Logging in loads strict permissions for {role}.
          </div>
        </form>
      </div>
    </div>
  );
}