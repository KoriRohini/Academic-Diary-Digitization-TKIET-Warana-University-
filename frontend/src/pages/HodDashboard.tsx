import { useState } from 'react';
import type { UserRole } from './Login';

interface FacultyLectureDetail {
  yesterday: {
    course: string;
    topic: string;
    classRoom: string;
    time: string;
    attendancePct: number;
    conductedDate: string;
  };
  today: {
    course: string;
    topic: string;
    classRoom: string;
    time: string;
    status: 'Conducted' | 'Upcoming';
  };
  tomorrow: {
    course: string;
    topic: string;
    classRoom: string;
    time: string;
    plannedDate: string;
  };
}

interface FacultyAudit {
  id: string;
  name: string;
  course: string;
  classAssigned: string;
  planned: number;
  conducted: number;
  avgAttendance: number;
  diarySigned: boolean;
  status: 'Compliant' | 'Pending Review' | 'Lagging';
  lectureDetails: FacultyLectureDetail;
}

interface HodInfo {
  name: string;
  qualification: string;
  cabin: string;
  email: string;
  phone: string;
  experience: string;
  responsibilities: string[];
}

interface DepartmentData {
  id: string;
  name: string;
  shortCode: string;
  hod: HodInfo;
  facultyCount: number;
  avgSyllabus: number;
  avgAttendance: number;
  faculties: FacultyAudit[];
}

interface Meeting {
  id: number;
  title: string;
  date: string;
  time: string;
  venue: string;
  attendees: string;
  agenda: string;
  convenor: string;
  level: 'Department' | 'Institutional (Principal / Dean)';
}

