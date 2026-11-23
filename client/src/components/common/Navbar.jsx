import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  GitFork,
  Bell,
  User as UserIcon,
  LogOut,
  Menu,
  X,
  Users,
  Search,
  LayoutDashboard,
  Shield,
} from 'lucide-react';

export const Navbar = () => {
  const { user, isAuthenticated, logout, unreadNotifications } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
    setUserDropdownOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/90 backdrop-blur-md border-b border-[#EBE2D1]/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-forest-900 text-gold-400 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform duration-300">
              <GitFork className="w-5 h-5 rotate-180" />
            </div>
            <div className="flex flex-col">
              <span className="font-serif font-bold text-2xl tracking-tight text-forest-900">
                Digital Family
              </span>
              <span className="text-[10px] tracking-widest uppercase font-medium text-forest-600 -mt-1">
                Generations Connected
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          {isAuthenticated ? (
            <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
              <Link
                to="/dashboard"
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  isActive('/dashboard')
                    ? 'bg-forest-900 text-white shadow-sm'
                    : 'text-forest-800 hover:bg-forest-100/60'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Link>
              <Link
                to="/tree"
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  isActive('/tree')
                    ? 'bg-forest-900 text-white shadow-sm'
                    : 'text-forest-800 hover:bg-forest-100/60'
                }`}
              >
                <GitFork className="w-4 h-4" />
                Family Tree
              </Link>
              <Link
                to="/requests"
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  isActive('/requests')
                    ? 'bg-forest-900 text-white shadow-sm'
                    : 'text-forest-800 hover:bg-forest-100/60'
                }`}
              >
                <Users className="w-4 h-4" />
                Connections
              </Link>
              <Link
                to="/search"
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  isActive('/search')
                    ? 'bg-forest-900 text-white shadow-sm'
                    : 'text-forest-800 hover:bg-forest-100/60'
                }`}
              >
                <Search className="w-4 h-4" />
                Find Relatives
              </Link>
            </nav>
          ) : (
            <nav className="hidden md:flex items-center space-x-8">
              <Link to="/" className="text-forest-800 hover:text-forest-950 font-medium text-sm transition-colors">
                Home
              </Link>
              <a href="#about" className="text-forest-800 hover:text-forest-950 font-medium text-sm transition-colors">
                About
              </a>
              <a href="#how-it-works" className="text-forest-800 hover:text-forest-950 font-medium text-sm transition-colors">
                How It Works
              </a>
              <a href="#roadmap" className="text-forest-800 hover:text-forest-950 font-medium text-sm transition-colors">
                Our Roadmap
              </a>
            </nav>
          )}

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                {/* Notification Bell */}
                <Link
                  to="/notifications"
                  className="relative p-2.5 rounded-full text-forest-800 hover:bg-forest-100/80 transition-colors"
                  title="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadNotifications > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-amber-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                      {unreadNotifications}
                    </span>
                  )}
                </Link>

                {/* User Menu Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center space-x-2.5 p-1.5 pl-2 pr-3 rounded-full border border-[#DDD0B8] hover:border-forest-700 bg-white shadow-sm transition-all"
                  >
                    {user?.profile?.profilePhoto ? (
                      <img
                        src={user.profile.profilePhoto}
                        alt={user.fullName}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-forest-800 text-white flex items-center justify-center text-xs font-semibold">
                        {user?.fullName?.charAt(0) || 'U'}
                      </div>
                    )}
                    <span className="text-sm font-semibold text-forest-950 max-w-[120px] truncate">
                      {user?.fullName?.split(' ')[0]}
                    </span>
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white shadow-xl border border-cream-300 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                      <div className="px-4 py-2.5 border-b border-cream-200">
                        <p className="text-sm font-semibold text-forest-950">{user?.fullName}</p>
                        <p className="text-xs text-forest-600 truncate">{user?.email}</p>
                      </div>
                      <Link
                        to="/profile"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-forest-800 hover:bg-forest-50 transition-colors"
                      >
                        <UserIcon className="w-4 h-4 text-forest-600" />
                        Profile Settings
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-700 hover:bg-red-50 transition-colors text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        Log Out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-forest-900 hover:text-forest-700 transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/signup"
                  className="px-5 py-2.5 rounded-xl bg-forest-900 text-white text-sm font-semibold shadow-md hover:bg-forest-800 hover:shadow-lg transition-all duration-200"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center space-x-2">
            {isAuthenticated && (
              <Link to="/notifications" className="p-2 relative text-forest-900">
                <Bell className="w-5 h-5" />
                {unreadNotifications > 0 && (
                  <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-amber-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {unreadNotifications}
                  </span>
                )}
              </Link>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-forest-900 hover:bg-forest-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-cream-300 bg-white px-4 pt-3 pb-6 space-y-2 shadow-lg animate-in slide-in-from-top-4">
          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-forest-900 hover:bg-forest-50"
              >
                Dashboard
              </Link>
              <Link
                to="/tree"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-forest-900 hover:bg-forest-50"
              >
                Family Tree
              </Link>
              <Link
                to="/requests"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-forest-900 hover:bg-forest-50"
              >
                Connection Requests
              </Link>
              <Link
                to="/search"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-forest-900 hover:bg-forest-50"
              >
                Find Relatives
              </Link>
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-forest-900 hover:bg-forest-50"
              >
                Profile Settings
              </Link>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-base font-medium text-red-700 hover:bg-red-50"
              >
                Log Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-forest-900"
              >
                Home
              </Link>
              <a
                href="#about"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-forest-900"
              >
                About
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-forest-900"
              >
                How It Works
              </a>
              <a
                href="#roadmap"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-forest-900"
              >
                Roadmap
              </a>
              <div className="pt-4 border-t border-cream-200 flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl border border-forest-900 text-forest-900 font-semibold"
                >
                  Log In
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl bg-forest-900 text-white font-semibold"
                >
                  Get Started
                </Link>
              </div>
            </>
          )}
        </div>
      )}
    </header>
  );
};
