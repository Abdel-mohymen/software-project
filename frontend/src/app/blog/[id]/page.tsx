import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { serverFetchPublic } from '@/lib/server-api';
import { PostInteractions } from './PostInteractions';

export const revalidate = 60; // Section 9: Published Blog Post = ISR / Static Rendering

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const post = await serverFetchPublic<any>(`/api/posts/${params.id}`, 60);
  return {
    title: post ? `${post.title} — NomadAtlas Journal` : 'Story — NomadAtlas',
    description: post ? String(post.body || '').slice(0, 150) : 'Travel journal story.',
  };
}

export default async function BlogPostDetailPage({ params }: { params: { id: string } }) {
  const post = await serverFetchPublic<any>(`/api/posts/${params.id}`, 60);

  if (!post) {
    return <div className="mx-auto max-w-2xl px-4 py-16 text-center text-warm-muted">Story not found.</div>;
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="card-editorial">
        <div className="flex flex-wrap gap-2">
          {(post.tags || []).map((t: string) => (
            <span key={t} className="badge-sand">#{t}</span>
          ))}
        </div>
        <h1 className="mt-4 font-serif text-3xl font-semibold leading-tight text-espresso sm:text-4xl">
          {post.title}
        </h1>
        <p className="mt-3 text-xs text-warm-muted">
          By{' '}
          <Link href={`/authors/${post.authorId?._id || post.authorId}`} className="font-semibold text-olive hover:underline">
            {post.authorId?.name || 'Traveler'}
          </Link>{' '}
          · {new Date(post.createdAt).toLocaleDateString()}
        </p>

        <div className="mt-6 whitespace-pre-line text-base leading-relaxed text-espresso/90">
          {post.body}
        </div>

        {/* Section 9: Likes and Comments = Client Component */}
        <PostInteractions
          postId={post._id}
          initialLikes={post.likesCount || 0}
          initialComments={post.comments || []}
        />
      </div>
    </article>
  );
}
