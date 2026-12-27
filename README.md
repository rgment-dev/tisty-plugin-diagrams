# Diagrams

Draws the Mermaid diagrams of your documents in
[Tisty](https://www.tisty.app/), right where they are.

- Open a diagram in its own window to work on its text or, in the kinds that allow
  it, by hand.
- Export it as PNG, JPG or SVG, or copy it.
- The drawing also appears on paper, in Word and in what you share.

It is one of Tisty's official plugins, and comes with it, turned on.

## Your documents

- It only writes the diagram you are working on, when you press **Save**.
- If you turn the plugin off, each diagram stays in its document as Mermaid text.
- It never connects to the internet.

## Its libraries

- [React Flow](https://reactflow.dev), on React, moves and joins the shapes. Only the
  window uses it.
- [Mermaid](https://mermaid.js.org) is not included: Tisty lends its own copy, which the
  manifest asks for in `uses`.
- Tailwind only builds the styles of the window.

`bundles`, in the manifest, lists every library included.

## Develop

Requires [Node.js](https://nodejs.org) 22.18 or later, and Edge or Chrome for the
tests.

```sh
npm ci
npm run build    # builds the plugin in package/
npm run check    # runs the tests and every check of the directory
npm run update   # brings the latest sdk/
```

Tisty reserves the id of this plugin, so **Install it from its folder** does not
accept it. To see it in the app,
[build Tisty with it](https://github.com/rgment-dev/Tisty/blob/main/CONTRIBUTING.md#the-official-plugins).

## The code

| Where | What it has |
| :-- | :-- |
| `manifest.json` | What the plugin adds and each permission, with its reason |
| `src/block.ts` | The drawing in the document, with its buttons |
| `src/window.tsx` | The window where a diagram is edited |
| `src/picture.ts` | The drawing for paper, Word and what is shared |
| `starts/` | What each new diagram begins with |
| `src/ui/` | What is drawn. It never calls Tisty. |
| `src/api/` | The calls to Tisty |
| `src/core/` | The plugin's own rules, with no screen and no Tisty |
| `src/words/`, `locales/` | The texts, in each language |
| `sdk/` | Comes from Tisty. Do not edit it. |

`src/ui/studio/` and `src/words/studio/` are copied from Tisty. While Tisty keeps its
own in `packages/tisty-diagrams`, change it there first and bring it here whole, except
`macKeys.ts`, `starting.ts` and `words.ts`, which differ on purpose. That is why
`tistyCopies`, in `package.json`, leaves `src/ui/studio/` out of the coverage of the tests.

Before changing anything, read [AGENTS.md](AGENTS.md). To make your own plugin,
start with [Create your first plugin](https://plugins.tisty.app/first-plugin).

## Publish a version

It goes through the same review as any other plugin.

1. [Propose it](https://plugins.tisty.app/propose) the first time, or publish a
   [new version](https://plugins.tisty.app/versions). Its folder is
   `community-plugins/rgment-dev/diagrams/`.
2. Approve its signature in
   [tisty-plugins](https://github.com/rgment-dev/tisty-plugins/actions).
3. [Fix the version](https://github.com/rgment-dev/Tisty/blob/main/CONTRIBUTING.md#the-official-plugins)
   that the next Tisty includes.

## License

[MIT with the AI Reciprocity Terms 1.0](LICENSE). `sdk/` is the template's, and
stays under MIT alone.

In Tisty, the studio copied here is under AGPL-3.0-only, as the rest of Tisty; its
author gives this copy under this plugin's license.

The licences of its libraries go in the package, in `NOTICES.txt`.

The French words began in the translation of Tisty by
[sebasconvert-tech](https://github.com/sebasconvert-tech).

AI reciprocity (training, research, and study): see [ART.md](ART.md).
