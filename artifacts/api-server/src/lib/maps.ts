export interface MapCoordinates {
  latitude: number;
  longitude: number;
}

const COORD = "(-?\\d{1,3}\\.\\d+)";
const FETCH_TIMEOUT_MS = 5000;
const MAX_REDIRECT_HOPS = 5;
const USER_AGENT = "Mozilla/5.0 (compatible; AltoPropiedades/1.0)";

/**
 * Extracts coordinates from a Google Maps URL string.
 * Priority: place pin (!3d!4d) > viewport (@) > q= > ll=.
 * The !3d/!4d pair is the actual pinned place; @ is only the camera center.
 */
export function extractCoordsFromUrl(url: string): MapCoordinates | null {
  const pin = url.match(new RegExp(`!3d${COORD}!4d${COORD}`));
  if (pin) return { latitude: Number(pin[1]), longitude: Number(pin[2]) };

  const at = url.match(new RegExp(`@${COORD},${COORD}`));
  if (at) return { latitude: Number(at[1]), longitude: Number(at[2]) };

  const q = url.match(new RegExp(`[?&]q=${COORD},${COORD}`));
  if (q) return { latitude: Number(q[1]), longitude: Number(q[2]) };

  const ll = url.match(new RegExp(`[?&]ll=${COORD},${COORD}`));
  if (ll) return { latitude: Number(ll[1]), longitude: Number(ll[2]) };

  return null;
}

/**
 * Only Google-owned hosts are allowed to be fetched/followed. This is the SSRF
 * guard: every redirect hop must stay within this allowlist, so a short link can
 * never be used to reach internal/arbitrary hosts.
 */
function isAllowedHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return (
    host === "goo.gl" ||
    host.endsWith(".goo.gl") ||
    host === "g.co" ||
    host === "google.com" ||
    host.endsWith(".google.com")
  );
}

function isShortLink(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host === "maps.app.goo.gl" || host === "goo.gl" || host === "app.goo.gl" || host === "g.co" || host.endsWith(".goo.gl");
  } catch {
    return false;
  }
}

/**
 * Manually follows redirects (max MAX_REDIRECT_HOPS) starting from a short link,
 * returning every intermediate URL so coordinates can be extracted from them.
 * Each hop is validated against the host allowlist (SSRF protection) and only
 * http/https is permitted. Network/timeout errors stop the loop gracefully.
 */
async function followRedirects(startUrl: string): Promise<string[]> {
  const candidates: string[] = [];
  let current = startUrl;

  for (let hop = 0; hop < MAX_REDIRECT_HOPS; hop++) {
    let parsed: URL;
    try {
      parsed = new URL(current);
    } catch {
      break;
    }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") break;
    if (!isAllowedHost(parsed.hostname)) break;

    let res: Response;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
      res = await fetch(current, {
        method: "GET",
        redirect: "manual",
        headers: { "User-Agent": USER_AGENT },
        signal: controller.signal,
      });
      clearTimeout(timer);
    } catch {
      break;
    }

    const location = res.headers.get("location");
    if (location) {
      let next: string;
      try {
        next = new URL(location, current).toString();
      } catch {
        break;
      }
      candidates.push(next);
      current = next;
      continue;
    }

    if (res.url) candidates.push(res.url);
    break;
  }

  return candidates;
}

/**
 * Resolves coordinates from a Google Maps link. Full URLs are parsed directly;
 * shortened "share" links (maps.app.goo.gl, goo.gl/maps, ...) are expanded over
 * the network first since they contain no coordinates themselves.
 * Returns null when coordinates cannot be determined.
 */
export async function resolveMapCoordinates(mapsUrl: string): Promise<MapCoordinates | null> {
  const trimmed = mapsUrl.trim();
  if (!trimmed) return null;

  const direct = extractCoordsFromUrl(trimmed);
  if (direct) return direct;

  if (isShortLink(trimmed)) {
    const candidates = await followRedirects(trimmed);
    for (const candidate of candidates) {
      const coords = extractCoordsFromUrl(candidate);
      if (coords) return coords;
    }
  }

  return null;
}
