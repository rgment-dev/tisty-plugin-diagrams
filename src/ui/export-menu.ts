import { type ImageKind, WAYS, type WayName } from "../core/ways.ts";
import type { Words } from "../words/index.ts";
import { type Draw, fontNow } from "./drawing.ts";
import { menu } from "./menu.ts";
import { svgFor } from "./studio/read";
import type { Why } from "./why.ts";

/** Each is null where the person does not let it. */
export interface Images {
  readonly save: ((kind: ImageKind, svg: string) => Promise<boolean>) | null;
  readonly copy: ((svg: string) => Promise<void>) | null;
}

export const leaves = ({ save, copy }: Images): boolean => save !== null || copy !== null;

interface Exported {
  readonly source: string;
  readonly dark: boolean;
  readonly draw: Draw;
  readonly images: Images;
  readonly why: Why;
}

interface Hears {
  done(said: string): void;
  failed(said: string): void;
  /** The menu is gone, and whether the keys go back to what opened it. */
  closed(back: boolean): void;
}

// Tisty takes a file or a copy only within a second of the press, so each look is drawn as the menu opens.
function drawnAhead({ source, draw }: Exported) {
  const drawn = async (dark: boolean, ground: boolean) =>
    (await svgFor(source, dark, ground, fontNow(), draw)).svg;
  const looks = [
    { dark: false, ground: true },
    { dark: true, ground: true },
    { dark: false, ground: false },
  ].map((look) => ({ ...look, svg: drawn(look.dark, look.ground) }));
  for (const { svg } of looks) svg.catch(() => {});
  return (dark: boolean, ground: boolean): Promise<string> =>
    looks.find((look) => look.dark === dark && look.ground === ground)?.svg ?? drawn(dark, ground);
}

/** The menu of the ways a diagram leaves as an image, the same in the page and in its window. */
export function exportMenu(
  under: HTMLElement | number,
  exported: Exported,
  words: Words,
  { done, failed, closed }: Hears,
): HTMLElement {
  const { dark, images, why } = exported;
  const { notPainted, notTaken, notWritten, tooBig } = words;
  const drawn = drawnAhead(exported);
  // Trying again is of no use where there is nothing to draw, so it is told apart.
  const taking = async (
    drawing: Promise<string>,
    take: (svg: string) => Promise<void>,
    reasons: Parameters<Why>[1],
  ) => {
    const svg = await drawing.catch(() => null);
    if (svg === null) return failed(words.notDrawn);
    await take(svg).catch((error: unknown) => failed(why(error, reasons) ?? words.notExported));
  };
  const save = (way: WayName, write: NonNullable<Images["save"]>) => {
    const { kind, dark: inDark, ground } = WAYS[way];
    const saving = async (svg: string) => {
      if (await write(kind, svg)) done(words.exported);
    };
    const invalid = kind === "svg" ? notTaken : notPainted;
    void taking(drawn(inDark, ground), saving, { invalid, "too-big": tooBig, failed: notWritten });
  };
  // A copy is pasted wherever, so it keeps the ground of the theme it was copied in.
  const copy = (put: NonNullable<Images["copy"]>) => {
    const copying = async (svg: string) => {
      await put(svg);
      done(words.copiedImage);
    };
    void taking(drawn(dark, true), copying, { invalid: notPainted, "too-big": tooBig });
  };
  const { save: writes, copy: puts } = images;
  const ways = writes
    ? (Object.keys(WAYS) as WayName[]).map((way) => ({
        label: words[way],
        pick: () => save(way, writes),
      }))
    : [];
  const copies = puts
    ? [{ label: words.copyImage, apart: ways.length > 0, pick: () => copy(puts) }]
    : [];
  const choices = [...ways, ...copies];
  return menu(under, words.export, choices, closed);
}
