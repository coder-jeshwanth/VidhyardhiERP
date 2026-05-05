import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  ArrowLeft, Calendar, Clock, BookOpen, CheckCircle2, XCircle,
  Table2, X, ChevronLeft, ChevronRight, BarChart2,
} from 'lucide-react';

type Tab = 'period' | 'week' | 'month';

// ── Data ────────────────────────────────────────────────────────────────────
const timetable: Record<string, string[]> = {
  Monday:    ['Mathematics', 'Physics', 'Chemistry', 'English', 'Biology', 'Computer Science'],
  Tuesday:   ['Physics', 'Mathematics', 'Hindi', 'Chemistry', 'English', 'Biology'],
  Wednesday: ['English', 'Mathematics', 'Physics', 'Chemistry', 'Hindi', 'Computer Science'],
  Thursday:  ['Biology', 'Computer Science', 'Mathematics', 'Physics', 'Chemistry', 'English'],
  Friday:    ['Chemistry', 'English', 'Biology', 'Mathematics', 'Physics', 'Hindi'],
};

const periodTimings = ['8:00–8:45', '8:45–9:30', '9:45–10:30', '10:30–11:15', '11:30–12:15', '12:15–1:00'];

const attendanceByDate: Record<string, ('Present' | 'Absent')[]> = {
  '2026-03-18': ['Present', 'Present', 'Absent',  'Present', 'Present', 'Present'],
  '2026-03-17': ['Present', 'Absent',  'Present', 'Present', 'Present', 'Present'],
  '2026-03-16': ['Present', 'Present', 'Present', 'Present', 'Present', 'Present'],
  '2026-03-13': ['Present', 'Absent',  'Present', 'Absent',  'Present', 'Present'],
  '2026-03-12': ['Present', 'Present', 'Present', 'Present', 'Present', 'Absent' ],
  '2026-03-11': ['Present', 'Present', 'Present', 'Present', 'Present', 'Present'],
  '2026-03-10': ['Present', 'Present', 'Present', 'Present', 'Absent',  'Present'],
  '2026-03-09': ['Present', 'Present', 'Present', 'Present', 'Present', 'Present'],
  '2026-03-06': ['Present', 'Present', 'Absent',  'Present', 'Present', 'Present'],
  '2026-03-05': ['Present', 'Present', 'Present', 'Present', 'Present', 'Present'],
  '2026-03-04': ['Absent',  'Present', 'Present', 'Present', 'Present', 'Present'],
  '2026-03-03': ['Present', 'Present', 'Present', 'Absent',  'Present', 'Present'],
  '2026-03-02': ['Present', 'Present', 'Present', 'Present', 'Present', 'Present'],
};

// Month-wise data keyed by "YYYY-MM"
const allMonthsData: Record<string, { subject: string; present: number; absent: number; total: number; percentage: number }[]> = {
  '2026-01': [
    { subject: 'Mathematics',     present: 17, absent: 3, total: 20, percentage: 85 },
    { subject: 'Physics',         present: 15, absent: 5, total: 20, percentage: 75 },
    { subject: 'Chemistry',       present: 16, absent: 4, total: 20, percentage: 80 },
    { subject: 'English',         present: 18, absent: 2, total: 20, percentage: 90 },
    { subject: 'Biology',         present: 14, absent: 6, total: 20, percentage: 70 },
    { subject: 'Computer Science',present: 19, absent: 1, total: 20, percentage: 95 },
    { subject: 'Hindi',           present: 16, absent: 4, total: 20, percentage: 80 },
  ],
  '2026-02': [
    { subject: 'Mathematics',     present: 16, absent: 4, total: 20, percentage: 80 },
    { subject: 'Physics',         present: 18, absent: 2, total: 20, percentage: 90 },
    { subject: 'Chemistry',       present: 15, absent: 5, total: 20, percentage: 75 },
    { subject: 'English',         present: 19, absent: 1, total: 20, percentage: 95 },
    { subject: 'Biology',         present: 17, absent: 3, total: 20, percentage: 85 },
    { subject: 'Computer Science',present: 20, absent: 0, total: 20, percentage: 100},
    { subject: 'Hindi',           present: 15, absent: 5, total: 20, percentage: 75 },
  ],
  '2026-03': [
    { subject: 'Mathematics',     present: 18, absent: 2, total: 20, percentage: 90  },
    { subject: 'Physics',         present: 16, absent: 4, total: 20, percentage: 80  },
    { subject: 'Chemistry',       present: 17, absent: 3, total: 20, percentage: 85  },
    { subject: 'English',         present: 20, absent: 0, total: 20, percentage: 100 },
    { subject: 'Biology',         present: 15, absent: 5, total: 20, percentage: 75  },
    { subject: 'Computer Science',present: 19, absent: 1, total: 20, percentage: 95  },
    { subject: 'Hindi',           present: 18, absent: 2, total: 20, percentage: 90  },
  ],
};

