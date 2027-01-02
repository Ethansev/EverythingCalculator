import { isCheckId } from "@/db/checkId";
import { updateCheck } from "@/db/checks";
import { parseCheckWire } from "@/utils/meal/checkWire";
import { isRecord } from "@/utils/meal/receiptScan";
import { clientKey, rateLimited } from "../../rateLimit";
import { readJsonBody } from "../readJsonBody";

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Context) {
  if (rateLimited(clientKey(request), 60)) return new Response(null, { status: 429 });
  const { id } = await params;
  if (!isCheckId(id)) return new Response(null, { status: 404 });
  const body = await readJsonBody(request);
  if (!body.ok) return new Response(null, { status: body.status });
  if (!isRecord(body.value)) return new Response(null, { status: 400 });
  const { editToken } = body.value;
  const check = parseCheckWire(body.value.check);
  if (typeof editToken !== "string" || check === null) return new Response(null, { status: 400 });
  const updated = await updateCheck(id, editToken, check);
  return new Response(null, { status: updated ? 204 : 404 });
}
