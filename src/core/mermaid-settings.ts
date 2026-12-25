import { LONGEST_SOURCE } from "./drawable.ts";

// Mermaid darkens a pie's slices from its own dark greys, so on a dark sheet they would all read as one.
const DARK_PIE = [
  "#7cb4ff",
  "#ffb066",
  "#6fd6a0",
  "#ff8fa3",
  "#b9a2ff",
  "#f2d05e",
  "#5fd3e0",
  "#f5a3cf",
  "#a8d46b",
  "#d9a98a",
  "#95a6ff",
  "#e09cf0",
];

// Mermaid's light pie and bars start from near-white pastels, so on white paper they fade into the sheet.
const LIGHT_PIE = [
  "#2f6fd6",
  "#c25410",
  "#1d8556",
  "#c93558",
  "#7052d1",
  "#a06600",
  "#11798c",
  "#b23f88",
  "#4f7f14",
  "#99593a",
  "#4859cc",
  "#9441b3",
];

const painted = (palette: readonly string[], words: string, ground: string) => ({
  ...Object.fromEntries(palette.map((color, at) => [`pie${at + 1}`, color])),
  pieSectionTextColor: words,
  pieStrokeColor: ground,
  pieOuterStrokeColor: ground,
  xyChart: { plotColorPalette: palette.join(","), dataLabelColor: words },
});

const darkPie = painted(DARK_PIE, "#141416", "#232326");
// Mermaid lays slices at 70 % over the sheet; on white that would wash out the colour its white words are measured against.
// The ring around the pie goes, so a page with a coloured ground does not frame it in white.
const lightPie = {
  ...painted(LIGHT_PIE, "#ffffff", "#ffffff"),
  pieOpacity: "1",
  pieOuterStrokeWidth: "0",
};

// Mermaid sizes a Gantt to the whole window; this fills the page's 740px column at sixteen units for an em of 15px.
const GANTT_WIDE = 784;

const gantt = { useWidth: GANTT_WIDE, fontSize: 13, sectionFontSize: 13, axisFormat: "%m-%d" };

// Mermaid 13 repaints a Gantt in its classic themes; these are the bars each sheet has always had.
const LIGHT_BARS = {
  taskBkgColor: "#8a90dd",
  taskBorderColor: "#534fbc",
  taskTextColor: "#ffffff",
  taskTextOutsideColor: "#000000",
  taskTextDarkColor: "#000000",
  activeTaskBkgColor: "#bfc7ff",
  activeTaskBorderColor: "#534fbc",
  critTextColor: "#ffffff",
  sectionBkgColor: "#b2b2ff",
  sectionBkgColor2: "#fff400",
};
const DARK_BARS = {
  taskBkgColor: "#595b5b",
  taskTextDarkColor: "#1f2020",
  activeTaskBkgColor: "#81b1db",
  doneTaskBkgColor: "#d3d3d3",
  critBkgColor: "#e83737",
  critTextColor: "#ffffff",
};
// Where the author sets a diagram up: its front matter and its directives.
const SET_UP = /^\s*---\r?\n[\s\S]*?\n---|%%\{[\s\S]*?\}%%/g;
const NAMED = /(\btheme["']?\s*:\s*["']?)(default|dark)\b/g;

/** Mermaid 13 gave the names `default` and `dark` to new themes: whoever wrote them keeps the look they chose. */
export const themesAsBefore = (source: string): string =>
  source.replace(SET_UP, (one) =>
    one.replace(NAMED, (_, before: string, name: string) => `${before}${name === "dark" ? "classic-dark" : "classic"}`),
  );

const namesTheme = (source: string) => (source.match(SET_UP) ?? []).some((one) => /\btheme["']?\s*:/.test(one));
const barsOf = (dark: boolean, source: string) => {
  if (namesTheme(source)) return {};
  return dark ? DARK_BARS : LIGHT_BARS;
};

export const mermaidSettings = (dark: boolean, font: string, source: string) => ({
  startOnLoad: false,
  // Colours written as they are: held in variables of the drawing, they would not reach a saved picture.
  output: { cssVariables: false },
  securityLevel: "strict",
  suppressErrorRendering: true,
  maxTextSize: LONGEST_SOURCE,
  theme: dark ? "classic-dark" : "classic",
  darkMode: dark,
  themeVariables: { ...(dark ? darkPie : lightPie), ...barsOf(dark, source) },
  fontFamily: font,
  gantt,
  kanban: { sectionWidth: 208 },
});
