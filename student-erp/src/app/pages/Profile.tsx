import { useNavigate } from 'react-router';
import { ArrowLeft, User, Phone, Mail, MapPin, BookOpen, Hash, Calendar } from 'lucide-react';

interface InfoItemProps {
  icon: React.ElementType;
  label: string;
  value: string;
}

function InfoItem({ icon: Icon, label, value }: InfoItemProps) {
  return (
    <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#f8f6fc] border border-[#602060]/6">
      <div className="w-7 h-7 rounded-lg bg-[#602060]/10 flex items-center justify-center flex-shrink-0 mt-0.5">
        <Icon className="w-3.5 h-3.5 text-[#602060]" />
      </div>
      <div>
        <p className="text-gray-400 text-xs">{label}</p>
        <p className="text-[#1C1B35] text-sm mt-0.5" style={{ fontWeight: 500 }}>{value}</p>
      </div>
    </div>
  );
}

export function Profile() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gradient-to-br from-[#f0eefa] via-[#f7f5fc] to-[#ede9f7] px-4 md:px-8 py-8">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate('/')}
            className="text-[#602060] hover:bg-[#602060]/10 p-2 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[#1C1B35]">Student Profile</h1>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-md overflow-hidden">
          {/* Banner */}
          <div className="h-32 relative" style={{ backgroundColor: '#1C1B35' }}>
            <div
              className="absolute top-0 right-0 w-48 h-32 opacity-10 rounded-bl-full"
              style={{ backgroundColor: '#602060' }}
            />
            <div
              className="absolute bottom-0 left-1/2 w-24 h-24 opacity-5 rounded-full"
              style={{ backgroundColor: '#602060' }}
            />
          </div>

          {/* Avatar & Name — fully below banner, no overlap */}
          <div className="px-6 pb-6 pt-5">
            <div className="flex items-center gap-4 mb-5">
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0"
                style={{ backgroundColor: '#602060' }}
              >
                <User className="text-white w-10 h-10" />
              </div>
              <div>
                <h2 className="text-[#1C1B35] text-xl" style={{ fontWeight: 700 }}>Arjun Kumar</h2>
                <p className="text-[#602060] text-sm mt-0.5" style={{ fontWeight: 500 }}>Student · VIDHYARDHI</p>
              </div>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InfoItem icon={BookOpen} label="Class / Section" value="Class 10 – Section A" />
              <InfoItem icon={Hash} label="Roll Number" value="15" />
              <InfoItem icon={Mail} label="Email" value="arjun.kumar@vidhyardhi.edu" />
              <InfoItem icon={Phone} label="Contact" value="+91 98765 43210" />
              <InfoItem icon={MapPin} label="Address" value="123, MG Road, Hyderabad" />
              <InfoItem icon={Calendar} label="Academic Year" value="2025 – 2026" />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
