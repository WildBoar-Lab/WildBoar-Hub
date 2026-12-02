import { writeFile } from "node:fs/promises";
const out = new URL("../public/media/", import.meta.url);
const states = [
  "idle",
  "curious",
  "happy",
  "coding",
  "radio",
  "thinking",
  "reading",
  "sleeping",
  "wake",
  "download",
  "error",
  "offline",
  "root",
  "update",
  "searching",
];
const rect = (x, y, w, h, c) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const poly = (points, c) => `<polygon points="${points}" fill="${c}"/>`;
const black = "#151311",
  dark = "#2b2119",
  mid = "#50311f",
  rust = "#864718",
  ochre = "#b86421",
  orange = "#ff8c00",
  ivory = "#f5dfbe";
function boar(state, frame) {
  const sleep = state === "sleeping";
  const lift = frame === 1 ? 1 : 0;
  const ear = state === "curious" || state === "wake" ? 2 : 0;
  const step = ["happy", "download", "update", "searching"].includes(state)
    ? frame % 2
    : 0;
  const blink = sleep || frame === 3;
  const glance = state === "curious" && frame !== 3;
  return [
    rect(9, 47, 64, 1, "#6c4a31"),
    rect(16, 48, 49, 1, "#39291c"),
    poly("14,33 9,34 6,40 4,40 4,37 7,32 13,29", black),
    poly(
      "12,28 15,23 20,22 22,18 27,19 28,15 32,17 34,12 37,15 39,10 42,14 45,10 47,16 50,13 53,20 58,20 59,16 62,13 65,13 65,21 69,26 76,29 80,29 82,32 81,37 76,40 69,41 64,44 57,43 51,39 46,41 26,41 17,38 12,35",
      black,
    ),
    poly(
      `14,29 20,24 25,24 30,20 35,20 40,${15 - lift} 44,18 48,18 52,22 59,23 62,21 65,23 69,28 75,31 80,31 80,36 74,39 68,39 62,42 57,41 51,36 46,39 25,39 17,36 14,33`,
      mid,
    ),
    poly(
      "15,32 22,34 33,32 44,34 51,31 54,36 61,39 72,36 76,38 69,40 63,43 57,42 49,38 46,40 24,40 17,36",
      dark,
    ),
    poly(
      "19,26 27,24 32,21 43,18 49,21 51,24 44,24 40,22 34,25 28,25 26,28 19,29",
      rust,
    ),
    poly("30,22 38,18 41,16 45,19 48,19 50,22 44,21 40,20 36,22", ochre),
    poly(`55,25 58,20 60,${16 - ear} 63,${15 - ear} 64,20 62,25 60,27`, dark),
    poly(`58,23 60,${18 - ear} 62,${17 - ear} 62,22 60,25`, ochre),
    poly("58,28 64,26 68,29 71,31 77,33 76,35 70,35 64,32 60,32", rust),
    poly("62,28 66,27 69,29 67,30 63,30", ochre),
    rect(64, 30, glance ? 5 : 4, blink ? 1 : 2, black),
    ...(!blink
      ? [
          rect(glance ? 65 : 66, 30, 1, 1, orange),
          rect(glance ? 65 : 66, 31, 1, 1, ivory),
        ]
      : []),
    ...(glance ? [rect(72, 30, 2, 1, dark), rect(73, 30, 1, 1, ochre)] : []),
    rect(77, 32, 3, 1, ochre),
    rect(77, 33, 3, 2, black),
    poly("67,39 71,39 76,36 77,34 78,34 77,38 74,41 69,42", ivory),
    rect(69, 41, 4, 1, "#b59064"),
    poly("71,36 74,36 76,35 75,38 72,38", "#b59064"),
    poly(
      sleep
        ? "18,38 29,38 34,43 31,47 17,47 15,44"
        : "18,36 26,37 27,41 24,44 25,46 19,47 17,45 20,42",
      black,
    ),
    poly(
      sleep
        ? "18,42 27,42 30,44 28,45 17,45"
        : `20,38 24,38 25,41 22,44 22,${46 - step} 19,${46 - step} 19,44 21,41`,
      rust,
    ),
    poly("29,37 34,39 33,43 35,46 29,46 28,44 29,41 27,39", dark),
    poly(
      sleep
        ? "53,40 61,41 65,45 64,47 49,47 49,43"
        : `49,35 57,37 56,42 57,${45 - step} 59,46 57,47 51,47 51,44`,
      black,
    ),
    poly(
      sleep
        ? "53,42 61,43 62,45 51,45"
        : `51,37 55,38 54,41 55,${46 - step} 52,${46 - step} 52,43`,
      rust,
    ),
    poly("57,38 61,39 61,43 64,45 63,46 59,46 58,43", dark),
    ...[
      [23, 30],
      [28, 28],
      [32, 31],
      [35, 26],
      [38, 29],
      [42, 25],
      [45, 28],
      [47, 30],
      [51, 26],
      [54, 30],
      [57, 34],
      [19, 33],
      [32, 35],
      [43, 36],
    ].map(([x, y], i) =>
      rect(x, y, 2 + (i % 3 === 0 ? 1 : 0), 1, i % 2 === 0 ? ochre : rust),
    ),
    ...(["root", "coding", "error", "offline"].includes(state)
      ? [
          rect(75, 8, 16, 12, black),
          rect(76, 9, 14, 10, "#39291c"),
          rect(78, 11, 2, 1, orange),
          rect(80, 12, 1, 1, orange),
          rect(78, 13, 2, 1, orange),
          rect(83, 14, 3 + (frame % 2), 1, ivory),
          ...(state === "error" || state === "offline"
            ? [rect(86, 10, 1, 3, orange), rect(86, 14, 1, 1, orange)]
            : []),
        ]
      : []),
    ...(state === "radio"
      ? [
          rect(78, 17, 2, 11, black),
          rect(77, 22, 9, 9, black),
          rect(78, 23, 7, 7, mid),
          rect(80, 24, 3, 2, frame % 2 ? orange : ochre),
          rect(80, 28, 3, 1, ivory),
        ]
      : []),
    ...(state === "reading"
      ? [
          poly("72,44 78,41 84,43 89,40 89,45 84,48 78,46 72,48", ivory),
          rect(83, 43, 1, 4, ochre),
          rect(75, 44, 3, 1, mid),
        ]
      : []),
    ...([
      "sleeping",
      "thinking",
      "searching",
      "happy",
      "update",
      "download",
      "wake",
    ].includes(state)
      ? [
          ...(state === "sleeping"
            ? [
                rect(75 + frame, 13 - frame, 5, 1, ochre),
                rect(77 + frame, 14 - frame, 1, 2, ochre),
                rect(75 + frame, 16 - frame, 5, 1, ochre),
              ]
            : [
                rect(77 + frame, 14 - frame, 5, 1, orange),
                rect(79 + frame, 12 - frame, 1, 5, orange),
                rect(86 - frame, 19, 2, 2, ivory),
              ]),
        ]
      : []),
  ].join("");
}
const frames = states.flatMap((state) =>
  Array.from({ length: 4 }, (_, i) => boar(state, i)),
);
const sheet = frames
  .map(
    (frame, i) =>
      `<g transform="translate(${(i % 8) * 92} ${Math.floor(i / 8) * 54})">${frame}</g>`,
  )
  .join("");
