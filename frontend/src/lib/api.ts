export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

let refreshPromise: Promise<boolean> | null = null;

async function attemptTokenRefresh(): Promise<boolean> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
      });
      return res.ok;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

const PROTECTED_PREFIXES = [
  '/admin',
  '/moderator',
  '/bookings',
  '/checkout',
  '/profile',
  '/notifications',
  '/change-password',
  '/blog/editor',
];

function isProtectedPath(pathname: string): boolean {
  if (pathname === '/itineraries') return true;
  if (pathname.startsWith('/itineraries/') && !pathname.startsWith('/itineraries/public')) {
    return true;
  }
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export async function apiFetch<T = any>(
  path: string,
  options: RequestInit = {},
  _retried = false,
): Promise<T> {
  const url = path.startsWith('http') ? path : `${API_BASE}${path}`;
  const isFormData =
    typeof FormData !== 'undefined' && options.body instanceof FormData;

  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...((options.headers as Record<string, string>) || {}),
  };

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include', // Required for httpOnly cookies (ACC-19)
  });

  // Handle expired access token transparently via /api/auth/refresh (ACC-06, ACC-19)
  const isAuthEndpoint =
    path.includes('/api/auth/login') ||
    path.includes('/api/auth/register') ||
    path.includes('/api/auth/refresh') ||
    path.includes('/api/auth/logout');

  if (res.status === 401 && !_retried && !isAuthEndpoint) {
    const refreshed = await attemptTokenRefresh();
    if (refreshed) {
      return apiFetch<T>(path, options, true);
    }
    if (typeof window !== 'undefined' && isProtectedPath(window.location.pathname)) {
      const next = encodeURIComponent(window.location.pathname + window.location.search);
      window.location.href = `/login?next=${next}`;
    }
  }

  const contentType = res.headers.get('content-type') || '';
  if (!res.ok) {
    let errMsg = `Request failed (${res.status})`;
    try {
      if (contentType.includes('application/json')) {
        const data = await res.json();
        errMsg = Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message || errMsg;
      } else {
        const text = await res.text();
        if (text) errMsg = text;
      }
    } catch {
      // keep default error message
    }
    throw new ApiError(errMsg, res.status);
  }

  if (contentType.includes('application/json')) {
    return res.json();
  }
  return (await res.text()) as unknown as T;
}

export function formatMoney(amount: number, currency = 'USD'): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
      maximumFractionDigits: 2,
    }).format(amount || 0);
  } catch {
    return `${(amount || 0).toFixed(2)} ${currency}`;
  }
}
