import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Package, Plus, ShieldCheck, Truck, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLE_BADGE_CLASSES, ROLE_LABEL } from '../../lib/constants';
import { classNames } from '../../lib/formatters';
import { Badge } from '../ui/Surface';

interface NavItem {
  to: string;
  label: string;
  icon?: typeof Package;
}

export function Navbar() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: NavItem[] = session?.role === 'CUSTOMER'
    ? [{ to: '/track', label: 'Track Parcel' }]
    : [];

  if (!session) {
    navItems.push(
      { to: '/courier/login', label: 'Courier Portal', icon: Truck },
      { to: '/admin/login', label: 'Admin Portal', icon: ShieldCheck },
    );
  } else if (session.role === 'CUSTOMER') {
    navItems.push(
      { to: '/dashboard', label: 'My Parcels', icon: Package },
      { to: '/parcels/new', label: 'Book Parcel', icon: Plus },
    );
  } else if (session?.role === 'COURIER') {
    navItems.push({ to: '/courier', label: 'Agent Queue', icon: Truck });
  } else if (session?.role === 'ADMIN') {
    navItems.push({ to: '/admin', label: 'Admin Console', icon: ShieldCheck });
  }

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0a0b0c]/95 text-[#F7F5EF] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 text-[#F7F5EF]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F7F5EF] text-[#0a0b0c]">
            <Package className="h-4 w-4" />
          </span>
          <span
            className="text-lg font-extrabold tracking-tight uppercase"
            style={{ fontFamily: "'Exo 2', system-ui, sans-serif" }}
          >
            Parcel<span className="text-[#8f8b8a]">X</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                classNames(
                  'rounded-full px-3.5 py-1.5 text-xs font-bold tracking-[0.04em] uppercase transition-colors',
                  isActive
                    ? 'bg-[#F7F5EF] text-[#0a0b0c]'
                    : 'text-[#F7F5EF]/75 hover:bg-white/10 hover:text-[#F7F5EF]',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {session ? (
            <>
              <div className="flex items-center gap-2 text-right">
                <span className="max-w-[180px] truncate text-xs font-medium text-[#F7F5EF]/80">
                  {session.email}
                </span>
                <Badge className={ROLE_BADGE_CLASSES[session.role]}>
                  {ROLE_LABEL[session.role]}
                </Badge>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 px-3.5 text-xs font-bold text-[#F7F5EF] transition hover:bg-white/10"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex h-8 items-center rounded-full px-3.5 text-xs font-bold text-[#F7F5EF]/85 transition hover:bg-white/10 hover:text-[#F7F5EF]"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="inline-flex h-8 items-center rounded-full bg-[#F7F5EF] px-4 text-xs font-bold text-[#0a0b0c] transition hover:bg-white"
              >
                Create Account
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#F7F5EF]/80 hover:bg-white/10 md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="border-t border-white/10 bg-[#0a0b0c] px-4 pt-3 pb-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  classNames(
                    'rounded-full px-4 py-2.5 text-xs font-bold tracking-[0.04em] uppercase',
                    isActive
                      ? 'bg-[#F7F5EF] text-[#0a0b0c]'
                      : 'text-[#F7F5EF]/80 hover:bg-white/10',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 border-t border-white/10 pt-4">
            {session ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-medium text-[#F7F5EF]/80">
                    {session.email}
                  </span>
                  <Badge className={ROLE_BADGE_CLASSES[session.role]}>
                    {ROLE_LABEL[session.role]}
                  </Badge>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/20 text-xs font-bold text-[#F7F5EF] hover:bg-white/10"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-10 w-full items-center justify-center rounded-full border border-white/20 text-xs font-bold text-[#F7F5EF]"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-10 w-full items-center justify-center rounded-full bg-[#F7F5EF] text-xs font-bold text-[#0a0b0c]"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
