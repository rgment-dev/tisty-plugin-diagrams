# Diagrams

Tisty's official plugin for diagrams: it draws the `mermaid` and `mmd` blocks of
a document, opens each in a window to work on it by hand or in its text, and
gives the drawing for paper, Word and what is shared. Turn it off and no
document loses a word.

It writes only the block you work on, when you press Save, and never reaches the
network.

## What is where

Read `manifest.json` first: what the plugin is, the block it draws and each
permission it asks for, with its reason. Its long list of `bundles` names every
library in the window.

```text
manifest.json     what it is, what it adds and what it asks for
CHANGELOG.md      what changes in each version, for whoever uses it
locales/          what Tisty says of it without opening it, by language
starts/           what each new diagram begins with, by language
src/
  block.ts        in a document: the drawing in its place, with its buttons
  window.tsx      in its own window: where a diagram is worked on
  picture.ts      out of sight: the drawing for paper, Word and what is shared
  ui/             draws, and never calls Tisty
  ui/studio/      the diagram studio, copied from Tisty: see below
  api/            the calls to Tisty, by name, and the Mermaid it lends
  core/           which words are drawn, how Mermaid is set, the ways to export
  words/          what its pages say, by language
tests/            unit, integration and e2e
sdk/              what comes from Tisty: do not edit it
package/          what the build leaves, out of git
```

## How it acts

1. Tisty opens `src/block.ts` over a block. It reads the words and draws them:
   mind maps, tables, flows and classes with the studio, and every other kind
   with Mermaid. Words that draw nothing are shown as code.
2. "Open" asks Tisty for the window, `src/window.tsx`. Each change by hand
   rewrites the Mermaid text, and Save writes it back to the document. If the
   block changed there meanwhile, the window asks which of the two stays.
3. "Export" offers the same ways out in both. Tisty saves the file or fills the
   clipboard.

## The studio is a copy, for now

`src/ui/studio/` and `src/words/studio/` are Tisty's own diagram studio, copied from its
[`packages/tisty-diagrams`](https://github.com/rgment-dev/Tisty/tree/main/packages/tisty-diagrams) and
its `locales/`. Tisty still carries its own. When
it no longer does, that one goes and this stays as the only one, to be laid out
as the rest of the plugin. There it is under AGPL-3.0-only, as the
rest of Tisty; its author gives this copy under this plugin's license.

Until then, change it there first and bring it here whole. Nothing fails when the two
part, so compare them before each version. Three files are apart on purpose, since a
plugin cannot ask Tisty for the system, the language or another block: `macKeys.ts`,
`starting.ts` and `words.ts`.

Its code is left out of the 80 % the tests of a plugin must reach, by `tistyCopies`
in `package.json`, since it is tested where it comes from. Tisty reads that field
only in its own plugins, so in yours it does nothing: all your code counts. It
goes with the other studio.

## Its libraries

- **React Flow**, and the **React** it is made with, only in the window: they
  carry the canvas where shapes are moved, joined and sized. The block and the
  picture are drawn without them.
- **Mermaid** is not in the package. The manifest declares `mermaid@12` in
  `uses`, and Tisty lends the one copy it carries.
- **Tailwind** is there only to build the window: the studio is written with its
  classes, as Tisty is.

## Work on it

You need [Node](https://nodejs.org) 22.18 or later, and Edge or Chrome. You do not need
Tisty's code.

```sh
npm ci
npm run build    # leaves the plugin in package/, which is not kept in git
npm run check    # everything a plugin has to pass, with its tests
```

Tisty does not install this one from its folder: its id is kept for the one Tisty signs.
To see it in the app, take a clone of [Tisty](https://github.com/rgment-dev/Tisty) and zip what
`package/` holds, with `manifest.json` at the root, as
`app/src-tauri/officials-published/diagrams-<version>.zip` there. Write that version and the sha256 of
the file for `diagrams` in `app/src-tauri/officials.json`, and build it. Commit neither of the two.

What comes from Tisty is `sdk/`, and nobody edits it here. `npm run update` brings the
last one Tisty published, with its types, its rules and the languages it speaks: run
`npm run check` after it, which says what this plugin still lacks.

The rules for whoever changes it, people and coding agents alike, are in
[AGENTS.md](AGENTS.md).

## Make a new version

A version is published once: to change anything, make another.

1. **Raise the number,** in a branch, with what changes. The first line writes it in
   `package.json` and its lock; write the same one in `version`, in `manifest.json`, and
   say what changes in `CHANGELOG.md`, under `## 1.2.3`: each new permission, each new
   site it talks to and all that it does in another way.

   ```sh
   npm version 1.2.3 --no-git-tag-version
   npm run check
   ```

2. **Bring it to `main`** with a pull request, and wait for *Check* to end well on `main`
   itself. It runs the tests, and nobody runs them again after it.
3. **Tag that same commit,** once every check it has is green:

   ```sh
   git switch main
   git pull
   git tag v1.2.3
   git push origin v1.2.3
   ```

4. **Propose it in Tisty,** with a pull request that changes two files of
   `community-plugins/rgment-dev/diagrams/`: `manifest.json`, byte for byte the one of
   that tag, and `source.json`, with the commit, the number of this repository and the
   number of its account. These say the three, in that order:

   ```sh
   git rev-parse "v1.2.3^{commit}"
   gh api repos/rgment-dev/tisty-plugin-diagrams --jq '.id, .owner.id'
   ```

   [Its guide](https://github.com/rgment-dev/Tisty/blob/main/community-plugins/README.md)
   says how to write that pull request, with images or a video of the plugin. Nothing is
   skipped for being Tisty's own: a first version waits for the label `plugin: run`, and
   every one passes the same checks.
5. **Approve the signature** in
   [tisty-plugins](https://github.com/rgment-dev/tisty-plugins/actions), once it has
   built and checked it. It makes the only `.zip` there is.
6. **Take it into the installer** of the next Tisty: `app/src-tauri/officials.json` names
   the version it carries, with the SHA-256 of that `.zip`.

## License

[MIT with the AI Reciprocity Terms 1.0](LICENSE). `sdk/` is the template's, and
stays under MIT alone.

The licences of its libraries go in the package, in `NOTICES.txt`.

The French words began in the translation of Tisty by
[sebasconvert-tech](https://github.com/sebasconvert-tech).

AI reciprocity (training, research, and study): see [ART.md](ART.md).
