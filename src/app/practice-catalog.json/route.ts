import { catalog } from "../../scenarios/catalog";
export const dynamic = "force-static";
export function GET() {
  return Response.json(catalog);
}
