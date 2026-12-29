// House Call — a complete curling match: 4 ends, 8 stones each,
// hammer advantage, guards, draws, takeouts and sweeping.
// You are crimson; the CPU skip plays azure.
import { HACK, HOUSE, HOUSE_RINGS, SHEET, STONE_R, FAR_HOG_X, BACK_X, ENDS, STONES_PER_END, TEAMS } from "./constants.js";
import { makeStone, stepStones, anyMoving, previewPath, speedOf } from "./physics.js";
import { planShot } from "./ai.js";
import { drawGame } from "./render.js";
import * as sfx from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const g = {
  stones: [], end: 1, hammer: 0, score: [0, 0], endScores: [],
  stonesLeft: [STONES_PER_END, STONES_PER_END],
  turn: 1, phase: "aim", angle: 0, spin: -1, power: 0,
  charging: false, chargeStart: 0, activeStone: null,
  sweeping: false, sweepEnergy: 0, trail: [], preview: null,
  message: "", hint: "", banner: null, aiTimer: 0, settleTimer: 0,
};

function distToButton(s) { return Math.hypot(s.x - HOUSE.x, s.y - HOUSE.y); }

function startEnd() {
  g.stones = [];
  g.trail = [];
  g.stonesLeft = [STONES_PER_END, STONES_PER_END];
  g.banner = null;
  g.turn = 1 - g.hammer; // hammer throws last
  beginTurn();
}

function beginTurn() {
  g.power = 0;
  g.charging = false;
  g.sweeping = false;
  g.activeStone = null;
  if (g.stonesLeft[0] === 0 && g.stonesLeft[1] === 0) return finishEnd();
  if (g.turn === 0) {
    g.phase = "aim";
    g.message = g.stonesLeft[0] === 1 && g.hammer === 0
      ? "Your hammer stone — make it count"
      : "Your stone — aim with the mouse";
    g.hint = "Hold mouse / Space to charge weight, release to throw · A/D curl · scrub or hold Space to sweep";
  } else {
    g.phase = "ai";
    g.aiTimer = 1.1;
    g.message = "CPU skip is reading the house…";
    g.hint = "Watch the line: guards, draws and takeouts all matter";
  }
}

function deliver(team, angle, speed, spin) {
  const stone = makeStone(team, HACK.x, HACK.y);
  stone.vx = Math.cos(angle) * speed;
  stone.vy = Math.sin(angle) * speed;
  stone.spin = spin;
  stone.delivered = true;
  g.stones.push(stone);
  g.stonesLeft[team]--;
  g.activeStone = stone;
  g.trail = [];
  g.phase = "sliding";
  g.message = team === 0 ? "Stone away — sweep to carry it!" : "CPU delivers…";
  g.hint = team === 0 ? "Scrub the mouse side to side or hold Space to sweep" : "";
}

function cleanUpStones() {
  g.stones = g.stones.filter((s) => {
    if (s.y < SHEET.y + 4 || s.y > SHEET.y + SHEET.h - 4) return false;
    if (s.x > BACK_X + STONE_R) return false;
    return true;
  });
  // Hog-line rule: the delivered stone must fully cross the far hog
  // line unless it touched another stone.
  const s = g.activeStone;
  if (s && !s.touched && s.x + STONE_R < FAR_HOG_X && g.stones.includes(s)) {
    g.stones = g.stones.filter((x) => x !== s);
    g.message = "Hogged! The stone never crossed the far hog line";
  }
}

function finishEnd() {
  g.phase = "banner";
  const inHouse = g.stones
    .filter((s) => distToButton(s) <= HOUSE_RINGS[0] + STONE_R)
    .sort((a, b) => distToButton(a) - distToButton(b));
  let scorer = -1, points = 0;
  if (inHouse.length) {
    scorer = inHouse[0].team;
    const oppBest = inHouse.find((s) => s.team !== scorer);
    const limit = oppBest ? distToButton(oppBest) : Infinity;
    for (const s of inHouse) {
      if (s.team === scorer && distToButton(s) < limit) { points++; s.counted = true; }
    }
    g.score[scorer] += points;
    g.hammer = 1 - scorer; // hammer passes to the team that did not score
  }
  g.endScores.push([scorer === 0 ? points : 0, scorer === 1 ? points : 0]);
  const lastEnd = g.end >= ENDS && g.score[0] !== g.score[1];
  if (lastEnd) {
    const winner = g.score[0] > g.score[1] ? 0 : 1;
    g.banner = {
      title: winner === 0 ? "🏆 YOU WIN THE MATCH" : "CPU WINS THE MATCH",
      lines: [
        `Final score  YOU ${g.score[0]} — ${g.score[1]} CPU`,
        "Ends: " + g.endScores.map((e) => `${e[0]}-${e[1]}`).join("  ·  "),
        "Press New match to play again",
      ],
    };
    if (winner === 0) sfx.chime();
    g.message = "Match complete";
    g.hint = "";
    g.phase = "over";
    return;
  }
  g.banner = {
    title: `END ${g.end} COMPLETE`,
    lines: [
      scorer === -1 ? "Blank end — hammer stays put"
        : `${TEAMS[scorer].name} score${scorer === 0 ? "" : "s"} ${points} point${points > 1 ? "s" : ""}`,
      `Score  YOU ${g.score[0]} — ${g.score[1]} CPU`,
      `Hammer next end: ${TEAMS[g.hammer].name} · click to continue`,
    ],
  };
  if (scorer === 0) sfx.chime();
  g.message = `End ${g.end} done`;
  g.hint = "Click the ice to start the next end";
}

