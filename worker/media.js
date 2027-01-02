// Cloudflare serves the files in dist/ itself, but it ignores "Range" requests, and Safari on
// iPhone and iPad refuses to play a video or sound without them. wrangler.jsonc sends only the
// media folders through here; every page, script and picture is served without this code.

/** The bytes that a Range header asks for: [first, last], "invalid", or nothing when the whole file should be sent. */
export function byteRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header?.trim() ?? "");
  if (!match || match[0] === "bytes=-") return; // Several parts, or another unit.
  const [from, to] = [match[1], match[2]];
  if (from && to && Number(to) < Number(from)) return;
  const first = from ? Number(from) : Math.max(0, size - Number(to));
  const last = from && to ? Math.min(Number(to), size - 1) : size - 1;
  return first < size ? [first, last] : "invalid";
}

export default {
  async fetch(request, env) {
    const wanted = new Headers(request.headers);
    wanted.delete("Range");
    wanted.delete("If-Range");
    const file = await env.ASSETS.fetch(new Request(request, { headers: wanted }));
    // A missing file comes back as the home page. Say that it is missing instead.
    if (file.status === 200 && file.headers.get("Content-Type")?.startsWith("text/html")) {
      return new Response("Not found", { status: 404 });
    }
    if (!file.ok) return file;
    const headers = new Headers(file.headers);
    headers.set("Accept-Ranges", "bytes");
    // The earlier address, olympic-edu.netlify.app, plays its videos and sounds from here.
    headers.set("Access-Control-Allow-Origin", "*");
    // A replay within a day comes from the device and doesn't count toward the free daily requests.
    headers.set("Cache-Control", "public, max-age=86400");
    const range = request.headers.get("Range");
    const version = request.headers.get("If-Range");
    if (request.method !== "GET" || !range || (version && version !== headers.get("ETag"))) {
      return new Response(file.body, { status: file.status, headers });
    }
    const bytes = await file.arrayBuffer();
    const part = byteRange(range, bytes.byteLength);
    if (!part) return new Response(bytes, { headers });
    headers.delete("Content-Length");
    if (part === "invalid") {
      headers.set("Content-Range", `bytes */${bytes.byteLength}`);
      return new Response(null, { status: 416, headers });
    }
    headers.set("Content-Range", `bytes ${part[0]}-${part[1]}/${bytes.byteLength}`);
    return new Response(bytes.slice(part[0], part[1] + 1), { status: 206, headers });
  },
};
