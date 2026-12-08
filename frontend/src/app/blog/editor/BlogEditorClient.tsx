'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PenLine, Trash2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';

export function BlogEditorClient({ initialPosts }: { initialPosts: any[] }) {
  const [posts, setPosts] = useState(initialPosts);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tagsText, setTagsText] = useState('egypt, cairo');
  const [status, setStatus] = useState<'Draft' | 'Published'>('Published');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      const tags = tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const created = await apiFetch('/api/posts', {
        method: 'POST',
        body: JSON.stringify({ title, body, status, tags }),
      });
      setPosts((prev) => [created, ...prev]);
      setTitle('');
      setBody('');
      setMsg(`Story saved as ${status}!`);
    } catch (e: any) {
      setErr(e.message || 'Sign in to publish stories.');
    }
  };

  const deletePost = async (id: string) => {
    await apiFetch(`/api/posts/${id}`, { method: 'DELETE' });
    setPosts((prev) => prev.filter((p) => p._id !== id));
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="flex items-center gap-2 font-serif text-3xl font-semibold text-espresso">
        <PenLine className="h-6 w-6 text-terracotta" /> Journal Editor &amp; Drafts
      </h1>

      {err && <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{err}</div>}
      {msg && <div className="mt-4 rounded-xl bg-olive/10 p-3 text-sm text-olive-dark">{msg}</div>}

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="card-editorial space-y-4 lg:col-span-7">
          <input required className="input-field" placeholder="Story headline" value={title} onChange={(e) => setTitle(e.target.value)} />
          <textarea required rows={7} className="input-field" placeholder="Write your travel dispatch..." value={body} onChange={(e) => setBody(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <input className="input-field" placeholder="Tags (comma-separated, max 5)" value={tagsText} onChange={(e) => setTagsText(e.target.value)} />
            <select className="input-field" value={status} onChange={(e) => setStatus(e.target.value as any)}>
              <option value="Draft">Save as Draft</option>
              <option value="Published">Publish Immediately</option>
            </select>
          </div>
          <button type="submit" className="btn-primary">Save Story</button>
        </form>

        <div className="card-editorial space-y-3 lg:col-span-5">
          <h2 className="font-serif text-xl font-semibold">My Stories ({posts.length})</h2>
          {posts.map((p) => (
            <div key={p._id} className="flex items-center justify-between rounded-xl bg-sand/60 p-3 text-sm">
              <div>
                <Link href={`/blog/${p._id}`} className="font-semibold text-espresso hover:text-terracotta">
                  {p.title}
                </Link>
                <div className="text-xs text-warm-muted">
                  {p.status} · {p.likesCount || 0} likes
                </div>
              </div>
              <button onClick={() => deletePost(p._id)} className="text-red-700 hover:bg-red-50 p-1 rounded">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
