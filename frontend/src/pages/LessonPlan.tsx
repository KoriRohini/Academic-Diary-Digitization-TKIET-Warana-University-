import { useState } from 'react';

interface Lecture {
  id: number;
  no: number;
  topic: string;
  method: string;
  planned: string;
  conducted: string;
  status: 'Signed' | 'Pending';
}

export default function LessonPlan() {
  const [lessons, setLessons] = useState<Lecture[]>([
    { id: 1, no: 1, topic: 'Need of networking & fundamental concepts', method: 'Lecture', planned: '2026-02-05', conducted: '2026-02-05', status: 'Signed' },
    { id: 2, no: 2, topic: 'Components of data communication & transmission media', method: 'Lecture + PPT', planned: '2026-02-06', conducted: '2026-02-06', status: 'Signed' },
    { id: 3, no: 9, topic: 'OSI reference model: 7 Layers architecture & functions', method: 'Chalk & Board', planned: '2026-02-12', conducted: '2026-02-12', status: 'Signed' },
    { id: 4, no: 34, topic: 'Network vulnerabilities, exploits, and threat vector analysis', method: 'Case Study', planned: '2026-04-20', conducted: '', status: 'Pending' },
    { id: 5, no: 40, topic: 'Ransomware, keyloggers, rootkits & counter-measures', method: 'Live Demo', planned: '2026-05-18', conducted: '2026-05-18', status: 'Signed' },
  ]);

  const [filter, setFilter] = useState<'all' | 'pending' | 'signed'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingDateId, setEditingDateId] = useState<number | null>(null);
  const [tempDate, setTempDate] = useState('');

  // Form state for adding lecture
  const [newTopic, setNewTopic] = useState('');
  const [newMethod, setNewMethod] = useState('Lecture');
  const [newPlanned, setNewPlanned] = useState('');

  const todayStr = '2026-09-22';

  const handleAddLecture = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopic || !newPlanned) return;
    const nextNo = lessons.length > 0 ? Math.max(...lessons.map(l => l.no)) + 1 : 1;
    const newEntry: Lecture = {
      id: Date.now(),
      no: nextNo,
      topic: newTopic,
      method: newMethod,
      planned: newPlanned,
      conducted: '',
      status: 'Pending'
    };
    setLessons([...lessons, newEntry]);
    setNewTopic('');
    setNewPlanned('');
    setShowAddModal(false);
  };

  const handleMarkConducted = (id: number, dateToSet: string) => {
    setLessons(prev => prev.map(item => {
      if (item.id === id) {
        return {
          ...item,
          conducted: dateToSet,
          status: 'Signed'
        };
      }
      return item;
    }));
    setEditingDateId(null);
  };

  const handleToggleSign = (id: number) => {
    setLessons(prev => prev.map(item => {
      if (item.id === id) {
        return {
          ...item,
          status: item.status === 'Signed' ? 'Pending' : 'Signed'
        };
      }
      return item;
    }));
  };

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to remove this lecture entry?')) {
      setLessons(lessons.filter(l => l.id !== id));
    }
  };

  const filteredLessons = lessons.filter(l => {
    if (filter === 'pending') return l.status === 'Pending';
    if (filter === 'signed') return l.status === 'Signed';
    return true;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {/* Top Header Card */}
      <div className="card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '20px', margin: '0 0 4px', fontWeight: 600 }}>
              Lecture Record &amp; Delivery Tracking
            </h2>
            <p style={{ margin: 0, fontSize: '13px', color: '#586355' }}>
              Course: Network Technology (NT) · Total Planned: {lessons.length} · Completed: {lessons.filter(l => l.conducted).length}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <div style={{ display: 'flex', backgroundColor: '#F0F2EB', padding: '3px', borderRadius: '5px' }}>
              <button
                onClick={() => setFilter('all')}
                style={{
                  padding: '5px 12px',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '12.5px',
                  fontWeight: filter === 'all' ? 600 : 400,
                  background: filter === 'all' ? '#FFFFFF' : 'transparent',
                  color: filter === 'all' ? '#1F462F' : '#586355',
                  boxShadow: filter === 'all' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                All ({lessons.length})
              </button>
              <button
                onClick={() => setFilter('pending')}
                style={{
                  padding: '5px 12px',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '12.5px',
                  fontWeight: filter === 'pending' ? 600 : 400,
                  background: filter === 'pending' ? '#FFFFFF' : 'transparent',
                  color: filter === 'pending' ? '#A64B34' : '#586355',
                  boxShadow: filter === 'pending' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                Needs Sign-off ({lessons.filter(l => l.status === 'Pending').length})
              </button>
              <button
                onClick={() => setFilter('signed')}
                style={{
                  padding: '5px 12px',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '12.5px',
                  fontWeight: filter === 'signed' ? 600 : 400,
                  background: filter === 'signed' ? '#FFFFFF' : 'transparent',
                  color: filter === 'signed' ? '#1F462F' : '#586355',
                  boxShadow: filter === 'signed' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                Signed ({lessons.filter(l => l.status === 'Signed').length})
              </button>
            </div>

            <button
              onClick={() => setShowAddModal(true)}
              style={{
                backgroundColor: '#2D5F45',
                color: '#fff',
                border: 'none',
                padding: '8px 14px',
                borderRadius: '4px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              + Add Lecture
            </button>
          </div>
        </div>

        {/* Actionable Table */}
        <div style={{ overflowX: 'auto', marginTop: '16px', border: '1px solid #DDE1D6', borderRadius: '6px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', background: '#FFFFFF' }}>
            <thead>
              <tr style={{ background: '#F8FAF7', borderBottom: '2px solid #D4DCD2' }}>
                <th style={{ width: '50px', padding: '10px 12px', textAlign: 'center', color: '#4E5A4B' }}>No.</th>
                <th style={{ padding: '10px 14px', textAlign: 'left', color: '#4E5A4B' }}>Planned Topic</th>
                <th style={{ width: '130px', padding: '10px 12px', textAlign: 'left', color: '#4E5A4B' }}>Pedagogy / Method</th>
                <th style={{ width: '110px', padding: '10px 12px', textAlign: 'left', color: '#4E5A4B' }}>Planned Date</th>
                <th style={{ width: '180px', padding: '10px 12px', textAlign: 'left', color: '#4E5A4B' }}>Conducted Date</th>
                <th style={{ width: '110px', padding: '10px 12px', textAlign: 'center', color: '#4E5A4B' }}>Sign-off</th>
                <th style={{ width: '70px', padding: '10px 12px', textAlign: 'center', color: '#4E5A4B' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredLessons.map(l => (
                <tr key={l.id} style={{ borderBottom: '1px solid #EBEFE8' }}>
                  <td style={{ padding: '12px', textAlign: 'center', fontWeight: 600, color: '#687364' }}>{l.no}</td>
                  <td style={{ padding: '12px 14px', fontWeight: 500 }}>{l.topic}</td>
                  <td style={{ padding: '12px' }}>
                    <span style={{ fontSize: '11px', background: '#F0F2EB', padding: '3px 7px', borderRadius: '12px', color: '#4E5A4B' }}>
                      {l.method}
                    </span>
                  </td>
                  <td style={{ padding: '12px' }} className="mono">{l.planned}</td>
                  <td style={{ padding: '12px' }}>
                    {l.conducted && editingDateId !== l.id ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="mono" style={{ color: '#1F462F', fontWeight: 600 }}>{l.conducted}</span>
                        <button
                          onClick={() => { setEditingDateId(l.id); setTempDate(l.conducted); }}
                          style={{ background: 'none', border: 'none', color: '#A9895F', fontSize: '11px', cursor: 'pointer', textDecoration: 'underline' }}
                        >
                          Edit
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <input
                          type="date"
                          value={editingDateId === l.id ? tempDate : todayStr}
                          onChange={e => setTempDate(e.target.value)}
                          style={{ padding: '3px 6px', border: '1px solid #C6CCBE', borderRadius: '3px', fontSize: '12px' }}
                        />
                        <button
                          onClick={() => handleMarkConducted(l.id, editingDateId === l.id ? tempDate : todayStr)}
                          style={{ backgroundColor: '#2D5F45', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}
                        >
                          Save
                        </button>
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    <button
                      onClick={() => handleToggleSign(l.id)}
                      style={{
                        cursor: 'pointer',
                        border: 'none',
                        background: 'none',
                        padding: 0
                      }}
                    >
                      <span className={`badge ${l.status === 'Signed' ? 'done' : 'overdue'}`}>
                        {l.status === 'Signed' ? '✓ Signed' : '⏳ Pending'}
                      </span>
                    </button>
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    <button
                      onClick={() => handleDelete(l.id)}
                      title="Delete Entry"
                      style={{ background: 'none', border: 'none', color: '#A64B34', fontSize: '13px', cursor: 'pointer', padding: '2px 6px' }}
                    >
                      🗑
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Course Outcomes & Result Analysis */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '18px' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h3 style={{ fontSize: '15px', margin: 0, fontWeight: 600 }}>Course Outcomes (CO Mapping)</h3>
            <span style={{ fontSize: '12px', color: '#586355' }}>Term II / 2026–27</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
            <div style={{ padding: '8px 10px', background: '#FAFCF9', border: '1px solid #E2E6DF', borderRadius: '4px' }}>
              <strong style={{ color: '#1F462F' }}>CO1:</strong> Fundamentals of computer networks, physical media &amp; transmission models.
            </div>
            <div style={{ padding: '8px 10px', background: '#FAFCF9', border: '1px solid #E2E6DF', borderRadius: '4px' }}>
              <strong style={{ color: '#1F462F' }}>CO2:</strong> Architectural evaluation of OSI reference model vs TCP/IP protocol suite.
            </div>
            <div style={{ padding: '8px 10px', background: '#FAFCF9', border: '1px solid #E2E6DF', borderRadius: '4px' }}>
              <strong style={{ color: '#1F462F' }}>CO3:</strong> Quality of Service (QoS), routing protocols, and congestion control algorithms.
            </div>
            <div style={{ padding: '8px 10px', background: '#FAFCF9', border: '1px solid #E2E6DF', borderRadius: '4px' }}>
              <strong style={{ color: '#1F462F' }}>CO4:</strong> Security threats, ransomware defense, cryptographic encryption &amp; audit trails.
            </div>
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontSize: '15px', margin: '0 0 14px', fontWeight: 600 }}>Result Analysis (Past 3 Years)</h3>
          <table style={{ width: '100%', fontSize: '13px', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #C6CCBE', color: '#586355' }}>
                <th style={{ textAlign: 'left', padding: '8px' }}>Academic Year</th>
                <th style={{ textAlign: 'center', padding: '8px' }}>Passing %</th>
                <th style={{ textAlign: 'right', padding: '8px' }}>Avg Passing</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid #DDE1D6' }}>
                <td style={{ padding: '8px' }}>AY 2025–26</td>
                <td style={{ textAlign: 'center', padding: '8px', fontWeight: 600, color: '#1F462F' }}>91%</td>
                <td rowSpan={3} style={{ textAlign: 'right', padding: '8px', verticalAlign: 'middle', fontWeight: 700, fontSize: '16px', color: '#2D5F45' }}>
                  87.0%
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid #DDE1D6' }}>
                <td style={{ padding: '8px' }}>AY 2024–25</td>
                <td style={{ textAlign: 'center', padding: '8px', fontWeight: 600, color: '#1F462F' }}>88%</td>
              </tr>
              <tr>
                <td style={{ padding: '8px' }}>AY 2023–24</td>
                <td style={{ textAlign: 'center', padding: '8px', fontWeight: 600, color: '#1F462F' }}>82%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Lecture Modal */}
      {showAddModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#fff', padding: '24px', borderRadius: '6px', width: '420px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}>
            <h3 style={{ margin: '0 0 16px', fontFamily: "'Source Serif 4', serif", fontSize: '18px' }}>Add Lecture to Lesson Plan</h3>
            <form onSubmit={handleAddLecture}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#586355', marginBottom: '4px' }}>Lecture Topic</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Subnetting & CIDR Calculation"
                  value={newTopic}
                  onChange={e => setNewTopic(e.target.value)}
                  style={{ width: '100%', padding: '8px', border: '1px solid #C6CCBE', borderRadius: '4px', fontSize: '13px' }}
                />
              </div>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#586355', marginBottom: '4px' }}>Teaching Method</label>
                <select
                  value={newMethod}
                  onChange={e => setNewMethod(e.target.value)}
                  style={{ width: '100%', padding: '8px', border: '1px solid #C6CCBE', borderRadius: '4px', fontSize: '13px' }}
                >
                  <option>Lecture</option>
                  <option>Lecture + PPT</option>
                  <option>Chalk &amp; Board</option>
                  <option>Case Study</option>
                  <option>Live Demo / Simulation</option>
                </select>
              </div>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#586355', marginBottom: '4px' }}>Planned Date</label>
                <input
                  type="date"
                  required
                  value={newPlanned}
                  onChange={e => setNewPlanned(e.target.value)}
                  style={{ width: '100%', padding: '8px', border: '1px solid #C6CCBE', borderRadius: '4px', fontSize: '13px' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  style={{ padding: '8px 14px', border: '1px solid #C6CCBE', background: '#fff', borderRadius: '4px', fontSize: '13px', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 16px', background: '#2D5F45', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Add Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}