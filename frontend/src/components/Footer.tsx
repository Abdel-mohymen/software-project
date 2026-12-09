import React from 'react';
import Link from 'next/link';
import { Compass } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-sand-dark bg-espresso text-sand">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-terracotta text-ivory">
              <Compass className="h-4 w-4" />
            </span>
            <span className="font-serif text-xl font-semibold text-ivory">
              Nomad<span className="text-ochre">Atlas</span>
            </span>
          </div>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-sand/75">
            Curated flights, boutique stays, multi-currency trip itineraries, and authentic travel journals crafted for thoughtful explorers.
          </p>
        </div>
        <div>
          <h4 className="font-serif text-sm font-semibold uppercase tracking-wider text-ochre">
            Explore
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-sand/80">
            <li><Link href="/flights" className="hover:text-ivory">Flight Search</Link></li>
            <li><Link href="/hotels" className="hover:text-ivory">Boutique Hotels</Link></li>
            <li><Link href="/itineraries/public" className="hover:text-ivory">Public Itineraries</Link></li>
            <li><Link href="/blog" className="hover:text-ivory">Travel Journal</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-serif text-sm font-semibold uppercase tracking-wider text-ochre">
            Platform
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-sand/80">
            <li><Link href="/bookings" className="hover:text-ivory">My Bookings</Link></li>
            <li><Link href="/itineraries" className="hover:text-ivory">Itinerary Planner</Link></li>
            <li><Link href="/profile" className="hover:text-ivory">Account &amp; Currency</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-sand/10 py-5 text-center text-xs text-sand/60">
        GIU Software Project I (Winter 2026) — Travel Planning &amp; Booking Platform
      </div>
    </footer>
  );
}
