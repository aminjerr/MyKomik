// MyKomik Proxy Worker v1.4.0
// Cara pasang:
// 1. Cloudflare Dashboard > Workers & Pages > Create Worker
// 2. Padam kod contoh, paste seluruh fail ini, tekan Deploy
// 3. Salin URL workers.dev yang diberi
// 4. Dalam MyKomik: Tetapan > Sumber Online > paste URL itu > Uji Sambungan
//
// Selepas MyKomik deploy ke domain sendiri, tukar ALLOWED_ORIGIN di bawah
// kepada origin app kau, contoh: "https://username.github.io"
// Ini elak orang lain guna Worker kau sebagai proxy percuma.

const UPSTREAM = "https://api.mangadex.org";
const ALLOWED_ORIGIN = "*"; // Tukar kepada origin GitHub Pages kau sebelum guna /fetch untuk OPDS dan Source Store.
const USER_AGENT = "MyKomik/1.0 (personal comic reader)";

const ALLOWED_PATHS = [
  /^\/manga$/,
  /^\/manga\/tag$/,
  /^\/manga\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
  /^\/manga\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/feed$/i,
  /^\/chapter\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
  /^\/at-home\/server\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
];

function corsHeaders(request) {
  const origin = request.headers.get("Origin") || "";
  const allowOrigin =
    ALLOWED_ORIGIN === "*" ? origin || "*" : ALLOWED_ORIGIN;
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Accept, Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function jsonResponse(request, body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders(request),
      ...extraHeaders,
    },
  });
}

function cacheTtlSeconds(pathname) {
  if (pathname.startsWith("/at-home/")) return 0; // URL sementara, jangan cache
  if (pathname === "/manga/tag") return 86400;
  if (/^\/manga\/[0-9a-f-]{36}$/i.test(pathname)) return 3600;
  return 300;
}

const atHomeCache = new Map();

async function getAtHome(chapterId, forceFresh = false) {
  const cached = atHomeCache.get(chapterId);
  if (!forceFresh && cached && cached.expiresAt > Date.now()) return cached.data;
  const response = await fetch(
    `${UPSTREAM}/at-home/server/${chapterId}?forcePort443=true`,
    { headers: { Accept: "application/json", "User-Agent": USER_AGENT } }
  );
  if (!response.ok) throw new Error(`MangaDex at-home HTTP ${response.status}`);
  const data = await response.json();
  atHomeCache.set(chapterId, { data, expiresAt: Date.now() + 10 * 60 * 1000 });
  return data;
}


function isPrivateHost(hostname) {
  const host = hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".local") || host === "metadata.google.internal") return true;
  if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(host)) return true;
  const m = host.match(/^172\.(\d+)\./);
  if (m && Number(m[1]) >= 16 && Number(m[1]) <= 31) return true;
  if (host === "::1" || host.startsWith("fc") || host.startsWith("fd") || host.startsWith("fe80")) return true;
  return false;
}

async function handleGenericFetch(request, url) {
  const targetText = url.searchParams.get("url") || "";
  let target;
  try { target = new URL(targetText); } catch { return jsonResponse(request,{ok:false,error:"URL sasaran tidak sah"},400); }
  if (!["http:","https:"].includes(target.protocol) || isPrivateHost(target.hostname)) {
    return jsonResponse(request,{ok:false,error:"URL sasaran tidak dibenarkan"},403);
  }
  try {
    const upstream = await fetch(target.toString(), {
      method:"GET",
      headers:{
        Accept: request.headers.get("Accept") || "*/*",
        "User-Agent": USER_AGENT
      },
      redirect:"follow"
    });
    const headers = new Headers();
    headers.set("Content-Type", upstream.headers.get("Content-Type") || "application/octet-stream");
    headers.set("Cache-Control","no-store");
    for (const [key,value] of Object.entries(corsHeaders(request))) headers.set(key,value);
    return new Response(upstream.body,{status:upstream.status,headers});
  } catch (error) {
    return jsonResponse(request,{ok:false,error:"Tidak dapat ambil URL sasaran",detail:String(error)},502);
  }
}

