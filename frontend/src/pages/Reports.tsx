import { useState } from 'react';
import { api } from '../lib/auth';
import type { UserRole } from '../lib/auth';
import { useApi } from '../lib/useApi';
import { ErrorLine, Status, downloadCSV, fmtFull } from '../lib/ui';

interface Summary {
  scope: 'faculty' | 'department' | 'institution'; owner: string; department: string | null; hod_name: string | null;
  context: { course: string | null; class: string | null; term: string | null; year: string | null };
  lectures: { planned: number; conducted: number };
  attendance: { average: number; students: number; defaulters: number };
  lab: { experiments: number; done_a: number; done_b: number };
  projects: { groups: number; logs: number; signed: number };
  generated_on: string;
}
interface ReportCard { id: string; title: string; desc: string; tag: string }

const FACULTY_REPORTS: ReportCard[] = [
  { id: 'lesson-plan', title: 'Lesson Plan & Execution Record', desc: 'Lecture-wise planned vs conducted dates and syllabus progress.', tag: 'Lesson Plan' },
  { id: 'attendance', title: 'Cumulative Attendance Register', desc: 'Student attendance grid with percentages and defaulters (<75%).', tag: 'Attendance' },
  { id: 'course-completion', title: 'Course Completion & CO Report', desc: 'Delivery against plan, with the course outcomes you defined.', tag: 'Course' },
  { id: 'laboratory', title: 'Laboratory Plan & Assessment', desc: 'Experiment plan and batch-wise marks (experiments, journal, viva).', tag: 'Laboratory' },
  { id: 'projects', title: 'Project & Seminar Progress Log', desc: 'Review meeting records, guide remarks and sign-offs.', tag: 'Projects' },
  { id: 'full-diary', title: 'Complete Academic Diary (Summary)', desc: 'One-page summary of all sections for NBA / NAAC files.', tag: 'Full diary' },
];
const HOD_REPORTS: ReportCard[] = [
  { id: 'faculty-audit', title: 'Faculty Delivery Audit', desc: 'Every faculty member: planned vs conducted lectures, attendance and status.', tag: 'Audit' },
  { id: 'full-diary', title: 'Departmental Summary', desc: 'Roll-up of lectures, attendance, labs and projects.', tag: 'Summary' },
];

