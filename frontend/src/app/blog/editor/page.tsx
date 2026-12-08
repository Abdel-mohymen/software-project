import React from 'react';
import { serverFetchAuth } from '@/lib/server-api';
import { BlogEditorClient } from './BlogEditorClient';

export const dynamic = 'force-dynamic'; // Section 9: Blog Editor / Drafts = Dynamic SSR + Client Components

export default async function BlogEditorPage() {
  const myPosts = (await serverFetchAuth<any[]>('/api/posts/mine')) || [];
  return <BlogEditorClient initialPosts={Array.isArray(myPosts) ? myPosts : []} />;
}
