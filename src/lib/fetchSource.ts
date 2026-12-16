export interface SourceAsset {
  type: 'css' | 'js';
  url: string;
  source: 'external' | 'inline';
  code: string;
}

export interface FetchResult {
  url: string;
  title: string;
  html: string;
  assets: SourceAsset[];
}

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export async function fetchSource(rawUrl: string): Promise<FetchResult> {
  if (!SUPABASE_URL || !ANON_KEY) {
    throw new Error('Konfigurasi server belum siap. Coba muat ulang halaman.');
  }

  const res = await fetch(`${SUPABASE_URL}/functions/v1/fetch-source`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${ANON_KEY}`,
      apikey: ANON_KEY,
    },
    body: JSON.stringify({ url: rawUrl }),
  });

  const data = await res.json().catch(() => null);
  if (!res.ok || !data || data.error) {
    throw new Error(data?.error ?? `Permintaan gagal (${res.status})`);
  }
  if (typeof data.html !== 'string' || !Array.isArray(data.assets)) {
    throw new Error('Respons server tidak valid');
  }
  return data as FetchResult;
}

export function assetName(url: string): string {
  try {
    const path = new URL(url).pathname;
    const last = path.split('/').filter(Boolean).pop();
    return last ?? 'inline';
  } catch {
    return 'inline';
  }
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  return `${(n / 1024).toFixed(1)} KB`;
}
