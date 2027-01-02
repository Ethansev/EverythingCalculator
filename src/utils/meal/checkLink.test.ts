import { describe, it, expect } from "vitest";
import { decodeCheckLink, encodeCheckLink } from "./checkLink";
import { shortenIds } from "./checkWire";
import type { SharedCheck } from "./checkWire";
import type { CheckData } from "./checkData";

const data: CheckData = {
  people: [
    { id: "1798800000001", name: "Ethan", color: "#3B82F6" },
    { id: "1798800000002", name: "Sam", color: "#EF4444" },
  ],
  items: [
    {
      id: "0b5c3f2a-7b4d-4e2a-9c1e-7b4d4e2a9c1e",
      name: "Gyoza",
      price: 9,
      assignedTo: ["1798800000001", "1798800000002"],
      exactSplits: { "1798800000001": 6, "1798800000002": 3 },
    },
    { id: "9d1e0c77-1a2b-4c3d-8e4f-5a6b7c8d9e0f", name: "Udon", price: 15, assignedTo: ["1798800000002"] },
  ],
  charges: [
    {
      id: "4f6a2b1c-0d9e-4f8a-b7c6-d5e4f3a2b1c0",
      kind: "tip",
      label: "Tip",
      mode: "amount",
      value: 5,
      appliesTo: ["1798800000002"],
    },
  ],
  date: "2026-12-31",
  paidBy: "1798800000001",
};

const check: SharedCheck = { title: "Nobu Malibu", paymentMethods: [{ kind: "venmo", handle: "sample-payer" }], data };

describe("shortenIds", () => {
  it("renumbers people, items and charges and every reference to them", () => {
    expect(shortenIds(data)).toEqual({
      people: [
        { id: "1", name: "Ethan", color: "#3B82F6" },
        { id: "2", name: "Sam", color: "#EF4444" },
      ],
      items: [
        { id: "1", name: "Gyoza", price: 9, assignedTo: ["1", "2"], exactSplits: { "1": 6, "2": 3 } },
        { id: "2", name: "Udon", price: 15, assignedTo: ["2"] },
      ],
      charges: [{ id: "1", kind: "tip", label: "Tip", mode: "amount", value: 5, appliesTo: ["2"] }],
      date: "2026-12-31",
      paidBy: "1",
    });
  });

  it("renumbers the people holding units of a line", () => {
    const short = shortenIds({
      ...data,
      items: [
        {
          id: "x",
          name: "Beer",
          price: 21,
          quantity: 3,
          assignedTo: ["1798800000001", "1798800000002"],
          units: { "1798800000002": 2, gone: 2 },
        },
      ],
    });
    expect(short.items[0]).toEqual({
      id: "1",
      name: "Beer",
      price: 21,
      quantity: 3,
      assignedTo: ["1", "2"],
      units: { "2": 2 },
    });
  });

  it("drops references to people who are no longer on the check", () => {
    const short = shortenIds({
      ...data,
      items: [{ id: "x", name: "Udon", price: 15, assignedTo: ["1798800000002", "gone"] }],
      paidBy: "gone",
    });
    expect(short.items[0].assignedTo).toEqual(["2"]);
    expect("paidBy" in short).toBe(false);
  });
});

describe("check links", () => {
  it("carries a whole check in a link-safe token", async () => {
    const token = await encodeCheckLink(check);
    expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(await decodeCheckLink(token)).toEqual({ ...check, data: shortenIds(data) });
  });

  it("keeps a missing Venmo handle missing", async () => {
    const token = await encodeCheckLink({ ...check, paymentMethods: [] });
    expect((await decodeCheckLink(token))?.paymentMethods).toEqual([]);
  });

  it("stays short enough to text for a big table", async () => {
    const people = Array.from({ length: 8 }, (_, i) => ({
      id: `17988000000${i}`,
      name: `Person ${i}`,
      color: "#3B82F6",
    }));
    const items = Array.from({ length: 30 }, (_, i) => ({
      id: crypto.randomUUID(),
      name: `Dish number ${i}`,
      price: 10 + i,
      assignedTo: [people[i % 8].id, people[(i + 3) % 8].id],
    }));
    const token = await encodeCheckLink({ ...check, data: { people, items, charges: [] } });
    expect(token.length).toBeLessThan(1500);
  });

  it.each([
    { name: "text that is not a token", token: "not a token!" },
    { name: "a token that does not decompress", token: "AAAAAAAAAAAA" },
    { name: "an empty token", token: "" },
    { name: "an oversized token", token: "A".repeat(20_000) },
  ])("refuses $name", async ({ token }) => {
    expect(await decodeCheckLink(token)).toBeNull();
  });

  it("refuses a well-formed token whose contents are not a check", async () => {
    const raw = new TextEncoder().encode(JSON.stringify({ t: "x", v: null, d: { people: "no" } }));
    const stream = new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate-raw"));
    const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    const token = btoa(String.fromCharCode(...bytes))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    expect(await decodeCheckLink(token)).toBeNull();
  });

  it("refuses a handle that could not be a Venmo username", async () => {
    const token = await encodeCheckLink({
      ...check,
      paymentMethods: [{ kind: "venmo", handle: "evil.example/pay?x=" }],
    });
    expect(await decodeCheckLink(token)).toBeNull();
  });
});
