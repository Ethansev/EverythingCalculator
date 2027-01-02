import { describe, it, expect } from "vitest";
import { isCheckId, newCheckId } from "./checkId";

describe("check ids", () => {
  it("makes eight characters that are easy to read aloud", () => {
    const ids = Array.from({ length: 200 }, newCheckId);
    for (const id of ids) expect(id).toMatch(/^[a-km-z2-9]{8}$/);
    expect(new Set(ids).size).toBe(200);
  });

  it.each([
    { name: "accepts an id it made", id: "k3x9p2m7", valid: true },
    { name: "rejects a shorter id", id: "k3x9p2", valid: false },
    { name: "rejects letters that read as digits", id: "k3x9p2l0", valid: false },
    { name: "rejects a path", id: "../../etc", valid: false },
  ])("$name", ({ id, valid }) => {
    expect(isCheckId(id)).toBe(valid);
  });
});
