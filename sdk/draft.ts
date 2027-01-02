import { call as ask, Refused } from "./bridge.ts";
import type {
  DraftCard,
  DraftFor,
  DraftState,
  Settled,
  TistyCall,
  WhenClosed,
} from "./types/1.1.d.ts";

// A plugin of an older API has this file too, and the types it checks with lack these calls.
const call = ask as TistyCall;

export interface Draft {
  /** What was left without saving the last time, to go on with it, or null. Who may hold nothing there left nothing. */
  left(): Promise<string | null>;
  /** Whether what `left` last gave was written over something that says the `same`, has `changed` or was `lost`. Null when it gave nothing. */
  leftState(): DraftState | null;
  /** Gives Tisty all that is written so far. `print` names what was there when the person began, if anything was. */
  hold(text: string, print?: string | null): Promise<void>;
  /** Lets go of it. */
  drop(): Promise<void>;
  /** Has all that is written held, and gives its name to what saves it: `saveDraft`. */
  settle(ask: (draft: string) => Promise<Settled>): Promise<Settled | null>;
}

/**
 * Saves it, with its last words. Null when there was nothing to save. Until it is done it stays held, as while it waits
 * for the person. It is apart so that a plugin that saves in another way does not carry `drafts.save`.
 */
export const saveDraft = (draft: Draft): Promise<Settled | null> =>
  draft.settle((name) => call("drafts.save", { draft: name }));

const placeOf = ({ of, block, kind, doc, note }: DraftFor): string =>
  JSON.stringify([kind, doc, note ?? false, block, Object.entries(of ?? {}).sort()]);

function goneAlready(error: unknown): Pick<Settled, "answer"> {
  if (error instanceof Refused && error.why === "missing") return { answer: "done" };
  throw error;
}

/**
 * What the person writes for one place, which Tisty keeps until it is saved: closing the page loses nothing.
 * `whenClosed` says what Tisty does with it then. Left out, it saves it.
 */
export function draftFor(
  to: DraftFor,
  { whenClosed }: { readonly whenClosed?: WhenClosed } = {},
): Draft {
  const closing = whenClosed === undefined ? {} : { whenClosed };
  let name: string | null = null;
  // Names the text it went on from, which is what the words of now are written over.
  let taken: string | null = null;
  let latest: { readonly text: string; readonly print?: string } | null = null;
  let line: Promise<void> = Promise.resolve();
  let isQueued = false;
  let became: DraftState | null = null;

  // One call at a time: what is typed while one waits goes in it.
  function send(): Promise<void> {
    if (isQueued) return line;
    isQueued = true;
    line = line
      .catch(() => {})
      .then(async () => {
        isQueued = false;
        if (latest === null) return;
        const known = name === null ? {} : { draft: name };
        name = (await call("drafts.hold", { to, ...latest, ...known, ...closing })).draft;
      });
    return line;
  }

  /** Waits until nothing is in line, also what joins it meanwhile. */
  async function caughtUp(refused: () => Promise<void> | void) {
    let last: Promise<void>;
    do {
      last = line;
      await last.catch(refused);
    } while (last !== line);
  }

  /** Lets go of `before`, once this call is done. What is typed meanwhile waits in line. */
  function letGo(
    asked: Promise<Pick<Settled, "answer">>,
    goesOn: boolean,
    before: typeof latest,
  ): Promise<void> {
    line = asked.then(({ answer }) => {
      if (answer !== "done") return;
      const isAll = latest === before;
      if (isAll) latest = null;
      // By its name Tisty knows what it saved already, and does not write it twice.
      if (isAll || !goesOn) [name, taken] = [null, null];
    });
    return line;
  }

  return {
    async left() {
      became = null;
      try {
        const { items } = await call("drafts.get", to.of === undefined ? {} : { of: to.of });
        // Those of a document come with those of its entries, and two windows may have left one each.
        const mine = items
          .filter((one) => placeOf(one.to) === placeOf(to))
          .reduce<DraftCard | null>((last, one) => (last && last.at > one.at ? last : one), null);
        if (mine === null || latest !== null) return null;
        [name, taken, became] = [mine.draft, mine.print, mine.state];
        return mine.text;
      } catch (error) {
        if (error instanceof Refused && error.why === "denied") return null;
        throw error;
      }
    },
    leftState: () => became,
    hold(text, print = null) {
      const from = print ?? taken;
      latest = from === null ? { text } : { text, print: from };
      return send();
    },
    async settle(ask) {
      // What could not be held before is tried once more, so nothing is saved without its last words.
      await caughtUp(send);
      if (name === null) return null;
      const saving = ask(name);
      await letGo(saving, true, latest);
      return saving;
    },
    async drop() {
      const before = latest;
      await caughtUp(() => {});
      const isLater = latest !== before;
      if (name !== null)
        await letGo(call("drafts.drop", { draft: name }).catch(goneAlready), false, before);
      else if (!isLater) latest = null;
      if (isLater) await send();
    },
  };
}
