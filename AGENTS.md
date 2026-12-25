# Rules for coding agents

The same rules as for people. The person you work for answers for what you send.

1. **Read the [README](README.md) and [sdk/README.md](sdk/README.md) before you change
   anything.** The first says how this plugin is laid out, the second how any plugin
   works.
2. **Only collaborators open pull requests.** For anyone else, draft an issue of
   [Tisty](https://github.com/rgment-dev/Tisty/issues) for the person to open.
3. **Never edit `sdk/` by hand.** It is Tisty's, and `npm run update` brings it.
   `package/` is built, and never goes in git.
4. **Take from Tisty only what its API gives.** No code copied from its window, and no
   way around a permission.
5. **Ask for no permission, and bring no library, that the person did not decide.**
   Each one is read by whoever installs the plugin.
6. **Never publish a version.** The tag, the proposal in Tisty and the approval of the
   signature are the owner's.
7. **Loosen no test to make something pass.** Every call to Tisty is tested answered
   and denied.
8. **What a person reads is in `locales/` and `src/words/`,** in English, Spanish and
   French at once. The Spanish is neutral, with «tú».
9. **No comments that narrate the code, and no `TODO`.**
10. **Do only what was asked.** No refactors, renames or formatting on the way.
11. **Test before the pull request, and invent nothing.** Say what you ran, on which
    system, and what you could not run.
12. **One-line commits in English:** `type(scope): change`, 112 characters at most.
    Branches are `kind/what`, in lowercase, from the latest `main`.
13. **Name no tools** in the branch, the commits or the pull request. No co-authors,
    signatures or session links. Add no settings, plans or notes of your own.
14. **Vulnerabilities are private:** see
    [Tisty's policy](https://github.com/rgment-dev/Tisty/blob/main/SECURITY.md).
15. **Only the owner edits this file.**

## Checks

```sh
npm ci
npm run check
```
