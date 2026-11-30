// Netlify Function: upcoming and live streams on Pastor Oni's YouTube channel ("Live" tab).
// Lets the website's "Next live service" card show the next scheduled programme
// (Healing & Deliverance Hour, Open Heaven Encounter, Wednesday service, ...), not only Wednesdays.
// Uses YouTube's internal browse API, like the other youtube-* functions. No API key required.

const CHANNEL_ID = "UCoVS2R6n3ewcIvSb_OzLLQg";
// URL-encoded params for the channel's "Live" tab
const LIVE_PARAMS = "EgdzdHJlYW1z8gYECgJ6AA%3D%3D";
const MAX_ITEMS = 6;

// In-memory cache (persists across warm invocations)
let cache = { data: null, timestamp: 0 };
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes

exports.handler = async function (event) {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Content-Type": "application/json",
    "Cache-Control": "public, max-age=300",
    // Netlify CDN + durable cache: the function runs about once per 15 min, not on every page view
    "Netlify-CDN-Cache-Control": "public, durable, s-maxage=900, stale-while-revalidate=3600",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  if (cache.data && Date.now() - cache.timestamp < CACHE_TTL) {
    return { statusCode: 200, headers, body: JSON.stringify(cache.data) };
  }

  try {
    const response = await fetch("https://www.youtube.com/youtubei/v1/browse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        context: {
          client: {
            clientName: "WEB",
            clientVersion: "2.20250401.00.00",
            hl: "en",
            gl: "US",
            // Ask for times in UTC so "Scheduled for ..." can be parsed exactly
            timeZone: "UTC",
            utcOffsetMinutes: 0,
          },
        },
        browseId: CHANNEL_ID,
        params: decodeURIComponent(LIVE_PARAMS),
      }),
    });
    if (!response.ok) throw new Error(`YouTube API returned ${response.status}`);

    const data = await response.json();
    const items = extractStreams(data).slice(0, MAX_ITEMS);

    const result = {
      status: "ok",
      channelId: CHANNEL_ID,
      items,
      fetchedAt: new Date().toISOString(),
    };
    cache = { data: result, timestamp: Date.now() };
    return { statusCode: 200, headers, body: JSON.stringify(result) };
  } catch (err) {
    console.error("[youtube-live] error:", err);
    if (cache.data) {
      return { statusCode: 200, headers, body: JSON.stringify({ ...cache.data, stale: true }) };
    }
    return {
      statusCode: 502,
      headers,
      body: JSON.stringify({ status: "error", error: String(err.message || err) }),
    };
  }
};

// Collect every lockup on the Live tab that is upcoming (scheduled) or live right now.
function extractStreams(root) {
  const lockups = [];
  (function walk(o) {
    if (Array.isArray(o)) { o.forEach(walk); return; }
    if (o && typeof o === "object") {
      if (o.lockupViewModel) lockups.push(o.lockupViewModel);
      for (const k in o) walk(o[k]);
    }
  })(root);

  const out = [];
  for (const lv of lockups) {
    const videoId = lv.contentId;
    if (!videoId) continue;
    const texts = collectTexts(lv);
    const badges = collectBadges(lv);
    const title = (lv.metadata && lv.metadata.lockupMetadataViewModel &&
      lv.metadata.lockupMetadataViewModel.title && lv.metadata.lockupMetadataViewModel.title.content) || "";
    const scheduled = texts.find((t) => /^Scheduled for /.test(t));
    const isLive = badges.some((b) => /^LIVE$/i.test(b.trim()));
    if (!scheduled && !isLive) continue;

    const startUtc = scheduled ? parseScheduled(scheduled) : null;
    out.push({
      videoId,
      title,
      program: programName(title),
      status: isLive ? "live" : "upcoming",
      startUtc,
      link: `https://www.youtube.com/watch?v=${videoId}`,
      thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    });
  }
  // Live first, then soonest upcoming
  out.sort((a, b) => (a.status === "live" ? -1 : 0) - (b.status === "live" ? -1 : 0) ||
    String(a.startUtc).localeCompare(String(b.startUtc)));
  return out;
}

function collectTexts(o, acc = []) {
  if (Array.isArray(o)) o.forEach((v) => collectTexts(v, acc));
  else if (o && typeof o === "object") {
    for (const k in o) {
      if ((k === "content" || k === "text") && typeof o[k] === "string") acc.push(o[k]);
      else collectTexts(o[k], acc);
    }
  }
  return acc;
}

function collectBadges(o, acc = []) {
  if (Array.isArray(o)) o.forEach((v) => collectBadges(v, acc));
  else if (o && typeof o === "object") {
    if (o.thumbnailBadgeViewModel && typeof o.thumbnailBadgeViewModel.text === "string") {
      acc.push(o.thumbnailBadgeViewModel.text);
    }
    for (const k in o) collectBadges(o[k], acc);
  }
  return acc;
}

// "Scheduled for 12/4/26, 12:00 AM" (UTC, because the request asked for UTC) -> ISO string
function parseScheduled(s) {
  const m = s.replace(/ | /g, " ").match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4}),?\s+(\d{1,2}):(\d{2})\s*([AP]M)/i);
  if (!m) return null;
  let [, mo, d, y, h, mi, ap] = m;
  y = +y < 100 ? 2000 + +y : +y;
  h = +h % 12 + (/p/i.test(ap) ? 12 : 0);
  return new Date(Date.UTC(y, +mo - 1, +d, h, +mi)).toISOString();
}

// "OPEN HEAVEN ENCOUNTER | December 3, 2026 | ..." -> "Open Heaven Encounter"
function programName(title) {
  let p = (title.split("|")[0] || title).trim();
  if (p && p === p.toUpperCase()) {
    p = p.toLowerCase().replace(/\b([a-z])/g, (c) => c.toUpperCase()).replace(/\bAnd\b/g, "and").replace(/\bOf\b/g, "of");
  }
  return p;
}
