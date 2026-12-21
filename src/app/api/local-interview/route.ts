import { readFile } from "node:fs/promises";
import { isAbsolute } from "node:path";
import { createHash } from "node:crypto";
import { validWorkshop } from "../../../engine/workshop";

const headers = {
  "Cache-Control": "private, no-store",
  "Cross-Origin-Resource-Policy": "same-origin",
};
const missing = () => new Response(null, { status: 404, headers });
export async function POST(request: Request) {
  if (
    process.env.NODE_ENV !== "development" ||
    request.headers.get("host") !== "127.0.0.1:3189" ||
    request.headers.get("origin") !== "http://127.0.0.1:3189" ||
    request.headers.get("sec-fetch-site") !== "same-origin" ||
    request.headers.get("x-local-interview") !== "1"
  )
    return missing();
  try {
    if (request.headers.get("x-review-mode") === "workshop") {
      const path = (
        await readFile(".local-review/case-path.txt", "utf8")
      ).trim();
      if (!isAbsolute(path) || !path.endsWith(".json")) return missing();
      const json = await readFile(/* turbopackIgnore: true */ path, "utf8");
      if (json.length > 64000) return missing();
      const data: unknown = JSON.parse(json);
      if (!validWorkshop(data)) return missing();
      return Response.json(
        { data, revision: createHash("sha256").update(json).digest("hex") },
        { headers },
      );
    }
    const file = (
      await readFile(".local-review/draft-path.txt", "utf8")
    ).trim();
    if (!isAbsolute(file) || !file.endsWith(".json")) return missing();
    const json = await readFile(/* turbopackIgnore: true */ file, "utf8");
    if (json.length > 16000) return missing();
    const { title, version, topics, reflection, context, source, reference } =
      JSON.parse(json);
    const text = (value: unknown) =>
      typeof value === "string" && value.trim() && value.length < 700;
    if (
      ![title, version, reflection, context, source, reference].every(text) ||
      !/^\d+\.\d+\.\d+$/.test(version) ||
      ![source, reference].every(
        (url) => new URL(url).origin === "https://www.nhlbi.nih.gov",
      ) ||
      !Array.isArray(topics) ||
      topics.length !== 6 ||
      !topics.every(
        (row) => Array.isArray(row) && row.length === 4 && row.every(text),
      )
    )
      return missing();
    return Response.json(
      {
        title,
        version,
        topics,
        reflection,
        context,
        source,
        reference,
        hash: createHash("sha256").update(json).digest("hex"),
      },
      { headers },
    );
  } catch {
    return missing();
  }
}
