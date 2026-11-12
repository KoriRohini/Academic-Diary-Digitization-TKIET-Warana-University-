import { useState } from 'react';
import { registerRequest, UI_TO_API } from '../lib/auth';
import type { UserRole } from '../lib/auth';

interface RegisterProps {
  onRegistered: () => void; // go back to Login after success
  onGoLogin: () => void;
}

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  border: '1px solid #C6CCBE',
  borderRadius: '4px',
  background: '#fff',
  fontSize: '13.5px',
} as const;

const labelStyle = {
  display: 'block',
  fontSize: '12.5px',
  color: '#4E5A4B',
  marginBottom: '5px',
  fontWeight: 600,
} as const;

const ROLE_HINT: Record<UserRole, string> = {
  'Faculty': 'Access: timetable, lesson plan, attendance, lab, projects and your own reports.',
  'Head of Department': 'Access: department oversight, faculty audit and departmental reports. Needs admin approval before first sign-in.',
  'Dean Academic': 'Access: institution-wide oversight, audit and accreditation reports. Needs admin approval before first sign-in.',
};

export default function Register({ onRegistered, onGoLogin }: RegisterProps) {
  const [fullName, setFullName] = useState('');
  const [employeeCode, setEmployeeCode] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('Faculty');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pendingMsg, setPendingMsg] = useState(''); // set when HOD / Dean needs admin approval

  const validate = (): string => {
    if (fullName.trim().length < 3) return 'Enter your full name';
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return 'Enter a valid email address';
    if (password.length < 6) return 'Password must be at least 6 characters';
    if (password !== confirm) return 'Passwords do not match';
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res: any = await registerRequest({
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        role: UI_TO_API[role],
        employee_code: employeeCode.trim() || undefined,
      });
      if (res && res.pending) {
        // HOD / Dean: stay here and explain, instead of jumping to login
        setPendingMsg(res.message || 'Registration submitted. An admin must approve this account before you can sign in.');
      } else {
        onRegistered();
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: "'IBM Plex Sans', sans-serif", background: '#F6F6F2', color: '#1E2A22' }}>
      {/* Left Forest Panel */}
      <div style={{ flex: '0.9', backgroundColor: '#1F462F', color: '#EFF3EE', padding: '64px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0 41px, rgba(255,255,255,0.045) 41px 42px)', pointerEvents: 'none' }} />

        <div className="animate-fade-in-up" style={{ display: 'flex', alignItems: 'center', gap: '12px', zIndex: 1 }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '50%', backgroundColor: '#FFFFFF', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <img src="/warana-logo.jpg" alt="Warana University" style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }} />
          </div>
          <div>
            <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: '24px', lineHeight: 1 }}>
              Ledger<span style={{ color: '#A9895F' }}>.</span>
            </div>
            <div style={{ fontSize: '10.5px', color: '#A9895F', letterSpacing: '0.8px', marginTop: '3px', textTransform: 'uppercase', fontWeight: 600 }}>
              Warana University
            </div>
          </div>
        </div>

        <div style={{ maxWidth: '400px', zIndex: 1 }}>
          <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: '30px', lineHeight: 1.35 }}>
            Create your account and move your <em style={{ color: '#A9895F' }}>academic diary online.</em>
          </div>
          <div style={{ marginTop: '18px', fontSize: '13px', color: '#B9C6BC', lineHeight: 1.6 }}>
            Each role sees only what it needs: faculty manage their teaching diary, HODs and Deans review and audit.
          </div>
        </div>

        <div style={{ fontSize: '12px', color: '#B9C6BC', display: 'flex', gap: '24px', zIndex: 1 }}>
          <span>Tatyasaheb Kore Institute (TKIET)</span>
          <span>AY 2026–27</span>
        </div>
      </div>

      {/* Right Register Form */}
      <div style={{ flex: '1', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' }}>
        {pendingMsg ? (
          <div style={{ width: '100%', maxWidth: '400px', textAlign: 'center' }}>
            <h1 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '28px', letterSpacing: '-0.4px', margin: '0 0 12px', fontWeight: 700 }}>
              Awaiting approval
            </h1>
            <div role="status" style={{ marginBottom: '20px', padding: '14px 16px', background: '#F7EEDF', border: '1px solid #E3D2B0', borderRadius: '4px', fontSize: '13.5px', color: '#705322', lineHeight: 1.5 }}>
              {pendingMsg}
            </div>
            <button
              type="button"
              onClick={onGoLogin}
              style={{ width: '100%', backgroundColor: '#2D5F45', color: '#fff', border: 'none', padding: '12px 16px', borderRadius: '4px', fontSize: '14.5px', fontWeight: 600, cursor: 'pointer' }}
            >
              Back to sign in
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ width: '100%', maxWidth: '400px' }}>
            <h1 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '30px', letterSpacing: '-0.4px', margin: '0 0 6px', fontWeight: 700, textAlign: 'center' }}>
              Create an account
            </h1>
            <p style={{ color: '#586355', margin: '0 0 24px', fontSize: '13.5px', textAlign: 'center' }}>
              Register with your institutional email
            </p>

            <div style={{ marginBottom: '14px' }}>
              <label style={labelStyle}>Full Name</label>
              <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Prof. S. B. Patil" autoComplete="name" style={inputStyle} />
            </div>

            <div style={{ display: 'flex', gap: '12px', marginBottom: '14px' }}>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>Role</label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value as UserRole)}
                  style={{ ...inputStyle, fontWeight: 600, color: '#1F462F' }}
                >
                  <option value="Faculty">Faculty</option>
                  <option value="Head of Department">Head of Department</option>
                  <option value="Dean Academic">Dean Academic</option>
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>Employee Code <span style={{ fontWeight: 400, color: '#8B9385' }}>(optional)</span></label>
                <input type="text" value={employeeCode} onChange={e => setEmployeeCode(e.target.value)} placeholder="TKIET-0123" style={inputStyle} />
              </div>
            </div>
            <div style={{ marginTop: '-8px', marginBottom: '14px', fontSize: '11.5px', color: '#788474', lineHeight: 1.4 }}>
              {ROLE_HINT[role]}
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={labelStyle}>Institutional Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@tkietwarana.ac.in" autoComplete="username" style={inputStyle} />
            </div>

            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>Password</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Min. 6 characters" autoComplete="new-password" style={inputStyle} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>Confirm Password</label>
                <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Re-enter password" autoComplete="new-password" style={inputStyle} />
              </div>
            </div>

            {error && (
              <div role="alert" style={{ marginBottom: '14px', padding: '10px 12px', background: '#FCEEEA', border: '1px solid #E8C3B8', borderRadius: '4px', fontSize: '12.5px', color: '#A64B34' }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{ width: '100%', backgroundColor: loading ? '#6F8F7E' : '#2D5F45', color: '#fff', border: 'none', padding: '12px 16px', borderRadius: '4px', fontSize: '14.5px', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer' }}
            >
              {loading ? 'Creating account…' : 'Create account'}
            </button>

            <div style={{ marginTop: '18px', textAlign: 'center', fontSize: '13px', color: '#586355' }}>
              Already have an account?{' '}
              <a onClick={onGoLogin} style={{ color: '#2D5F45', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}>
                Sign in
              </a>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}