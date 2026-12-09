import React from 'react';
import { redirect } from 'next/navigation';
import { serverFetchAuth } from '@/lib/server-api';
import { BlogEditorClient } from './BlogEditorClient';

export const dynamic = 'force-dynamic'; // Section 9: Blog Editor / Drafts = Dynamic SSR + Client Components

export default async function BlogEditorPage() {
  const me = await serverFetchAuth<any>('/api/auth/me');
  if (!me) {
    redirect('/login?next=/blog/editor');
  }

  const myPosts = (await serverFetchAuth<any[]>('/api/posts/mine')) || [];
  return <BlogEditorClient initialPosts={Array.isArray(myPosts) ? myPosts : []} />;
}
