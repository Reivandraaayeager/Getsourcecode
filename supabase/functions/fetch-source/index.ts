const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36";

const BLOCKED_HOSTS = ["localhost", "127.0.0.1", "0.0.0.0", "::1", "169.254", "10.", "192.168.", "172.", "[::1]"];

function normalizeUrl(raw: string): URL {
  const trimmed = raw.trim();
  if (!trimmed) throw new Error("URL kosong");
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  const url = new URL(withProto);
  if (!/^https?:$/.test(url.protocol)) throw new Error("Hanya http/https yang didukung");
  const host = url.hostname.toLowerCase();
  if (
    BLOCKED_HOSTS.some((b) => host === b || host.startsWith(b)) ||
    host.endsWith(".local")
  ) {
    throw new Error("URL tidak diizinkan");
  }
  return url;
}

function resolveAsset(base: string, src: string): string | null {
  try {
    return new URL(src, base).href;
  } catch {
    return null;
  }
}

interface Asset {
  type: "css" | "js";
  url: string;
  source: "external" | "inline";
  code: string;
}

function extractAssets(html: string, baseUrl: string): { assets: Asset[]; title: string } {
  const assets: Asset[] = [];
  const seen = new Set<string>();

  let title = "";
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (titleMatch) title = titleMatch[1].trim();

  // External stylesheets
  const linkRe = /<link[^>]+>/gi;
  for (const tag of html.match(linkRe) ?? []) {
    if (!/rel=["']?stylesheet["']?/i.test(tag)) continue;
    const href = tag.match(/href\s*=\s*["']([^"']+)["']/i)?.[1];
    if (!href) continue;
    const abs = resolveAsset(baseUrl, href);
    if (abs && !seen.has(abs)) {
      seen.add(abs);
      assets.push({ type: "css", url: abs, source: "external", code: "" });
    }
  }

  // Inline <style> blocks
  const styleRe = /<style[^>]*>([\s\S]*?)<\/style>/gi;
  let m: RegExpExecArray | null;
  while ((m = styleRe.exec(html))) {
    const code = m[1].trim();
    if (code) assets.push({ type: "css", url: baseUrl, source: "inline", code });
  }

  // External scripts
  const scriptRe = /<script[^>]*>/gi;
  for (const tag of html.match(scriptRe) ?? []) {
    if (/<script[^>]+\bsrc\s*=\s*["']([^"']+)["']/i.test(tag)) {
      const src = tag.match(/\bsrc\s*=\s*["']([^"']+)["']/i)![1];
      const abs = resolveAsset(baseUrl, src);
      if (abs && !seen.has(abs)) {
        seen.add(abs);
        assets.push({ type: "js", url: abs, source: "external", code: "" });
      }
    }
  }

  // Inline <script> blocks (no src)
  const scriptBodyRe = /<script(?![^>]*\bsrc\s*=)[^>]*>([\s\S]*?)<\/script>/gi;
  while ((m = scriptBodyRe.exec(html))) {
    const code = m[1].trim();
    if (code) assets.push({ type: "js", url: baseUrl, source: "inline", code });
  }

  return { assets, title };
}

async function fetchText(url: string, limitBytes: number): Promise<{ text: string; finalUrl: string }> {
  const res = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "*/*" },
    redirect: "follow",
  });
  if (!res.ok) throw new Error(`Gagal memuat (${res.status})`);
  const finalUrl = res.url || url;
  const reader = res.body?.getReader();
  if (!reader) return { text: await res.text(), finalUrl };
  const chunks: Uint8Array[] = [];
  let received = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.length;
    if (received > limitBytes) {
      reader.cancel();
      break;
    }
  }
  const merged = new Uint8Array(received);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.length;
  }
  return { text: new TextDecoder().decode(merged), finalUrl };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const target = normalizeUrl(String(body.url ?? ""));

    const { text: html, finalUrl } = await fetchText(target.href, 2_000_000);

    const { assets, title } = extractAssets(html, finalUrl);

    // Fetch each external asset's code (up to 300 KB each, 6s timeout)
    const ASSET_LIMIT = 300_000;
    const TIMEOUT_MS = 6_000;
    await Promise.all(
      assets.map(async (asset) => {
        if (asset.source !== "external") return;
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
          const res = await fetch(asset.url, {
            headers: { "User-Agent": UA },
            signal: controller.signal,
          });
          clearTimeout(timer);
          if (res.ok) {
            const text = await res.text();
            asset.code = text.length > ASSET_LIMIT ? text.slice(0, ASSET_LIMIT) + "\n/* ...dipotong, terlalu besar... */" : text;
          } else {
            asset.code = `/* Gagal memuat: HTTP ${res.status} */`;
          }
        } catch {
          asset.code = "/* Gagal memuat: timeout atau jaringan */";
        }
      })
    );

    return new Response(
      JSON.stringify({ url: finalUrl, title, html, assets }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Terjadi kesalahan";
    return new Response(JSON.stringify({ error: message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
