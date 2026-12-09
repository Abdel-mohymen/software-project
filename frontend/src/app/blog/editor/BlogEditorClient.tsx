'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PenLine, Trash2, ImagePlus } from 'lucide-react';
import { API_BASE, apiFetch } from '@/lib/api';

export function BlogEditorClient({ initialPosts }: { initialPosts: any[] }) {
  const [posts, setPosts] = useState(initialPosts);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tagsText, setTagsText] = useState('egypt, cairo');
  const [status, setStatus] = useState<'Draft' | 'Published'>('Published');
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const uploadImageForPost = async (postId: string, file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    const updated = await apiFetch<any>(`/api/posts/${postId}/images`, {
      method: 'POST',
      body: fd,
    });
    setPosts((prev) => prev.map((p) => (p._id === postId ? updated : p)));
    return updated;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      const tags = tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      let created = await apiFetch<any>('/api/posts', {
        method: 'POST',
        body: JSON.stringify({ title, body, status, tags }),
      });
      if (coverFile && created?._id) {
        created = await uploadImageForPost(created._id, coverFile);
      }
      setPosts((prev) => [created, ...prev.filter((p) => p._id !== created._id)]);
      setTitle('');
      setBody('');
      setCoverFile(null);
      setMsg(`Story saved as ${status}${coverFile ? ' with image uploaded' : ''}!`);
    } catch (e: any) {
      setErr(e.message || 'Sign in to publish stories.');
    }
  };

  const handleExistingUpload = async (postId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr('');
    setMsg('');
    setUploadingId(postId);
    try {
      await uploadImageForPost(postId, file);
      setMsg('Image uploaded to story (BLG-10, GEN-08).');
    } catch (ex: any) {
      setErr(ex.message);
    } finally {
      setUploadingId(null);
      e.target.value = '';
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
          <div className="rounded-xl border border-dashed border-sand-dark bg-sand/40 p-3">
            <label className="flex items-center gap-2 text-xs font-semibold text-espresso">
              <ImagePlus className="h-4 w-4 text-terracotta" /> Optional Story Image (JPG/PNG, max 5MB · BLG-10)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png"
              className="mt-2 block w-full text-xs text-warm-muted"
              onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
            />
          </div>
          <button type="submit" className="btn-primary">Save Story</button>
        </form>

        <div className="card-editorial space-y-3 lg:col-span-5">
          <h2 className="font-serif text-xl font-semibold">My Stories ({posts.length})</h2>
          {posts.map((p) => (
            <div key={p._id} className="space-y-2 rounded-xl bg-sand/60 p-3 text-sm">
              <div className="flex items-center justify-between">
                <div>
                  <Link href={`/blog/${p._id}`} className="font-semibold text-espresso hover:text-terracotta">
                    {p.title}
                  </Link>
                  <div className="text-xs text-warm-muted">
                    {p.status} · {p.likesCount || 0} likes · {(p.images || []).length}/5 photos
                  </div>
                </div>
                <button onClick={() => deletePost(p._id)} className="rounded p-1 text-red-700 hover:bg-red-50">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {(p.images || []).length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {p.images.map((img: any) => (
                    <img
                      key={img.imageId || img.url}
                      src={img.url?.startsWith('http') ? img.url : `${API_BASE}${img.url}`}
                      alt=""
                      className="h-10 w-14 rounded object-cover border border-sand-dark"
                    />
                  ))}
                </div>
              )}

              {(p.images || []).length < 5 && (
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-olive-dark hover:underline">
                  <ImagePlus className="h-3.5 w-3.5" />
                  {uploadingId === p._id ? 'Uploading...' : 'Add photo (JPG/PNG)'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    className="hidden"
                    disabled={uploadingId === p._id}
                    onChange={(e) => handleExistingUpload(p._id, e)}
                  />
                </label>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
