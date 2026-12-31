import type { DraftCard, Settled } from "tisty-api";
import { type Asked, type Mine, refuses } from "../sdk/simulated.mjs";

type Words = string | null;
type Step =
  | { readonly unsaved: Words }
  | { readonly written: string }
  | { readonly proposed: string };

// Only this file knows which calls tell Tisty what is not saved, so a test says what must not be lost and never how.
const stepOf = ({ method, args }: Asked): Step | null => {
  const { source, text } = (args ?? {}) as { source: string; text: string };
  if (method === "block.hold") return { unsaved: source };
  if (method === "drafts.hold") return { unsaved: text };
  // Asked as the window opens: until something is held, nothing is.
  if (method === "drafts.get" || method === "drafts.drop") return { unsaved: null };
  if (method === "block.update") return { written: source };
  if (method === "block.propose") return { proposed: source };
  return null;
};

/** What Tisty was told of the words, in order: those not saved, or null, and those for the document. */
export const stepsOf = (mine: Mine): Step[] => mine.calls.flatMap((one) => stepOf(one) ?? []);

/** What Tisty was told is not saved each time, from the moment the window opened. */
export const unsavedOf = (mine: Mine): Words[] =>
  stepsOf(mine).flatMap((one) => ("unsaved" in one ? [one.unsaved] : []));

const NAME = "d-1";

const card = (text: string): DraftCard => ({
  draft: NAME,
  to: { block: "open" },
  text,
  print: "5e1f",
  at: "2026-12-30T10:00:00Z",
  state: "same",
  whenClosed: "ask",
  whole: true,
});

/** The names under which the words were held, one for each time. */
export const namesOf = (mine: Mine): unknown[] =>
  mine.calls.flatMap(({ method, args }) =>
    method === "drafts.hold" ? [(args as { draft?: unknown }).draft ?? null] : [],
  );

const settled = (answer: Settled["answer"]): Settled => ({
  answer,
  things: [],
  print: null,
  review: null,
});

/** How many times Tisty was asked to save what it holds. */
export const savesOf = (mine: Mine): number => mine.asked("drafts.save").length;

/** A Tisty that saves what it holds, once `answer` lets it. */
export const savesHeld = (answer: () => null | Promise<null> = () => null) => ({
  "drafts.save": async (): Promise<Settled> => {
    await answer();
    return settled("done");
  },
});

/** How Tisty answers when it is told what is not saved, with what the person left the last time. It saves none by itself. */
export const whenUnsaved = (
  answer: (words: Words) => null | Promise<null> = () => null,
  left: Words = null,
) => ({
  "drafts.get": () => ({ items: left === null ? [] : [card(left)], next: null, total: null }),
  "drafts.hold": async ({ text }: { text: string }) => {
    await answer(text);
    return card(text);
  },
  "drafts.save": (): Settled => settled("waiting"),
  "drafts.drop": async (): Promise<Settled> => {
    await answer(null);
    return settled("done");
  },
});

/** A Tisty that cannot say what was left. */
export const notToldLeft = { ...whenUnsaved(), "drafts.get": refuses("failed") };
