import { useNavigate } from 'react-router';
import { Calendar, ClipboardList, ChevronRight } from 'lucide-react';

const mainCards = [
  {
    id: 'attendance',
    title: 'Attendance',
    description: 'Track your class attendance period-wise, date-wise & monthly',
    icon: Calendar,
    path: '/attendance',
    accent: '#602060',
  },
  {
    id: 'assessments',
    title: 'Assessments',
    description: 'View your marks and grades for FA1, FA2 & SA1',
    icon: ClipboardList,
    path: '/assessments',
    accent: '#1C1B35',
  },
];

export function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gradient-to-br from-[#f0eefa] via-[#f7f5fc] to-[#ede9f7] px-4 md:px-8 py-10">
      <div className="max-w-3xl mx-auto">

        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-[#1C1B35]">Welcome back, Arjun! 👋</h1>
          <p className="text-gray-500 text-sm mt-1">Class 10-A &nbsp;·&nbsp; Roll No: 15 &nbsp;·&nbsp; Academic Year 2025–26</p>
        </div>

        {/* Main Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {mainCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                onClick={() => navigate(card.path)}
                className="bg-white rounded-2xl shadow-md p-6 flex flex-col text-left cursor-pointer
                           border-2 border-transparent hover:border-[#602060]/40 hover:shadow-xl
                           transition-all duration-200 group w-full"
              >
                {/* Top row */}
                <div className="flex items-start justify-between mb-4">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform"
                    style={{ backgroundColor: card.accent }}
                  >
                    <Icon className="text-white w-6 h-6" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-[#602060] group-hover:translate-x-1 transition-all mt-1" />
                </div>

                <h2 className="text-[#1C1B35] text-base mb-1">{card.title}</h2>
                <p className="text-gray-400 text-xs leading-relaxed">{card.description}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}