export default function HodDashboard({ userRole = 'Head of Department' }: { userRole?: UserRole }) {
  const isPrincipal = userRole === 'Dean Academic';

  // Multi-Department Data for Principal / Dean
  const departmentsData: DepartmentData[] = [
    {
      id: 'mca',
      name: 'Department of Computer Applications (MCA)',
      shortCode: 'MCA',
      hod: {
        name: 'Dr. K. R. Sharma',
        qualification: 'Ph.D. (Computer Eng.), M.Tech, BE',
        cabin: 'Cabin C-102, Main Academic Block',
        email: 'hod.mca@tkietwarana.ac.in',
        phone: '+91 98220 11234',
        experience: '18 Years Academic & Research',
        responsibilities: [
          'Chairman, Departmental Board of Studies (BOS) — MCA Curriculum',
          'Academic Advisory Council Member for Autonomous Accreditation',
          'Supervision of 4 Advanced Computing Labs & Research Center',
          'Endorsement of Continuous Evaluation Marks & Term-work Diaries'
        ]
      },
      facultyCount: 4,
      avgSyllabus: 89,
      avgAttendance: 83,
      faculties: [
        {
          id: 'FAC-01',
          name: 'Prof. S. B. Patil',
          course: 'Network Technology',
          classAssigned: 'FY-MCA (Sem II)',
          planned: 40,
          conducted: 40,
          avgAttendance: 86,
          diarySigned: true,
          status: 'Compliant',
          lectureDetails: {
            yesterday: {
              course: 'Network Technology',
              topic: 'OSI Reference Model: Transport vs Network Layer',
              classRoom: 'Lab 3',
              time: '09:30 – 10:30 AM',
              attendancePct: 88,
              conductedDate: 'Yesterday (Mon)'
            },
            today: {
              course: 'Network Technology',
              topic: 'Subnetting & CIDR Address Calculations',
              classRoom: 'C-104',
              time: '09:30 – 10:30 AM',
              status: 'Conducted'
            },
            tomorrow: {
              course: 'Java Programming — Lab (Batch A1)',
              topic: 'Socket Programming & TCP Server Demonstration',
              classRoom: 'Lab 1',
              time: '02:15 – 04:15 PM',
              plannedDate: 'Tomorrow (Wed)'
            }
          }
        },
        {
          id: 'FAC-02',
          name: 'Prof. A. R. Sawant',
          course: 'Database Management Systems',
          classAssigned: 'SY-MCA (Sem IV)',
          planned: 40,
          conducted: 35,
          avgAttendance: 82,
          diarySigned: false,
          status: 'Pending Review',
          lectureDetails: {
            yesterday: {
              course: 'DBMS',
              topic: 'B-Tree & B+ Tree Indexing in PostgreSQL',
              classRoom: 'LH-2',
              time: '11:45 – 12:45 PM',
              attendancePct: 81,
              conductedDate: 'Yesterday (Mon)'
            },
            today: {
              course: 'DBMS Lab',
              topic: 'Complex SQL Joins and Query Optimization',
              classRoom: 'Lab 2',
              time: '02:15 – 04:15 PM',
              status: 'Upcoming'
            },
            tomorrow: {
              course: 'DBMS',
              topic: 'ACID Properties and Transaction Concurrency',
              classRoom: 'LH-2',
              time: '10:30 – 11:30 AM',
              plannedDate: 'Tomorrow (Wed)'
            }
          }
        },
        {
          id: 'FAC-03',
          name: 'Prof. V. M. Deshmukh',
          course: 'Cloud Computing & DevOps',
          classAssigned: 'TY-MCA (Sem VI)',
          planned: 36,
          conducted: 27,
          avgAttendance: 74,
          diarySigned: false,
          status: 'Lagging',
          lectureDetails: {
            yesterday: {
              course: 'DevOps',
              topic: 'Docker Multi-stage Builds & Caching',
              classRoom: 'C-201',
              time: '10:30 – 11:30 AM',
              attendancePct: 70,
              conductedDate: 'Yesterday (Mon)'
            },
            today: {
              course: 'Cloud Computing',
              topic: 'Kubernetes Cluster Pods & Services Overview',
              classRoom: 'C-201',
              time: '12:45 – 01:45 PM',
              status: 'Upcoming'
            },
            tomorrow: {
              course: 'Cloud Computing',
              topic: 'Helm Charts deployment on Minikube',
              classRoom: 'Lab 3',
              time: '09:30 – 10:30 AM',
              plannedDate: 'Tomorrow (Wed)'
            }
          }
        },
        {
          id: 'FAC-04',
          name: 'Prof. N. K. Joshi',
          course: 'Object-Oriented Programming (Java)',
          classAssigned: 'FY-MCA (Sem II)',
          planned: 42,
          conducted: 38,
          avgAttendance: 89,
          diarySigned: true,
          status: 'Compliant',
          lectureDetails: {
            yesterday: {
              course: 'Java OOP',
              topic: 'Multithreading & Synchronization in Java',
              classRoom: 'LH-1',
              time: '11:45 – 12:45 PM',
              attendancePct: 91,
              conductedDate: 'Yesterday (Mon)'
            },
            today: {
              course: 'Java OOP',
              topic: 'Producer-Consumer problem with wait() & notify()',
              classRoom: 'LH-1',
              time: '10:30 – 11:30 AM',
              status: 'Conducted'
            },
            tomorrow: {
              course: 'Java Lab (Batch B1)',
              topic: 'Exception Handling custom user-defined classes',
              classRoom: 'Lab 1',
              time: '02:15 – 04:15 PM',
              plannedDate: 'Tomorrow (Wed)'
            }
          }
        },
      ]
    },
    {
      id: 'cse',
      name: 'Department of Computer Science & Engineering',
      shortCode: 'CSE',
      hod: {
        name: 'Dr. S. V. Anekar',
        qualification: 'Ph.D. (AI & ML), ME, BE',
        cabin: 'Cabin CS-204, Tech Wing',
        email: 'hod.cse@tkietwarana.ac.in',
        phone: '+91 98221 44556',
        experience: '22 Years Experience',
        responsibilities: [
          'Dean R&D and Technology Incubation',
          'NBA Criterion 2 Institutional In-charge',
          'Directing Center for Advanced GPU Computing'
        ]
      },
      facultyCount: 6,
      avgSyllabus: 91,
      avgAttendance: 85,
      faculties: [
        {
          id: 'CSE-01',
          name: 'Prof. R. M. Chougule',
          course: 'Compiler Design',
          classAssigned: 'TE-CSE (Sem VI)',
          planned: 42,
          conducted: 39,
          avgAttendance: 88,
          diarySigned: true,
          status: 'Compliant',
          lectureDetails: {
            yesterday: {
              course: 'Compiler Design',
              topic: 'LR(1) and LALR Parsing Tables Generation',
              classRoom: 'CS-101',
              time: '10:30 – 11:30 AM',
              attendancePct: 90,
              conductedDate: 'Yesterday (Mon)'
            },
            today: {
              course: 'Compiler Design',
              topic: 'Syntax-Directed Translation Schemes',
              classRoom: 'CS-101',
              time: '11:45 – 12:45 PM',
              status: 'Conducted'
            },
            tomorrow: {
              course: 'System Software Lab',
              topic: 'Yacc Lexical Analyzer Implementation',
              classRoom: 'Computing Lab 4',
              time: '02:15 – 04:15 PM',
              plannedDate: 'Tomorrow (Wed)'
            }
          }
        },
        {
          id: 'CSE-02',
          name: 'Prof. T. D. More',
          course: 'Artificial Intelligence & Neural Networks',
          classAssigned: 'BE-CSE (Sem VIII)',
          planned: 38,
          conducted: 34,
          avgAttendance: 84,
          diarySigned: true,
          status: 'Compliant',
          lectureDetails: {
            yesterday: {
              course: 'AI & Neural Nets',
              topic: 'Backpropagation Algorithm and Weight Optimization',
              classRoom: 'LH-3',
              time: '09:30 – 10:30 AM',
              attendancePct: 85,
              conductedDate: 'Yesterday (Mon)'
            },
            today: {
              course: 'AI Lab',
              topic: 'PyTorch CNN Transfer Learning Model',
              classRoom: 'AI Center',
              time: '02:15 – 04:15 PM',
              status: 'Upcoming'
            },
            tomorrow: {
              course: 'AI & Neural Nets',
              topic: 'Convolutional Layer Kernels & Pooling Operations',
              classRoom: 'LH-3',
              time: '10:30 – 11:30 AM',
              plannedDate: 'Tomorrow (Wed)'
            }
          }
        }
      ]
    },
    {
      id: 'entc',
      name: 'Department of Electronics & Telecom Engineering',
      shortCode: 'E&TC',
      hod: {
        name: 'Dr. M. S. Chavan',
        qualification: 'Ph.D. (Signal Processing), M.Tech',
        cabin: 'Cabin ET-101, VLSI Block',
        email: 'hod.entc@tkietwarana.ac.in',
        phone: '+91 94220 77889',
        experience: '20 Years Academic Lead',
        responsibilities: [
          'Chief Coordinator — Institute Examination Cell',
          'Liaison Officer with Warana University',
          'Supervising Embedded Systems Center of Excellence'
        ]
      },
      facultyCount: 5,
      avgSyllabus: 84,
      avgAttendance: 79,
      faculties: [
        {
          id: 'ETC-01',
          name: 'Prof. G. B. Kamble',
          course: 'Embedded Systems & IoT',
          classAssigned: 'TE-E&TC (Sem VI)',
          planned: 40,
          conducted: 32,
          avgAttendance: 78,
          diarySigned: false,
          status: 'Pending Review',
          lectureDetails: {
            yesterday: {
              course: 'Embedded IoT',
              topic: 'ARM Cortex-M Interrupt Handling & Timers',
              classRoom: 'ET-202',
              time: '11:45 – 12:45 PM',
              attendancePct: 76,
              conductedDate: 'Yesterday (Mon)'
            },
            today: {
              course: 'IoT Lab',
              topic: 'ESP32 MQTT Publish/Subscribe Telemetry',
              classRoom: 'IoT Lab',
              time: '02:15 – 04:15 PM',
              status: 'Upcoming'
            },
            tomorrow: {
              course: 'Embedded IoT',
              topic: 'FreeRTOS Task Scheduling & Semaphores',
              classRoom: 'ET-202',
              time: '09:30 – 10:30 AM',
              plannedDate: 'Tomorrow (Wed)'
            }
          }
        }
      ]
    }
  ];

  // Active Selected Department for Drilling Down
  const [selectedDeptId, setSelectedDeptId] = useState<string>('mca');
  const activeDept = departmentsData.find(d => d.id === selectedDeptId) || departmentsData[0];

  // Selected Faculty for Lecture Inspector
  const [selectedFaculty, setSelectedFaculty] = useState<FacultyAudit | null>(null);
  const [showHodDossierModal, setShowHodDossierModal] = useState(false);

  // Scheduled Meetings State
  const [meetings, setMeetings] = useState<Meeting[]>([
    {
      id: 1,
      title: 'Principal Council — Institutional Syllabus & NBA Review',
      date: '24 Sep 2026',
      time: '03:30 PM',
      venue: 'Main Syndicate Boardroom',
      attendees: 'Principal, Deans & All Department Heads (HODs)',
      agenda: 'Audit of Department academic diaries, mid-term course coverage, and student attendance cutoffs.',
      convenor: 'Dr. P. V. Kulkarni (Principal / Dean)',
      level: 'Institutional (Principal / Dean)'
    },
    {
      id: 2,
      title: 'MCA Department Defaulter Remedial Meeting',
      date: '26 Sep 2026',
      time: '04:15 PM',
      venue: 'MCA HOD Chamber',
      attendees: 'All MCA Faculty Members',
      agenda: 'Finalizing parent notification letters for <75% attendance and remedial lecture timetable.',
      convenor: 'Dr. K. R. Sharma (HOD)',
      level: 'Department'
    }
  ]);

  const [showMeetingModal, setShowMeetingModal] = useState(false);
  const [meetingTitle, setMeetingTitle] = useState('');
  const [meetingDate, setMeetingDate] = useState('2026-09-25');
  const [meetingTime, setMeetingTime] = useState('03:30 PM');
  const [meetingVenue, setMeetingVenue] = useState('Principal Boardroom');
  const [meetingAttendees, setMeetingAttendees] = useState(
    isPrincipal ? 'All Department Heads (HODs) & Academic Deans' : 'All MCA Department Faculty'
  );
  const [meetingAgenda, setMeetingAgenda] = useState('');

  const handleCreateMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!meetingTitle) return;
    const newM: Meeting = {
      id: Date.now(),
      title: meetingTitle,
      date: meetingDate,
      time: meetingTime,
      venue: meetingVenue,
      attendees: meetingAttendees,
      agenda: meetingAgenda || 'Routine agenda item.',
      convenor: isPrincipal ? 'Dr. P. V. Kulkarni (Principal / Dean)' : `${activeDept.hod.name} (HOD)`,
      level: isPrincipal ? 'Institutional (Principal / Dean)' : 'Department'
    };
    setMeetings([newM, ...meetings]);
    setMeetingTitle('');
    setMeetingAgenda('');
    setShowMeetingModal(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {/* Top Banner with Action Buttons */}
      <div className="card" style={{ padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#FAFCF9', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h2 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '20px', margin: 0, fontWeight: 600 }}>
              {isPrincipal ? 'Principal & Academic Council Control Room' : `${activeDept.name} — Oversight`}
            </h2>
            <span className="badge done" style={{ fontSize: '11px' }}>
              {isPrincipal ? 'Institutional Macro Governance' : 'Departmental Governance'}
            </span>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#586355' }}>
            Warana University Compliance · Institutional Academic Diary Audit Portal
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => setShowMeetingModal(true)}
            style={{
              backgroundColor: '#1F462F',
              color: '#fff',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '4px',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            📅 {isPrincipal ? 'Convene Principal / HODs Meeting' : 'Convene Faculty Meeting'}
          </button>
        </div>
      </div>

      {/* DEPARTMENT CARDS (For Principal / Dean to select Department & HOD) */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div>
            <h3 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '17px', margin: 0, fontWeight: 600 }}>
              Academic Departments &amp; Department Heads (HODs)
            </h3>
            <span style={{ fontSize: '12px', color: '#586355' }}>
              Select any Department to inspect HOD profile, syllabus delivery, and supervised faculty roster.
            </span>
          </div>
          <span className="badge done" style={{ fontSize: '11px' }}>3 Accredited Departments</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
          {departmentsData.map(dept => {
            const isSelected = dept.id === selectedDeptId;
            return (
              <div
                key={dept.id}
                onClick={() => {
                  setSelectedDeptId(dept.id);
                  setSelectedFaculty(null);
                }}
                className="card"
                style={{
                  cursor: 'pointer',
                  padding: '18px 20px',
                  border: isSelected ? '2px solid #2D5F45' : '1px solid #DDE1D6',
                  backgroundColor: isSelected ? '#F6FAF7' : '#FFFFFF',
                  boxShadow: isSelected ? '0 3px 12px rgba(45,95,69,0.1)' : '0 1px 3px rgba(0,0,0,0.02)',
                  transition: 'all 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '4px',
                      background: isSelected ? '#1F462F' : '#E6EEE7',
                      color: isSelected ? '#fff' : '#1F462F'
                    }}
                  >
                    {dept.shortCode}
                  </span>
                  <span className="badge done" style={{ fontSize: '10px' }}>
                    {dept.avgSyllabus}% Delivery
                  </span>
                </div>

                <h4 style={{ margin: '0 0 4px', fontSize: '14.5px', color: '#1E2A22' }}>{dept.name}</h4>
                <div style={{ fontSize: '12.5px', color: '#586355', marginBottom: '12px' }}>
                  HOD: <strong style={{ color: '#1F462F' }}>{dept.hod.name}</strong>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #EBEFE8', paddingTop: '10px', fontSize: '11.5px', color: '#788474' }}>
                  <span>👥 {dept.faculties.length} Faculties Active</span>
                  <span>Avg Attn: {dept.avgAttendance}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ACTIVE DEPARTMENT DOSSIER (HOD INFO + SUPERVISED FACULTY) */}
      <div className="card" style={{ padding: '22px 24px', backgroundColor: '#FFFFFF' }}>
        {/* HOD Profile Header Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingBottom: '16px', borderBottom: '1px solid #DDE1D6', marginBottom: '18px', flexWrap: 'wrap', gap: '14px' }}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#1F462F', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '17px', fontWeight: 700 }}>
              {activeDept.shortCode}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h3 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '19px', margin: 0, fontWeight: 600 }}>
                  {activeDept.hod.name}
                </h3>
                <span className="badge done" style={{ fontSize: '10.5px' }}>Head of Department</span>
              </div>
              <div style={{ fontSize: '13px', color: '#586355', marginTop: '2px' }}>
                {activeDept.name} · {activeDept.hod.qualification}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => setShowHodDossierModal(true)}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1F462F',
                border: '1px solid #C2D9C8',
                padding: '6px 12px',
                borderRadius: '4px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              📄 Full HOD Bio &amp; Portfolio
            </button>
            <div style={{ fontSize: '12px', color: '#586355', display: 'flex', alignItems: 'center', gap: '6px', background: '#FAFCF9', padding: '6px 10px', border: '1px solid #E2E6DF', borderRadius: '4px' }}>
              <span>📍 {activeDept.hod.cabin}</span>
              <span>·</span>
              <span>✉ {activeDept.hod.email}</span>
            </div>
          </div>
        </div>

        {/* Faculties under this Department */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div>
            <h4 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '16px', margin: '0 0 2px', fontWeight: 600 }}>
              Supervised Faculties &amp; Real-time Lecture Tracker
            </h4>
            <span style={{ fontSize: '12px', color: '#586355' }}>
              💡 <strong>Click on any Faculty member</strong> below to inspect what lecture they conducted yesterday, today's slot, and tomorrow's plan.
            </span>
          </div>
          <span className="badge done" style={{ fontSize: '11px' }}>
            {activeDept.faculties.length} Teachers Assigned
          </span>
        </div>

        {/* Faculty Table */}
        <div style={{ overflowX: 'auto', border: '1px solid #DDE1D6', borderRadius: '6px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', background: '#FFFFFF' }}>
            <thead>
              <tr style={{ background: '#F8FAF7', borderBottom: '2px solid #D4DCD2' }}>
                <th style={{ padding: '10px 14px', textAlign: 'left', color: '#4E5A4B' }}>Faculty Member (Click to Inspect)</th>
                <th style={{ padding: '10px 14px', textAlign: 'left', color: '#4E5A4B' }}>Course &amp; Class</th>
                <th style={{ width: '170px', padding: '10px 12px', textAlign: 'left', color: '#4E5A4B' }}>Syllabus Delivery</th>
                <th style={{ width: '170px', padding: '10px 12px', textAlign: 'left', color: '#4E5A4B' }}>Today's Scheduled Class</th>
                <th style={{ width: '90px', padding: '10px 10px', textAlign: 'center', color: '#4E5A4B' }}>Attn %</th>
                <th style={{ width: '130px', padding: '10px 12px', textAlign: 'center', color: '#4E5A4B' }}>HOD Sign</th>
              </tr>
            </thead>
            <tbody>
              {activeDept.faculties.map(f => {
                const pct = Math.round((f.conducted / f.planned) * 100);
                const isSelected = selectedFaculty?.id === f.id;

                return (
                  <tr
                    key={f.id}
                    onClick={() => setSelectedFaculty(f)}
                    style={{
                      borderBottom: '1px solid #EBEFE8',
                      cursor: 'pointer',
                      backgroundColor: isSelected ? '#F2F6F3' : 'transparent',
                      transition: 'background-color 0.15s ease'
                    }}
                  >
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ fontWeight: 600, color: '#1F462F' }}>👤 {f.name}</div>
                      <div style={{ fontSize: '11px', color: '#788474' }}>Click to view yesterday/tomorrow schedule →</div>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ fontWeight: 500, color: '#2B392F' }}>{f.course}</div>
                      <div style={{ fontSize: '11.5px', color: '#586355' }}>{f.classAssigned}</div>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', marginBottom: '3px' }}>
                        <span>{f.conducted} / {f.planned}</span>
                        <strong>{pct}%</strong>
                      </div>
                      <div style={{ height: 6, background: '#F0F2EB', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', backgroundColor: pct >= 90 ? '#2D5F45' : pct >= 75 ? '#A9895F' : '#A64B34' }} />
                      </div>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 600, color: '#1E2A22' }}>
                        {f.lectureDetails.today.classRoom} ({f.lectureDetails.today.time})
                      </div>
                      <span className={`badge ${f.lectureDetails.today.status === 'Conducted' ? 'done' : 'pending'}`} style={{ fontSize: '10px', marginTop: '3px' }}>
                        {f.lectureDetails.today.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center', padding: '12px' }}>
                      <span className={`badge ${f.avgAttendance >= 75 ? 'done' : 'overdue'}`}>
                        {f.avgAttendance}%
                      </span>
                    </td>
                    <td style={{ textAlign: 'center', padding: '12px' }}>
                      <span style={{ fontSize: '12px', color: f.diarySigned ? '#1F462F' : '#A9895F', fontWeight: 600 }}>
                        {f.diarySigned ? '✓ Endorsed' : '⏳ In Review'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Scheduled Council Meetings */}
      <div className="card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div>
            <h3 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '17px', margin: '0 0 2px', fontWeight: 600 }}>
              Convened Academic &amp; Council Meetings
            </h3>
            <span style={{ fontSize: '12.5px', color: '#586355' }}>
              Institutional Records for Principal, Deans &amp; Department Heads
            </span>
          </div>

          <button
            onClick={() => setShowMeetingModal(true)}
            className="btn"
            style={{ fontSize: '12px', padding: '6px 12px' }}
          >
            + Schedule New Meeting
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
          {meetings.map(m => (
            <div
              key={m.id}
              style={{
                background: '#FAFCF9',
                border: '1px solid #DDE3DA',
                borderRadius: '6px',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '8px'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span className="badge done" style={{ fontSize: '10.5px' }}>{m.convenor}</span>
                  <span className="mono" style={{ fontSize: '12px', color: '#1F462F', fontWeight: 600 }}>📅 {m.date} · {m.time}</span>
                </div>
                <h4 style={{ margin: '8px 0 4px', fontSize: '14.5px', color: '#1E2A22' }}>{m.title}</h4>
                <div style={{ fontSize: '12px', color: '#586355', lineHeight: 1.45 }}>{m.agenda}</div>
              </div>

              <div style={{ borderTop: '1px dashed #DDE3DA', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: '#788474' }}>
                <span>📍 {m.venue}</span>
                <span>👥 {m.attendees}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Slide-out Lecture Inspector Drawer (Yesterday, Today, Tomorrow) */}
      {selectedFaculty && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', justifyContent: 'flex-end', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#fff', width: '460px', height: '100%', boxShadow: '-4px 0 25px rgba(0,0,0,0.15)', display: 'flex', flexDirection: 'column', padding: '24px', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #DDE1D6', paddingBottom: '16px', marginBottom: '20px' }}>
              <div>
                <span className="badge done" style={{ fontSize: '11px', marginBottom: '6px' }}>{selectedFaculty.id}</span>
                <h2 style={{ fontFamily: "'Source Serif 4', serif", fontSize: '20px', margin: '4px 0 2px', fontWeight: 600 }}>
                  {selectedFaculty.name}
                </h2>
                <div style={{ fontSize: '13px', color: '#586355' }}>
                  {selectedFaculty.course} · {selectedFaculty.classAssigned}
                </div>
              </div>
              <button onClick={() => setSelectedFaculty(null)} style={{ background: '#F0F2EB', border: 'none', borderRadius: '4px', padding: '6px 10px', cursor: 'pointer', fontSize: '14px' }}>✕</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '22px' }}>
              <div style={{ background: '#FAFCF9', padding: '10px 12px', border: '1px solid #E2E6DF', borderRadius: '4px' }}>
                <div style={{ fontSize: '11px', color: '#586355' }}>Syllabus Delivery</div>
                <div style={{ fontSize: '16px', fontWeight: 700, color: '#1F462F', marginTop: '2px' }}>
                  {selectedFaculty.conducted} / {selectedFaculty.planned} ({Math.round((selectedFaculty.conducted / selectedFaculty.planned) * 100)}%)
                </div>
              </div>
              <div style={{ background: '#FAFCF9', padding: '10px 12px', border: '1px solid #E2E6DF', borderRadius: '4px' }}>
                <div style={{ fontSize: '11px', color: '#586355' }}>Average Attendance</div>
                <div style={{ fontSize: '16px', fontWeight: 700, color: selectedFaculty.avgAttendance >= 75 ? '#1F462F' : '#A64B34', marginTop: '2px' }}>
                  {selectedFaculty.avgAttendance}%
                </div>
              </div>
            </div>

            <h3 style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.6px', color: '#788474', margin: '0 0 12px' }}>
              Lecture Delivery Schedule Timeline
            </h3>

            {/* 1. Yesterday */}
            <div style={{ background: '#F9FBF8', border: '1px solid #DCE4DA', borderRadius: '6px', padding: '14px', marginBottom: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#556653', background: '#EAF0E8', padding: '2px 8px', borderRadius: '3px' }}>
                  KAL KA LECTURE (PREVIOUS)
                </span>
                <span className="mono" style={{ fontSize: '11px', color: '#788474' }}>{selectedFaculty.lectureDetails.yesterday.conductedDate}</span>
              </div>
              <div style={{ fontWeight: 600, fontSize: '13.5px', color: '#1E2A22' }}>{selectedFaculty.lectureDetails.yesterday.topic}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#586355', marginTop: '6px' }}>
                <span>Room: <strong>{selectedFaculty.lectureDetails.yesterday.classRoom}</strong> ({selectedFaculty.lectureDetails.yesterday.time})</span>
                <span style={{ color: '#1F462F', fontWeight: 600 }}>Attn: {selectedFaculty.lectureDetails.yesterday.attendancePct}%</span>
              </div>
            </div>

            {/* 2. Today */}
            <div style={{ background: '#FDFBF7', border: '1px solid #EADBCE', borderRadius: '6px', padding: '14px', marginBottom: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#705322', background: '#F7EEDF', padding: '2px 8px', borderRadius: '3px' }}>
                  AAJ KA LECTURE (TODAY'S SCHEDULE)
                </span>
                <span className={`badge ${selectedFaculty.lectureDetails.today.status === 'Conducted' ? 'done' : 'pending'}`} style={{ fontSize: '10px' }}>
                  {selectedFaculty.lectureDetails.today.status}
                </span>
              </div>
              <div style={{ fontWeight: 600, fontSize: '13.5px', color: '#1E2A22' }}>{selectedFaculty.lectureDetails.today.topic}</div>
              <div style={{ fontSize: '12px', color: '#586355', marginTop: '6px' }}>
                Room: <strong>{selectedFaculty.lectureDetails.today.classRoom}</strong> ({selectedFaculty.lectureDetails.today.time})
              </div>
            </div>

            {/* 3. Tomorrow */}
            <div style={{ background: '#F6F8FA', border: '1px solid #D5DEE5', borderRadius: '6px', padding: '14px', marginBottom: '22px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#2B4D68', background: '#E3ECF3', padding: '2px 8px', borderRadius: '3px' }}>
                  KAL KA AANE WALA LECTURE (TOMORROW'S PLAN)
                </span>
                <span className="mono" style={{ fontSize: '11px', color: '#788474' }}>{selectedFaculty.lectureDetails.tomorrow.plannedDate}</span>
              </div>
              <div style={{ fontWeight: 600, fontSize: '13.5px', color: '#1E2A22' }}>{selectedFaculty.lectureDetails.tomorrow.topic}</div>
              <div style={{ fontSize: '12px', color: '#586355', marginTop: '6px' }}>
                Room: <strong>{selectedFaculty.lectureDetails.tomorrow.classRoom}</strong> ({selectedFaculty.lectureDetails.tomorrow.time})
              </div>
            </div>

            <div style={{ marginTop: 'auto', borderTop: '1px solid #DDE1D6', paddingTop: '16px' }}>
              <button
                onClick={() => alert(`Official academic note sent to ${selectedFaculty.name}.`)}
                className="btn"
                style={{ width: '100%', padding: '10px', fontSize: '13px' }}
              >
                ✉ Send Official Memo / Note to Faculty
              </button>
            </div>
          </div>
        </div>
      )}

      {/* HOD Full Dossier & Profile Modal */}
      {showHodDossierModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ backgroundColor: '#fff', width: '560px', borderRadius: '8px', padding: '28px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #DDE1D6', paddingBottom: '16px', marginBottom: '18px' }}>
              <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                <div style={{ width: '50px', height: '50px', borderRadius: '50%', backgroundColor: '#1F462F', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 700 }}>
                  {activeDept.shortCode}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontFamily: "'Source Serif 4', serif", fontSize: '20px', fontWeight: 600 }}>{activeDept.hod.name}</h3>
                  <div style={{ fontSize: '13px', color: '#586355' }}>Head of Department · {activeDept.name}</div>
                </div>
              </div>
              <button onClick={() => setShowHodDossierModal(false)} style={{ background: '#ECEFEA', border: 'none', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer' }}>✕</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '13px', marginBottom: '18px' }}>
              <div style={{ background: '#FAFCF9', padding: '10px', border: '1px solid #E2E6DF', borderRadius: '4px' }}>
                <span style={{ color: '#788474', fontSize: '11.5px' }}>Official Designation</span>
                <div style={{ fontWeight: 600, color: '#1E2A22' }}>Professor &amp; Head (HOD)</div>
              </div>
              <div style={{ background: '#FAFCF9', padding: '10px', border: '1px solid #E2E6DF', borderRadius: '4px' }}>
                <span style={{ color: '#788474', fontSize: '11.5px' }}>Academic Qualification</span>
                <div style={{ fontWeight: 600, color: '#1E2A22' }}>{activeDept.hod.qualification}</div>
              </div>
              <div style={{ background: '#FAFCF9', padding: '10px', border: '1px solid #E2E6DF', borderRadius: '4px' }}>
                <span style={{ color: '#788474', fontSize: '11.5px' }}>Official Chamber / Cabin</span>
                <div style={{ fontWeight: 600, color: '#1E2A22' }}>{activeDept.hod.cabin}</div>
              </div>
              <div style={{ background: '#FAFCF9', padding: '10px', border: '1px solid #E2E6DF', borderRadius: '4px' }}>
                <span style={{ color: '#788474', fontSize: '11.5px' }}>Official Contact</span>
                <div style={{ fontWeight: 600, color: '#1E2A22' }}>{activeDept.hod.email}</div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid #DDE1D6', paddingTop: '14px' }}>
              <h4 style={{ margin: '0 0 8px', fontSize: '13.5px', color: '#1F462F' }}>Leadership &amp; Institutional Portfolios:</h4>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12.5px', color: '#586355', lineHeight: 1.6 }}>
                {activeDept.hod.responsibilities.map((r, idx) => (
                  <li key={idx}>{r}</li>
                ))}
              </ul>
            </div>

            <div style={{ marginTop: '22px', display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowHodDossierModal(false)}
                style={{ backgroundColor: '#2D5F45', color: '#fff', border: 'none', padding: '8px 18px', borderRadius: '4px', fontSize: '13px', cursor: 'pointer', fontWeight: 600 }}
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Council Meeting Modal */}
      {showMeetingModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
          <div style={{ backgroundColor: '#fff', padding: '24px', borderRadius: '6px', width: '500px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}>
            <h3 style={{ margin: '0 0 16px', fontFamily: "'Source Serif 4', serif", fontSize: '19px', fontWeight: 600 }}>
              {isPrincipal ? 'Schedule Principal / Institutional Council Meet' : 'Convene Department Meeting (HOD)'}
            </h3>
            <form onSubmit={handleCreateMeeting}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#586355', marginBottom: '4px' }}>Meeting Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. End-Semester Academic Audit & NAAC Verification"
                  value={meetingTitle}
                  onChange={e => setMeetingTitle(e.target.value)}
                  style={{ width: '100%', padding: '8px', border: '1px solid #C6CCBE', borderRadius: '4px', fontSize: '13px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#586355', marginBottom: '4px' }}>Date</label>
                  <input
                    type="date"
                    required
                    value={meetingDate}
                    onChange={e => setMeetingDate(e.target.value)}
                    style={{ width: '100%', padding: '8px', border: '1px solid #C6CCBE', borderRadius: '4px', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#586355', marginBottom: '4px' }}>Time</label>
                  <input
                    type="text"
                    required
                    value={meetingTime}
                    onChange={e => setMeetingTime(e.target.value)}
                    style={{ width: '100%', padding: '8px', border: '1px solid #C6CCBE', borderRadius: '4px', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#586355', marginBottom: '4px' }}>Venue / Mode</label>
                  <input
                    type="text"
                    value={meetingVenue}
                    onChange={e => setMeetingVenue(e.target.value)}
                    style={{ width: '100%', padding: '8px', border: '1px solid #C6CCBE', borderRadius: '4px', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#586355', marginBottom: '4px' }}>Invitees</label>
                  <input
                    type="text"
                    value={meetingAttendees}
                    onChange={e => setMeetingAttendees(e.target.value)}
                    style={{ width: '100%', padding: '8px', border: '1px solid #C6CCBE', borderRadius: '4px', fontSize: '13px' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#586355', marginBottom: '4px' }}>Agenda Description</label>
                <textarea
                  rows={3}
                  placeholder="Points to discuss during this review..."
                  value={meetingAgenda}
                  onChange={e => setMeetingAgenda(e.target.value)}
                  style={{ width: '100%', padding: '8px', border: '1px solid #C6CCBE', borderRadius: '4px', fontSize: '13px' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowMeetingModal(false)}
                  style={{ padding: '8px 14px', border: '1px solid #C6CCBE', background: '#fff', borderRadius: '4px', fontSize: '13px', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 16px', background: '#2D5F45', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Schedule &amp; Notify Council
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}