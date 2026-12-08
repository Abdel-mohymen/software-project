import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { serverFetchPublic } from '@/lib/server-api';

export const revalidate = 60; // Section 9: Public Author Page = ISR / Static Rendering

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const data = await serverFetchPublic<any>(`/api/authors/${params.id}`, 60);
  return {
    title: data?.author ? `${data.author.name} — NomadAtlas Author` : 'Author — NomadAtlas',
  };
}

export default async function AuthorProfilePage({ params }: { params: { id: string } }) {
  const data = await serverFetchPublic<any>(`/api/authors/${params.id}`, 60);

  if (!data?.author) {
    return <div className="mx-auto max-w-2xl px-4 py-16 text-center text-warm-muted">Author not found.</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="card-editorial">
        <span className="badge-olive">Public Author Profile · ISR</span>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-espresso">{data.author.name}</h1>
        <p className="mt-1 text-xs text-warm-muted">
          Joined {new Date(data.author.joinDate).toLocaleDateString()}
        </p>

        <h2 className="mt-8 font-serif text-xl font-semibold">
          Published Stories ({(data.publishedPosts || []).length})
        </h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          {(data.publishedPosts || []).map((p: any) => (
            <Link key={p._id} href={`/blog/${p._id}`} className="rounded-xl border border-sand-dark bg-ivory p-4 hover:border-terracotta/40">
              <h3 className="font-serif text-lg font-semibold text-espresso">{p.title}</h3>
              <p className="mt-1 text-xs text-warm-muted">{p.likesCount || 0} likes · {p.commentsCount || 0} comments</p>
            </Link>
          ))}
        </div>

        <h2 className="mt-8 font-serif text-xl font-semibold">
          Public Itineraries ({(data.publicItineraries || []).length})
        </h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          {(data.publicItineraries || []).map((i: any) => (
            <Link key={i._id} href={`/itineraries/public/${i._id}`} className="rounded-xl border border-sand-dark bg-ivory p-4 hover:border-olive/40">
              <h3 className="font-serif text-lg font-semibold text-espresso">{i.title}</h3>
              <p className="mt-1 text-xs text-warm-muted">{(i.days || []).length} day(s) · {(i.countries || []).join(', ')}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
