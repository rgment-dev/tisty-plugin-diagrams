import { useEffect, useState } from "react";
import type { BlockDecidedArgs } from "tisty-api";
import { asRead } from "./studio/read";

export interface Block {
  /** Gives back what was saved, which may bring words typed meanwhile. Told is a refusal Tisty has already explained, and asked, that the person is to decide. */
  write(source: string): Promise<{ readonly saved: string } | "changed" | "told" | "asked">;
  /** Asks the person for the change, whose answer comes to `onDecided`. */
  propose(source: string): Promise<void>;
  read(): Promise<string>;
  /** Tells what is not written yet, or null, so nothing closes over it without asking. It refuses what Tisty did not take. */
  hold(source: string | null): Promise<void>;
  onDecided(hear: (said: BlockDecidedArgs) => void): void;
}

/** What the document says, with what the window has still to be saved: the person picks one. */
export interface Theirs {
  readonly source: string;
  /** Whether what the window has was left from another time. */
  readonly wasLeft: boolean;
}

/** The text of a diagram and what its document has of it. `asks` where Tisty shows each change to the person. */
export function useSaving(
  source: string,
  left: string | null,
  asks: boolean,
  block: Block,
  whyNot: (error: unknown) => string,
) {
  const [text, setText] = useState(left ?? source);
  const [kept, setKept] = useState(() => asRead(source));
  // Words in a field of the studio, which reach the text only once the field is left.
  const [typing, setTyping] = useState(false);
  const [saving, setSaving] = useState(false);
  // Tisty says in its header what went well, so only what did not is said here.
  const [notSaved, setNotSaved] = useState<string | null>(null);
  const [notHeld, setNotHeld] = useState(false);
  // Nothing the person left, or that changed in the document meanwhile, is decided without them.
  const [theirs, setTheirs] = useState<Theirs | null>(() =>
    left === null || asRead(left) === asRead(source) ? null : { source, wasLeft: true },
  );
  const [askedAgain, setAskedAgain] = useState(0);
  const unsaved = asRead(text) !== kept;
  const held = unsaved || typing ? text : null;

  /** Whether the person has still to decide. */
  const write = async (): Promise<boolean> => {
    const said = await block.write(text);
    if (said === "changed") setTheirs({ source: await block.read(), wasLeft: false });
    else if (typeof said === "object") {
      setTheirs(null);
      setKept(asRead(said.saved));
    }
    return said === "asked";
  };

  const saveAnyway = async () => {
    setSaving(true);
    setNotSaved(null);
    try {
      if (asks) await block.propose(text);
      // A proposal goes on until the person decides.
      else if (!(await write())) setSaving(false);
    } catch (error) {
      setSaving(false);
      setNotSaved(whyNot(error));
    }
  };

  const save = () => {
    if (saving || !unsaved) return;
    // Only their answer writes over what the document says now.
    if (theirs === null) void saveAnyway();
    else setAskedAgain((times) => times + 1);
  };

  useEffect(() => {
    block.onDecided(({ answer, source: says }) => {
      setSaving(false);
      if (answer === "done") {
        setTheirs(null);
        setKept(asRead(says));
      } else if (asRead(says) !== kept) setTheirs({ source: says, wasLeft: false });
    });
  }, [block, kept]);

  useEffect(() => {
    let current = true;
    const refused = () => {
      if (current) setNotHeld(held !== null);
    };
    block.hold(held).then(() => current && setNotHeld(false), refused);
    return () => {
      current = false;
    };
  }, [block, held]);

  const takeTheirs = () => {
    if (theirs === null) return;
    setText(theirs.source);
    setKept(asRead(theirs.source));
    setTheirs(null);
    setNotSaved(null);
  };

  return {
    text,
    setText,
    typing,
    setTyping,
    saving,
    notSaved,
    notHeld,
    theirs,
    // What Tisty calls not saved, so its button and its words never part.
    canSave: held !== null,
    askedAgain,
    save,
    saveAnyway,
    takeTheirs,
  };
}
