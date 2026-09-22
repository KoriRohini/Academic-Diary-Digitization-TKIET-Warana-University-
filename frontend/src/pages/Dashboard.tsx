import React from 'react';
import type { TabType } from '../components/Sidebar';

export default function Dashboard({ setActiveTab }: { setActiveTab: (tab: TabType) => void }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '22px' }}>
        <div>
          <h1 style={{ fontSize: '23px', margin: '0 0 4px', fontWeight: 600, fontFamily: "'Source Serif 4', serif" }}>Good morning, Prof. Patil</h1>
          <div style={{ color: '#586355', fontSize: '13.5px' }}>Wednesday, 16 September · 3 lectures scheduled today</div>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn" onClick={() => setActiveTab('attendance')}>Mark today's attendance</button>
          <button className="btn solid" onClick={() => setActiveTab('lessonplan')}>Log a lecture</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '18px', marginBottom: '22px' }}>
        <div className="card">
          <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: '32px', marginBottom: '6px' }}>40 / 40</div>
          <div style={{ fontSize: '12.5px', color: '#586355' }}>Lectures conducted — Network Technology</div>
          <span className="badge done" style={{ marginTop: '8px' }}>Course complete</span>
        </div>
        <div className="card">
          <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: '32px', marginBottom: '6px' }}>1</div>
          <div style={{ fontSize: '12.5px', color: '#586355' }}>Lesson plan awaiting a conducted date</div>
          <span className="badge overdue" style={{ marginTop: '8px' }}>Update needed</span>
        </div>
        <div className="card">
          <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: '32px', marginBottom: '6px' }}>86%</div>
          <div style={{ fontSize: '12.5px', color: '#586355' }}>Average attendance, FY-MCA (Sem II)</div>
          <span className="badge done" style={{ marginTop: '8px' }}>+3% vs last month</span>
        </div>
        <div className="card">
          <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: '32px', marginBottom: '6px' }}>2</div>
          <div style={{ fontSize: '12.5px', color: '#586355' }}>Project groups meeting this week</div>
          <span className="badge done" style={{ marginTop: '8px' }}>On schedule</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '18px' }}>
        <div className="card">
          <h3 style={{ fontSize: '14px', margin: '0 0 14px', fontWeight: 600 }}>
            Today's timetable <span onClick={() => setActiveTab('timetable')} style={{ color: '#2D5F45', cursor: 'pointer', float: 'right' }}>View full week →</span>
          </h3>
          <table style={{ width: '100%', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #C6CCBE', color: '#586355' }}>
                <th style={{ textAlign: 'left', padding: '8px' }}>Hour</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Course</th>
                <th style={{ textAlign: 'left', padding: '8px' }}>Room</th>
                <th style={{ textAlign: 'right', padding: '8px' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid #DDE1D6' }}><td style={{ padding: '8px' }}>1</td><td style={{ padding: '8px' }}>Network Technology — Lecture</td><td style={{ padding: '8px' }}>Lab 3</td><td style={{ textAlign: 'right', padding: '8px' }}><span className="badge done">Conducted</span></td></tr>
              <tr style={{ borderBottom: '1px solid #DDE1D6' }}><td style={{ padding: '8px' }}>3</td><td style={{ padding: '8px' }}>NT — Tutorial (A1)</td><td style={{ padding: '8px' }}>C-104</td><td style={{ textAlign: 'right', padding: '8px' }}><span className="badge pending">Upcoming, 11:20</span></td></tr>
              <tr><td style={{ padding: '8px' }}>5–6</td><td style={{ padding: '8px' }}>Java Programming — Lab</td><td style={{ padding: '8px' }}>Lab 1</td><td style={{ textAlign: 'right', padding: '8px' }}><span className="badge pending">Upcoming, 2:00</span></td></tr>
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3 style={{ fontSize: '14px', margin: '0 0 14px', fontWeight: 600 }}>Needs your attention</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #DDE1D6', paddingBottom: '10px' }}>
              <span>Lecture 34 — conducted date not recorded</span><a onClick={() => setActiveTab('lessonplan')} style={{ color: '#2D5F45', cursor: 'pointer', fontWeight: 500 }}>Fix</a>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #DDE1D6', paddingBottom: '10px' }}>
              <span>3 students below 75% attendance in NT</span><a onClick={() => setActiveTab('attendance')} style={{ color: '#2D5F45', cursor: 'pointer', fontWeight: 500 }}>Review</a>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Project meeting log due — "Smart Delivery Alert"</span><a onClick={() => setActiveTab('projects')} style={{ color: '#2D5F45', cursor: 'pointer', fontWeight: 500 }}>Log now</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}