const svg = (width, height, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges">${body}</svg>\n`;
await writeFile(new URL("boar-sprites.svg", out), svg(736, 432, sheet));
await writeFile(new URL("boar.svg", out), svg(92, 54, frames[0]));
await writeFile(
  new URL("social.svg", out),
  svg(
    1200,
    630,
    `<rect width="1200" height="630" fill="#0d0d0d"/><path d="M80 100h1040M80 530h1040" stroke="#ff8c00" stroke-width="4"/><g transform="translate(640 160) scale(5)">${frames[0]}</g><text x="80" y="310" fill="#f2f2f2" font-size="80" font-weight="bold" font-family="monospace">WildBoar</text><text x="85" y="380" fill="#ff8c00" font-size="36" font-family="monospace">Born to explore.</text></text>`.replace(
      "</text></text>",
      "</text>",
    ),
  ),
);

const emblem = [
  rect(0, 0, 32, 32, "#171717"),
  poly(
    "2,19 4,13 8,10 9,6 12,8 14,4 16,7 19,4 21,8 25,5 26,12 29,16 31,17 30,22 26,24 24,27 18,27 15,24 10,25 6,23",
    black,
  ),
  poly(
    "4,19 7,13 12,11 15,8 20,11 24,9 24,14 28,17 29,18 29,21 25,23 23,25 19,25 15,22 11,24 7,22",
    mid,
  ),
  poly("6,18 9,13 13,12 16,9 19,11 17,13 13,13 10,16 8,17", orange),
  poly("19,16 22,11 24,8 24,13 22,16", ochre),
  poly("17,18 20,16 24,16 26,18 29,19 28,21 24,21 21,19", rust),
  rect(21, 17, 3, 2, black),
  rect(22, 17, 1, 1, orange),
  rect(28, 19, 1, 1, black),
  poly("23,24 26,23 28,20 29,20 28,23 26,25 23,26 21,25", ivory),
  rect(11, 18, 4, 1, ochre),
  rect(8, 20, 3, 1, rust),
].join("");
await writeFile(new URL("hub-emblem.svg", out), svg(32, 32, emblem));
