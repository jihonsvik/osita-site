// Serves the film with support for partial requests (HTTP Range), which Safari on iPhone needs to play a video.
// The static file server ignores Range and always sends the whole file. Only the film goes through this script,
// see run_worker_first in wrangler.jsonc.
export default {
  async fetch(request, env) {
    const range = request.headers.get("Range");
    const ifRange = request.headers.get("If-Range");
    const plain = new Request(request);
    plain.headers.delete("Range");
    const file = await env.ASSETS.fetch(plain);
    if (file.status !== 200) return file;

    const headers = new Headers(file.headers);
    headers.set("Accept-Ranges", "bytes");
    headers.set("Content-Type", "video/mp4");
    const whole = () => new Response(file.body, { status: 200, headers });

    // Several ranges at once, or a range of an older version of the file: the whole file is a valid answer
    const match = /^bytes=(\d*)-(\d*)$/.exec(range ?? "");
    const size = Number(headers.get("Content-Length"));
    if (request.method !== "GET" || !match || (!match[1] && !match[2]) || !size) return whole();
    if (ifRange && ifRange !== headers.get("ETag")) return whole();

    // "bytes=-500" is the last 500 bytes
    const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
    const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
    if (match[1] && match[2] && Number(match[2]) < start) return whole();
    if (start >= size) {
      await file.body?.cancel();
      headers.set("Content-Range", `bytes */${size}`);
      headers.delete("Content-Length");
      return new Response(null, { status: 416, headers });
    }

    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
    headers.set("Content-Length", String(end - start + 1));
    const body = start === 0 && end === size - 1 ? file.body : cut(file.body, start, end, end - start + 1);
    return new Response(body, { status: 206, headers });
  },
};

// Passes on bytes start..end of the stream without keeping the file in memory
function cut(body, start, end, length) {
  const reader = body.getReader();
  let at = 0;
  const source = new ReadableStream({
    async pull(controller) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) return controller.close();
        const from = at;
        at += value.byteLength;
        if (at <= start) continue;
        controller.enqueue(value.subarray(Math.max(0, start - from), Math.min(value.byteLength, end + 1 - from)));
        if (at > end) {
          controller.close();
          await reader.cancel();
        }
        return;
      }
    },
    cancel: (reason) => reader.cancel(reason),
  });
  // Cloudflare only sends a Content-Length for a stream of known length
  return typeof FixedLengthStream === "undefined" ? source : source.pipeThrough(new FixedLengthStream(length));
}
