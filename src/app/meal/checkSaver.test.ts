import { describe, it, expect, vi } from "vitest";
import { createCheckSaver } from "./checkSaver";
import type { CheckStore, SavedCheck } from "./checkSaver";
import type { SharedCheck } from "@/utils/meal/checkWire";

const check = (title: string): SharedCheck => ({
  title,
  paymentMethods: [],
  data: { people: [], items: [], charges: [] },
});

function fakeStore() {
  const calls: string[] = [];
  let release: (saved: SavedCheck) => void = () => undefined;
  const store: CheckStore = {
    create: (c) => {
      calls.push(`create ${c.title}`);
      return new Promise((resolve) => {
        release = resolve;
      });
    },
    update: (saved, c) => {
      calls.push(`update ${saved.id} ${c.title}`);
      return Promise.resolve();
    },
  };
  return { store, calls, release: (saved: SavedCheck) => release(saved) };
}

describe("createCheckSaver", () => {
  it("creates the check once and updates it after that", async () => {
    const { store, calls, release } = fakeStore();
    const save = createCheckSaver(store);
    const first = save(check("Nobu"));
    const second = save(check("Nobu Malibu"));
    await vi.waitFor(() => expect(calls).toEqual(["create Nobu"]));
    release({ id: "k3x9p2m7", editToken: "secret" });
    expect(await first).toBe("k3x9p2m7");
    expect(await second).toBe("k3x9p2m7");
    expect(calls).toEqual(["create Nobu", "update k3x9p2m7 Nobu Malibu"]);
  });

  it("tries to create again after a failed create", async () => {
    const calls: string[] = [];
    let attempts = 0;
    const save = createCheckSaver({
      create: (c) => {
        calls.push(`create ${c.title}`);
        attempts += 1;
        return attempts === 1
          ? Promise.reject(new Error("offline"))
          : Promise.resolve({ id: "k3x9p2m7", editToken: "secret" });
      },
      update: () => Promise.resolve(),
    });
    await expect(save(check("Nobu"))).rejects.toThrow("offline");
    expect(await save(check("Nobu"))).toBe("k3x9p2m7");
    expect(calls).toEqual(["create Nobu", "create Nobu"]);
  });

  it("keeps updating a check that was saved before the page was reloaded", async () => {
    const calls: string[] = [];
    const save = createCheckSaver(
      {
        create: () => Promise.reject(new Error("should not create")),
        update: (saved, c) => {
          calls.push(`update ${saved.id} ${c.title}`);
          return Promise.resolve();
        },
      },
      { saved: { id: "k3x9p2m7", editToken: "secret" }, onCreated: () => undefined }
    );
    expect(await save(check("Nobu"))).toBe("k3x9p2m7");
    expect(calls).toEqual(["update k3x9p2m7 Nobu"]);
  });

  it("reports the check it created so the page can remember it", async () => {
    const created: SavedCheck[] = [];
    const save = createCheckSaver(
      {
        create: () => Promise.resolve({ id: "k3x9p2m7", editToken: "secret" }),
        update: () => Promise.resolve(),
      },
      { saved: null, onCreated: (saved) => created.push(saved) }
    );
    await save(check("Nobu"));
    await save(check("Nobu Malibu"));
    expect(created).toEqual([{ id: "k3x9p2m7", editToken: "secret" }]);
  });
});
