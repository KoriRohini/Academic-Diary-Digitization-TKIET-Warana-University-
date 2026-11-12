import type { ReactNode } from 'react';

const pad = (n: number) => String(n).padStart(2, '0');

export const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
export const fmt = (s?: string | null) => (s ? `${s.slice(8, 10)}/${s.slice(5, 7)}` : '—');
export const fmtFull = (s?: string | null) => (s ? `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}` : '—');

export const th = { padding: '10px 12px', textAlign: 'left' as const, color: '#4E5A4B' };
export const inputCss = { width: '100%', padding: '8px 10px', border: '1px solid #C6CCBE', borderRadius: '4px', fontSize: '13px', background: '#fff' } as const;
export const labelCss = { display: 'block', fontSize: '12px', color: '#586355', marginBottom: '4px' } as const;
export const primaryBtn = { backgroundColor: '#2D5F45', color: '#fff', border: 'none', padding: '7px 12px', borderRadius: '4px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' } as const;

export function Status({ loading, error, onRetry }: { loading: boolean; error: string; onRetry?: () => void }) {
  if (loading) return <div className="card" style={{ padding: '24px', color: '#586355' }}>Loading live data…</div>;
  if (error)
    return (
      <div className="card" style={{ padding: '20px 24px', color: '#A64B34', background: '#FCEEEA' }}>
        {error}
        {onRetry && (
          <button className="btn" onClick={onRetry} style={{ marginLeft: '14px', padding: '4px 10px', fontSize: '12px' }}>
            Retry
          </button>
        )}
      </div>
    );
  return null;
}

export function ErrorLine({ msg }: { msg: string }) {
  if (!msg) return null;
  return (
    <div role="alert" style={{ margin: '10px 0', padding: '8px 12px', background: '#FCEEEA', border: '1px solid #E8C3B8', borderRadius: '4px', fontSize: '12.5px', color: '#A64B34' }}>
      {msg}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div style={{ padding: '28px', textAlign: 'center', color: '#788474', fontSize: '13px' }}>{children}</div>;
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
      <div style={{ backgroundColor: '#fff', width: '460px', maxWidth: '100%', maxHeight: '90vh', overflowY: 'auto', borderRadius: '8px', padding: '24px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ margin: 0, fontFamily: "'Source Serif 4', serif", fontSize: '18px' }}>{title}</h3>
          <button onClick={onClose} style={{ background: '#ECEFEA', border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer' }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function downloadCSV(filename: string, rows: (string | number | null | undefined)[][]) {
  const esc = (v: string | number | null | undefined) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = rows.map(r => r.map(esc).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}