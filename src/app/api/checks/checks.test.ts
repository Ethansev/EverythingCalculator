import { beforeEach, describe, expect, it, vi } from "vitest";
import { toCheckWire } from "@/utils/meal/checkWire";
import type { SharedCheck } from "@/utils/meal/checkWire";

const store = vi.hoisted(() => ({
  createCheck: vi.fn(),
  updateCheck: vi.fn(),
}));

vi.mock("@/db/checks", () => store);
vi.mock("../rateLimit", () => ({ rateLimited: vi.fn(() => false), clientKey: () => "test" }));

import { rateLimited } from "../rateLimit";
import { POST } from "./route";
import { PUT } from "./[id]/route";

const check: SharedCheck = {
  title: "Nobu Malibu",
  paymentMethods: [],
  data: {
    people: [{ id: "1", name: "Sam", color: "#EF4444" }],
    items: [{ id: "1", name: "Udon", price: 15, assignedTo: ["1"] }],
    charges: [],
  },
};
const wire = toCheckWire(check);

const request = (method: string, body: unknown) =>
  new Request("http://localhost/api/checks", {
    method,
    headers: { "content-type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

const params = (id: string) => ({ params: Promise.resolve({ id }) });

beforeEach(() => {
  vi.clearAllMocks();
  store.createCheck.mockResolvedValue({ id: "k3x9p2m7", editToken: "secret" });
  store.updateCheck.mockResolvedValue(true);
});

describe("POST /api/checks", () => {
  it("saves a valid check and answers with its id and edit token", async () => {
    const response = await POST(request("POST", wire));
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ id: "k3x9p2m7", editToken: "secret" });
    expect(store.createCheck).toHaveBeenCalledWith(check);
  });

  it.each([
    { name: "a body that is not JSON", body: "{oops", status: 400 },
    { name: "a check with no title", body: { ...wire, t: "" }, status: 400 },
    { name: "a body over the size limit", body: { ...wire, pad: "x".repeat(210_000) }, status: 413 },
  ])("refuses $name", async ({ body, status }) => {
    const response = await POST(request("POST", body));
    expect(response.status).toBe(status);
    expect(store.createCheck).not.toHaveBeenCalled();
  });

  it("refuses a caller who is over the rate limit", async () => {
    vi.mocked(rateLimited).mockReturnValueOnce(true);
    const response = await POST(request("POST", wire));
    expect(response.status).toBe(429);
    expect(store.createCheck).not.toHaveBeenCalled();
  });
});

describe("PUT /api/checks/[id]", () => {
  it("updates the check when the edit token is sent", async () => {
    const response = await PUT(request("PUT", { editToken: "secret", check: wire }), params("k3x9p2m7"));
    expect(response.status).toBe(204);
    expect(store.updateCheck).toHaveBeenCalledWith("k3x9p2m7", "secret", check);
  });

  it.each([
    {
      name: "an id that is not a check id",
      id: "nope",
      body: { editToken: "secret", check: wire },
      status: 404,
    },
    { name: "a missing edit token", id: "k3x9p2m7", body: { check: wire }, status: 400 },
    {
      name: "a check that does not parse",
      id: "k3x9p2m7",
      body: { editToken: "secret", check: { ...wire, t: "" } },
      status: 400,
    },
  ])("refuses $name", async ({ id, body, status }) => {
    const response = await PUT(request("PUT", body), params(id));
    expect(response.status).toBe(status);
    expect(store.updateCheck).not.toHaveBeenCalled();
  });

  it("answers 404 when the id and edit token match no check", async () => {
    store.updateCheck.mockResolvedValue(false);
    const response = await PUT(request("PUT", { editToken: "wrong", check: wire }), params("k3x9p2m7"));
    expect(response.status).toBe(404);
  });
});
