import { Link, Outlet } from 'react-router-dom';
import { Package } from 'lucide-react';
import { Navbar } from './Navbar';

export function AppShell() {
  return (
    <div className="flex min-h-screen flex-col bg-[#e2dedd] text-[#141516]">
      <Navbar />
      <main className="animate-fade-up mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Outlet />
      </main>
      <footer className="border-t border-[#141516]/14 bg-[#e2dedd]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-[#141516]/65 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-bold text-[#141516] uppercase">
            <Package className="h-4 w-4 text-[#0a0b0c]" />
            <span style={{ fontFamily: "'Exo 2', system-ui, sans-serif" }}>ParcelX Logistics</span>
          </div>
          <nav className="flex flex-wrap items-center justify-center gap-5 font-bold" aria-label="Footer navigation">
            <Link to="/track" className="text-[#141516]/80 hover:text-[#0a0b0c] hover:underline">
              Track Parcel
            </Link>
            <Link to="/login" className="text-[#141516]/80 hover:text-[#0a0b0c] hover:underline">
              Customer Sign In
            </Link>
            <Link to="/courier/login" className="text-[#141516]/80 hover:text-[#0a0b0c] hover:underline">
              Delivery Agent Portal
            </Link>
            <Link to="/admin/login" className="text-[#141516]/80 hover:text-[#0a0b0c] hover:underline">
              Admin Portal
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
