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
function seatedBoar(state, frame) {
  const blink = state === "sleeping" || frame === 3;
  const eyeX = state === "curious" ? 0 : state === "thinking" ? -2 : 2;
  const lift = frame === 1 ? -1 : 0;
  const fur = [
    [31, 21, 3],
    [36, 15, 2],
    [39, 12, 2],
    [42, 15, 3],
    [45, 10, 2],
    [49, 13, 2],
    [52, 15, 3],
    [56, 16, 2],
    [57, 20, 3],
    [33, 25, 2],
    [55, 25, 2],
  ];
  const head = [
    poly(
      "27,23 23,15 23,9 26,6 32,8 36,13 39,8 42,10 46,4 49,8 54,6 55,12 60,9 67,6 70,9 69,17 65,23 66,29 61,37 53,40 39,40 31,36 26,29",
      "#121110",
    ),
    poly("25,10 29,10 34,16 31,21 27,17", rust),
    poly("27,10 30,12 32,16 29,15", orange),
    poly("60,17 65,10 68,9 66,16 63,20", ochre),
    poly("61,16 65,11 66,11 64,16", rust),
    poly(
      "28,26 33,19 36,16 40,13 43,15 47,8 49,12 53,10 56,15 61,18 65,25 63,32 59,36 52,39 40,38 33,35 29,31",
      mid,
    ),
    poly(
      "31,25 35,19 39,16 42,18 46,13 49,15 53,13 59,18 60,23 54,21 49,22 43,23 38,21 34,25",
      rust,
    ),
    poly("37,19 42,17 46,13 49,15 52,14 56,17 53,19 49,17 45,18 42,20", ochre),
    poly("34,29 39,31 45,33 56,32 62,28 61,34 56,38 44,39 36,36 32,33", dark),
    ...fur.map(([x, y, w], i) => rect(x, y, w, 1, i % 3 === 0 ? ochre : rust)),
    rect(36, 24, 7, blink ? 1 : 3, black),
    rect(53, 24, 7, blink ? 1 : 3, black),
    ...(!blink
      ? [rect(38 + eyeX, 24, 2, 2, ivory), rect(55 + eyeX, 24, 2, 2, ivory)]
      : []),
    poly("38,30 43,27 52,27 57,29 58,33 54,36 43,36 39,34", dark),
    poly("40,30 45,28 52,28 56,30 55,33 52,35 44,35 41,33", ochre),
    rect(44, 29, 8, 1, "#d98739"),
    rect(43, 31, 3, 2, black),
    rect(51, 31, 3, 2, black),
    poly("39,35 36,33 35,30 34,30 33,33 36,37 40,38 43,36", ivory),
    poly("55,35 59,33 60,30 61,30 61,34 58,38 54,38 52,36", ivory),
    rect(45, 37, 7, 1, state === "happy" ? ochre : mid),
  ].join("");
  return [
    poly(
      `46,${27 + lift} 57,30 64,34 68,40 70,46 68,49 62,50 55,50 51,52 41,52 37,50 30,50 24,49 22,46 24,40 28,34 35,30`,
      black,
    ),
    poly(
      "46,31 56,33 63,37 66,42 67,46 64,48 54,48 50,50 42,50 38,48 28,48 25,46 26,42 29,37 36,33",
      mid,
    ),
    poly("37,34 43,36 49,36 55,34 57,39 53,43 51,48 41,48 39,43 35,39", rust),
    poly("39,38 44,40 48,40 53,38 51,42 48,45 44,45 41,42", ochre),
    poly("28,42 30,38 33,37 34,40 32,43 28,46 26,46", rust),
    poly("64,42 62,38 59,37 58,40 60,43 64,46 66,46", rust),
    poly("31,49 31,46 34,43 38,43 40,46 40,50 33,50", dark),
    poly("61,49 61,46 58,43 54,43 52,46 52,50 59,50", dark),
    rect(33, 48, 2, 2, "#926344"),
    rect(36, 48, 2, 2, "#926344"),
    rect(54, 48, 2, 2, "#926344"),
    rect(57, 48, 2, 2, "#926344"),
    `<g transform="translate(5 3) scale(.88)">${head}</g>`,
    ...(state === "radio"
      ? [
          rect(69, 31, 1, 9, ochre),
          rect(66, 37, 9, 10, black),
          rect(68, 39, 5, 3, orange),
          rect(68, 44, 5, 1, ivory),
        ]
      : []),
    ...(state === "coding"
      ? [
          rect(68, 35, 14, 10, black),
          rect(70, 37, 10, 6, mid),
          rect(72, 39, 4 + (frame % 2), 1, orange),
        ]
      : []),
    ...(state === "sleeping"
      ? [
          rect(69 + frame, 14 - frame, 4, 1, ochre),
          rect(71 + frame, 15 - frame, 1, 2, ochre),
          rect(69 + frame, 17 - frame, 4, 1, ochre),
        ]
      : []),
  ].join("");
}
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
const seatedFrames = states.flatMap((state) =>
  Array.from({ length: 4 }, (_, i) => seatedBoar(state, i)),
);
const sheet = (frames) =>
  frames
    .map(
      (frame, i) =>
        `<g transform="translate(${(i % 8) * 92} ${Math.floor(i / 8) * 54})">${frame}</g>`,
    )
    .join("");
const svg = (width, height, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges">${body}</svg>\n`;
await writeFile(new URL("boar-sprites.svg", out), svg(736, 432, sheet(frames)));
await writeFile(
  new URL("boar-seated-sprites.svg", out),
  svg(736, 432, sheet(seatedFrames)),
);
await writeFile(new URL("boar.svg", out), svg(92, 54, seatedFrames[0]));
await writeFile(
  new URL("social.svg", out),
  svg(
    1200,
    630,
    `<rect width="1200" height="630" fill="#0d0d0d"/><path d="M80 100h1040M80 530h1040" stroke="#ff8c00" stroke-width="4"/><g transform="translate(640 160) scale(5)">${seatedFrames[0]}</g><text x="80" y="310" fill="#f2f2f2" font-size="80" font-weight="bold" font-family="monospace">WildBoar</text><text x="85" y="380" fill="#ff8c00" font-size="36" font-family="monospace">Born to explore.</text></text>`.replace(
      "</text></text>",
      "</text>",
    ),
  ),
);
