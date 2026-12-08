'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Copy } from 'lucide-react';
import { apiFetch } from '@/lib/api';

export function CloneItineraryButton({ itineraryId }: { itineraryId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  const handleClone = async () => {
    setErr('');
    setLoading(true);
    try {
      const res = await apiFetch<{ itinerary: any }>(`/api/itineraries/${itineraryId}/clone`, {
        method: 'POST',
      });
      router.push(`/itineraries/${res.itinerary._id}`);
    } catch (e: any) {
      setErr(e.message || 'Please sign in to clone this itinerary.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button onClick={handleClone} disabled={loading} className="btn-primary">
        <Copy className="h-4 w-4" />
        {loading ? 'Cloning...' : 'Clone to My Plans'}
      </button>
      {err && <p className="mt-2 text-xs text-red-700">{err}</p>}
    </div>
  );
}
