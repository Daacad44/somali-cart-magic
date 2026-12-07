// CORS helpers for browser-invoked Edge Functions.
//
// Allowed origins = the store's own domains (built in) + ALLOWED_ORIGINS
// (comma-separated, optional). If ALLOWED_ORIGINS is empty, any origin is
// allowed ("*") — every function still requires a valid user JWT.
// Allowed request headers mirror what the browser asks for in the preflight,
// so newer supabase-js versions that add headers are never blocked.

const BUILT_IN_ORIGINS = [
  "https://suuq.daljir.tech",
  "https://suuq.botanict.xyz",
  "https://somali-cart-magic.vercel.app",
];

const extra = (Deno.env.get("ALLOWED_ORIGINS") ?? "")
  .split(",")
  .map((s) => s.trim().replace(/\/$/, ""))
  .filter(Boolean);

const restrict = extra.length > 0;
const allowList = new Set([...BUILT_IN_ORIGINS, ...extra]);

function originAllowed(origin: string): boolean {
  if (allowList.has(origin)) return true;
  // Vercel preview deployments of this project
  if (/^https:\/\/somali-cart-magic-[a-z0-9-]+\.vercel\.app$/.test(origin)) return true;
  // Local development
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
  return false;
}

export function corsHeaders(req?: Request): Record<string, string> {
  const origin = req?.headers.get("Origin") ?? "";
  const allowOrigin = !restrict ? "*" : originAllowed(origin) ? origin : BUILT_IN_ORIGINS[0];
  const requested = req?.headers.get("Access-Control-Request-Headers");
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Headers":
      requested && /^[A-Za-z0-9,\s_-]+$/.test(requested)
        ? requested
        : "authorization, x-client-info, apikey, content-type, x-supabase-api-version, x-region",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin, Access-Control-Request-Headers",
  };
}

/** Returns a preflight response for OPTIONS requests, otherwise null. */
export function handleCors(req: Request): Response | null {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(req) });
  return null;
}
