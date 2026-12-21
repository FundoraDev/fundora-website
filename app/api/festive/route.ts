import { connection } from "next/server";
import { getFestiveSeason } from "@/lib/festive-server";

// Same-origin answer to "which festive season is on?" for the browser. The website server asks the admin
// (Admin > Settings > Festive mode) so visitors' browsers never call the admin (no CORS, no admin URL in the page).
// Short CDN cache: a change reaches visitors within seconds. Only exists in the interactive build.
export async function GET() {
  if (process.env.NEXT_PUBLIC_FX !== "1") return new Response(null, { status: 404 });
  await connection();
  const season = await getFestiveSeason();
  return Response.json({ season }, { headers: { "Cache-Control": "public, max-age=0, s-maxage=10" } });
}
