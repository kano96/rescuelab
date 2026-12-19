import { catalog } from "../scenarios/catalog";
import { createService, Refused } from "./service";
const service = createService(catalog);
setInterval(service.sweep, 60000).unref();
const limit = 65536;
async function body(req: Request) {
  const reader = req.body?.getReader();
  if (!reader) throw new Refused(400);
  const data = new Uint8Array(limit);
  let used = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (used + value.length > limit) {
      await reader.cancel();
      throw new Refused(413);
    }
    data.set(value, used);
    used += value.length;
  }
  return JSON.parse(new TextDecoder().decode(data.subarray(0, used)));
}
export async function POST(req: Request) {
  const host = req.headers.get("host");
  const headers = { "cache-control": "private, no-store" };
  if (
    !host ||
    !/^127\.0\.0\.1:\d+$/.test(host) ||
    req.headers.get("origin") !== "http://" + host ||
    req.headers.get("content-type") !== "application/json"
  )
    return new Response(null, { status: 403, headers });
  try {
    return Response.json(service.request(await body(req)), { headers });
  } catch (error) {
    return new Response(null, {
      status: error instanceof Refused ? error.status : 400,
      headers,
    });
  }
}
