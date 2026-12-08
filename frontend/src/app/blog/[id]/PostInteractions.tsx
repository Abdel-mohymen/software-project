'use client';

import React, { useState } from 'react';
import { Heart, MessageSquare, Flag } from 'lucide-react';
import { apiFetch } from '@/lib/api';

export function PostInteractions({
  postId,
  initialLikes,
  initialComments,
}: {
  postId: string;
  initialLikes: number;
  initialComments: any[];
}) {
  const [likesCount, setLikesCount] = useState(initialLikes);
  const [liked, setLiked] = useState(false);
  const [comments, setComments] = useState(initialComments);
  const [content, setContent] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const toggleLike = async () => {
    setErr('');
    try {
      const res = await apiFetch<{ likesCount: number; liked: boolean }>(
        `/api/posts/${postId}/like`,
        { method: liked ? 'DELETE' : 'POST' },
      );
      setLikesCount(res.likesCount);
      setLiked(res.liked);
    } catch (e: any) {
      setErr(e.message || 'Sign in to like this post.');
    }
  };

  const addComment = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    try {
      const created = await apiFetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content }),
      });
      setComments((prev) => [...prev, { ...created, authorName: 'You' }]);
      setContent('');
    } catch (e: any) {
      setErr(e.message || 'Sign in to comment.');
    }
  };

  const reportPost = async () => {
    const reason = window.prompt('Why are you reporting this post?');
    if (!reason) return;
    setErr('');
    try {
      await apiFetch('/api/reports', {
        method: 'POST',
        body: JSON.stringify({ targetType: 'post', targetId: postId, reason }),
      });
      setMsg('Report submitted for admin review (GEN-09).');
    } catch (e: any) {
      setErr(e.message);
    }
  };

  return (
    <div className="mt-8 border-t border-sand-dark pt-6">
      {err && <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{err}</div>}
      {msg && <div className="mb-4 rounded-xl bg-olive/10 p-3 text-sm text-olive-dark">{msg}</div>}

      <div className="flex items-center justify-between">
        <button
          onClick={toggleLike}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
            liked ? 'bg-terracotta text-ivory' : 'bg-sand text-espresso hover:bg-sand-dark'
          }`}
        >
          <Heart className={`h-4 w-4 ${liked ? 'fill-ivory' : ''}`} />
          {likesCount} Like{likesCount === 1 ? '' : 's'}
        </button>

        <button onClick={reportPost} className="inline-flex items-center gap-1.5 text-xs text-warm-muted hover:text-red-700">
          <Flag className="h-3.5 w-3.5" /> Report Story
        </button>
      </div>

      <div className="mt-8">
        <h3 className="flex items-center gap-2 font-serif text-xl font-semibold">
          <MessageSquare className="h-5 w-5 text-olive" /> Comments ({comments.length})
        </h3>
        <form onSubmit={addComment} className="mt-4 flex gap-2">
          <input
            required
            maxLength={500}
            className="input-field"
            placeholder="Share your thoughts (max 500 chars)..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <button type="submit" className="btn-secondary shrink-0">Post</button>
        </form>

        <div className="mt-5 space-y-3">
          {comments.map((c: any) => (
            <div key={c._id} className="rounded-xl bg-sand/50 p-4 text-sm">
              <div className="flex justify-between text-xs text-warm-muted">
                <strong className="text-espresso">{c.authorName || 'Traveler'}</strong>
                <span>{c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'Just now'}</span>
              </div>
              <p className="mt-1.5 text-espresso/90">{c.content}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
