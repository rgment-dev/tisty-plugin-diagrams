import { call, Refused } from "../../sdk/bridge.ts";
import { draftFor } from "../../sdk/draft.ts";

const words = draftFor({ block: "open" }, { whenClosed: "ask" });
let latest = "";
let isTold = false;

/** What the person left here without saving, or null. With no way to know, the window opens all the same. */
export const leftUnsaved = (): Promise<string | null> => words.left().catch(() => null);

/** Tells what is not written yet, or null: Tisty asks before the window closes over it, and keeps it if it is cut. */
export async function holdUnsaved(source: string | null): Promise<void> {
  isTold = source !== null;
  if (source !== null) latest = source;
  await (source === null ? words.drop() : words.hold(source));
}

// Only holding tells it: a draft that may not be saved is said to be missing.
const mayNotWrite = (): Promise<boolean> =>
  words.hold(latest).then(
    () => false,
    (error: unknown) => error instanceof Refused && error.why === "denied",
  );

/**
 * Saves all that is held, and gives back what the document says by then. Null when Tisty could not put it there by
 * itself, and denied when the person took the permission with the window open.
 */
export async function saveUnsaved(): Promise<{ readonly saved: string } | "denied" | null> {
  let saved = "";
  try {
    const settled = await words.settle((draft) => {
      // What is typed from here on goes in the next save.
      saved = latest;
      return call("drafts.save", { draft });
    });
    if (settled) return settled.answer === "done" ? { saved } : null;
  } catch {
    // Whoever saves goes on another way, which says why if it is refused too.
  }
  // Asked with nothing to save, it would hold again what the person undid.
  return isTold && (await mayNotWrite()) ? "denied" : null;
}
