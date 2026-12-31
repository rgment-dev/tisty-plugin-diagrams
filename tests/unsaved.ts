import type { Asked, Mine } from "../sdk/simulated.mjs";

type Words = string | null;
type Step =
  | { readonly unsaved: Words }
  | { readonly written: string }
  | { readonly proposed: string };

// Only this file knows which calls tell Tisty what is not saved, so a test says what must not be lost and never how.
const stepOf = ({ method, args }: Asked): Step | null => {
  const { source } = (args ?? {}) as { source: string };
  if (method === "block.hold") return { unsaved: source };
  if (method === "block.update") return { written: source };
  if (method === "block.propose") return { proposed: source };
  return null;
};

/** What Tisty was told of the words, in order: those not saved, or null, and those for the document. */
export const stepsOf = (mine: Mine): Step[] => mine.calls.flatMap((one) => stepOf(one) ?? []);

/** What Tisty was told is not saved each time, from the moment the window opened. */
export const unsavedOf = (mine: Mine): Words[] =>
  stepsOf(mine).flatMap((one) => ("unsaved" in one ? [one.unsaved] : []));

/** How Tisty answers when it is told what is not saved. */
export const whenUnsaved = (answer: (words: Words) => null | Promise<null>) => ({
  "block.hold": ({ source }: { source: Words }) => answer(source),
});
