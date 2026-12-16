import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clipboard,
  Code2,
  Download,
  FileCode2,
  FileType2,
  Globe,
  Link2,
  Loader2,
  Search,
  SquareArrowOutUpRight,
  TriangleAlert,
} from 'lucide-react';
import { fetchSource, assetName, formatBytes, type FetchResult, type SourceAsset } from '@/lib/fetchSource';
import CodeBlock from '@/components/CodeBlock';

type Tab = 'html' | 'css' | 'js';
type FilterMode = 'all' | 'external' | 'inline';

export default function App() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<FetchResult | null>(null);
  const [tab, setTab] = useState<Tab>('html');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!copiedKey) return;
    const t = setTimeout(() => setCopiedKey(null), 1500);
    return () => clearTimeout(t);
  }, [copiedKey]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchSource(url);
      setResult(data);
      setTab('html');
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : 'Gagal mengambil source code');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (code: string, key: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedKey(key);
    } catch {
      // clipboard unavailable
    }
  };

  const handleDownload = (code: string, filename: string) => {
    const blob = new Blob([code], { type: 'text/plain' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const assets = result?.assets ?? [];
  const filteredAssets = useMemo(() => {
    if (filterMode === 'all') return assets;
    return assets.filter((a) => a.source === filterMode);
  }, [assets, filterMode]);

  const tabItems: { id: Tab; label: string; icon: typeof Globe; count?: number }[] = [
    { id: 'html', label: 'HTML', icon: Globe, count: result?.html.length },
    { id: 'css', label: 'CSS', icon: FileType2, count: assets.filter((a) => a.type === 'css').length },
    { id: 'js', label: 'JavaScript', icon: FileCode2, count: assets.filter((a) => a.type === 'js').length },
  ];

  return (
    <div className="min-h-screen">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-mint-500/[0.07] blur-[120px]" />
        <div className="absolute right-[-200px] top-1/3 h-[400px] w-[400px] rounded-full bg-sky-500/[0.05] blur-[100px]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-ink-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint-500 text-ink-950">
              <Code2 size={18} strokeWidth={2.5} />
            </span>
            <span className="font-display text-lg font-bold text-white">
              Code<span className="text-mint-400">Snip</span>
            </span>
          </div>
          <span className="hidden rounded-full border border-white/[0.08] bg-ink-900 px-4 py-1.5 text-xs font-medium text-slate-400 sm:flex">
            Get Source Code dari URL
          </span>
        </div>
      </header>

      {/* Hero + URL input */}
      <section className="relative mx-auto max-w-3xl px-5 pb-10 pt-14 text-center sm:px-8 sm:pt-20">
        <h1
          className="animate-fade-up mx-auto max-w-2xl font-display text-3xl font-bold leading-[1.15] text-white sm:text-5xl"
        >
          Ambil{' '}
          <span className="bg-gradient-to-r from-mint-400 via-sky-350 to-mint-400 bg-clip-text text-transparent">
            Source Code
          </span>
          <br />
          dari Website Mana Saja
        </h1>
        <p className="animate-fade-up mx-auto mt-4 max-w-lg text-base leading-relaxed text-slate-400">
          Tempel URL website, kami ambilkan HTML, CSS, dan JavaScript-nya.
          Lihat kodenya, lalu salin atau unduh.
        </p>

        <form
          onSubmit={handleSubmit}
          className="animate-fade-up mx-auto mt-8 max-w-xl"
          style={{ animationDelay: '120ms' }}
        >
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="group relative flex-1">
              <Link2
                size={17}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition group-focus-within:text-mint-400"
              />
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="contoh.com/halaman"
                spellCheck={false}
                className="w-full rounded-2xl border border-white/[0.08] bg-ink-900 py-3.5 pl-11 pr-4 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-mint-500/50 focus:ring-4 focus:ring-mint-500/10"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !url.trim()}
              className="flex items-center justify-center gap-2 rounded-2xl bg-mint-500 px-6 py-3.5 text-sm font-bold text-ink-950 transition hover:bg-mint-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Mengambil...
                </>
              ) : (
                <>
                  <Download size={16} />
                  Ambil Kode
                </>
              )}
            </button>
          </div>
          {error && (
            <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
              <TriangleAlert size={15} />
              {error}
            </div>
          )}
        </form>
      </section>

      {/* Results */}
      <main className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
        {loading && (
          <div className="flex flex-col items-center gap-3 py-20 text-slate-400">
            <Loader2 size={28} className="animate-spin text-mint-400" />
            <p className="text-sm">Sedang mengambil source code, tunggu sebentar...</p>
          </div>
        )}

        {!loading && !result && (
          <div className="mx-auto mt-6 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { icon: Globe, title: '1. Tempel URL', desc: 'Masukkan alamat website yang mau diambil kodenya.' },
              { icon: Search, title: '2. Pilih File', desc: 'HTML, CSS, dan JS dari halaman otomatis dipisahkan.' },
              { icon: Clipboard, title: '3. Copy / Unduh', desc: 'Salin bagian yang dibutuhkan atau unduh filenya.' },
            ].map((s, i) => (
              <div
                key={s.title}
                className="animate-fade-up rounded-2xl bg-ink-900 p-5 ring-1 ring-white/[0.06]"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-mint-500/10 text-mint-400">
                  <s.icon size={18} />
                </span>
                <h3 className="font-display text-sm font-semibold text-white">{s.title}</h3>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-400">{s.desc}</p>
              </div>
            ))}
          </div>
        )}

        {!loading && result && (
          <div className="animate-fade-up space-y-6">
            {/* Result header */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ink-900 p-4 ring-1 ring-white/[0.06] sm:p-5">
              <div className="min-w-0">
                <h2 className="font-display truncate text-base font-semibold text-white">
                  {result.title || 'Tanpa judul'}
                </h2>
                <a
                  href={result.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-400 hover:text-mint-400"
                >
                  <SquareArrowOutUpRight size={12} />
                  {result.url}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopy(result.html, 'html-main')}
                  className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                    copiedKey === 'html-main'
                      ? 'bg-mint-500/15 text-mint-400'
                      : 'bg-ink-800 text-slate-300 hover:bg-ink-700 hover:text-white'
                  }`}
                >
                  {copiedKey === 'html-main' ? <Check size={13} /> : <Clipboard size={13} />}
                  {copiedKey === 'html-main' ? 'Tersalin!' : 'Copy HTML'}
                </button>
                <button
                  onClick={() => handleDownload(result.html, 'index.html')}
                  className="flex items-center gap-1.5 rounded-xl bg-ink-800 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:bg-ink-700 hover:text-white"
                >
                  <Download size={13} />
                  Unduh
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {tabItems.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    tab === t.id
                      ? 'bg-mint-500 text-ink-950 shadow-[0_4px_20px_-4px_rgba(46,204,148,0.4)]'
                      : 'bg-ink-900 text-slate-400 ring-1 ring-white/[0.06] hover:bg-ink-800 hover:text-white'
                  }`}
                >
                  <t.icon size={14} />
                  {t.label}
                  {t.count !== undefined && (
                    <span
                      className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${
                        tab === t.id ? 'bg-ink-950/15 text-ink-950' : 'bg-ink-800 text-slate-500'
                      }`}
                    >
                      {formatBytes(t.count)}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* HTML tab */}
            {tab === 'html' && (
              <CodeBlock code={result.html} lang="html" maxHeight={560} />
            )}

            {/* CSS / JS tabs */}
            {(tab === 'css' || tab === 'js') && (
              <div className="space-y-4">
                {filteredAssets.length === 0 ? (
                  <div className="flex flex-col items-center rounded-2xl bg-ink-900 py-16 text-center ring-1 ring-white/[0.06]">
                    <FileCode2 size={26} className="mb-3 text-slate-500" />
                    <p className="text-sm text-slate-400">
                      Tidak ada file {tab.toUpperCase()} ditemukan di halaman ini.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* inline/external filter */}
                    <div className="flex gap-2">
                      {(
                        [
                          { v: 'all', label: 'Semua' },
                          { v: 'external', label: 'File Eksternal' },
                          { v: 'inline', label: 'Inline (<style>/<script>)' },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.v}
                          onClick={() => setFilterMode(f.v)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                            filterMode === f.v
                              ? 'bg-ink-700 text-white'
                              : 'bg-ink-900 text-slate-500 ring-1 ring-white/[0.06] hover:text-white'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    {filteredAssets
                      .filter((a) => a.type === tab)
                      .map((asset, i) => (
                        <AssetSection
                          key={`${asset.url}-${i}`}
                          asset={asset}
                          index={i}
                          copiedKey={copiedKey}
                          onCopy={handleCopy}
                          onDownload={handleDownload}
                        />
                      ))}
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-white/[0.06] py-10 text-center text-sm text-slate-500">
        <p>
          Code<span className="font-semibold text-mint-400">Snip</span> — tempel
          URL, dapat kodenya.
        </p>
      </footer>
    </div>
  );
}

interface AssetSectionProps {
  asset: SourceAsset;
  index: number;
  copiedKey: string | null;
  onCopy: (code: string, key: string) => void;
  onDownload: (code: string, filename: string) => void;
}

function AssetSection({ asset, index, copiedKey, onCopy, onDownload }: AssetSectionProps) {
  const [open, setOpen] = useState(index === 0);
  const key = `${asset.url}-${index}`;
  const name = asset.source === 'inline' ? `inline-${asset.type}` : assetName(asset.url);
  const filename = name.includes('.') ? name : `${name}.${asset.type}`;
  const isCopied = copiedKey === key;

  return (
    <section className="overflow-hidden rounded-2xl bg-ink-900 ring-1 ring-white/[0.06]">
      <header className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-5">
        <button
          onClick={() => setOpen(!open)}
          className="flex min-w-0 items-center gap-3 text-left"
        >
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
              asset.type === 'css' ? 'bg-sky-500/15 text-sky-350' : 'bg-amber-500/15 text-amber-350'
            }`}
          >
            {asset.type.toUpperCase()}
          </span>
          <span className="min-w-0">
            <span className="block truncate font-mono text-sm font-semibold text-white">
              {name}
            </span>
            {asset.source === 'external' ? (
              <a
                href={asset.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="block max-w-[320px] truncate text-[11px] text-slate-500 hover:text-mint-400 sm:max-w-[420px]"
              >
                {asset.url}
              </a>
            ) : (
              <span className="block text-[11px] text-slate-500">
                Kode di dalam halaman (inline) — {formatBytes(asset.code.length)}
              </span>
            )}
          </span>
        </button>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onCopy(asset.code, key)}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              isCopied ? 'bg-mint-500/15 text-mint-400' : 'bg-ink-800 text-slate-300 hover:bg-ink-700 hover:text-white'
            }`}
          >
            {isCopied ? <Check size={13} /> : <Clipboard size={13} />}
            {isCopied ? 'Tersalin!' : 'Copy'}
          </button>
          <button
            onClick={() => onDownload(asset.code, filename)}
            className="rounded-lg bg-ink-800 p-2 text-slate-400 transition hover:bg-ink-700 hover:text-white"
            aria-label="Unduh file"
          >
            <Download size={13} />
          </button>
          <button
            onClick={() => setOpen(!open)}
            className="rounded-lg bg-ink-800 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:bg-ink-700 hover:text-white"
          >
            {open ? 'Tutup' : 'Lihat'}
          </button>
        </div>
      </header>
      {open && (
        <div className="animate-fade-in border-t border-white/[0.06] p-4 sm:p-5">
          <CodeBlock code={asset.code} lang={asset.type} maxHeight={420} />
        </div>
      )}
    </section>
  );
}
