import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, TrendingUp, Award, Zap } from 'lucide-react';

type AssessmentType = 'fa1' | 'fa2' | 'sa1';

interface SubjectMark {
  name: string;
  obtained: number;
  total: number;
  grade: string;
}

interface AssessmentData {
  title: string;
  subtitle: string;
  isRecent?: boolean;
  subjects: SubjectMark[];
}

const assessmentData: Record<AssessmentType, AssessmentData> = {
  fa1: {
    title: 'Formative Assessment 1',
    subtitle: 'Conducted: January 2026',
    subjects: [
      { name: 'Mathematics', obtained: 18, total: 20, grade: 'A+' },
      { name: 'Physics', obtained: 16, total: 20, grade: 'A' },
      { name: 'Chemistry', obtained: 15, total: 20, grade: 'A' },
      { name: 'English', obtained: 19, total: 20, grade: 'A+' },
      { name: 'Biology', obtained: 14, total: 20, grade: 'B+' },
      { name: 'Computer Science', obtained: 20, total: 20, grade: 'A+' },
      { name: 'Hindi', obtained: 17, total: 20, grade: 'A' },
    ],
  },
  fa2: {
    title: 'Formative Assessment 2',
    subtitle: 'Conducted: February 2026',
    subjects: [
      { name: 'Mathematics', obtained: 17, total: 20, grade: 'A' },
      { name: 'Physics', obtained: 18, total: 20, grade: 'A+' },
      { name: 'Chemistry', obtained: 16, total: 20, grade: 'A' },
      { name: 'English', obtained: 20, total: 20, grade: 'A+' },
      { name: 'Biology', obtained: 15, total: 20, grade: 'A' },
      { name: 'Computer Science', obtained: 19, total: 20, grade: 'A+' },
      { name: 'Hindi', obtained: 16, total: 20, grade: 'A' },
    ],
  },
  sa1: {
    title: 'Summative Assessment 1',
    subtitle: 'Conducted: March 2026',
    isRecent: true,
    subjects: [
      { name: 'Mathematics', obtained: 88, total: 100, grade: 'A' },
      { name: 'Physics', obtained: 76, total: 100, grade: 'B+' },
      { name: 'Chemistry', obtained: 82, total: 100, grade: 'A' },
      { name: 'English', obtained: 91, total: 100, grade: 'A+' },
      { name: 'Biology', obtained: 78, total: 100, grade: 'B+' },
      { name: 'Computer Science', obtained: 95, total: 100, grade: 'A+' },
      { name: 'Hindi', obtained: 85, total: 100, grade: 'A' },
    ],
  },
};

const gradeStyle: Record<string, { bg: string; text: string }> = {
  'A+': { bg: '#dcfce7', text: '#15803d' },
  'A':  { bg: '#f3e8ff', text: '#7e22ce' },
  'B+': { bg: '#dbeafe', text: '#1d4ed8' },
  'B':  { bg: '#fef9c3', text: '#a16207' },
};

function getBarColor(pct: number) {
  if (pct >= 85) return '#602060';
  if (pct >= 70) return '#8b5cf6';
  return '#f59e0b';
}

