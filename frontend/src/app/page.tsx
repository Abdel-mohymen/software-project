import React from 'react';
import Link from 'next/link';
import { Plane, Building2, Map, BookOpen, ArrowRight, ShieldCheck, Globe } from 'lucide-react';
import { serverFetchPublic } from '@/lib/server-api';

export const revalidate = 60; // ISR for public landing page

export default async function HomePage() {
  const [postsData, itinerariesData] = await Promise.all([
    serverFetchPublic<{ data: any[] }>('/api/posts?limit=3', 60),
    serverFetchPublic<{ data: any[] }>('/api/itineraries/public/search?limit=3', 60),
  ]);

  const featuredPosts = postsData?.data || [];
  const featuredItineraries = itinerariesData?.data || [];

  return (
    <div>
      {/* Editorial Hero */}
      <section className="relative overflow-hidden border-b border-sand-dark bg-gradient-to-br from-sand via-ivory to-sand/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="badge-terracotta mb-4">
                Winter 2026 Travel Edition
              </span>
              <h1 className="font-serif text-4xl font-semibold leading-tight text-espresso sm:text-5xl lg:text-6xl">
                Plan every mile with{' '}
                <span className="italic text-terracotta">clarity</span>, book with
                confidence.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-warm-muted sm:text-lg">
                Compare one-way and round-trip flights across time zones, lock multi-room
                hotel stays atomically, convert trip budgets live with FXRatesAPI, and
                explore community journals.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/flights" className="btn-primary">
                  <Plane className="h-4 w-4" />
                  Search Flights
                </Link>
                <Link href="/hotels" className="btn-secondary">
                  <Building2 className="h-4 w-4" />
                  Find Hotels
                </Link>
                <Link href="/itineraries/public" className="btn-outline">
                  <Map className="h-4 w-4" />
                  Browse Itineraries
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="card-editorial border-terracotta/20 bg-espresso text-ivory">
                <p className="text-xs font-semibold uppercase tracking-widest text-ochre">
                  Why NomadAtlas
                </p>
                <div className="mt-5 space-y-5">
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-terracotta/20 text-ochre">
                      <ShieldCheck className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-serif text-base font-medium text-ivory">
                        10-Minute Atomic Inventory Holds
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-sand/75">
                        Seats and hotel rooms are locked concurrency-safely while you review
                        provider policies and complete Stripe checkout.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-olive/40 text-ochre">
                      <Globe className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-serif text-base font-medium text-ivory">
                        Live Multi-Currency Trip Budgets
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-sand/75">
                        Group consecutive city stays automatically and convert food, lodging,
                        and transport costs into your preferred currency.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ochre/20 text-ochre">
                      <BookOpen className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-serif text-base font-medium text-ivory">
                        Clonable Public Itineraries &amp; Journal
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-sand/75">
                        Discover proven routes from real travelers and clone any public
                        itinerary into your private planner with one click.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Public Itineraries */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-olive">
              Community Routes
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-espresso">
              Featured Public Itineraries
            </h2>
          </div>
          <Link
            href="/itineraries/public"
            className="inline-flex items-center gap-1 text-sm font-medium text-terracotta hover:underline"
          >
            Explore all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {featuredItineraries.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-sand-dark bg-sand/40 p-8 text-center text-sm text-warm-muted">
            No public itineraries published yet. Create your first itinerary and set visibility to Public!
          </div>
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {featuredItineraries.map((itn: any) => (
              <Link
                key={itn._id}
                href={`/itineraries/public/${itn._id}`}
                className="card-editorial group transition hover:-translate-y-0.5 hover:border-terracotta/40"
              >
                <div className="flex items-center justify-between text-xs text-warm-muted">
                  <span className="badge-olive">{(itn.days || []).length} Days</span>
                  <span>{(itn.countries || []).join(' · ')}</span>
                </div>
                <h3 className="mt-3 font-serif text-xl font-semibold text-espresso group-hover:text-terracotta">
                  {itn.title}
                </h3>
                <p className="mt-2 text-xs text-warm-muted">
                  Starts {itn.startDate} · By {itn.ownerId?.name || 'Traveler'}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Latest Journal Stories */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
              Travel Journal
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-espresso">
              Latest Dispatches
            </h2>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1 text-sm font-medium text-terracotta hover:underline"
          >
            Read all stories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {featuredPosts.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-sand-dark bg-sand/40 p-8 text-center text-sm text-warm-muted">
            No published stories yet. Start writing in the Travel Journal!
          </div>
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {featuredPosts.map((post: any) => (
              <Link
                key={post._id}
                href={`/blog/${post._id}`}
                className="card-editorial group flex flex-col justify-between transition hover:-translate-y-0.5 hover:border-olive/40"
              >
                <div>
                  <div className="flex flex-wrap gap-1.5">
                    {(post.tags || []).slice(0, 3).map((tag: string) => (
                      <span key={tag} className="badge-sand">
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <h3 className="mt-3 font-serif text-xl font-semibold text-espresso group-hover:text-olive">
                    {post.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm text-warm-muted">
                    {post.body}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-sand pt-3 text-xs text-warm-muted">
                  <span>By {post.authorId?.name || 'Author'}</span>
                  <span>{post.likesCount || 0} likes · {post.commentsCount || 0} comments</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
