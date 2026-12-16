// Netlify Function: the live-stream "studio" board.
// Holds the announcements shown in OBS (studio/announcements.html) and the link to the
// current intro video (studio/intro.html, /studio/intro.mp4).
//
// GET  /studio/api/board  -> the board as JSON (anyone; the content is shown on stream anyway)
// POST /studio/api/board  -> save the board (needs the passcode in the X-Studio-Key header)
//
// Stored in Netlify Blobs, so updating announcements never needs a new deploy.
// The passcode is the STUDIO_KEY environment variable in Netlify.
import { getStore } from "@netlify/blobs";
import { timingSafeEqual } from "node:crypto";

const DEFAULT_BOARD = {
  theme: "blue",
  heading: "Announcements",
  seconds: 10,
  items: [
    {
      title: "Wednesday Prayer & Teaching",
      when: "Every Wednesday · 8:30 AM CT",
      body: "Join Pastor Olumide Oni live on YouTube and Facebook.",
      image: "",
      show: true,
    },
  ],
  ticker: "",
  intro: { url: "/studio/intro-video.mp4", title: "Intro video" },
  updated: null,
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      // Short CDN cache so OBS polling costs almost nothing; a save shows within ~15 seconds
      "Netlify-CDN-Cache-Control": status === 200 ? "public, s-maxage=15" : "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });

const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function clean(input) {
  const b = input && typeof input === "object" ? input : {};
  const items = Array.isArray(b.items) ? b.items.slice(0, 30) : [];
  const url = str(b.intro && b.intro.url, 1000);
  return {
    theme: b.theme === "gold" ? "gold" : "blue",
    heading: str(b.heading, 60) || "Announcements",
    seconds: Math.min(60, Math.max(4, parseInt(b.seconds, 10) || 10)),
    items: items.map((i) => ({
      title: str(i && i.title, 120),
      when: str(i && i.when, 120),
      body: str(i && i.body, 600),
      image: /^(https:\/\/|\/)/.test(str(i && i.image, 1000)) ? str(i.image, 1000) : "",
      show: !(i && i.show === false),
    })),
    ticker: str(b.ticker, 600),
    intro: {
      url: /^(https:\/\/|\/)/.test(url) ? url : DEFAULT_BOARD.intro.url,
      title: str(b.intro && b.intro.title, 120) || "Intro video",
    },
    updated: new Date().toISOString(),
  };
}

function keyOk(given) {
  const real = Netlify.env.get("STUDIO_KEY") || "";
  if (!real || !given) return false;
  const a = Buffer.from(String(given));
  const b = Buffer.from(real);
  return a.length === b.length && timingSafeEqual(a, b);
}

export default async (req) => {
  const store = getStore({ name: "studio", consistency: "strong" });

  if (req.method === "GET") {
    const board = await store.get("board", { type: "json" });
    return json(board || DEFAULT_BOARD);
  }

  if (req.method === "POST") {
    if (!keyOk(req.headers.get("x-studio-key"))) return json({ error: "Wrong passcode" }, 401);
    let body;
    try {
      body = await req.json();
    } catch {
      return json({ error: "Bad data" }, 400);
    }
    // "check" only tests the passcode (used when the editor signs in)
    if (body && body.check) return json({ ok: true });
    const board = clean(body);
    await store.setJSON("board", board);
    return json({ ok: true, board });
  }

  return json({ error: "Method not allowed" }, 405);
};

export const config = { path: "/studio/api/board" };
