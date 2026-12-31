import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import type { BlockSaid } from "tisty-api";
import { hello, onAsked, onCommands, saidOf } from "../sdk/bridge.ts";
import { holdBlock, proposeBlock, readBlock, writeBlock } from "./api/block.ts";
import { tellHeader } from "./api/header.ts";
import { copyText, imagesAllowed } from "./api/images.ts";
import { drawWithMermaid } from "./api/mermaid.ts";
import { holdUnsaved, leftUnsaved, saveUnsaved } from "./api/unsaved.ts";
import { DiagramWindow, type Hands } from "./ui/DiagramWindow.tsx";
import { drawer } from "./ui/drawing.ts";
import { NotRead } from "./ui/NotRead.tsx";
import { wordsIn } from "./words/index.ts";

const { permissions } = await hello;
// Without it Tisty shows each change to the person, and keeps no draft of the block.
const writes = permissions.includes("blocks.write");

const hands: Hands = {
  block: {
    write: async (source) => {
      const saved = await saveUnsaved();
      if (saved !== "denied") return saved ?? writeBlock(source);
      await proposeBlock(source);
      return "asked";
    },
    propose: proposeBlock,
    read: async () => (await readBlock()).source,
    hold: writes ? holdUnsaved : holdBlock,
    onDecided: (hear) => onAsked("block.decided", hear),
  },
  images: imagesAllowed(permissions),
  draw: drawer(drawWithMermaid),
  why: saidOf,
  copyText: permissions.includes("ui.copy") ? copyText : null,
  tellHeader,
  onButtons: (buttons) =>
    onCommands({
      save: async () => buttons.save(),
      export: ({ left }) => buttons.export(left ?? 0),
    }),
};

const root = createRoot(document.getElementById("root") ?? document.body);
let block: BlockSaid | null = null;
let left: string | null = null;
let refused: unknown = null;

function draw() {
  const { lang, dataset } = document.documentElement;
  const words = wordsIn(lang);
  if (block)
    root.render(
      <StrictMode>
        <DiagramWindow
          source={block.source}
          left={left}
          dark={dataset.theme === "dark"}
          asks={block.asks === true || !writes}
          language={lang}
          words={words}
          hands={hands}
        />
      </StrictMode>,
    );
  else if (refused)
    root.render(
      <NotRead why={saidOf(refused) ?? words.tryAgain} words={words} onRetry={() => void open()} />,
    );
}

async function open() {
  try {
    const read = await readBlock();
    left = writes ? await leftUnsaved() : null;
    block = read;
  } catch (error) {
    refused = error;
  }
  draw();
}

onAsked("look.changed", draw);
await open();
