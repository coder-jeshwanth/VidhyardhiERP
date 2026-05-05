import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { GraduationCap, UserCircle, ChevronDown, LogOut, User } from 'lucide-react';

export function Navbar() {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav
      style={{ backgroundColor: '#1C1B35' }}
      className="fixed top-0 left-0 right-0 z-50 h-16 flex items-center justify-between px-6 shadow-lg"
    >
      {/* Logo */}
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2.5 group"
      >
        <div className="w-8 h-8 rounded-lg bg-[#602060] flex items-center justify-center">
          <GraduationCap className="text-white w-5 h-5" />
        </div>
        <span
          className="text-white font-bold text-xl tracking-widest"
          style={{ letterSpacing: '0.15em' }}
        >
          VIDHYARDHI
        </span>
      </button>

      {/* Right: Profile */}
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center gap-2 text-white/80 hover:text-white transition-colors py-2 px-2 rounded-lg hover:bg-white/10"
        >
          <div className="w-8 h-8 rounded-full bg-[#602060] flex items-center justify-center">
            <UserCircle className="w-5 h-5 text-white" />
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-sm text-white leading-none">Arjun Kumar</p>
            <p className="text-xs text-white/50 mt-0.5 leading-none">Class 10-A</p>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-white/60 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {dropdownOpen && (
          <div className="absolute right-0 top-12 bg-white rounded-xl shadow-2xl border border-gray-100 w-52 z-50 overflow-hidden">
            <div className="px-4 py-3 bg-[#1C1B35]/5 border-b border-gray-100">
              <p className="text-[#1C1B35] text-sm" style={{ fontWeight: 600 }}>Arjun Kumar</p>
              <p className="text-gray-400 text-xs mt-0.5">Class 10-A · Roll No: 15</p>
            </div>
            <button
              onClick={() => { navigate('/profile'); setDropdownOpen(false); }}
              className="w-full text-left px-4 py-3 text-sm text-[#1C1B35] hover:bg-[#602060]/8 hover:text-[#602060] transition-colors flex items-center gap-2.5"
            >
              <User className="w-4 h-4" />
              View Profile
            </button>
            <button
              onClick={() => setDropdownOpen(false)}
              className="w-full text-left px-4 py-3 text-sm text-gray-400 hover:bg-gray-50 transition-colors flex items-center gap-2.5 rounded-b-xl"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
