import { made } from "../../sdk/draw.ts";
import type { Words } from "../words/index.ts";

const TOLD_MS = 2_500;
// A longer sentence stays for as long as it takes to read.
const LETTER_MS = 70;

interface Actions {
  /** Null where nothing may leave as an image. */
  readonly exportFrom: ((button: HTMLButtonElement) => void) | null;
  /** Opens the diagram's window, or null where Tisty opens none. */
  readonly open: (() => void) | null;
}

export interface Bar {
  readonly box: HTMLElement;
  setWords(words: Words): void;
  tell(said: string): void;
}

export function barWith({ exportFrom, open }: Actions): Bar {
  const said = made("output");
  const exporting =
    exportFrom &&
    made("button", {
      type: "button",
      ariaHasPopup: "menu",
      onclick: ({ currentTarget }: MouseEvent) => exportFrom(currentTarget as HTMLButtonElement),
    });
  const opening = open && made("button", { type: "button", onclick: open });
  let telling: ReturnType<typeof setTimeout> | undefined;
  return {
    box: made("div", { className: "diagram-bar" }, said, ...[exporting, opening].filter((one) => one !== null)),
    setWords(words) {
      if (exporting) exporting.textContent = words.export;
      if (opening) opening.textContent = words.open;
    },
    tell(what) {
      said.textContent = what;
      clearTimeout(telling);
      telling = setTimeout(
        () => said.replaceChildren(),
        Math.max(TOLD_MS, what.length * LETTER_MS),
      );
    },
  };
}
