import { createCheck } from "@/db/checks";
import { parseCheckWire } from "@/utils/meal/checkWire";
import { clientKey, rateLimited } from "../rateLimit";
import { readJsonBody } from "./readJsonBody";

export async function POST(request: Request) {
  if (rateLimited(clientKey(request))) return new Response(null, { status: 429 });
  const body = await readJsonBody(request);
  if (!body.ok) return new Response(null, { status: body.status });
  const check = parseCheckWire(body.value);
  if (check === null) return new Response(null, { status: 400 });
  return Response.json(await createCheck(check), { status: 201 });
}
