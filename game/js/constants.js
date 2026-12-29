// Shared geometry and tuning for House Call.
// The sheet is drawn top-down: hack on the left, house on the right.
export const W = 1280;
export const H = 720;
export const SHEET = { x: 56, y: 104, w: 1168, h: 512 };
export const HACK = { x: 168, y: 360 };
export const HOUSE = { x: 1016, y: 360 };
export const HOUSE_RINGS = [112, 74, 40, 13]; // 12ft, 8ft, 4ft, button
export const STONE_R = 17;
export const FAR_HOG_X = 856;   // a delivered stone must cross this line
export const BACK_X = 1176;     // stones past the back line are removed
export const FRICTION = 92;     // px/s^2 on unswept ice
export const SWEPT_FRICTION = 46;
export const ENDS = 4;
export const STONES_PER_END = 8;
export const TEAMS = [
  { name: "YOU", short: "YOU", color: "#d7263d", dark: "#8f1224", light: "#ff7a8a" },
  { name: "CPU", short: "CPU", color: "#1b6fd1", dark: "#0d3f7d", light: "#7db9f2" },
];
