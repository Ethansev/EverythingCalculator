import type { SharedCheck } from "@/utils/meal/checkWire";

export type SavedCheck = { id: string; editToken: string };

export type CheckStore = {
  create: (check: SharedCheck) => Promise<SavedCheck>;
  update: (saved: SavedCheck, check: SharedCheck) => Promise<void>;
};

export type SaveCheck = (check: SharedCheck) => Promise<string>;

/** Saves run one at a time, so a wizard session only ever creates one check. */
export function createCheckSaver(store: CheckStore): SaveCheck {
  let saved: SavedCheck | null = null;
  let queue: Promise<unknown> = Promise.resolve();
  return (check) => {
    const run = queue.then(async () => {
      if (saved === null) {
        saved = await store.create(check);
      } else {
        await store.update(saved, check);
      }
      return saved.id;
    });
    queue = run.catch(() => undefined);
    return run;
  };
}
