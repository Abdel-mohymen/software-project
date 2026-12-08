import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { PenLine } from 'lucide-react';
import { serverFetchPublic } from '@/lib/server-api';

export const dynamic = 'force-dynamic'; // Section 9: Blog Listing / Search = Dynamic SSR

export const metadata: Metadata = {
  title: 'Travel Journal — NomadAtlas',
  description: 'Read authentic travel guides, stories, and tips sorted by community engagement.',
};

export default async function BlogListingPage({
  searchParams,
}: {
  searchParams: { search?: string; tag?: string };
}) {
  const qs = new URLSearchParams();
  if (searchParams.search) qs.set('search', searchParams.search);
  if (searchParams.tag) qs.set('tag', searchParams.tag);
  const res = await serverFetchPublic<{ data: any[] }>(`/api/posts?${qs.toString()}`);
  const posts = res?.data || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="badge-terracotta">Community Journal</span>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-espresso sm:text-4xl">
            Stories from the Road
          </h1>
        </div>
        <Link href="/blog/editor" className="btn-primary">
          <PenLine className="h-4 w-4" /> Write a Story
        </Link>
      </div>

      <form method="GET" className="mt-6 flex flex-wrap gap-3">
        <input
          name="search"
          defaultValue={searchParams.search || ''}
          className="input-field max-w-md"
          placeholder="Search stories by title, tag, or author..."
        />
        <button type="submit" className="btn-secondary">Search</button>
      </form>

      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {posts.length === 0 ? (
          <div className="card-editorial md:col-span-3 text-center text-sm text-warm-muted">
            No published stories found.
          </div>
        ) : (
          posts.map((post: any) => (
            <div key={post._id} className="card-editorial flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap gap-1.5">
                  {(post.tags || []).map((t: string) => (
                    <Link key={t} href={`/blog?tag=${encodeURIComponent(t)}`} className="badge-sand hover:bg-sand-dark">
                      #{t}
                    </Link>
                  ))}
                </div>
                <Link href={`/blog/${post._id}`}>
                  <h2 className="mt-3 font-serif text-xl font-semibold text-espresso hover:text-terracotta">
                    {post.title}
                  </h2>
                </Link>
                <p className="mt-2 line-clamp-3 text-sm text-warm-muted">{post.body}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-sand pt-3 text-xs text-warm-muted">
                <Link href={`/authors/${post.authorId?._id || post.authorId}`} className="font-medium text-olive hover:underline">
                  {post.authorId?.name || 'Author'}
                </Link>
                <span>{post.likesCount || 0} likes · {post.commentsCount || 0} comments</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
