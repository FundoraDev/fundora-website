// A stand-in for the admin's public festive endpoint, for testing the website end to end
// without the admin. Run it, start the website with FESTIVE_API_URL pointing at it, then:
//   node scripts/festive-stub.mjs                       (serves http://localhost:4999)
//   curl -X POST 'localhost:4999/__set?season=christmas'   (or season=none)
//   FESTIVE_API_URL=http://localhost:4999/api/public/festive FESTIVE_REVALIDATE_SECONDS=1 NEXT_PUBLIC_FX=1 npm run dev -- -p 3467
import http from "node:http";
let season = null;
http
  .createServer((req, res) => {
    const url = new URL(req.url, "http://x");
    if (url.pathname === "/__set") {
      const s = url.searchParams.get("season");
      season = !s || s === "none" ? null : s;
      res.end(JSON.stringify({ ok: true, season }));
    } else if (url.pathname === "/__down") {
      res.statusCode = 503;
      res.end("down");
    } else if (url.pathname === "/api/public/festive") {
      if (season === "__fail") { res.statusCode = 500; res.end("boom"); return; }
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ season, updatedAt: season ? new Date().toISOString() : null }));
    } else {
      res.statusCode = 404;
      res.end();
    }
  })
  .listen(4999, () => console.log("festive stub on :4999"));
