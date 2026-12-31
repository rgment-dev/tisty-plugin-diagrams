import { isPlacing } from "./draw.ts";

export interface Dragging<What, Where> {
  /**
   * Lets the person take it: with the pointer, or with Alt and an arrow while the focus is in it. The arrows then go from
   * place to place, Enter or the space bar leaves it there, and Escape lets go of it where it was. `what` is asked once taken.
   */
  take(one: HTMLElement, what: () => What): void;
  /** Lets what is taken be left on it. It wears `data-over` while it would land there. */
  land(place: HTMLElement, where: Where): void;
}

// How far the pointer goes before it is a drag and not a press.
const FAR = 5;
// How near an edge what scrolls begins to, and how many pixels a second it goes.
const EDGE = 36;
const SPEED = 700;
const WRITTEN = "input, textarea, select, [contenteditable]";
const HIDDEN = "position:fixed;width:1px;height:1px;margin:0;overflow:hidden;clip-path:inset(50%)";
const ARROWS: Readonly<Record<string, readonly [number, number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

const middle = (one: Element): readonly [number, number] => {
  const { left, top, width, height } = one.getBoundingClientRect();
  return [left + width / 2, top + height / 2];
};

// The words under the pointer are not being chosen.
const noWords = (event: Event): void => event.preventDefault();

// One press takes one thing: the innermost, when what can be taken holds something else that can.
const met = new WeakSet<Event>();

// The oldest macOS Tisty runs on cannot tell.
const isSeen = (one: HTMLElement): boolean =>
  typeof one.checkVisibility !== "function" || one.checkVisibility();

const isWritten = (target: EventTarget | null): boolean =>
  target instanceof Element && target.closest(WRITTEN) !== null;

/** What the pointer carries: the same as was taken, over everything and out of the body, whose parts are of who draws it. */
function shadowOf(one: HTMLElement): HTMLElement {
  const { left, top, width, height } = one.getBoundingClientRect();
  const shadow = one.cloneNode(true) as HTMLElement;
  const { font, color, listStyle, textAlign } = getComputedStyle(one);
  shadow.removeAttribute("data-taken");
  const values = one.querySelectorAll<HTMLSelectElement>("select");
  for (const [at, list] of shadow.querySelectorAll("select").entries())
    list.value = values[at]?.value ?? "";
  for (const named of [shadow, ...shadow.querySelectorAll("[id]")]) named.removeAttribute("id");
  shadow.inert = true;
  shadow.ariaHidden = "true";
  // Out there it inherits nothing of where it was.
  Object.assign(shadow.style, {
    font,
    color,
    listStyle,
    textAlign,
    position: "fixed",
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
    boxSizing: "border-box",
    margin: "0",
    zIndex: "2147483647",
    pointerEvents: "none",
  });
  document.documentElement.append(shadow);
  return shadow;
}

/** Scrolls whatever is under that point and has it near an edge. */
function scrollAt(under: Element | null, x: number, y: number, pixels: number): void {
  const towards = (at: number, from: number, to: number): number =>
    at < from + EDGE ? -pixels : at > to - EDGE ? pixels : 0;
  const isHeld = [document.documentElement, document.body].some((one) =>
    /hidden|clip/.test(getComputedStyle(one).overflow),
  );
  for (let one = under; one; one = one.parentElement) {
    const isPage = one === document.scrollingElement && !isHeld;
    const { overflowX, overflowY } = getComputedStyle(one);
    const box = one.getBoundingClientRect();
    const [left, right] = isPage ? [0, innerWidth] : [box.left, box.right];
    const [top, bottom] = isPage ? [0, innerHeight] : [box.top, box.bottom];
    const across = isPage || /auto|scroll/.test(overflowX) ? towards(x, left, right) : 0;
    const down = isPage || /auto|scroll/.test(overflowY) ? towards(y, top, bottom) : 0;
    if (across || down) one.scrollBy({ left: across, top: down, behavior: "instant" });
  }
}

/**
 * Moves things from one place to another. `left` is told what was taken and where it was left, unless it is where it was.
 * What is taken wears `data-taken`. `say` puts in words the place where it would land, for who hears the page and moves it
 * with the keys. Use it instead of `draggable` and `ondrop`: what the browser drags never lands inside a plugin.
 */
export function dragging<What, Where>(
  left: (what: What, where: Where) => void,
  say?: (where: Where) => string,
): Dragging<What, Where> {
  const places = new WeakMap<Element, Where>();
  const things = new WeakMap<HTMLElement, () => What>();
  const heard = document.createElement("p");
  let taken: {
    one: HTMLElement;
    what: What;
    over: HTMLElement | null;
    hears: AbortController;
  } | null = null;
  heard.setAttribute("role", "status");
  heard.style.cssText = HIDDEN;
  if (say) document.documentElement.append(heard);

  const placeOf = (from: Element | null): HTMLElement | null => {
    let one = from;
    while (one && !places.has(one)) one = one.parentElement;
    return one as HTMLElement | null;
  };

  function aim(place: HTMLElement | null) {
    if (!taken || taken.over === place) return;
    taken.over?.removeAttribute("data-over");
    place?.setAttribute("data-over", "");
    taken.over = place;
  }

  function letGo() {
    if (!taken) return;
    const { one, hears } = taken;
    aim(null);
    taken = null;
    one.removeAttribute("data-taken");
    heard.textContent = "";
    hears.abort();
  }

  function leave() {
    if (!taken) return;
    const { one, what, over } = taken;
    letGo();
    if (over?.isConnected && one.isConnected && over !== placeOf(one))
      left(what, places.get(over) as Where);
  }

  /** Holds it until it is left or let go of, which `signal` tells. Whatever takes the person away lets go of it. */
  function hold(one: HTMLElement, what: () => What): AbortSignal {
    const hears = new AbortController();
    const { signal } = hears;
    taken = { one, what: what(), over: null, hears };
    one.setAttribute("data-taken", "");
    addEventListener("blur", letGo, { signal });
    addEventListener("pagehide", letGo, { signal });
    addEventListener("contextmenu", letGo, { signal });
    addEventListener("selectstart", noWords, { signal });
    document.addEventListener("visibilitychange", letGo, { signal });
    return signal;
  }

  const isLetGoOf = (event: KeyboardEvent): boolean => {
    if (event.key !== "Escape") return false;
    event.preventDefault();
    event.stopImmediatePropagation();
    letGo();
    return true;
  };

  function carry(one: HTMLElement, what: () => What, from: PointerEvent, first: PointerEvent) {
    const signal = hold(one, what);
    const shadow = shadowOf(one);
    const { style } = document.documentElement;
    const { cursor } = style;
    let [x, y] = [first.clientX, first.clientY];
    let before = performance.now();

    const under = () =>
      document.elementFromPoint(
        Math.min(Math.max(x, 0), innerWidth - 1),
        Math.min(Math.max(y, 0), innerHeight - 1),
      );
    const isOut = () => x < 0 || y < 0 || x >= innerWidth || y >= innerHeight;
    const follow = () => {
      shadow.style.translate = `${x - from.clientX}px ${y - from.clientY}px`;
      aim(isOut() ? null : placeOf(under()));
    };
    const step = (now: number) => {
      if (signal.aborted) return;
      if (!one.isConnected) return letGo();
      scrollAt(under(), x, y, Math.ceil((SPEED * Math.min(now - before, 50)) / 1000));
      before = now;
      follow();
      requestAnimationFrame(step);
    };

    // The press ends in a click where it began, and that one opens nothing.
    const quiet = (event: MouseEvent) => {
      // One made with the keys is another.
      if (event.detail === 0) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    const press = new AbortController();
    const isOver = () => setTimeout(() => press.abort());
    addEventListener("click", quiet, { signal: press.signal, capture: true });
    addEventListener("pointerup", isOver, { signal: press.signal });
    addEventListener("pointercancel", isOver, { signal: press.signal });
    // Let go of outside the frame, that press never came to an end here.
    addEventListener("pointerdown", () => press.abort(), { signal: press.signal, capture: true });
    addEventListener("pointermove", ({ buttons }) => buttons === 0 && press.abort(), {
      signal: press.signal,
    });

    signal.addEventListener("abort", () => {
      shadow.remove();
      style.cursor = cursor;
      if (one.hasPointerCapture(from.pointerId)) one.releasePointerCapture(from.pointerId);
    });
    // Held, it goes on being told of the pointer past the edge of the frame.
    one.setPointerCapture(from.pointerId);
    getSelection()?.removeAllRanges();
    style.cursor = "grabbing";
    one.addEventListener("lostpointercapture", letGo, { signal });
    addEventListener("pointercancel", letGo, { signal });
    addEventListener("keydown", isLetGoOf, { signal, capture: true });
    addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerId !== from.pointerId) return;
        if (event.buttons === 0) return letGo();
        [x, y] = [event.clientX, event.clientY];
        follow();
      },
      { signal },
    );
    addEventListener(
      "pointerup",
      (event) => {
        if (event.pointerId !== from.pointerId) return;
        [x, y] = [event.clientX, event.clientY];
        follow();
        leave();
      },
      { signal },
    );
    follow();
    requestAnimationFrame(step);
  }

  function press(one: HTMLElement, what: () => What, from: PointerEvent) {
    if (met.has(from) || from.button !== 0 || !from.isPrimary || isWritten(from.target)) return;
    met.add(from);
    if (taken) return;
    const waits = new AbortController();
    const { signal } = waits;
    const forget = () => waits.abort();
    addEventListener("pointerup", forget, { signal });
    addEventListener("pointercancel", forget, { signal });
    addEventListener("selectstart", noWords, { signal });
    addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerId !== from.pointerId) return;
        if (event.buttons === 0 || !one.isConnected) return forget();
        if (Math.hypot(event.clientX - from.clientX, event.clientY - from.clientY) < FAR) return;
        forget();
        carry(one, what, from, event);
      },
      { signal },
    );
  }

  function goTo(one: HTMLElement, [across, down]: readonly [number, number]) {
    const from = taken?.over ?? placeOf(one) ?? one;
    const [x, y] = middle(from);
    let [next, nearest]: [HTMLElement | null, number] = [null, Number.POSITIVE_INFINITY];
    for (const place of document.querySelectorAll<HTMLElement>("[data-lands]")) {
      if (place === from || !places.has(place) || !isSeen(place)) continue;
      const [toX, toY] = middle(place);
      const ahead = (toX - x) * across + (toY - y) * down;
      // What lies aside counts for more, so an arrow keeps to its row or its column.
      const far = ahead + 3 * Math.abs((toX - x) * down + (toY - y) * across);
      if (ahead > 1 && far < nearest) [next, nearest] = [place, far];
    }
    if (!next) return;
    aim(next);
    next.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (say) heard.textContent = say(places.get(next) as Where);
  }

  function carryWithKeys(one: HTMLElement, what: () => What) {
    const signal = hold(one, what);
    aim(placeOf(one));
    addEventListener("pointerdown", letGo, { signal, capture: true });
    one.addEventListener("focusout", () => isPlacing() || letGo(), { signal });
    addEventListener(
      "keydown",
      (event) => {
        if (isLetGoOf(event)) return;
        const way = ARROWS[event.key];
        if (!way && event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        event.stopImmediatePropagation();
        if (!one.isConnected) letGo();
        else if (way) goTo(one, way);
        else leave();
      },
      { signal, capture: true },
    );
  }

  return {
    take(one, asked) {
      const isKnown = things.has(one);
      things.set(one, asked);
      if (isKnown) return;
      const what = () => (things.get(one) ?? asked)();
      one.addEventListener("dragstart", (event) => event.preventDefault());
      one.addEventListener("pointerdown", (event) => press(one, what, event));
      one.addEventListener("keydown", (event) => {
        const way = ARROWS[event.key];
        if (taken || event.defaultPrevented || !event.altKey || !way || isWritten(event.target))
          return;
        event.preventDefault();
        carryWithKeys(one, what);
        goTo(one, way);
      });
    },
    land(place, where) {
      places.set(place, where);
      place.setAttribute("data-lands", "");
    },
  };
}