export function Assessments() {
  const navigate = useNavigate();
  const [active, setActive] = useState<AssessmentType>('sa1');
  const data = assessmentData[active];

  const totalObtained = data.subjects.reduce((s, sub) => s + sub.obtained, 0);
  const totalMax = data.subjects.reduce((s, sub) => s + sub.total, 0);
  const overallPct = Math.round((totalObtained / totalMax) * 100);

  const assessmentTypes: { id: AssessmentType; shortLabel: string; label: string; type: string }[] = [
    { id: 'fa1', shortLabel: 'FA 1', label: 'Formative Assessment 1', type: 'Formative' },
    { id: 'fa2', shortLabel: 'FA 2', label: 'Formative Assessment 2', type: 'Formative' },
    { id: 'sa1', shortLabel: 'SA 1', label: 'Summative Assessment 1', type: 'Summative' },
  ];

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gradient-to-br from-[#f0eefa] via-[#f7f5fc] to-[#ede9f7] px-4 md:px-8 py-8">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate('/')}
            className="text-[#602060] hover:bg-[#602060]/10 p-2 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-[#1C1B35]">Assessments</h1>
            <p className="text-gray-400 text-xs">Academic Year 2025–26 · Class 10-A</p>
          </div>
        </div>

        {/* Assessment Selector */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {assessmentTypes.map((t) => (
            <button
              key={t.id}
              onClick={() => setActive(t.id)}
              className={`py-4 px-3 rounded-2xl text-center transition-all border-2 ${
                active === t.id
                  ? 'bg-[#602060] border-[#602060] text-white shadow-lg'
                  : 'bg-white border-gray-100 text-gray-500 hover:border-[#602060]/40 hover:text-[#602060] shadow-sm'
              }`}
            >
              <p className="text-base" style={{ fontWeight: 700 }}>{t.shortLabel}</p>
              <p className="text-xs mt-0.5 opacity-70">{t.type}</p>
              {t.id === 'sa1' && active !== 'sa1' && (
                <span className="inline-block mt-1.5 w-1.5 h-1.5 bg-[#602060] rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* Summary Banner */}
        <div className="bg-white rounded-2xl shadow-md p-5 mb-5">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#602060] flex items-center justify-center flex-shrink-0">
                <Award className="text-white w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-[#1C1B35] text-sm" style={{ fontWeight: 600 }}>{data.title}</p>
                  {data.isRecent && (
                    <span className="flex items-center gap-1 text-xs bg-[#602060]/10 text-[#602060] px-2 py-0.5 rounded-full" style={{ fontWeight: 500 }}>
                      <Zap className="w-3 h-3" /> Recently Updated
                    </span>
                  )}
                </div>
                <p className="text-gray-400 text-xs mt-0.5">{data.subtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-[#1C1B35] text-xl" style={{ fontWeight: 700 }}>
                  {totalObtained}
                  <span className="text-gray-300 text-sm mx-1">/</span>
                  <span className="text-gray-400 text-sm">{totalMax}</span>
                </p>
                <p className="text-gray-400 text-xs">Total Score</p>
              </div>
              <div className="w-14 h-14 rounded-full border-4 border-[#602060]/20 flex items-center justify-center relative">
                <TrendingUp className="text-[#602060] w-4 h-4" />
                <div className="absolute -bottom-1 -right-1 bg-[#602060] text-white text-xs rounded-full px-1.5 py-0.5" style={{ fontWeight: 700 }}>
                  {overallPct}%
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Subject Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {data.subjects.map((sub, idx) => {
            const pct = Math.round((sub.obtained / sub.total) * 100);
            const gs = gradeStyle[sub.grade] || { bg: '#f3f4f6', text: '#374151' };
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl shadow-sm p-4 border border-gray-50 hover:shadow-md hover:border-[#602060]/20 transition-all group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-[#1C1B35] text-sm" style={{ fontWeight: 600 }}>{sub.name}</p>
                    <p className="text-gray-400 text-xs mt-0.5">
                      {sub.obtained} / {sub.total} marks
                    </p>
                  </div>
                  <span
                    className="text-xs px-2.5 py-1 rounded-full"
                    style={{ backgroundColor: gs.bg, color: gs.text, fontWeight: 700 }}
                  >
                    {sub.grade}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-gray-100 rounded-full h-2 mb-1.5">
                  <div
                    className="h-2 rounded-full transition-all duration-500"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: getBarColor(pct),
                    }}
                  />
                </div>
                <p
                  className="text-right text-xs"
                  style={{ color: getBarColor(pct), fontWeight: 600 }}
                >
                  {pct}%
                </p>
              </div>
            );
          })}
        </div>

        {/* Grade Legend */}
        <div className="mt-5 bg-white rounded-2xl shadow-sm p-4 flex items-center gap-4 flex-wrap">
          <p className="text-gray-400 text-xs">Grade Scale:</p>
          {Object.entries(gradeStyle).map(([g, s]) => (
            <span
              key={g}
              className="text-xs px-2.5 py-1 rounded-full"
              style={{ backgroundColor: s.bg, color: s.text, fontWeight: 600 }}
            >
              {g}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
