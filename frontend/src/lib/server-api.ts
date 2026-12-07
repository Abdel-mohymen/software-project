import { cookies } from 'next/headers';

const INTERNAL_API =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:4000';

export async function serverFetchPublic<T = any>(
  path: string,
  revalidateSeconds?: number,
): Promise<T | null> {
  try {
    const res = await fetch(`${INTERNAL_API}${path}`, {
      next:
        revalidateSeconds !== undefined
          ? { revalidate: revalidateSeconds }
          : undefined,
      cache: revalidateSeconds === undefined ? 'no-store' : undefined,
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function serverFetchAuth<T = any>(path: string): Promise<T | null> {
  try {
    const cookieStore = cookies();
    const cookieHeader = cookieStore
      .getAll()
      .map((c) => `${c.name}=${c.value}`)
      .join('; ');

    const res = await fetch(`${INTERNAL_API}${path}`, {
      headers: cookieHeader ? { Cookie: cookieHeader } : {},
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}