// Available weeks (Mon start dates)
const availableWeeks = [
  { start: new Date(2026, 2, 2),  endLabel: 'Mar 6',  label: 'Week 1 · Mar 2 – 6, 2026'  },
  { start: new Date(2026, 2, 9),  endLabel: 'Mar 13', label: 'Week 2 · Mar 9 – 13, 2026' },
  { start: new Date(2026, 2, 16), endLabel: 'Mar 18', label: 'Week 3 · Mar 16 – 18, 2026'},
];

const subjectColors: Record<string, string> = {
  Mathematics:        'bg-purple-50 text-purple-700',
  Physics:            'bg-blue-50 text-blue-700',
  Chemistry:          'bg-green-50 text-green-700',
  English:            'bg-yellow-50 text-yellow-700',
  Biology:            'bg-pink-50 text-pink-700',
  'Computer Science': 'bg-orange-50 text-orange-700',
  Hindi:              'bg-teal-50 text-teal-700',
};

const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAY_NAMES   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const WEEKDAY_MAP = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

// ── Helpers ──────────────────────────────────────────────────────────────────
function toDateStr(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function isWeekend(d: Date) { const day = d.getDay(); return day === 0 || day === 6; }
function isFuture(d: Date, today: Date) { return d > today; }

function getCircleColor(pct: number) {
  if (pct >= 85) return '#602060';
  if (pct >= 75) return '#f59e0b';
  return '#ef4444';
}
function getPctTextColor(pct: number) {
  if (pct >= 85) return 'text-[#602060]';
  if (pct >= 75) return 'text-amber-500';
  return 'text-red-500';
}

// Compute per-subject attendance for a week starting on weekStart (Mon)
function computeWeekSubjectData(weekStart: Date) {
  const map: Record<string, { present: number; absent: number; total: number }> = {};
  for (let i = 0; i < 5; i++) {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    const dateStr = toDateStr(d);
    const dayName = WEEKDAY_MAP[d.getDay()];
    const subjects = timetable[dayName] ?? [];
    const statuses = attendanceByDate[dateStr] ?? [];
    if (statuses.length === 0) continue;
    subjects.forEach((subj, idx) => {
      if (!map[subj]) map[subj] = { present: 0, absent: 0, total: 0 };
      map[subj].total++;
      if (statuses[idx] === 'Present') map[subj].present++;
      else map[subj].absent++;
    });
  }
  return Object.entries(map).map(([subject, data]) => ({
    subject,
    ...data,
    percentage: Math.round((data.present / data.total) * 100),
  }));
}

// ── Circular Progress SVG ────────────────────────────────────────────────────
function CircularProgress({ pct, size = 88, stroke = 9 }: { pct: number; size?: number; stroke?: number }) {
  const r     = (size - stroke) / 2;
  const circ  = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  const color  = getCircleColor(pct);
  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#f0eefa" strokeWidth={stroke} />
        <circle
          cx={size/2} cy={size/2} r={r} fill="none"
          stroke={color} strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.7s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span style={{ fontWeight: 800, color, fontSize: 14, lineHeight: 1.1 }}>{pct}%</span>
        <span style={{ fontSize: 9, color: '#9ca3af', marginTop: 2 }}>Present</span>
      </div>
    </div>
  );
}

