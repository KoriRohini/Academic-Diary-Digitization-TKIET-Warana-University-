import { useState } from 'react';

interface MeetingLog {
  id: number;
  date: string;
  present: string;
  agenda: string;
  guideRemarks: string;
  status: 'Signed' | 'Pending';
}

interface ProjectGroup {
  id: string;
  title: string;
  lead: string;
  members: string[];
  guide: string;
  phase: string;
  logs: MeetingLog[];
}

export default function Projects() {
  const [activeGroup, setActiveGroup] = useState<string>('GRP-01');

  const [projectGroups, setProjectGroups] = useState<ProjectGroup[]>([
    {
      id: 'GRP-01',
      title: 'Smart Delivery Arrival Alert & Route Engine',
      lead: 'Adake Paras',
      members: ['Adake Paras', 'Ambekari Saniya', 'Chile Akanksha'],
      guide: 'Prof. S. B. Patil',
      phase: 'Phase II (Prototype Complete)',
      logs: [
        {
          id: 1,
          date: '14/09',
          present: '3 / 3',
          agenda: 'FastAPI REST backend integration with SQLite schema & JWT authentication.',
          guideRemarks: 'Satisfactory progress. Focus on error handling middleware for delivery routes.',
          status: 'Signed',
        },
        {
          id: 2,
          date: '07/09',
          present: '2 / 3',
          agenda: 'UI mockups finalized and schema design reviewed against SRS document.',
          guideRemarks: 'Chile Akanksha was absent. Need revision on websocket alert mechanism.',
          status: 'Signed',
        },
        {
          id: 3,
          date: '28/08',
          present: '3 / 3',
          agenda: 'Initial literature survey and comparative study of push notification gateways.',
          guideRemarks: 'Approved for system design phase.',
          status: 'Signed',
        },
      ],
    },
    {
      id: 'GRP-02',
      title: 'Autonomous Campus Attendance via Face Recognition',
      lead: 'Gavade Ravindra',
      members: ['Gavade Ravindra', 'Jadhav Pooja', 'Kadam Omkar'],
      guide: 'Prof. S. B. Patil',
      phase: 'Phase I (Model Training)',
      logs: [
        {
          id: 101,
          date: '12/09',
          present: '3 / 3',
          agenda: 'Dataset collection with varying ambient lighting in classrooms.',
          guideRemarks: 'Embeddings clustering needs improvement. Test with OpenCV face crop.',
          status: 'Signed',
        },
      ],
    },
  ]);

  const [showLogModal, setShowLogModal] = useState(false);
  const [newDate, setNewDate] = useState('22/09');
  const [newPresent, setNewPresent] = useState('3 / 3');
  const [newAgenda, setNewAgenda] = useState('');
  const [newRemarks, setNewRemarks] = useState('');

  const currentProject = projectGroups.find(p => p.id === activeGroup) || projectGroups[0];

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAgenda) return;

    const newLogItem: MeetingLog = {
      id: Date.now(),
      date: newDate,
      present: newPresent,
      agenda: newAgenda,
      guideRemarks: newRemarks || 'Reviewed and approved.',
      status: 'Signed',
    };

    setProjectGroups(prev =>
      prev.map(grp => {
        if (grp.id === activeGroup) {
          return { ...grp, logs: [newLogItem, ...grp.logs] };
        }
        return grp;
      })
    );

    setNewAgenda('');
    setNewRemarks('');
    setShowLogModal(false);
  };

  const toggleSignOff = (logId: number) => {
    setProjectGroups(prev =>
      prev.map(grp => {
        if (grp.id === activeGroup) {
          const updatedLogs = grp.logs.map(l =>
            l.id === logId
              ? { ...l, status: l.status === 'Signed' ? 'Pending' : 'Signed' as 'Signed' | 'Pending' }
              : l
          );
          return { ...grp, logs: updatedLogs };
        }
        return grp;
      })
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {/* Group Selector & Meta Card */}
      <div className="card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h2 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '20px', margin: 0, fontWeight: 600 }}>
                {currentProject.title}
              </h2>
              <span className="badge done" style={{ fontSize: '11px' }}>{currentProject.phase}</span>
            </div>
            <div style={{ fontSize: '13px', color: '#586355', marginTop: '4px' }}>
              Guide: <strong>{currentProject.guide}</strong> · Team: {currentProject.members.join(', ')}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <div style={{ display: 'flex', backgroundColor: '#F0F2EB', padding: '3px', borderRadius: '5px' }}>
              {projectGroups.map(grp => (
                <button
                  key={grp.id}
                  onClick={() => setActiveGroup(grp.id)}
                  style={{
                    padding: '5px 12px',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '12.5px',
                    fontWeight: activeGroup === grp.id ? 600 : 400,
                    background: activeGroup === grp.id ? '#FFFFFF' : 'transparent',
                    color: activeGroup === grp.id ? '#1F462F' : '#586355',
                    boxShadow: activeGroup === grp.id ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                    cursor: 'pointer',
                  }}
                >
                  {grp.id}
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowLogModal(true)}
              style={{
                backgroundColor: '#2D5F45',
                color: '#fff',
                border: 'none',
                padding: '7px 14px',
                borderRadius: '4px',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              + Log Review Meeting
            </button>
          </div>
        </div>

        {/* Meeting Log Table */}
        <div style={{ overflowX: 'auto', border: '1px solid #DDE1D6', borderRadius: '6px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', background: '#FFFFFF' }}>
            <thead>
              <tr style={{ background: '#F8FAF7', borderBottom: '2px solid #D4DCD2' }}>
                <th style={{ width: '85px', padding: '10px 12px', textAlign: 'left', color: '#4E5A4B' }}>Date</th>
                <th style={{ width: '85px', padding: '10px 12px', textAlign: 'center', color: '#4E5A4B', borderLeft: '1px solid #E2E6DF' }}>Present</th>
                <th style={{ padding: '10px 14px', textAlign: 'left', color: '#4E5A4B', borderLeft: '1px solid #E2E6DF' }}>Work Discussed &amp; Progress</th>
                <th style={{ width: '280px', padding: '10px 14px', textAlign: 'left', color: '#4E5A4B', borderLeft: '1px solid #E2E6DF' }}>Guide's Recommendations</th>
                <th style={{ width: '110px', padding: '10px 12px', textAlign: 'center', color: '#4E5A4B', borderLeft: '1px solid #E2E6DF' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {currentProject.logs.map(log => (
                <tr key={log.id} style={{ borderBottom: '1px solid #EBEFE8' }}>
                  <td className="mono" style={{ padding: '12px', fontWeight: 600, color: '#1F462F' }}>
                    📅 {log.date}
                  </td>
                  <td className="mono" style={{ padding: '12px', textAlign: 'center', borderLeft: '1px solid #EBEFE8' }}>
                    {log.present}
                  </td>
                  <td style={{ padding: '12px 14px', borderLeft: '1px solid #EBEFE8', lineHeight: 1.45 }}>
                    {log.agenda}
                  </td>
                  <td style={{ padding: '12px 14px', borderLeft: '1px solid #EBEFE8', color: '#586355', fontSize: '12.5px' }}>
                    {log.guideRemarks}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center', borderLeft: '1px solid #EBEFE8' }}>
                    <button
                      onClick={() => toggleSignOff(log.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                      title="Click to toggle guide endorsement"
                    >
                      <span className={`badge ${log.status === 'Signed' ? 'done' : 'overdue'}`}>
                        {log.status === 'Signed' ? 'Guide ✓' : 'Pending'}
                      </span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Auxiliary Activity Cards (Seminars & Institutional Responsibilities) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h3 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '16px', margin: 0, fontWeight: 600 }}>
              Seminars / Conferences Attended
            </h3>
            <span className="badge done">AY 2026–27</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ padding: '10px 12px', background: '#FAFCF9', border: '1px solid #E2E6DF', borderRadius: '4px' }}>
              <div style={{ fontWeight: 600, fontSize: '13px', color: '#1F462F' }}>
                ICAIC 2026: AI &amp; CS in Healthcare Systems
              </div>
              <div style={{ fontSize: '12px', color: '#586355', marginTop: '2px' }}>
                National Conference · Pune Institute · 8–9 May 2026 · Presented Paper on Distributed Edge Computing
              </div>
            </div>
            <div style={{ padding: '10px 12px', background: '#FAFCF9', border: '1px solid #E2E6DF', borderRadius: '4px' }}>
              <div style={{ fontWeight: 600, fontSize: '13px', color: '#1F462F' }}>
                AICTE Faculty Development Program on LLMs &amp; RAG
              </div>
              <div style={{ fontSize: '12px', color: '#586355', marginTop: '2px' }}>
                Online 5-Day Workshop · IIT Bombay · 14–19 Aug 2026
              </div>
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h3 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '16px', margin: 0, fontWeight: 600 }}>
              Departmental &amp; Institutional Portfolios
            </h3>
            <span className="badge done">Active</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ padding: '10px 12px', background: '#FAFCF9', border: '1px solid #E2E6DF', borderRadius: '4px' }}>
              <div style={{ fontWeight: 600, fontSize: '13px', color: '#1F462F' }}>
                Department Laboratory In-Charge (Lab 1 &amp; Lab 3)
              </div>
              <div style={{ fontSize: '12px', color: '#586355', marginTop: '2px' }}>
                Supervising LAN upgrade, terminal licensing &amp; Ubuntu OS deployment · Mar 2026
              </div>
            </div>
            <div style={{ padding: '10px 12px', background: '#FAFCF9', border: '1px solid #E2E6DF', borderRadius: '4px' }}>
              <div style={{ fontWeight: 600, fontSize: '13px', color: '#1F462F' }}>
                NBA Criterion 4 Coordinator (Facilities &amp; Infrastructure)
              </div>
              <div style={{ fontSize: '12px', color: '#586355', marginTop: '2px' }}>
                Curating physical diary audit trails and continuous assessment records for NAAC review
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Log Fortnightly Review Modal */}
      {showLogModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#fff', padding: '24px', borderRadius: '6px', width: '480px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}>
            <h3 style={{ margin: '0 0 16px', fontFamily: "'Source Serif 4', serif", fontSize: '18px' }}>
              Log Meeting for {activeGroup}
            </h3>
            <form onSubmit={handleAddLog}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#586355', marginBottom: '4px' }}>Meeting Date</label>
                  <input
                    type="text"
                    required
                    placeholder="dd/mm"
                    value={newDate}
                    onChange={e => setNewDate(e.target.value)}
                    style={{ width: '100%', padding: '8px', border: '1px solid #C6CCBE', borderRadius: '4px', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#586355', marginBottom: '4px' }}>Students Present</label>
                  <input
                    type="text"
                    required
                    value={newPresent}
                    onChange={e => setNewPresent(e.target.value)}
                    style={{ width: '100%', padding: '8px', border: '1px solid #C6CCBE', borderRadius: '4px', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#586355', marginBottom: '4px' }}>Progress &amp; Modules Evaluated</label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. Reviewed DB schema for routing algorithms. Verified API latency under load."
                  value={newAgenda}
                  onChange={e => setNewAgenda(e.target.value)}
                  style={{ width: '100%', padding: '8px', border: '1px solid #C6CCBE', borderRadius: '4px', fontSize: '13px' }}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#586355', marginBottom: '4px' }}>Guide's Action Items / Comments</label>
                <input
                  type="text"
                  placeholder="e.g. Complete frontend test cases by next review."
                  value={newRemarks}
                  onChange={e => setNewRemarks(e.target.value)}
                  style={{ width: '100%', padding: '8px', border: '1px solid #C6CCBE', borderRadius: '4px', fontSize: '13px' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowLogModal(false)}
                  style={{ padding: '8px 14px', border: '1px solid #C6CCBE', background: '#fff', borderRadius: '4px', fontSize: '13px', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 16px', background: '#2D5F45', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Save &amp; Endorse Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}