function newMatch() {
  g.end = 1; g.hammer = 0; g.score = [0, 0]; g.endScores = [];
  startEnd();
}

// ---- Input -------------------------------------------------------------
let mouse = { x: HOUSE.x, y: HOUSE.y, lastX: 0, scrub: 0 };
function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * 1280, y: ((e.clientY - r.top) / r.height) * 720 };
}
canvas.addEventListener("pointermove", (e) => {
  const p = canvasPos(e);
  mouse.scrub += Math.abs(p.x - mouse.lastX);
  mouse.lastX = p.x;
  mouse.x = p.x; mouse.y = p.y;
  if (g.phase === "aim") {
    g.angle = Math.max(-0.22, Math.min(0.22, Math.atan2(p.y - HACK.y, Math.max(60, p.x - HACK.x))));
  }
});
canvas.addEventListener("pointerdown", (e) => {
  if (g.phase === "banner") { g.end++; startEnd(); return; }
  if (g.phase === "aim") { g.charging = true; g.chargeStart = performance.now(); }
});
window.addEventListener("pointerup", () => {
  if (g.phase === "aim" && g.charging) {
    g.charging = false;
    deliver(0, g.angle, 180 + g.power * 420, g.spin);
  }
});
const keys = {};
window.addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;
  if (e.key === " ") {
    e.preventDefault();
    if (g.phase === "aim" && !g.charging) { g.charging = true; g.chargeStart = performance.now(); }
  }
  if (g.phase === "aim") {
    if (e.key.toLowerCase() === "a") g.spin = -1;
    if (e.key.toLowerCase() === "d") g.spin = 1;
    if (e.key === "ArrowLeft") g.angle -= 0.004;
    if (e.key === "ArrowRight") g.angle += 0.004;
  }
});
window.addEventListener("keyup", (e) => {
  keys[e.key.toLowerCase()] = false;
  if (e.key === " " && g.phase === "aim" && g.charging) {
    g.charging = false;
    deliver(0, g.angle, 180 + g.power * 420, g.spin);
  }
});

document.getElementById("new-match").addEventListener("click", newMatch);
const help = document.getElementById("help");
document.getElementById("help-toggle").addEventListener("click", () => { help.hidden = !help.hidden; });
document.getElementById("help-close").addEventListener("click", () => { help.hidden = true; });
const soundBtn = document.getElementById("sound-toggle");
soundBtn.addEventListener("click", () => {
  sfx.setSound(!sfx.soundOn());
  soundBtn.textContent = `Sound: ${sfx.soundOn() ? "on" : "off"}`;
});