// ── Subject Card ─────────────────────────────────────────────────────────────
interface SubjectCardProps {
  subject: string;
  present: number;
  absent: number;
  total: number;
  percentage: number;
}
function SubjectCard({ subject, present, absent, total, percentage }: SubjectCardProps) {
  const textColor = getPctTextColor(percentage);
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-center gap-4 hover:shadow-md transition-shadow">
      <CircularProgress pct={percentage} />
      <div className="flex-1 min-w-0">
        <span className={`text-xs px-2.5 py-0.5 rounded-lg mb-2 inline-block ${subjectColors[subject] || 'bg-gray-50 text-gray-600'}`}
              style={{ fontWeight: 600 }}>
          {subject}
        </span>
        <div className="space-y-1 mt-1">
          <div className="flex justify-between text-xs">
            <span className="text-gray-400">Total Classes</span>
            <span className="text-[#1C1B35]" style={{ fontWeight: 600 }}>{total}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-gray-400">Present</span>
            <span className="text-green-600" style={{ fontWeight: 600 }}>{present}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-gray-400">Absent</span>
            <span className="text-red-500" style={{ fontWeight: 600 }}>{absent}</span>
          </div>
        </div>
        <p className={`text-xs mt-2 ${textColor}`} style={{ fontWeight: 700 }}>
          {percentage >= 85 ? 'Good Standing' : percentage >= 75 ? 'Average' : 'Low — Action Needed'}
        </p>
      </div>
    </div>
  );
}

