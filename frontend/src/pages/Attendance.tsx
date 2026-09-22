import { useState } from 'react';

interface Student {
  rollNo: number;
  name: string;
  records: ('P' | 'A' | '—')[];
}

export default function Attendance() {
  const [sessions, setSessions] = useState<string[]>([
    '05/02', '06/02', '12/02', '13/02', '19/02', '20/02', '26/02', '27/02'
  ]);

  const [students, setStudents] = useState<Student[]>([
    { rollNo: 1, name: 'Adake Paras Rahul', records: ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'] },
    { rollNo: 2, name: 'Ambekari Saniya Isak', records: ['P', 'P', 'P', 'P', 'A', 'P', 'P', 'P'] },
    { rollNo: 3, name: 'Chile Akanksha Ananda', records: ['P', 'P', '—', 'A', 'A', 'A', 'P', 'A'] },
    { rollNo: 4, name: 'Divase Pratiksha Pandharinath', records: ['P', 'P', 'P', 'P', 'P', 'A', 'P', 'P'] },
    { rollNo: 5, name: 'Gavade Ravindra Nilakanth', records: ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'] },
    { rollNo: 6, name: 'Jadhav Pooja Arvind', records: ['A', 'P', 'P', 'A', 'P', 'A', 'P', 'A'] },
    { rollNo: 7, name: 'Kadam Omkar Suresh', records: ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'] },
    { rollNo: 8, name: 'Mane Shrutika Dipak', records: ['P', 'A', 'P', 'P', 'A', 'P', 'A', 'P'] },
  ]);

  const [filterMode, setFilterMode] = useState<'all' | 'defaulters'>('all');
  const [selectedBatch, setSelectedBatch] = useState('All');

  const toggleAttendance = (studentIndex: number, sessionIndex: number) => {
    setStudents(prev => {
      const copy = [...prev];
      const cur = copy[studentIndex].records[sessionIndex];
      let next: 'P' | 'A' | '—' = 'P';
      if (cur === 'P') next = 'A';
      else if (cur === 'A') next = '—';
      else next = 'P';

      const newRecords = [...copy[studentIndex].records];
      newRecords[sessionIndex] = next;
      copy[studentIndex] = { ...copy[studentIndex], records: newRecords };
      return copy;
    });
  };

  const markAllPresentForSession = (sIdx: number) => {
    setStudents(prev =>
      prev.map(st => {
        const copyRec = [...st.records];
        copyRec[sIdx] = 'P';
        return { ...st, records: copyRec };
      })
    );
  };

  const addNewSession = () => {
    const today = new Date();
    const dayStr = String(today.getDate()).padStart(2, '0') + '/' + String(today.getMonth() + 1).padStart(2, '0');
    setSessions([...sessions, dayStr]);
    setStudents(prev => prev.map(s => ({ ...s, records: [...s.records, 'P'] })));
  };

  const getStats = (records: ('P' | 'A' | '—')[]) => {
    const conducted = records.filter(r => r === 'P' || r === 'A').length;
    const present = records.filter(r => r === 'P').length;
    const pct = conducted === 0 ? 0 : Math.round((present / conducted) * 100);
    return { conducted, present, pct };
  };

  const totalEnrolled = students.length;
  const defaulterCount = students.filter(s => getStats(s.records).pct < 75).length;
  const overallAvg = Math.round(
    students.reduce((acc, s) => acc + getStats(s.records).pct, 0) / (totalEnrolled || 1)
  );

  const displayedStudents = filterMode === 'defaulters'
    ? students.filter(s => getStats(s.records).pct < 75)
    : students;

  const exportAttendanceCSV = () => {
    let csv = `Roll No,Student Name,${sessions.join(',')},Total Conducted,Total Present,Percentage\n`;
    students.forEach(st => {
      const { conducted, present, pct } = getStats(st.records);
      csv += `${st.rollNo},"${st.name}",${st.records.join(',')},${conducted},${present},${pct}%\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `attendance_register_term2.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {/* Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        <div className="card" style={{ padding: '16px' }}>
          <div style={{ fontSize: '12px', color: '#586355' }}>Total Enrolled</div>
          <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: '26px', fontWeight: 600, marginTop: '2px' }}>
            {totalEnrolled} Students
          </div>
          <div style={{ fontSize: '11.5px', color: '#2D5F45', marginTop: '4px' }}>FY-MCA (Term II)</div>
        </div>
        <div className="card" style={{ padding: '16px' }}>
          <div style={{ fontSize: '12px', color: '#586355' }}>Conducted Lectures</div>
          <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: '26px', fontWeight: 600, marginTop: '2px' }}>
            {sessions.length} Slots
          </div>
          <div style={{ fontSize: '11.5px', color: '#586355', marginTop: '4px' }}>Syllabus Target: 40</div>
        </div>
        <div className="card" style={{ padding: '16px' }}>
          <div style={{ fontSize: '12px', color: '#586355' }}>Class Average</div>
          <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: '26px', fontWeight: 600, marginTop: '2px', color: '#1F462F' }}>
            {overallAvg}%
          </div>
          <span className="badge done" style={{ fontSize: '10.5px', marginTop: '4px' }}>Above 75% Norm</span>
        </div>
        <div className="card" style={{ padding: '16px' }}>
          <div style={{ fontSize: '12px', color: '#586355' }}>Defaulters (&lt;75%)</div>
          <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: '26px', fontWeight: 600, marginTop: '2px', color: defaulterCount > 0 ? '#A64B34' : '#2D5F45' }}>
            {defaulterCount}
          </div>
          <span className={`badge ${defaulterCount > 0 ? 'overdue' : 'done'}`} style={{ fontSize: '10.5px', marginTop: '4px' }}>
            {defaulterCount > 0 ? 'Parents Letter Due' : 'All Clear'}
          </span>
        </div>
      </div>

      {/* Main Register Card */}
      <div className="card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '20px', margin: '0 0 4px', fontWeight: 600 }}>
              Roll Call &amp; Cumulative Attendance Sheet
            </h2>
            <div style={{ fontSize: '13px', color: '#586355' }}>
              Course: Network Technology (MCA-203) · Click any cell to toggle (P / A / —)
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Filter Toggle */}
            <div style={{ display: 'flex', backgroundColor: '#F0F2EB', padding: '3px', borderRadius: '5px' }}>
              <button
                onClick={() => setFilterMode('all')}
                style={{
                  padding: '5px 12px',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '12.5px',
                  fontWeight: filterMode === 'all' ? 600 : 400,
                  background: filterMode === 'all' ? '#FFFFFF' : 'transparent',
                  color: filterMode === 'all' ? '#1F462F' : '#586355',
                  boxShadow: filterMode === 'all' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                  cursor: 'pointer'
                }}
              >
                All Students ({students.length})
              </button>
              <button
                onClick={() => setFilterMode('defaulters')}
                style={{
                  padding: '5px 12px',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '12.5px',
                  fontWeight: filterMode === 'defaulters' ? 600 : 400,
                  background: filterMode === 'defaulters' ? '#FFFFFF' : 'transparent',
                  color: filterMode === 'defaulters' ? '#A64B34' : '#586355',
                  boxShadow: filterMode === 'defaulters' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                  cursor: 'pointer'
                }}
              >
                Defaulters Only ({defaulterCount})
              </button>
            </div>

            <button
              onClick={addNewSession}
              style={{
                backgroundColor: '#2D5F45',
                color: '#fff',
                border: 'none',
                padding: '7px 12px',
                borderRadius: '4px',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              + Add Today's Class
            </button>

            <button
              onClick={exportAttendanceCSV}
              className="btn"
              style={{ padding: '7px 12px', fontSize: '12.5px' }}
            >
              📊 Export CSV
            </button>
          </div>
        </div>

        {/* Attendance Grid */}
        <div style={{ overflowX: 'auto', border: '1px solid #DDE1D6', borderRadius: '6px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', background: '#FFFFFF' }}>
            <thead>
              <tr style={{ background: '#F8FAF7', borderBottom: '2px solid #D4DCD2' }}>
                <th style={{ width: '55px', padding: '10px 8px', textAlign: 'center', color: '#4E5A4B' }}>Roll</th>
                <th style={{ minWidth: '220px', padding: '10px 14px', textAlign: 'left', color: '#4E5A4B' }}>Student Name</th>
                {sessions.map((s, idx) => (
                  <th key={idx} style={{ padding: '8px 4px', textAlign: 'center', width: '50px', borderLeft: '1px solid #E2E6DF' }}>
                    <div className="mono" style={{ fontSize: '11px', color: '#2B392F' }}>{s}</div>
                    <button
                      onClick={() => markAllPresentForSession(idx)}
                      title="Set all Present for this lecture"
                      style={{
                        background: 'none',
                        border: 'none',
                        fontSize: '9.5px',
                        color: '#2D5F45',
                        cursor: 'pointer',
                        padding: 0,
                        fontWeight: 600,
                        textDecoration: 'underline'
                      }}
                    >
                      All P
                    </button>
                  </th>
                ))}
                <th style={{ width: '80px', padding: '10px 8px', textAlign: 'center', borderLeft: '2px solid #D4DCD2', color: '#4E5A4B' }}>Attended</th>
                <th style={{ width: '85px', padding: '10px 8px', textAlign: 'center', borderLeft: '1px solid #E2E6DF', color: '#4E5A4B' }}>Percentage</th>
              </tr>
            </thead>
            <tbody>
              {displayedStudents.map((st, sIdx) => {
                const { conducted, present, pct } = getStats(st.records);
                const isDefaulter = pct < 75;

                return (
                  <tr
                    key={st.rollNo}
                    style={{
                      borderBottom: '1px solid #EBEFE8',
                      backgroundColor: isDefaulter ? '#FDF8F7' : 'transparent'
                    }}
                  >
                    <td style={{ padding: '8px', textAlign: 'center', fontWeight: 600, color: '#687364' }}>{st.rollNo}</td>
                    <td style={{ padding: '8px 14px', fontWeight: 500, color: '#1E2A22' }}>
                      {st.name}
                      {isDefaulter && (
                        <span style={{ marginLeft: '8px', fontSize: '10px', background: '#F5E5DE', color: '#A64B34', padding: '1px 5px', borderRadius: '3px' }}>
                          Defaulter
                        </span>
                      )}
                    </td>
                    {st.records.map((val, cIdx) => (
                      <td
                        key={cIdx}
                        onClick={() => toggleAttendance(sIdx, cIdx)}
                        style={{
                          textAlign: 'center',
                          padding: '6px',
                          borderLeft: '1px solid #EBEFE8',
                          cursor: 'pointer',
                          userSelect: 'none',
                          fontWeight: 700,
                          fontSize: '13px',
                          color: val === 'P' ? '#1F462F' : val === 'A' ? '#A64B34' : '#BAC2B6',
                          backgroundColor: val === 'P' ? '#F2F8F4' : val === 'A' ? '#FCEEEA' : 'transparent'
                        }}
                        title={`Click to toggle: currently ${val}`}
                      >
                        {val}
                      </td>
                    ))}
                    <td className="mono" style={{ textAlign: 'center', padding: '8px', borderLeft: '2px solid #D4DCD2', fontWeight: 600, color: '#4E5A4B' }}>
                      {present} / {conducted}
                    </td>
                    <td style={{ textAlign: 'center', padding: '8px', borderLeft: '1px solid #E2E6DF' }}>
                      <span className={`badge ${isDefaulter ? 'overdue' : 'done'}`} style={{ fontWeight: 600, fontSize: '11.5px' }}>
                        {pct}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', gap: '24px', marginTop: '16px', fontSize: '12px', color: '#586355', alignItems: 'center' }}>
          <span style={{ fontWeight: 600, color: '#2B392F' }}>Guide:</span>
          <span><strong style={{ color: '#1F462F' }}>P</strong> = Present</span>
          <span><strong style={{ color: '#A64B34' }}>A</strong> = Absent</span>
          <span><strong style={{ color: '#8B9385' }}>—</strong> = Unmarked / Leave</span>
          <span style={{ marginLeft: 'auto', fontStyle: 'italic' }}>* Red rows highlight students falling below the mandatory 75% cutoff</span>
        </div>
      </div>
    </div>
  );
}