// ---- Demo scenes for screenshots (?scene=1..4) -------------------------
function place(team, x, y, angle = 0.6) {
  const s = makeStone(team, x, y);
  s.angle = angle;
  g.stones.push(s);
  return s;
}
function demoScene(n) {
  g.end = 3; g.score = [4, 3]; g.hammer = 0;
  g.stonesLeft = [2, 2];
  g.phase = "sliding";
  if (n === 1) {
    // Cover: full house, guard, brush trail behind the moving stone.
    place(1, HOUSE.x - 18, HOUSE.y - 34, 0.4);
    place(0, HOUSE.x + 30, HOUSE.y + 22, 1.9);
    place(0, HOUSE.x - 52, HOUSE.y + 48, 2.6);
    place(1, HOUSE.x + 66, HOUSE.y - 58, 1.2);
    place(1, HOUSE.x - 196, HOUSE.y - 8, 0.2); // guard
    place(0, HOUSE.x - 128, HOUSE.y + 86, 3.1);
    const moving = place(0, 690, 408, 0.9);
    g.activeStone = moving;
    g.sweeping = true;
    for (let i = 0; i <= 22; i++) {
      const t = i / 22;
      g.trail.push({ x: 330 + t * 330, y: 372 + Math.sin(t * 2.4) * 14 + t * 34 });
    }
    g.power = 0.55; g.spin = -1;
    g.message = "Draw weight — sweep it into the house!";
    g.hint = "Scrub the mouse side to side or hold Space to sweep";
  } else if (n === 2) {
    place(1, HOUSE.x - 24, HOUSE.y + 18, 0.8);
    place(0, HOUSE.x - 190, HOUSE.y - 14, 2.2);
    place(1, HOUSE.x + 48, HOUSE.y - 44, 1.5);
    g.phase = "aim"; g.turn = 0;
    g.angle = -0.035; g.power = 0.52; g.spin = -1;
    g.stonesLeft = [5, 5];
    g.message = "Your stone — aim with the mouse";
    g.hint = "Hold mouse / Space to charge weight, release to throw · A/D curl";
  } else if (n === 3) {
    place(1, HOUSE.x - 10, HOUSE.y - 6, 0.5);
    place(1, HOUSE.x + 58, HOUSE.y + 40, 1.8);
    place(0, HOUSE.x - 70, HOUSE.y + 66, 2.9);
    const moving = place(0, HOUSE.x - 118, HOUSE.y - 26, 1.1);
    g.activeStone = moving;
    g.sweeping = true;
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      g.trail.push({ x: 420 + t * 448, y: 344 - Math.sin(t * 2) * 12 - t * 8 });
    }
    g.power = 0.86; g.spin = 1;
    g.message = "Takeout weight — drive the shot stone out!";
    g.hint = "Sweeping holds the line straighter and carries farther";
  } else if (n === 4) {
    const a = place(0, HOUSE.x - 16, HOUSE.y - 20, 0.4); a.counted = true;
    const b = place(0, HOUSE.x + 34, HOUSE.y + 30, 1.7); b.counted = true;
    place(1, HOUSE.x + 84, HOUSE.y - 30, 2.4);
    place(1, HOUSE.x - 196, HOUSE.y + 10, 0.9);
    g.phase = "banner";
    g.banner = {
      title: "END 3 COMPLETE",
      lines: ["YOU score 2 points", "Score  YOU 6 — 3 CPU", "Hammer next end: CPU · click to continue"],
    };
    g.score = [6, 3]; g.hammer = 1; g.stonesLeft = [0, 0];
    g.message = "End 3 done";
    g.hint = "Click the ice to start the next end";
  }
}

// ---- Main loop ----------------------------------------------------------
const sceneParam = new URLSearchParams(location.search).get("scene");
if (sceneParam) demoScene(Number(sceneParam));
else newMatch();

let last = performance.now();
let hissAt = 0;
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  const t = now / 1000;

  if (!sceneParam) {
    if (g.phase === "aim") {
      if (g.charging) {
        g.power = Math.min(1, (now - g.chargeStart) / 1250);
      }
      g.preview = previewPath(g.angle, Math.max(g.power, 0.52), g.spin);
    } else {
      g.preview = null;
    }
    if (g.phase === "ai") {
      g.aiTimer -= dt;
      if (g.aiTimer <= 0) {
        const shot = planShot(g.stones, 1, g.stonesLeft[1]);
        g.message = shot.kind === "takeout" ? "CPU calls the takeout…"
          : shot.kind === "guard" ? "CPU lays a guard…" : "CPU draws to the house…";
        deliver(1, shot.angle, shot.speed, shot.spin);
      }
    }
    if (g.phase === "sliding") {
      // Sweeping: mouse scrubbing or holding Space (own stone only).
      const ownStone = g.activeStone && g.activeStone.team === 0;
      g.sweepEnergy = Math.max(0, g.sweepEnergy - dt * 2.2) + Math.min(0.6, mouse.scrub / 260);
      mouse.scrub = 0;
      g.sweeping = ownStone && speedOf(g.activeStone) > 30 &&
        (keys[" "] || g.sweepEnergy > 0.22);
      if (g.sweeping && now - hissAt > 180) { sfx.sweepHiss(); hissAt = now; }
      if (g.activeStone && speedOf(g.activeStone) > 24) {
        g.trail.push({ x: g.activeStone.x, y: g.activeStone.y });
        if (g.trail.length > 90) g.trail.shift();
      }
      stepStones(g.stones, dt, g.activeStone, g.sweeping, (s) => sfx.click(s));
      if (!anyMoving(g.stones)) {
        g.settleTimer += dt;
        if (g.settleTimer > 0.55) {
          g.settleTimer = 0;
          g.sweeping = false;
          cleanUpStones();
          g.turn = 1 - g.turn;
          beginTurn();
        }
      } else {
        g.settleTimer = 0;
      }
    }
  } else if (g.phase === "aim") {
    g.preview = previewPath(g.angle, Math.max(g.power, 0.52), g.spin);
  }

  drawGame(ctx, g, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
