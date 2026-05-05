import { Outlet } from 'react-router';
import { Navbar } from './Navbar';

export function Layout() {
  return (
    <div className="min-h-screen bg-[#f5f4fb]">
      <Navbar />
      <main className="pt-16">
        <Outlet />
      </main>
    </div>
  );
}