// ── Mini Calendar ────────────────────────────────────────────────────────────
interface MiniCalendarProps { selected: Date; today: Date; onSelect: (d: Date) => void; }
function MiniCalendar({ selected, today, onSelect }: MiniCalendarProps) {
  const [viewYear,  setViewYear]  = useState(selected.getFullYear());
  const [viewMonth, setViewMonth] = useState(selected.getMonth());
  const firstDay   = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  function prevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); } else setViewMonth(m => m - 1);
  }
  function nextMonth() {
    const nowY = today.getFullYear(), nowM = today.getMonth();
    if (viewYear === nowY && viewMonth === nowM) return;
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); } else setViewMonth(m => m + 1);
  }
  const atTodayMonth = viewYear === today.getFullYear() && viewMonth === today.getMonth();
  const cells: (Date | null)[] = Array(firstDay).fill(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(viewYear, viewMonth, d));
  while (cells.length % 7 !== 0) cells.push(null);
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 w-72">
      <div className="flex items-center justify-between mb-3">
        <button onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-[#1C1B35]"><ChevronLeft className="w-4 h-4" /></button>
        <span className="text-[#1C1B35] text-sm" style={{ fontWeight: 600 }}>{MONTH_NAMES[viewMonth]} {viewYear}</span>
        <button onClick={nextMonth} disabled={atTodayMonth}
          className={`p-1.5 rounded-lg transition-colors ${atTodayMonth ? 'text-gray-200 cursor-not-allowed' : 'hover:bg-gray-100 text-[#1C1B35]'}`}>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
      <div className="grid grid-cols-7 mb-1">
        {DAY_NAMES.map(d => (
          <div key={d} className={`text-center text-xs py-1 ${d==='Sun'||d==='Sat' ? 'text-gray-300' : 'text-gray-400'}`} style={{ fontWeight: 600 }}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((cell, i) => {
          if (!cell) return <div key={i} />;
          const isToday   = toDateStr(cell) === toDateStr(today);
          const isSel     = toDateStr(cell) === toDateStr(selected);
          const weekend   = isWeekend(cell);
          const future    = isFuture(cell, today);
          const hasData   = !!attendanceByDate[toDateStr(cell)];
          const disabled  = weekend || future;
          return (
            <button key={i} disabled={disabled} onClick={() => !disabled && onSelect(cell)}
              className={`relative flex flex-col items-center justify-center h-8 w-8 mx-auto rounded-full text-xs transition-all
                ${isSel ? 'bg-[#602060] text-white shadow-md' : ''}
                ${isToday && !isSel ? 'border-2 border-[#602060] text-[#602060]' : ''}
                ${!isSel && !isToday && !disabled ? 'hover:bg-[#602060]/10 text-[#1C1B35] cursor-pointer' : ''}
                ${disabled ? 'text-gray-200 cursor-not-allowed' : ''}`}
              style={{ fontWeight: isSel || isToday ? 700 : 400 }}>
              {cell.getDate()}
              {hasData && !isSel && <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#602060]" />}
            </button>
          );
        })}
      </div>
      <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-3 text-xs text-gray-400">
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#602060] inline-block" /> Has data</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full border-2 border-[#602060] inline-block" /> Today</span>
      </div>
    </div>
  );
}

// ── Overall Attendance Banner (constant) ─────────────────────────────────────
const OVERALL_DATA = allMonthsData['2026-03'];
const OVERALL_TOTAL   = OVERALL_DATA.reduce((s, r) => s + r.total,   0);
const OVERALL_PRESENT = OVERALL_DATA.reduce((s, r) => s + r.present, 0);
const OVERALL_ABSENT  = OVERALL_DATA.reduce((s, r) => s + r.absent,  0);
const OVERALL_PCT     = Math.round((OVERALL_PRESENT / OVERALL_TOTAL) * 100);

function OverallBanner() {
  const presentW = (OVERALL_PRESENT / OVERALL_TOTAL) * 100;
  const absentW  = (OVERALL_ABSENT  / OVERALL_TOTAL) * 100;
  return (
    <div className="bg-white rounded-2xl shadow-md p-5 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1 h-5 bg-[#602060] rounded-full" />
        <p className="text-[#1C1B35] text-sm" style={{ fontWeight: 600 }}>Overall Attendance</p>
        <span className="ml-auto text-xs px-2.5 py-1 rounded-full bg-[#602060]/10 text-[#602060]" style={{ fontWeight: 700 }}>
          {OVERALL_PCT}%
        </span>
      </div>
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <div className="flex items-center gap-2 bg-[#602060]/8 rounded-xl px-4 py-2.5 flex-1 min-w-[80px]">
          <div className="w-2.5 h-2.5 rounded-full bg-[#602060]" />
          <div>
            <p className="text-[#602060] text-base" style={{ fontWeight: 700 }}>{OVERALL_TOTAL}</p>
            <p className="text-gray-400 text-xs">Total Classes</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-green-50 rounded-xl px-4 py-2.5 flex-1 min-w-[80px]">
          <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
          <div>
            <p className="text-green-600 text-base" style={{ fontWeight: 700 }}>{OVERALL_PRESENT}</p>
            <p className="text-gray-400 text-xs">Present</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-red-50 rounded-xl px-4 py-2.5 flex-1 min-w-[80px]">
          <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
          <div>
            <p className="text-red-500 text-base" style={{ fontWeight: 700 }}>{OVERALL_ABSENT}</p>
            <p className="text-gray-400 text-xs">Absent</p>
          </div>
        </div>
      </div>
      <div className="w-full h-4 rounded-full overflow-hidden flex bg-gray-100">
        <div className="h-full rounded-l-full transition-all duration-700" style={{ width: `${presentW}%`, backgroundColor: '#602060' }} />
        <div className="h-full transition-all duration-700" style={{ width: `${absentW}%`, backgroundColor: '#ef4444' }} />
      </div>
      <div className="flex items-center gap-5 mt-3 text-xs text-gray-400">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: '#602060' }} />
          Present ({presentW.toFixed(1)}%)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-400 inline-block" />
          Absent ({absentW.toFixed(1)}%)
        </span>
      </div>
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────────────────────
export function Attendance() {
  const navigate = useNavigate();
  const today = new Date(2026, 2, 18);

  const [activeTab,     setActiveTab]     = useState<Tab>('period');
  const [showTimetable, setShowTimetable] = useState(false);
  const [selectedDate,  setSelectedDate]  = useState<Date>(today);
  const [showCalendar,  setShowCalendar]  = useState(false);

  // Week-wise state
  const [weekIdx, setWeekIdx] = useState(availableWeeks.length - 1);

  // Month-wise state
  const [selMonth, setSelMonth] = useState(2);  // 0-indexed (2 = March)
  const [selYear,  setSelYear]  = useState(2026);

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'period', label: 'Period-wise', icon: Clock     },
    { id: 'week',   label: 'Week-wise',   icon: BarChart2 },
    { id: 'month',  label: 'Month-wise',  icon: BookOpen  },
  ];

  // Period-wise helpers
  function stepDay(dir: -1 | 1) {
    const d = new Date(selectedDate);
    do { d.setDate(d.getDate() + dir); } while (isWeekend(d));
    if (dir === 1 && d > today) return;
    setSelectedDate(d);
    setShowCalendar(false);
  }
  function handleCalendarSelect(d: Date) { setSelectedDate(d); setShowCalendar(false); }

  const selectedStr  = toDateStr(selectedDate);
  const dayName      = WEEKDAY_MAP[selectedDate.getDay()];
  const subjects     = timetable[dayName] ?? [];
  const statuses     = attendanceByDate[selectedStr] ?? [];
  const isTodayFlag  = selectedStr === toDateStr(today);
  const nextD = new Date(selectedDate);
  do { nextD.setDate(nextD.getDate() + 1); } while (isWeekend(nextD));
  const canGoNext    = nextD <= today;
  const presentCount = statuses.filter(s => s === 'Present').length;
  const absentCount  = statuses.filter(s => s === 'Absent').length;
  const formattedDate = `${selectedDate.getDate()} ${MONTH_NAMES[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`;

  // Week-wise data
  const weekSubjectData = computeWeekSubjectData(availableWeeks[weekIdx].start);

  // Month-wise data
  const monthKey  = `${selYear}-${String(selMonth + 1).padStart(2, '0')}`;
  const monthRows = allMonthsData[monthKey] ?? [];

  // Available years (for dropdown)
  const availableYears = [2025, 2026];
  // Available months for selected year
  const availableMonths = selYear === 2026
    ? [0, 1, 2]   // Jan, Feb, Mar
    : [6, 7, 8, 9, 10, 11]; // Jul-Dec 2025 (prior academic term)

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gradient-to-br from-[#f0eefa] via-[#f7f5fc] to-[#ede9f7] px-4 md:px-8 py-8">
      <div className="max-w-4xl mx-auto">

        {/* Page Header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/')} className="text-[#602060] hover:bg-[#602060]/10 p-2 rounded-lg transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-[#1C1B35]">Attendance</h1>
              <p className="text-gray-400 text-xs">2025–26 · Class 10-A</p>
            </div>
          </div>
          <button
            onClick={() => setShowTimetable(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[#602060] text-white rounded-xl hover:bg-[#4a1848] transition-colors text-sm shadow-md"
          >
            <Table2 className="w-4 h-4" />
            View Timetable
          </button>
        </div>

        {/* Timetable Modal */}
        {showTimetable && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ backgroundColor: 'rgba(28,27,53,0.55)' }}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden">
              <div className="px-5 py-4 flex items-center justify-between" style={{ backgroundColor: '#1C1B35' }}>
                <div>
                  <h2 className="text-white text-base">Weekly Timetable</h2>
                  <p className="text-white/50 text-xs mt-0.5">Class 10-A · 6 Periods/Day</p>
                </div>
                <button onClick={() => setShowTimetable(false)} className="text-white/60 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ backgroundColor: '#602060' }}>
                      <th className="px-4 py-3 text-left text-white font-medium">Day</th>
                      {periodTimings.map((t, i) => (
                        <th key={i} className="px-3 py-3 text-center text-white font-medium">
                          <div>P{i + 1}</div>
                          <div className="text-white/60 text-xs">{t}</div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(timetable).map(([day, subjs], idx) => (
                      <tr key={day} className={idx % 2 === 0 ? 'bg-white' : 'bg-[#faf9fd]'}>
                        <td className="px-4 py-3 text-[#1C1B35]" style={{ fontWeight: 600 }}>{day}</td>
                        {subjs.map((subj, i) => (
                          <td key={i} className="px-3 py-3 text-center">
                            <span className={`text-xs px-2 py-1 rounded-lg ${subjectColors[subj] || 'bg-gray-50 text-gray-600'}`}>{subj}</span>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── Overall Attendance Banner (always visible) ── */}
        <OverallBanner />

        {/* Tabs */}
        <div className="flex gap-1.5 mb-6 bg-white rounded-xl p-1.5 shadow-sm w-fit">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
                  activeTab === tab.id
                    ? 'bg-[#602060] text-white shadow-md'
                    : 'text-gray-500 hover:text-[#602060] hover:bg-[#602060]/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ── PERIOD-WISE ──────────────────────────────────────────────────── */}
        {activeTab === 'period' && (
          <div>
            {/* Date navigator */}
            <div className="bg-white rounded-2xl shadow-md p-4 mb-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <button onClick={() => stepDay(-1)} className="p-2 rounded-xl hover:bg-[#602060]/10 text-[#602060] transition-colors">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <div className="text-center min-w-[160px]">
                    <p className="text-[#1C1B35] text-sm" style={{ fontWeight: 700 }}>{formattedDate}</p>
                    <p className="text-gray-400 text-xs mt-0.5">
                      {dayName}
                      {isTodayFlag && (
                        <span className="ml-1.5 text-[#602060] bg-[#602060]/10 px-1.5 py-0.5 rounded-full text-xs" style={{ fontWeight: 600 }}>Today</span>
                      )}
                    </p>
                  </div>
                  <button onClick={() => stepDay(1)} disabled={!canGoNext}
                    className={`p-2 rounded-xl transition-colors ${canGoNext ? 'hover:bg-[#602060]/10 text-[#602060]' : 'text-gray-200 cursor-not-allowed'}`}>
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  {statuses.length > 0 && (
                    <>
                      <span className="flex items-center gap-1 text-xs bg-green-50 text-green-600 px-3 py-1.5 rounded-full" style={{ fontWeight: 600 }}>
                        <CheckCircle2 className="w-3.5 h-3.5" /> {presentCount} Present
                      </span>
                      <span className="flex items-center gap-1 text-xs bg-red-50 text-red-500 px-3 py-1.5 rounded-full" style={{ fontWeight: 600 }}>
                        <XCircle className="w-3.5 h-3.5" /> {absentCount} Absent
                      </span>
                    </>
                  )}
                  <button
                    onClick={() => setShowCalendar(v => !v)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 text-sm transition-all ${
                      showCalendar ? 'bg-[#602060] border-[#602060] text-white' : 'border-[#602060]/30 text-[#602060] hover:bg-[#602060]/5'
                    }`}
                  >
                    <Calendar className="w-4 h-4" />
                    <span className="hidden sm:inline">Pick Date</span>
                  </button>
                </div>
              </div>
              {showCalendar && (
                <div className="mt-4 pt-4 border-t border-gray-100 flex justify-center">
                  <MiniCalendar selected={selectedDate} today={today} onSelect={handleCalendarSelect} />
                </div>
              )}
            </div>

            {/* Attendance table */}
            <div className="bg-white rounded-2xl shadow-md overflow-hidden">
              <div className="px-5 py-3.5 bg-[#1C1B35] flex items-center justify-between">
                <p className="text-white text-sm" style={{ fontWeight: 500 }}>{dayName}'s Period-wise Attendance</p>
                <span className="text-white/50 text-xs">{formattedDate}</span>
              </div>
              {subjects.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-14 text-gray-300">
                  <Calendar className="w-10 h-10 mb-3" />
                  <p className="text-sm">No timetable for this day</p>
                </div>
              ) : statuses.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-14 text-gray-300">
                  <XCircle className="w-10 h-10 mb-3" />
                  <p className="text-sm text-gray-400">No attendance data available for this date</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100" style={{ backgroundColor: 'rgba(96,32,96,0.06)' }}>
                        <th className="px-5 py-3 text-left text-[#602060] text-xs uppercase tracking-wide">Period</th>
                        <th className="px-5 py-3 text-left text-[#602060] text-xs uppercase tracking-wide">Timing</th>
                        <th className="px-5 py-3 text-left text-[#602060] text-xs uppercase tracking-wide">Subject</th>
                        <th className="px-5 py-3 text-center text-[#602060] text-xs uppercase tracking-wide">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subjects.map((subject, i) => {
                        const status   = statuses[i] ?? 'Present';
                        const isAbsent = status === 'Absent';
                        return (
                          <tr key={i} className={`border-b border-gray-50 transition-colors ${
                            isAbsent ? 'bg-red-50/40' : i % 2 === 0 ? 'bg-white' : 'bg-[#faf9fd]'
                          } hover:bg-[#602060]/4`}>
                            <td className="px-5 py-3.5">
                              <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs text-white"
                                style={{ backgroundColor: '#602060', fontWeight: 700, display: 'inline-flex' }}>
                                P{i + 1}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-gray-400 text-xs">{periodTimings[i]}</td>
                            <td className="px-5 py-3.5">
                              <span className={`text-xs px-2.5 py-1 rounded-lg ${subjectColors[subject] || 'bg-gray-50 text-gray-600'}`}
                                    style={{ fontWeight: 500 }}>{subject}</span>
                            </td>
                            <td className="px-5 py-3.5 text-center">
                              {!isAbsent ? (
                                <span className="inline-flex items-center gap-1.5 text-green-600 bg-green-50 px-3 py-1 rounded-full text-xs" style={{ fontWeight: 500 }}>
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Present
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 text-red-500 bg-red-100 px-3 py-1 rounded-full text-xs" style={{ fontWeight: 500 }}>
                                  <XCircle className="w-3.5 h-3.5" /> Absent
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── WEEK-WISE ────────────────────────────────────────────────────── */}
        {activeTab === 'week' && (
          <div>
            {/* Week selector */}
            <div className="bg-white rounded-2xl shadow-md p-4 mb-5 flex items-center justify-between gap-3">
              <button
                onClick={() => setWeekIdx(i => Math.max(0, i - 1))}
                disabled={weekIdx === 0}
                className={`p-2 rounded-xl transition-colors ${weekIdx === 0 ? 'text-gray-200 cursor-not-allowed' : 'hover:bg-[#602060]/10 text-[#602060]'}`}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {/* Week chips */}
              <div className="flex gap-2 flex-wrap justify-center flex-1">
                {availableWeeks.map((w, i) => (
                  <button
                    key={i}
                    onClick={() => setWeekIdx(i)}
                    className={`px-3 py-1.5 rounded-xl text-xs transition-all ${
                      weekIdx === i
                        ? 'bg-[#602060] text-white shadow-md'
                        : 'bg-[#602060]/8 text-[#602060] hover:bg-[#602060]/15'
                    }`}
                    style={{ fontWeight: weekIdx === i ? 700 : 500 }}
                  >
                    {w.label}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setWeekIdx(i => Math.min(availableWeeks.length - 1, i + 1))}
                disabled={weekIdx === availableWeeks.length - 1}
                className={`p-2 rounded-xl transition-colors ${weekIdx === availableWeeks.length - 1 ? 'text-gray-200 cursor-not-allowed' : 'hover:bg-[#602060]/10 text-[#602060]'}`}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Week header bar */}
            <div className="bg-[#1C1B35] rounded-2xl px-5 py-3 mb-4 flex items-center justify-between">
              <p className="text-white text-sm" style={{ fontWeight: 500 }}>
                Subject-wise Attendance
              </p>
              <span className="text-white/50 text-xs">{availableWeeks[weekIdx].label}</span>
            </div>

            {/* Subject cards grid */}
            {weekSubjectData.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-gray-300">
                <BarChart2 className="w-10 h-10 mb-3" />
                <p className="text-sm text-gray-400">No data available for this week</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {weekSubjectData.map((row) => (
                  <SubjectCard key={row.subject} {...row} />
                ))}
              </div>
            )}

            {/* Legend */}
            <div className="mt-5 bg-white rounded-xl p-3 shadow-sm flex items-center gap-5 text-xs text-gray-400 flex-wrap">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-[#602060] inline-block" /> ≥85% Good Standing</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-amber-400 inline-block" /> 75–84% Average</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-red-400 inline-block" /> &lt;75% Low</span>
            </div>
          </div>
        )}

        {/* ── MONTH-WISE ───────────────────────────────────────────────────── */}
        {activeTab === 'month' && (
          <div>
            {/* Month & Year dropdowns */}
            <div className="bg-white rounded-2xl shadow-md p-4 mb-5 flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#602060]" />
                <p className="text-[#1C1B35] text-sm" style={{ fontWeight: 600 }}>Select Period</p>
              </div>
              <div className="flex items-center gap-2 ml-auto">
                {/* Month dropdown */}
                <select
                  value={selMonth}
                  onChange={e => setSelMonth(Number(e.target.value))}
                  className="px-3 py-2 rounded-xl border border-[#602060]/20 text-[#1C1B35] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#602060]/30 cursor-pointer"
                  style={{ fontWeight: 500 }}
                >
                  {availableMonths.map(m => (
                    <option key={m} value={m}>{MONTH_NAMES[m]}</option>
                  ))}
                </select>
                {/* Year dropdown */}
                <select
                  value={selYear}
                  onChange={e => {
                    const y = Number(e.target.value);
                    setSelYear(y);
                    // Reset month to first available
                    setSelMonth(y === 2026 ? 0 : 6);
                  }}
                  className="px-3 py-2 rounded-xl border border-[#602060]/20 text-[#1C1B35] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#602060]/30 cursor-pointer"
                  style={{ fontWeight: 500 }}
                >
                  {availableYears.map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Header bar */}
            <div className="bg-[#1C1B35] rounded-2xl px-5 py-3 mb-4 flex items-center justify-between">
              <p className="text-white text-sm" style={{ fontWeight: 500 }}>Subject-wise Attendance</p>
              <span className="text-white/50 text-xs">{MONTH_NAMES[selMonth]} {selYear}</span>
            </div>

            {/* Subject cards grid */}
            {monthRows.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-gray-300">
                <BookOpen className="w-10 h-10 mb-3" />
                <p className="text-sm text-gray-400">No data for {MONTH_NAMES[selMonth]} {selYear}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {monthRows.map((row) => (
                  <SubjectCard key={row.subject} {...row} />
                ))}
              </div>
            )}

            {/* Legend */}
            <div className="mt-5 bg-white rounded-xl p-3 shadow-sm flex items-center gap-5 text-xs text-gray-400 flex-wrap">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-[#602060] inline-block" /> ≥85% Good Standing</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-amber-400 inline-block" /> 75–84% Average</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-red-400 inline-block" /> &lt;75% Low</span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
