import { useState } from 'react';

interface ReportCard {
  id: string;
  title: string;
  desc: string;
  department: string;
  lastGenerated: string;
  pages: number;
}

export default function Reports() {
  const [selectedReport, setSelectedReport] = useState<ReportCard | null>(null);

  const reportsList: ReportCard[] = [
    {
      id: 'lesson-plan',
      title: 'Lesson Plan & Execution Record',
      desc: 'Lecture-wise planned vs conducted dates with faculty sign-offs and syllabus progress audit.',
      department: 'MCA Dept. · Term II',
      lastGenerated: 'Today, 04:30 PM',
      pages: 4
    },
    {
      id: 'attendance',
      title: 'Cumulative Attendance Register',
      desc: 'Complete semester student attendance grid with auto-computed percentages, defaulters (<75%), and medical leaves.',
      department: 'FY-MCA · Network Technology',
      lastGenerated: 'Yesterday',
      pages: 8
    },
    {
      id: 'course-completion',
      title: 'Course Completion & CO Attainment Report',
      desc: 'Curriculum delivery audit against prescribed university syllabus and Course Outcomes (CO1–CO4).',
      department: 'Autonomous Curriculum 2026',
      lastGenerated: '14 Sep 2026',
      pages: 3
    },
    {
      id: 'laboratory',
      title: 'Laboratory Plan & Continuous Assessment',
      desc: 'Experiment plan, batch-wise performance marks (10/10 scale), and journal submission sign-offs.',
      department: 'Java Programming Lab',
      lastGenerated: '18 Sep 2026',
      pages: 6
    },
    {
      id: 'projects',
      title: 'Project & Seminar Progress Log',
      desc: 'Fortnightly review records, milestone verification, guide feedback comments, and attendance marks.',
      department: 'Final Year Major Projects',
      lastGenerated: '20 Sep 2026',
      pages: 5
    },
    {
      id: 'full-diary',
      title: 'Complete Academic Diary (Audit Booklet)',
      desc: 'Official digital reproduction of the 34-page physical academic diary for NBA, NAAC, and LIC compliance.',
      department: 'Warana University Format',
      lastGenerated: '22 Sep 2026',
      pages: 34
    },
  ];

  const handleDownloadPDF = (report: ReportCard) => {
    setSelectedReport(report);
    setTimeout(() => {
      window.print();
    }, 250);
  };

  const handleExportCSV = (report: ReportCard) => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + `Report Title,${report.title}\n`
      + `Department,${report.department}\n`
      + `Generated Date,2026-09-22\n`
      + `Status,Verified & Signed\n`
      + `Faculty,Prof. S. B. Patil\n`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${report.id}-export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div>
      {/* Top Banner */}
      <div className="card" style={{ marginBottom: '22px', padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#FAFCF9' }}>
        <div>
          <h2 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '20px', margin: '0 0 4px', fontWeight: 600 }}>
            Academic Records &amp; Export Center
          </h2>
          <p style={{ margin: 0, fontSize: '13px', color: '#586355' }}>
            Generate compliant audit documents ready for print, PDF archival, or NBA accreditation reviews.
          </p>
        </div>
        <button
          onClick={() => handleDownloadPDF(reportsList[5])}
          style={{
            backgroundColor: '#1F462F',
            color: '#fff',
            border: 'none',
            padding: '10px 18px',
            borderRadius: '4px',
            fontSize: '13.5px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          📥 Print Full 34-Page Diary
        </button>
      </div>

      {/* Grid of Report Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px' }}>
        {reportsList.map((item) => (
          <div
            key={item.id}
            className="card"
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '20px',
              border: '1px solid #DDE1D6',
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <span className="badge done" style={{ fontSize: '11px' }}>{item.department}</span>
                <span className="mono" style={{ fontSize: '11.5px', color: '#8B9385' }}>{item.pages} pages</span>
              </div>
              <h3 style={{ fontSize: '15px', margin: '0 0 6px', fontWeight: 600, color: '#1E2A22' }}>{item.title}</h3>
              <p style={{ color: '#586355', fontSize: '12.5px', lineHeight: 1.45, margin: '0 0 14px' }}>{item.desc}</p>
            </div>

            <div style={{ borderTop: '1px solid #EBEFE8', paddingTop: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '11px', color: '#8B9385' }}>Updated: {item.lastGenerated}</span>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  className="btn"
                  onClick={() => setSelectedReport(item)}
                  style={{ padding: '6px 10px', fontSize: '12px' }}
                >
                  👁 Preview
                </button>
                <button
                  className="btn"
                  onClick={() => handleExportCSV(item)}
                  style={{ padding: '6px 10px', fontSize: '12px' }}
                >
                  📊 CSV
                </button>
                <button
                  className="btn solid"
                  onClick={() => handleDownloadPDF(item)}
                  style={{ padding: '6px 12px', fontSize: '12px' }}
                >
                  📄 PDF
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Report Modal Preview (Actionable Document View) */}
      {selectedReport && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ backgroundColor: '#fff', width: '700px', maxHeight: '88vh', borderRadius: '8px', display: 'flex', flexDirection: 'column', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
            
            {/* Modal Header */}
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #DDE1D6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ fontSize: '16px', fontFamily: "'Source Serif 4', serif" }}>{selectedReport.title}</strong>
                <div style={{ fontSize: '12px', color: '#586355' }}>Official Format · Warana University · Term II</div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => window.print()}
                  style={{ background: '#2D5F45', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', fontSize: '12.5px', cursor: 'pointer' }}
                >
                  Print / Save as PDF
                </button>
                <button
                  onClick={() => setSelectedReport(null)}
                  style={{ background: '#ECEFEA', border: 'none', padding: '6px 12px', borderRadius: '4px', fontSize: '12.5px', cursor: 'pointer' }}
                >
                  ✕ Close
                </button>
              </div>
            </div>

            {/* Document Body */}
            <div style={{ padding: '28px', overflowY: 'auto', backgroundColor: '#FAFCF9', flex: 1, fontFamily: "'IBM Plex Sans', sans-serif" }}>
              <div style={{ textAlign: 'center', borderBottom: '2px solid #1F462F', paddingBottom: '14px', marginBottom: '20px' }}>
                <div style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '0.5px', color: '#1F462F' }}>WARANA UNIVERSITY &amp; TKIET</div>
                <div style={{ fontSize: '13px', color: '#586355' }}>DEPARTMENT OF COMPUTER APPLICATIONS (MCA)</div>
                <div style={{ fontSize: '15px', fontWeight: 600, marginTop: '8px' }}>{selectedReport.title.toUpperCase()}</div>
                <div style={{ fontSize: '12px', color: '#788474' }}>Academic Year 2026–27 · Faculty: Prof. S. B. Patil</div>
              </div>

              <div style={{ background: '#fff', padding: '16px', border: '1px solid #DDE1D6', borderRadius: '4px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', marginBottom: '6px' }}>
                  <span><strong>Subject:</strong> Network Technology</span>
                  <span><strong>Class:</strong> FY-MCA (Semester II)</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px' }}>
                  <span><strong>Status:</strong> Approved by Head of Department</span>
                  <span><strong>Audit Hash:</strong> #DOC-2026-TERM2-V1</span>
                </div>
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', background: '#fff', border: '1px solid #DDE1D6' }}>
                <thead>
                  <tr style={{ background: '#F0F4F0', borderBottom: '1px solid #C6CCBE' }}>
                    <th style={{ padding: '8px', textAlign: 'left' }}>Item / Ref</th>
                    <th style={{ padding: '8px', textAlign: 'left' }}>Target Specification</th>
                    <th style={{ padding: '8px', textAlign: 'center' }}>Achieved</th>
                    <th style={{ padding: '8px', textAlign: 'right' }}>Sign-off</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid #EBEFE8' }}>
                    <td style={{ padding: '8px' }}>Syllabus Hours</td>
                    <td style={{ padding: '8px' }}>40 Lectures Prescribed</td>
                    <td style={{ padding: '8px', textAlign: 'center', fontWeight: 600 }}>40 / 40</td>
                    <td style={{ padding: '8px', textAlign: 'right', color: '#1F462F', fontWeight: 600 }}>✓ Verified</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #EBEFE8' }}>
                    <td style={{ padding: '8px' }}>Average Class Attendance</td>
                    <td style={{ padding: '8px' }}>Minimum 75% Regulatory</td>
                    <td style={{ padding: '8px', textAlign: 'center', fontWeight: 600 }}>86.4%</td>
                    <td style={{ padding: '8px', textAlign: 'right', color: '#1F462F', fontWeight: 600 }}>✓ Verified</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '8px' }}>Laboratory Assessments</td>
                    <td style={{ padding: '8px' }}>10 Experiments Completed</td>
                    <td style={{ padding: '8px', textAlign: 'center', fontWeight: 600 }}>10 / 10</td>
                    <td style={{ padding: '8px', textAlign: 'right', color: '#1F462F', fontWeight: 600 }}>✓ Verified</td>
                  </tr>
                </tbody>
              </table>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '40px', paddingTop: '20px', borderTop: '1px dashed #C6CCBE', fontSize: '12px' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ height: '30px' }}></div>
                  <strong style={{ borderTop: '1px solid #4E5A4B', paddingTop: '4px', display: 'inline-block' }}>Prof. S. B. Patil</strong>
                  <div>Subject Faculty</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ height: '30px' }}></div>
                  <strong style={{ borderTop: '1px solid #4E5A4B', paddingTop: '4px', display: 'inline-block' }}>Dr. K. R. Sharma</strong>
                  <div>Head of Department</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ height: '30px' }}></div>
                  <strong style={{ borderTop: '1px solid #4E5A4B', paddingTop: '4px', display: 'inline-block' }}>Dean Academics</strong>
                  <div>Institutional Approval</div>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}