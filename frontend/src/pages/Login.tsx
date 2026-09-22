import { useState } from 'react';

export type UserRole = 'Faculty' | 'Head of Department' | 'Dean Academic';

interface LoginProps {
  onLoginSuccess: (role: UserRole) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [role, setRole] = useState<UserRole>('Faculty');
  const [email, setEmail] = useState('patil.sb@tkietwarana.ac.in');
  const [password, setPassword] = useState('••••••••••');

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    if (newRole === 'Faculty') {
      setEmail('patil.sb@tkietwarana.ac.in');
    } else if (newRole === 'Head of Department') {
      setEmail('hod.mca@tkietwarana.ac.in');
    } else {
      setEmail('dean.academics@tkietwarana.ac.in');
    }
  };

  const part1 = "Every lecture, every attendance mark, every project meeting —".split(" ");
  const part2 = "kept the way it always was, found the way it never could be.".split(" ");
  let wordCounter = 0;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: "'IBM Plex Sans', sans-serif", background: '#F6F6F2', color: '#1E2A22' }}>
      {/* Left Forest Panel */}
      <div style={{ flex: '1.1', backgroundColor: '#1F462F', color: '#EFF3EE', padding: '64px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0 41px, rgba(255,255,255,0.045) 41px 42px)', pointerEvents: 'none' }} />
        
        {/* Brand Top */}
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

        {/* Central Quote */}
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

        {/* Footer Meta */}
        <div className="animate-fade-in-up delay-200" style={{ fontSize: '12px', color: '#B9C6BC', display: 'flex', gap: '24px', zIndex: 1 }}>
          <span>Tatyasaheb Kore Institute (TKIET)</span>
          <span>NBA &amp; NAAC A+</span>
          <span>AY 2026–27 · Term II</span>
        </div>
      </div>

      {/* Right Login Form */}
      <div style={{ flex: '1', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' }}>
        <div style={{ width: '100%', maxWidth: '380px' }}>
          
          {/* Institutional Header Logo (Big & Prominent) */}
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <img 
              src="/warana-logo.jpg" 
              alt="Warana University" 
              style={{ 
                width: '250px', 
                height: 'auto', 
                objectFit: 'contain', 
                margin: '0 auto', 
                display: 'block' 
              }} 
            />
          </div>

          <h1 
            className="animate-fade-in-up delay-100" 
            style={{ 
              fontFamily: "'Source Serif 4', serif", 
              fontSize: '32px', 
              letterSpacing: '-0.4px',
              margin: '0 0 6px', 
              fontWeight: 700, 
              textAlign: 'center',
              color: '#1E2A22'
            }}
          >
            Sign in to Ledger
          </h1>
          <p 
            className="animate-fade-in-up delay-200" 
            style={{ 
              color: '#586355', 
              margin: '0 0 28px', 
              fontSize: '13.5px', 
              textAlign: 'center',
              lineHeight: 1.4
            }}
          >
            Institutional Academic Diary &amp; Continuous Assessment
          </p>
          
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '12.5px', color: '#4E5A4B', marginBottom: '5px', fontWeight: 600 }}>Sign in as Role</label>
            <select
              value={role}
              onChange={e => handleRoleChange(e.target.value as UserRole)}
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #C6CCBE', borderRadius: '4px', background: '#fff', fontSize: '14px', fontWeight: 600, color: '#1F462F' }}
            >
              <option value="Faculty">Faculty (Assistant Professor)</option>
              <option value="Head of Department">Head of Department (HOD)</option>
              <option value="Dean Academic">Dean Academic / Principal</option>
            </select>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '12.5px', color: '#4E5A4B', marginBottom: '5px', fontWeight: 600 }}>Institutional Email</label>
            <input 
              type="text" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #C6CCBE', borderRadius: '4px', background: '#fff', fontSize: '13.5px' }} 
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '12.5px', color: '#4E5A4B', marginBottom: '5px', fontWeight: 600 }}>Security Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #C6CCBE', borderRadius: '4px', background: '#fff', fontSize: '13.5px' }} 
            />
          </div>

          <button 
            onClick={() => onLoginSuccess(role)} 
            style={{ 
              width: '100%', 
              backgroundColor: '#2D5F45', 
              color: '#fff', 
              border: 'none', 
              padding: '12px 16px', 
              borderRadius: '4px', 
              fontSize: '14.5px', 
              fontWeight: 600, 
              cursor: 'pointer',
              letterSpacing: '0.2px'
            }}
          >
            Sign in as {role.split(' ')[0]}
          </button>
          
          <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid #DDE1D6', fontSize: '11.5px', color: '#788474', textAlign: 'center' }}>
            Role-Based Access Control active: Logging in loads strict permissions for {role}.
          </div>
        </div>
      </div>
    </div>
  );
}