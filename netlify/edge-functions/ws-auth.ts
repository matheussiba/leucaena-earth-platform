import type { Config, Context } from "@netlify/edge-functions";

/**
 * Same Basic Auth gate as the Express /ws mount.
 * Disk agents POST /ws/api/storage with LAB_STORAGE_TOKEN and skip this prompt.
 * If WS_PASSWORD and CMQ_PASSWORD are unset, the site stays open.
 */
export default async (req: Request, context: Context) => {
  const password = Netlify.env.get("WS_PASSWORD") || Netlify.env.get("CMQ_PASSWORD") || "";
  if (!password) return context.next();

  const url = new URL(req.url);
  if (req.method === "POST" && url.pathname === "/ws/api/storage") return context.next();

  const hdr = req.headers.get("authorization") || "";
  if (hdr.startsWith("Basic ")) {
    try {
      const decoded = atob(hdr.slice(6));
      const pass = decoded.slice(decoded.indexOf(":") + 1);
      if (pass === password) return context.next();
    } catch {
      /* ignore malformed header */
    }
  }

  return new Response("Authentication required.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="WS", charset="UTF-8"',
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet, noimageindex",
      "Referrer-Policy": "no-referrer",
    },
  });
};

export const config: Config = {
  path: "/*",
};
