'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Compass,
  Plane,
  Building2,
  Map,
  BookOpen,
  Bell,
  User,
  LogOut,
  Shield,
  Menu,
  X,
  Briefcase,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export function Navbar() {
  const pathname = usePathname();
  const { user, unreadNotifications, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '/flights', label: 'Flights', icon: Plane },
    { href: '/hotels', label: 'Hotels', icon: Building2 },
    { href: '/itineraries/public', label: 'Itineraries', icon: Map },
    { href: '/blog', label: 'Journal', icon: BookOpen },
  ];

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-sand-dark bg-ivory/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-terracotta text-ivory shadow-sm">
            <Compass className="h-5 w-5" />
          </span>
          <div>
            <span className="font-serif text-xl font-semibold tracking-tight text-espresso">
              Nomad<span className="text-terracotta">Atlas</span>
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  isActive(item.href)
                    ? 'bg-sand text-terracotta-dark'
                    : 'text-warm-muted hover:bg-sand/60 hover:text-espresso'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
          {user && (
            <>
              <Link
                href="/bookings"
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  isActive('/bookings')
                    ? 'bg-sand text-terracotta-dark'
                    : 'text-warm-muted hover:bg-sand/60 hover:text-espresso'
                }`}
              >
                <Briefcase className="h-4 w-4" />
                My Trips
              </Link>
              <Link
                href="/itineraries"
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  pathname === '/itineraries'
                    ? 'bg-sand text-terracotta-dark'
                    : 'text-warm-muted hover:bg-sand/60 hover:text-espresso'
                }`}
              >
                My Plans
              </Link>
            </>
          )}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {user ? (
            <>
              {user.role === 'admin' && (
                <Link href="/admin" className="badge-olive hover:bg-olive/20">
                  <Shield className="mr-1 h-3.5 w-3.5" />
                  Admin
                </Link>
              )}
              {user.role === 'airline_moderator' && (
                <Link href="/moderator/airline" className="badge-terracotta hover:bg-terracotta/20">
                  <Plane className="mr-1 h-3.5 w-3.5" />
                  Airline Panel
                </Link>
              )}
              {user.role === 'hotel_moderator' && (
                <Link href="/moderator/hotel" className="badge-terracotta hover:bg-terracotta/20">
                  <Building2 className="mr-1 h-3.5 w-3.5" />
                  Hotel Panel
                </Link>
              )}

              <Link
                href="/notifications"
                className="relative rounded-lg p-2 text-warm-muted hover:bg-sand hover:text-espresso"
                title="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-bold text-white">
                    {unreadNotifications}
                  </span>
                )}
              </Link>

              <Link
                href="/profile"
                className="flex items-center gap-2 rounded-lg border border-sand-dark bg-sand/50 px-3 py-1.5 text-sm font-medium text-espresso hover:bg-sand"
              >
                <User className="h-4 w-4 text-olive" />
                <span className="max-w-[110px] truncate">{user.name}</span>
              </Link>

              <button
                onClick={logout}
                className="rounded-lg p-2 text-warm-muted hover:bg-red-50 hover:text-red-700"
                title="Log out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-outline">
                Sign In
              </Link>
              <Link href="/register" className="btn-primary">
                Join Free
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg p-2 text-espresso md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-sand-dark bg-ivory px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-espresso hover:bg-sand"
              >
                {item.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link href="/bookings" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-espresso hover:bg-sand">
                  My Bookings
                </Link>
                <Link href="/itineraries" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-espresso hover:bg-sand">
                  My Itineraries
                </Link>
                <Link href="/profile" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-espresso hover:bg-sand">
                  Profile ({user.name})
                </Link>
                {user.role === 'admin' && (
                  <Link href="/admin" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-olive hover:bg-sand">
                    Admin Dashboard
                  </Link>
                )}
                {user.role === 'airline_moderator' && (
                  <Link href="/moderator/airline" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-terracotta hover:bg-sand">
                    Airline Moderator Panel
                  </Link>
                )}
                {user.role === 'hotel_moderator' && (
                  <Link href="/moderator/hotel" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-terracotta hover:bg-sand">
                    Hotel Moderator Panel
                  </Link>
                )}
                <button onClick={logout} className="mt-2 btn-danger w-full">
                  Sign Out
                </button>
              </>
            ) : (
              <div className="mt-2 flex gap-2">
                <Link href="/login" onClick={() => setMobileOpen(false)} className="btn-outline flex-1">
                  Sign In
                </Link>
                <Link href="/register" onClick={() => setMobileOpen(false)} className="btn-primary flex-1">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
