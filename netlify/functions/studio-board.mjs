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

// Shown until the first save from studio/edit. Dawn: Tuesday, Wednesday and Thursday programmes always come first. "until" hides an item after that date (Central Time).
const MR2 = "https://mfmmegaregion2usa.org/img/";
const DEFAULT_BOARD = {
  theme: "blue",
  heading: "Announcements",
  seconds: 12,
  items: [
    { title: "Healing & Deliverance Hour", when: "Every Tuesday · 7:00 PM CT",
      body: "An hour of prayer for healing, deliverance and breakthrough, live from MFM Mega Region 2.",
      image: MR2 + "healing-deliverance-hour.jpg", until: "", show: true },
    { title: "Wednesday Live Service", when: "Every Wednesday · 8:30 AM CT",
      body: "Pastor Olumide Oni opens the Word live on YouTube and Facebook. Invite someone to join you.",
      image: "/img/photos/pastor-oni-gold.jpg", until: "", show: true },
    { title: "Open Heaven Encounter", when: "Every Thursday · 6:00 PM CT",
      body: "Come expecting the heavens to open over your life. Live from MFM Mega Region 2.",
      image: MR2 + "open-heaven-encounter.jpg", until: "", show: true },
    { title: "MFM Ministerial Schools 2027", when: "January 6–15, 2027",
      body: "Registration is open. Start with the School of Biblical Studies. Scan to apply, or call (281) 888-5408.",
      image: MR2 + "announcements/ministerial-schools-2027.jpg", until: "2027-01-15",
      qr: "/studio/qr-ministerial-schools.png", label: "Apply for admission", link: "mfmamerica.org", show: true },
    { title: "Speak to the Womb of the Year 2027", when: "Fri Jan 15 – Sun Jan 17 · Houston",
      body: "Three nights with Dr. D. K. Olukoya at MFM USA Prayer City. Free registration: scan the code or visit the link.",
      image: MR2 + "announcements/speak-to-the-womb-2027-weekend.jpg", until: "2027-01-17",
      qr: "/studio/qr-january.png", link: "mfmmegaregion2usa.org/january", show: true },
    { title: "Ministers' Conference", when: "Sat Jan 16 · 9 AM–12 noon CT",
      body: "A morning conference for ministers during Command the Year 2027 at MFM USA Prayer City, Houston.",
      image: MR2 + "announcements/ministers-conference-2027.jpg", until: "2027-01-16", show: true },
    { title: "Fire for the Week", when: "Free prayer points every Monday",
      body: "A fresh set of MFM prayer points to pray through each week. Read, download and pray along.",
      image: "", until: "",
      qr: "/studio/qr-fire-for-the-week.png", label: "Get them free", link: "mfmmegaregion2usa.org/fire-for-the-week", show: true },
    { title: "Get the Newsletter", when: "Free · twice a month",
      body: "Sermons, prayer points, testimonies and crusade updates from MFM Mega Region 2, straight to your inbox.",
      image: "", until: "",
      qr: "/studio/qr-newsletter.png", label: "Subscribe free", link: "mfmmegaregion2usa.org/subscribe", show: true },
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
      until: /^\d{4}-\d{2}-\d{2}$/.test(str(i && i.until, 10)) ? str(i.until, 10) : "",
      qr: /^(https:\/\/|\/)/.test(str(i && i.qr, 1000)) ? str(i.qr, 1000) : "",
      link: str(i && i.link, 120),
      label: str(i && i.label, 40),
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
