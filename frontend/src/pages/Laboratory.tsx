import { useState } from 'react';

interface LabStudent {
  rollNo: number;
  name: string;
  e1: number;
  e2: number;
  e3: number;
  e4: number;
  journal: number; // out of 15
  viva: number;    // out of 10
}

export default function Laboratory() {
  const [activeBatch, setActiveBatch] = useState<'A1' | 'A2' | 'B1'>('A1');

  const [experiments, setExperiments] = useState([
    { id: 1, title: 'Network cable crimping & LAN configuration', planA: '10/07', doneA: '10/07', planB: '12/07', doneB: '12/07' },
    { id: 2, title: 'IP addressing, subnetting & ping diagnostics', planA: '17/07', doneA: '17/07', planB: '19/07', doneB: '19/07' },
    { id: 3, title: 'Distance Vector Routing Algorithm (Bellman-Ford)', planA: '24/07', doneA: '24/07', planB: '26/07', doneB: '26/07' },
    { id: 4, title: 'Link State Routing Simulation using Packet Tracer', planA: '31/07', doneA: '', planB: '02/08', doneB: '' },
    { id: 5, title: 'Wireshark packet sniffing & protocol inspection', planA: '07/08', doneA: '', planB: '09/08', doneB: '' },
  ]);

  const [marksData, setMarksData] = useState<Record<string, LabStudent[]>>({
    A1: [
      { rollNo: 1, name: 'Adake Paras Rahul', e1: 9, e2: 9, e3: 8, e4: 0, journal: 13, viva: 8 },
      { rollNo: 2, name: 'Ambekari Saniya Isak', e1: 10, e2: 9, e3: 10, e4: 0, journal: 14, viva: 9 },
      { rollNo: 3, name: 'Chile Akanksha Ananda', e1: 7, e2: 8, e3: 6, e4: 0, journal: 10, viva: 6 },
      { rollNo: 4, name: 'Divase Pratiksha Pandharinath', e1: 9, e2: 10, e3: 9, e4: 0, journal: 12, viva: 8 },
    ],
    A2: [
      { rollNo: 5, name: 'Gavade Ravindra Nilakanth', e1: 9, e2: 9, e3: 9, e4: 0, journal: 14, viva: 9 },
      { rollNo: 6, name: 'Jadhav Pooja Arvind', e1: 8, e2: 8, e3: 7, e4: 0, journal: 11, viva: 7 },
    ],
    B1: [
      { rollNo: 7, name: 'Kadam Omkar Suresh', e1: 10, e2: 10, e3: 9, e4: 0, journal: 15, viva: 10 },
      { rollNo: 8, name: 'Mane Shrutika Dipak', e1: 8, e2: 7, e3: 8, e4: 0, journal: 11, viva: 7 },
    ],
  });

  const [editingCell, setEditingCell] = useState<{ roll: number; field: string } | null>(null);

  const handleUpdateMark = (roll: number, field: string, val: number) => {
    setMarksData(prev => {
      const currentList = prev[activeBatch].map(st => {
        if (st.rollNo === roll) {
          return { ...st, [field]: Math.max(0, val) };
        }
        return st;
      });
      return { ...prev, [activeBatch]: currentList };
    });
    setEditingCell(null);
  };

  const handleToggleLabConducted = (id: number, key: 'doneA' | 'doneB') => {
    setExperiments(prev =>
      prev.map(exp => {
        if (exp.id === id) {
          const current = exp[key];
          const newDate = current ? '' : '22/09';
          return { ...exp, [key]: newDate };
        }
        return exp;
      })
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {/* Experiment Plan Card */}
      <div className="card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h2 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '20px', margin: '0 0 4px', fontWeight: 600 }}>
              Plan &amp; Execution of Laboratory Work
            </h2>
            <div style={{ fontSize: '13px', color: '#586355' }}>
              Course: Network Technology Lab (Term II) · Click conducted cell to toggle date
            </div>
          </div>
          <span className="badge done">3 of 5 Completed</span>
        </div>

        <div style={{ overflowX: 'auto', border: '1px solid #DDE1D6', borderRadius: '6px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', background: '#FFFFFF' }}>
            <thead>
              <tr style={{ background: '#F8FAF7', borderBottom: '2px solid #D4DCD2' }}>
                <th style={{ width: '50px', padding: '10px 8px', textAlign: 'center', color: '#4E5A4B' }}>No.</th>
                <th style={{ padding: '10px 14px', textAlign: 'left', color: '#4E5A4B' }}>Experiment Title</th>
                <th style={{ width: '180px', padding: '10px 8px', textAlign: 'center', borderLeft: '1px solid #E2E6DF', color: '#4E5A4B' }}>
                  Group I (A1/A2) — Plan / Done
                </th>
                <th style={{ width: '180px', padding: '10px 8px', textAlign: 'center', borderLeft: '1px solid #E2E6DF', color: '#4E5A4B' }}>
                  Group II (B1/B2) — Plan / Done
                </th>
              </tr>
            </thead>
            <tbody>
              {experiments.map(exp => (
                <tr key={exp.id} style={{ borderBottom: '1px solid #EBEFE8' }}>
                  <td style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 600, color: '#687364' }}>{exp.id}</td>
                  <td style={{ padding: '10px 14px', fontWeight: 500 }}>{exp.title}</td>
                  
                  {/* Group I */}
                  <td style={{ padding: '8px', textAlign: 'center', borderLeft: '1px solid #EBEFE8' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <span className="mono" style={{ color: '#586355' }}>{exp.planA}</span>
                      <span>·</span>
                      <button
                        onClick={() => handleToggleLabConducted(exp.id, 'doneA')}
                        style={{
                          background: exp.doneA ? '#EDF4EE' : '#F6F6F2',
                          color: exp.doneA ? '#1F462F' : '#8B9385',
                          border: `1px solid ${exp.doneA ? '#C2D9C8' : '#DDE1D6'}`,
                          borderRadius: '3px',
                          padding: '2px 8px',
                          fontSize: '11.5px',
                          fontWeight: exp.doneA ? 600 : 400,
                          cursor: 'pointer'
                        }}
                      >
                        {exp.doneA ? `✓ ${exp.doneA}` : '+ Mark'}
                      </button>
                    </div>
                  </td>

                  {/* Group II */}
                  <td style={{ padding: '8px', textAlign: 'center', borderLeft: '1px solid #EBEFE8' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <span className="mono" style={{ color: '#586355' }}>{exp.planB}</span>
                      <span>·</span>
                      <button
                        onClick={() => handleToggleLabConducted(exp.id, 'doneB')}
                        style={{
                          background: exp.doneB ? '#EDF4EE' : '#F6F6F2',
                          color: exp.doneB ? '#1F462F' : '#8B9385',
                          border: `1px solid ${exp.doneB ? '#C2D9C8' : '#DDE1D6'}`,
                          borderRadius: '3px',
                          padding: '2px 8px',
                          fontSize: '11.5px',
                          fontWeight: exp.doneB ? 600 : 400,
                          cursor: 'pointer'
                        }}
                      >
                        {exp.doneB ? `✓ ${exp.doneB}` : '+ Mark'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Continuous Assessment Card */}
      <div className="card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '20px', margin: '0 0 4px', fontWeight: 600 }}>
              Continuous Assessment Matrix (Term Work /25)
            </h2>
            <div style={{ fontSize: '13px', color: '#586355' }}>
              Click any mark to edit inline · Auto-computes Journal + Viva Final TW
            </div>
          </div>

          {/* Batch Selector Pills */}
          <div style={{ display: 'flex', backgroundColor: '#F0F2EB', padding: '3px', borderRadius: '5px' }}>
            {(['A1', 'A2', 'B1'] as const).map(b => (
              <button
                key={b}
                onClick={() => setActiveBatch(b)}
                style={{
                  padding: '5px 14px',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '12.5px',
                  fontWeight: activeBatch === b ? 600 : 400,
                  background: activeBatch === b ? '#FFFFFF' : 'transparent',
                  color: activeBatch === b ? '#1F462F' : '#586355',
                  boxShadow: activeBatch === b ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                  cursor: 'pointer'
                }}
              >
                Batch {b}
              </button>
            ))}
          </div>
        </div>

        {/* Continuous Assessment Table */}
        <div style={{ overflowX: 'auto', border: '1px solid #DDE1D6', borderRadius: '6px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', background: '#FFFFFF' }}>
            <thead>
              <tr style={{ background: '#F8FAF7', borderBottom: '2px solid #D4DCD2' }}>
                <th style={{ width: '50px', padding: '10px 8px', textAlign: 'center', color: '#4E5A4B' }}>Roll</th>
                <th style={{ minWidth: '200px', padding: '10px 14px', textAlign: 'left', color: '#4E5A4B' }}>Student Name</th>
                <th style={{ width: '70px', padding: '10px 6px', textAlign: 'center', color: '#4E5A4B', borderLeft: '1px solid #E2E6DF' }}>Exp 1 (10)</th>
                <th style={{ width: '70px', padding: '10px 6px', textAlign: 'center', color: '#4E5A4B', borderLeft: '1px solid #E2E6DF' }}>Exp 2 (10)</th>
                <th style={{ width: '70px', padding: '10px 6px', textAlign: 'center', color: '#4E5A4B', borderLeft: '1px solid #E2E6DF' }}>Exp 3 (10)</th>
                <th style={{ width: '70px', padding: '10px 6px', textAlign: 'center', color: '#4E5A4B', borderLeft: '1px solid #E2E6DF' }}>Exp 4 (10)</th>
                <th style={{ width: '90px', padding: '10px 6px', textAlign: 'center', color: '#4E5A4B', borderLeft: '2px solid #D4DCD2' }}>Journal (15)</th>
                <th style={{ width: '80px', padding: '10px 6px', textAlign: 'center', color: '#4E5A4B', borderLeft: '1px solid #E2E6DF' }}>Viva (10)</th>
                <th style={{ width: '95px', padding: '10px 8px', textAlign: 'center', color: '#1F462F', borderLeft: '2px solid #D4DCD2' }}>Total (/25)</th>
              </tr>
            </thead>
            <tbody>
              {marksData[activeBatch].map(st => {
                const totalTW = Math.round((st.journal + st.viva));
                return (
                  <tr key={st.rollNo} style={{ borderBottom: '1px solid #EBEFE8' }}>
                    <td style={{ padding: '8px', textAlign: 'center', fontWeight: 600, color: '#687364' }}>{st.rollNo}</td>
                    <td style={{ padding: '8px 14px', fontWeight: 500 }}>{st.name}</td>

                    {/* Exp 1 */}
                    <td style={{ textAlign: 'center', padding: '6px', borderLeft: '1px solid #EBEFE8' }}>
                      {editingCell?.roll === st.rollNo && editingCell.field === 'e1' ? (
                        <input
                          type="number"
                          autoFocus
                          defaultValue={st.e1}
                          onBlur={e => handleUpdateMark(st.rollNo, 'e1', Number(e.target.value))}
                          style={{ width: '45px', textAlign: 'center', padding: '2px', border: '1px solid #2D5F45' }}
                        />
                      ) : (
                        <span onClick={() => setEditingCell({ roll: st.rollNo, field: 'e1' })} style={{ cursor: 'pointer', padding: '3px 8px', borderRadius: '3px', background: '#F8FAF7' }}>
                          {st.e1}
                        </span>
                      )}
                    </td>

                    {/* Exp 2 */}
                    <td style={{ textAlign: 'center', padding: '6px', borderLeft: '1px solid #EBEFE8' }}>
                      {editingCell?.roll === st.rollNo && editingCell.field === 'e2' ? (
                        <input
                          type="number"
                          autoFocus
                          defaultValue={st.e2}
                          onBlur={e => handleUpdateMark(st.rollNo, 'e2', Number(e.target.value))}
                          style={{ width: '45px', textAlign: 'center', padding: '2px', border: '1px solid #2D5F45' }}
                        />
                      ) : (
                        <span onClick={() => setEditingCell({ roll: st.rollNo, field: 'e2' })} style={{ cursor: 'pointer', padding: '3px 8px', borderRadius: '3px', background: '#F8FAF7' }}>
                          {st.e2}
                        </span>
                      )}
                    </td>

                    {/* Exp 3 */}
                    <td style={{ textAlign: 'center', padding: '6px', borderLeft: '1px solid #EBEFE8' }}>
                      {editingCell?.roll === st.rollNo && editingCell.field === 'e3' ? (
                        <input
                          type="number"
                          autoFocus
                          defaultValue={st.e3}
                          onBlur={e => handleUpdateMark(st.rollNo, 'e3', Number(e.target.value))}
                          style={{ width: '45px', textAlign: 'center', padding: '2px', border: '1px solid #2D5F45' }}
                        />
                      ) : (
                        <span onClick={() => setEditingCell({ roll: st.rollNo, field: 'e3' })} style={{ cursor: 'pointer', padding: '3px 8px', borderRadius: '3px', background: '#F8FAF7' }}>
                          {st.e3}
                        </span>
                      )}
                    </td>

                    {/* Exp 4 */}
                    <td style={{ textAlign: 'center', padding: '6px', borderLeft: '1px solid #EBEFE8' }}>
                      {editingCell?.roll === st.rollNo && editingCell.field === 'e4' ? (
                        <input
                          type="number"
                          autoFocus
                          defaultValue={st.e4}
                          onBlur={e => handleUpdateMark(st.rollNo, 'e4', Number(e.target.value))}
                          style={{ width: '45px', textAlign: 'center', padding: '2px', border: '1px solid #2D5F45' }}
                        />
                      ) : (
                        <span onClick={() => setEditingCell({ roll: st.rollNo, field: 'e4' })} style={{ cursor: 'pointer', padding: '3px 8px', borderRadius: '3px', background: '#F8FAF7', color: st.e4 === 0 ? '#BAC2B6' : 'inherit' }}>
                          {st.e4 === 0 ? '—' : st.e4}
                        </span>
                      )}
                    </td>

                    {/* Journal */}
                    <td style={{ textAlign: 'center', padding: '6px', borderLeft: '2px solid #D4DCD2' }}>
                      {editingCell?.roll === st.rollNo && editingCell.field === 'journal' ? (
                        <input
                          type="number"
                          autoFocus
                          defaultValue={st.journal}
                          onBlur={e => handleUpdateMark(st.rollNo, 'journal', Number(e.target.value))}
                          style={{ width: '45px', textAlign: 'center', padding: '2px', border: '1px solid #2D5F45' }}
                        />
                      ) : (
                        <span onClick={() => setEditingCell({ roll: st.rollNo, field: 'journal' })} style={{ cursor: 'pointer', fontWeight: 600, padding: '3px 8px', borderRadius: '3px', background: '#F2F8F4', color: '#1F462F' }}>
                          {st.journal}
                        </span>
                      )}
                    </td>

                    {/* Viva */}
                    <td style={{ textAlign: 'center', padding: '6px', borderLeft: '1px solid #E2E6DF' }}>
                      {editingCell?.roll === st.rollNo && editingCell.field === 'viva' ? (
                        <input
                          type="number"
                          autoFocus
                          defaultValue={st.viva}
                          onBlur={e => handleUpdateMark(st.rollNo, 'viva', Number(e.target.value))}
                          style={{ width: '45px', textAlign: 'center', padding: '2px', border: '1px solid #2D5F45' }}
                        />
                      ) : (
                        <span onClick={() => setEditingCell({ roll: st.rollNo, field: 'viva' })} style={{ cursor: 'pointer', fontWeight: 600, padding: '3px 8px', borderRadius: '3px', background: '#FBF6EE', color: '#7A5B22' }}>
                          {st.viva}
                        </span>
                      )}
                    </td>

                    {/* Final Termwork */}
                    <td style={{ textAlign: 'center', padding: '8px', borderLeft: '2px solid #D4DCD2' }}>
                      <span className="badge done" style={{ fontSize: '12px', fontWeight: 700 }}>
                        {totalTW} / 25
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}