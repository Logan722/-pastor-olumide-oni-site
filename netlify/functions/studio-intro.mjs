// Netlify Function: a link that never changes for the current intro video.
// /studio/intro.mp4 redirects to whatever video the studio board points to, so the same link
// keeps working in OBS (Media Source, "Local File" unticked) and in WhatsApp/email after the
// video is replaced. Change the video in studio/edit.html; no deploy needed.
import { getStore } from "@netlify/blobs";

const FALLBACK = "/studio/intro-video.mp4";

export default async (req) => {
  let url = FALLBACK;
  try {
    const board = await getStore({ name: "studio", consistency: "strong" }).get("board", { type: "json" });
    if (board && board.intro && board.intro.url) url = board.intro.url;
  } catch {}
  return new Response(null, {
    status: 302,
    headers: {
      Location: new URL(url, req.url).toString(),
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
};

export const config = { path: "/studio/intro.mp4" };