async function fetchChapterPage(chapterId, quality, index, forceFresh = false) {
  const data = await getAtHome(chapterId, forceFresh);
  const files = quality === "data-saver" ? data.chapter?.dataSaver : data.chapter?.data;
  const file = files?.[index];
  if (!data.baseUrl || !data.chapter?.hash || !file) return null;
  const imageUrl = `${data.baseUrl}/${quality}/${data.chapter.hash}/${file}`;
  return fetch(imageUrl, {
    headers: {
      Accept: "image/avif,image/webp,image/png,image/jpeg,image/*",
      "User-Agent": USER_AGENT,
      Referer: "https://mangadex.org/",
    },
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    if (url.pathname === "/" || url.pathname === "/health") {
      return jsonResponse(request, {
        ok: true,
        service: "MyKomik MangaDex Proxy",
        version: "1.4.0", features: ["mangadex","page","fetch"],
        upstream: UPSTREAM,
      });
    }

    if (request.method !== "GET") {
      return jsonResponse(request, { ok: false, error: "Method not allowed" }, 405);
    }

    if (url.pathname === "/fetch") return handleGenericFetch(request, url);

    const pageMatch = url.pathname.match(
      /^\/page\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/(data|data-saver)\/(\d{1,4})$/i
    );
    if (pageMatch) {
      const [, chapterId, quality, indexText] = pageMatch;
      const index = Number(indexText);
      try {
        let imageResponse = await fetchChapterPage(chapterId, quality, index);
        if (!imageResponse) {
          return jsonResponse(request, { ok: false, error: "Halaman tidak dijumpai" }, 404);
        }
        if (!imageResponse.ok) {
          atHomeCache.delete(chapterId);
          imageResponse = await fetchChapterPage(chapterId, quality, index, true);
        }
        if (!imageResponse || !imageResponse.ok) {
          return jsonResponse(
            request,
            { ok: false, error: `Pelayan halaman MangaDex HTTP ${imageResponse?.status || 502}` },
            502
          );
        }
        const headers = new Headers();
        headers.set("Content-Type", imageResponse.headers.get("Content-Type") || "image/jpeg");
        headers.set("Cache-Control", "public, max-age=3600");
        for (const [key, value] of Object.entries(corsHeaders(request))) {
          headers.set(key, value);
        }
        return new Response(imageResponse.body, { status: 200, headers });
      } catch (error) {
        return jsonResponse(
          request,
          { ok: false, error: "Tidak dapat muatkan halaman MangaDex", detail: String(error) },
          502
        );
      }
    }

    if (!ALLOWED_PATHS.some((pattern) => pattern.test(url.pathname))) {
      return jsonResponse(
        request,
        { ok: false, error: "Path not allowed by MyKomik proxy" },
        403
      );
    }

    const ttl = cacheTtlSeconds(url.pathname);
    const cache = caches.default;
    const cacheKey = new Request(url.toString(), { method: "GET" });

    if (ttl > 0) {
      const cached = await cache.match(cacheKey);
      if (cached) {
        const headers = new Headers(cached.headers);
        for (const [key, value] of Object.entries(corsHeaders(request))) {
          headers.set(key, value);
        }
        headers.set("X-MyKomik-Cache", "HIT");
        return new Response(cached.body, { status: cached.status, headers });
      }
    }

    const upstreamUrl = UPSTREAM + url.pathname + url.search;
    let upstreamResponse;
    try {
      upstreamResponse = await fetch(upstreamUrl, {
        method: "GET",
        headers: {
          Accept: "application/json",
          "User-Agent": USER_AGENT,
        },
      });
    } catch (error) {
      return jsonResponse(
        request,
        { ok: false, error: "Tidak dapat hubungi MangaDex", detail: String(error) },
        502
      );
    }

    const body = await upstreamResponse.arrayBuffer();
    const headers = new Headers();
    headers.set(
      "Content-Type",
      upstreamResponse.headers.get("Content-Type") || "application/json; charset=utf-8"
    );
    for (const [key, value] of Object.entries(corsHeaders(request))) {
      headers.set(key, value);
    }
    headers.set("X-MyKomik-Cache", ttl > 0 ? "MISS" : "BYPASS");
    if (ttl > 0 && upstreamResponse.ok) {
      headers.set("Cache-Control", `public, max-age=${ttl}`);
    } else {
      headers.set("Cache-Control", "no-store");
    }
    const retryAfter = upstreamResponse.headers.get("Retry-After");
    if (retryAfter) headers.set("Retry-After", retryAfter);

    const response = new Response(body, {
      status: upstreamResponse.status,
      headers,
    });

    if (ttl > 0 && upstreamResponse.ok) {
      ctx.waitUntil(cache.put(cacheKey, response.clone()));
    }

    return response;
  },
};
