import type { SharedCheck } from "@/utils/meal/checkWire";

export type SavedCheck = { id: string; editToken: string };

export type CheckStore = {
  create: (check: SharedCheck) => Promise<SavedCheck>;
  update: (saved: SavedCheck, check: SharedCheck) => Promise<void>;
};

export type SaveCheck = (check: SharedCheck) => Promise<string>;

type Resume = {
  saved: SavedCheck | null;
  onCreated: (saved: SavedCheck) => void;
};

const FRESH: Resume = { saved: null, onCreated: () => undefined };

/** Saves run one at a time, so a wizard session only ever creates one check. */
export function createCheckSaver(store: CheckStore, resume: Resume = FRESH): SaveCheck {
  let saved = resume.saved;
  let queue: Promise<unknown> = Promise.resolve();
  return (check) => {
    const run = queue.then(async () => {
      if (saved === null) {
        saved = await store.create(check);
        resume.onCreated(saved);
      } else {
        await store.update(saved, check);
      }
      return saved.id;
    });
    queue = run.catch(() => undefined);
    return run;
  };
}