export default function Reports({ userRole = 'Faculty' }: { userRole?: UserRole }) {
  const { data, loading, error, reload } = useApi<Summary>('/reports/summary');
  const [preview, setPreview] = useState<ReportCard | null>(null);
  const [msg, setMsg] = useState('');
  if (!data) return <Status loading={loading} error={error} onRetry={reload} />;

  const cards = userRole === 'Faculty' ? FACULTY_REPORTS : HOD_REPORTS;
  const pct = data.lectures.planned ? Math.round((data.lectures.conducted * 100) / data.lectures.planned) : 0;

  const exportCSV = async (r: ReportCard) => {
    setMsg('');
    try {
      if (r.id === 'lesson-plan') {
        const l = await api<any[]>('/lesson-plans/full');
        downloadCSV('lesson-plan.csv', [['No', 'Topic', 'Method', 'Planned', 'Conducted'], ...l.map(x => [x.lecture_no, x.topic, x.teaching_method, x.planned_date, x.conducted_date ?? ''])]);
      } else if (r.id === 'attendance') {
        const a = await api<any>('/attendance/register');
        downloadCSV('attendance.csv', [['Roll', 'Name', ...a.sessions], ...a.students.map((s: any) => [s.roll_no, s.name, ...s.records.map((v: string | null) => v ?? '—')])]);
      } else if (r.id === 'laboratory') {
        const lab = await api<any>('/lab');
        downloadCSV('laboratory.csv', [['Roll', 'Name', 'Batch', 'Exp1', 'Exp2', 'Exp3', 'Exp4', 'Journal', 'Viva'], ...lab.students.map((s: any) => [s.roll_no, s.name, s.batch, s.e1, s.e2, s.e3, s.e4, s.journal, s.viva])]);
      } else if (r.id === 'projects') {
        const p = await api<any>('/projects/groups');
        downloadCSV('projects.csv', [['Group', 'Date', 'Present', 'Work discussed', 'Guide remarks', 'Signed'], ...p.groups.flatMap((g: any) => g.logs.map((l: any) => [g.title, l.log_date, l.present, l.agenda, l.guide_remarks, l.signed ? 'Yes' : 'No']))]);
      } else if (r.id === 'faculty-audit') {
        const o = await api<any>('/hod/overview');
        downloadCSV('faculty-audit.csv', [['Department', 'Faculty', 'Course', 'Class', 'Planned', 'Conducted', 'Delivery %', 'Avg attendance %', 'Status'], ...o.departments.flatMap((d: any) => d.faculty.map((f: any) => [d.name, f.name, f.course, f.class, f.planned, f.conducted, f.delivery_percent, f.avg_attendance, f.status]))]);
      } else {
        downloadCSV(`${r.id}.csv`, [
          ['Faculty / Scope', data.owner], ['Department', data.department ?? ''], ['Course', data.context.course ?? ''], ['Class', data.context.class ?? ''],
          ['Lectures planned', data.lectures.planned], ['Lectures conducted', data.lectures.conducted],
          ['Average attendance %', data.attendance.average], ['Defaulters', data.attendance.defaulters],
          ['Lab experiments', data.lab.experiments], ['Project groups', data.projects.groups], ['Project logs', data.projects.logs], ['Logs signed', data.projects.signed],
          ['Generated on', data.generated_on],
        ]);
      }
    } catch (e: any) { setMsg(e.message); }
  };

  const printReport = (r: ReportCard) => { setPreview(r); setTimeout(() => window.print(), 250); };
  const row = (item: string, target: string, achieved: string, ok: boolean) => (
    <tr style={{ borderBottom: '1px solid #EBEFE8' }}>
      <td style={{ padding: '8px' }}>{item}</td><td style={{ padding: '8px' }}>{target}</td>
      <td style={{ padding: '8px', textAlign: 'center', fontWeight: 600 }}>{achieved}</td>
      <td style={{ padding: '8px', textAlign: 'right', color: ok ? '#1F462F' : '#A64B34', fontWeight: 600 }}>{ok ? '✓ On track' : '⚠ Needs attention'}</td>
    </tr>
  );

  return (
    <div>
      <div className="card" style={{ marginBottom: '22px', padding: '18px 24px', background: '#FAFCF9' }}>
        <h2 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '20px', margin: '0 0 4px', fontWeight: 600 }}>Academic Records &amp; Export Center</h2>
        <p style={{ margin: 0, fontSize: '13px', color: '#586355' }}>All figures below are generated from your live diary data as of {fmtFull(data.generated_on)}.</p>
        <ErrorLine msg={msg} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px' }}>
        {cards.map(item => (
          <div key={item.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '20px', border: '1px solid #DDE1D6' }}>
            <div>
              <span className="badge done" style={{ fontSize: '11px' }}>{item.tag}</span>
              <h3 style={{ fontSize: '15px', margin: '10px 0 6px', fontWeight: 600 }}>{item.title}</h3>
              <p style={{ color: '#586355', fontSize: '12.5px', lineHeight: 1.45, margin: '0 0 14px' }}>{item.desc}</p>
            </div>
            <div style={{ borderTop: '1px solid #EBEFE8', paddingTop: '14px', display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
              <button className="btn" onClick={() => setPreview(item)} style={{ padding: '6px 10px', fontSize: '12px' }}>👁 Preview</button>
              <button className="btn" onClick={() => exportCSV(item)} style={{ padding: '6px 10px', fontSize: '12px' }}>📊 CSV</button>
              <button className="btn solid" onClick={() => printReport(item)} style={{ padding: '6px 12px', fontSize: '12px' }}>📄 PDF</button>
            </div>
          </div>
        ))}
      </div>

      {preview && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ backgroundColor: '#fff', width: '700px', maxHeight: '88vh', borderRadius: '8px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #DDE1D6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: '16px', fontFamily: "'Source Serif 4', serif" }}>{preview.title}</strong>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => window.print()} style={{ background: '#2D5F45', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', fontSize: '12.5px', cursor: 'pointer' }}>Print / Save as PDF</button>
                <button onClick={() => setPreview(null)} style={{ background: '#ECEFEA', border: 'none', padding: '6px 12px', borderRadius: '4px', fontSize: '12.5px', cursor: 'pointer' }}>✕ Close</button>
              </div>
            </div>
            <div style={{ padding: '28px', overflowY: 'auto', backgroundColor: '#FAFCF9' }}>
              <div style={{ textAlign: 'center', borderBottom: '2px solid #1F462F', paddingBottom: '14px', marginBottom: '20px' }}>
                <div style={{ fontSize: '18px', fontWeight: 700, color: '#1F462F' }}>WARANA UNIVERSITY &amp; TKIET</div>
                <div style={{ fontSize: '13px', color: '#586355' }}>{(data.department ?? 'Department').toUpperCase()}</div>
                <div style={{ fontSize: '15px', fontWeight: 600, marginTop: '8px' }}>{preview.title.toUpperCase()}</div>
                <div style={{ fontSize: '12px', color: '#788474' }}>{data.context.year ? `Academic Year ${data.context.year}` : ''}{data.context.term ? ` · ${data.context.term}` : ''} · {data.scope === 'faculty' ? `Faculty: ${data.owner}` : `Prepared for: ${data.owner}`}</div>
              </div>
              {data.scope === 'faculty' && (
                <div style={{ background: '#fff', padding: '14px 16px', border: '1px solid #DDE1D6', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', display: 'flex', justifyContent: 'space-between' }}>
                  <span><strong>Subject:</strong> {data.context.course ?? '—'}</span><span><strong>Class:</strong> {data.context.class ?? '—'}</span>
                </div>
              )}
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', background: '#fff', border: '1px solid #DDE1D6' }}>
                <thead><tr style={{ background: '#F0F4F0', borderBottom: '1px solid #C6CCBE' }}>
                  <th style={{ padding: '8px', textAlign: 'left' }}>Item</th><th style={{ padding: '8px', textAlign: 'left' }}>Target</th><th style={{ padding: '8px', textAlign: 'center' }}>Achieved</th><th style={{ padding: '8px', textAlign: 'right' }}>Status</th></tr></thead>
                <tbody>
                  {row('Lectures conducted', `${data.lectures.planned} planned`, `${data.lectures.conducted} / ${data.lectures.planned} (${pct}%)`, data.lectures.planned > 0 && pct >= 75)}
                  {row('Average attendance', 'Minimum 75%', data.attendance.students ? `${data.attendance.average}%` : 'No data', data.attendance.students > 0 && data.attendance.average >= 75)}
                  {row('Defaulters (<75%)', 'None', String(data.attendance.defaulters), data.attendance.defaulters === 0)}
                  {row('Lab experiments', 'Both batches', `${data.lab.done_a} (A) · ${data.lab.done_b} (B) of ${data.lab.experiments}`, data.lab.experiments > 0 && data.lab.done_a >= data.lab.experiments && data.lab.done_b >= data.lab.experiments)}
                  {row('Project logs signed', 'All signed', `${data.projects.signed} / ${data.projects.logs}`, data.projects.logs === data.projects.signed)}
                </tbody>
              </table>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '40px', paddingTop: '20px', borderTop: '1px dashed #C6CCBE', fontSize: '12px' }}>
                {[[data.scope === 'faculty' ? data.owner : '', 'Subject Faculty'], [data.hod_name ?? '', 'Head of Department'], ['', 'Dean Academics']].map(([n, r]) => (
                  <div key={r} style={{ textAlign: 'center' }}><div style={{ height: '30px' }} />
                    <strong style={{ borderTop: '1px solid #4E5A4B', paddingTop: '4px', display: 'inline-block', minWidth: '120px' }}>{n || '\u00A0'}</strong><div>{r}</div></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}