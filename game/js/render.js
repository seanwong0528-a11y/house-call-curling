// All drawing for House Call: ice, house, stones, brush trail, HUD.
// The scoreboard keeps END, HAMMER and SCORE on screen at all times.
import { W, H, SHEET, HACK, HOUSE, HOUSE_RINGS, STONE_R, FAR_HOG_X, BACK_X, TEAMS, ENDS } from "./constants.js";

// Deterministic pebble texture so the ice looks the same every load.
const pebbles = [];
{
  let seed = 1234567;
  const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 2600; i++) {
    pebbles.push({ x: SHEET.x + rand() * SHEET.w, y: SHEET.y + rand() * SHEET.h, r: 0.6 + rand() * 1.5, a: 0.04 + rand() * 0.1 });
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawIce(ctx) {
  const grad = ctx.createLinearGradient(0, SHEET.y, 0, SHEET.y + SHEET.h);
  grad.addColorStop(0, "#eaf6ff");
  grad.addColorStop(0.5, "#d7ecfb");
  grad.addColorStop(1, "#c2e0f6");
  ctx.fillStyle = grad;
  roundRect(ctx, SHEET.x, SHEET.y, SHEET.w, SHEET.h, 18);
  ctx.fill();
  ctx.save();
  roundRect(ctx, SHEET.x, SHEET.y, SHEET.w, SHEET.h, 18);
  ctx.clip();
  for (const p of pebbles) {
    ctx.fillStyle = `rgba(90,140,190,${p.a})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  // Centre line and tee line
  ctx.strokeStyle = "rgba(30,90,150,.35)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(SHEET.x, HOUSE.y); ctx.lineTo(SHEET.x + SHEET.w, HOUSE.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(HOUSE.x, SHEET.y); ctx.lineTo(HOUSE.x, SHEET.y + SHEET.h); ctx.stroke();
  // Hog lines and back line
  ctx.fillStyle = "rgba(215,38,61,.75)";
  ctx.fillRect(330, SHEET.y, 7, SHEET.h);
  ctx.fillRect(FAR_HOG_X, SHEET.y, 7, SHEET.h);
  ctx.fillStyle = "rgba(30,90,150,.55)";
  ctx.fillRect(BACK_X, SHEET.y, 5, SHEET.h);
  // House rings
  const ringColors = ["#1b6fd1", "#ffffff", "#d7263d", "#ffffff"];
  HOUSE_RINGS.forEach((r, i) => {
    ctx.fillStyle = ringColors[i];
    ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(20,60,110,.35)"; ctx.lineWidth = 1.5; ctx.stroke();
  });
  // Hack
  ctx.fillStyle = "#23405e";
  roundRect(ctx, HACK.x - 26, HACK.y - 7, 34, 14, 5); ctx.fill();
  ctx.fillStyle = "rgba(30,90,150,.5)";
  ctx.font = "600 15px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("HOG LINE", FAR_HOG_X - 34, SHEET.y + 24);
  ctx.fillText("HOUSE", HOUSE.x - 30, SHEET.y + SHEET.h - 14);
  ctx.restore();
  ctx.strokeStyle = "rgba(120,190,245,.8)"; ctx.lineWidth = 3;
  roundRect(ctx, SHEET.x, SHEET.y, SHEET.w, SHEET.h, 18); ctx.stroke();
}

function drawStone(ctx, s) {
  const team = TEAMS[s.team];
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.fillStyle = "rgba(20,50,90,.28)";
  ctx.beginPath(); ctx.ellipse(3, 6, STONE_R, STONE_R * 0.82, 0, 0, Math.PI * 2); ctx.fill();
  const body = ctx.createRadialGradient(-6, -7, 3, 0, 0, STONE_R + 2);
  body.addColorStop(0, "#f4f7fa");
  body.addColorStop(0.55, "#b9c4cf");
  body.addColorStop(1, "#77848f");
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.arc(0, 0, STONE_R, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(50,70,90,.55)"; ctx.lineWidth = 1.5; ctx.stroke();
  // Coloured handle ring
  ctx.fillStyle = team.color;
  ctx.beginPath(); ctx.arc(0, 0, STONE_R * 0.68, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = team.dark;
  ctx.beginPath(); ctx.arc(0, 0, STONE_R * 0.68, 0, Math.PI); ctx.fill();
  // Handle bar, rotating with the stone so curl is visible
  ctx.rotate(s.angle);
  ctx.fillStyle = "#eef3f8";
  roundRect(ctx, -STONE_R * 0.52, -3.4, STONE_R * 1.04, 6.8, 3.4); ctx.fill();
  ctx.strokeStyle = "rgba(50,70,90,.4)"; ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();
  if (s.counted) {
    ctx.strokeStyle = "#ffb400"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R + 6, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawBrushTrail(ctx, trail) {
  if (trail.length < 2) return;
  ctx.save();
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (let i = 1; i < trail.length; i++) {
    const a = trail[i - 1], b = trail[i];
    const fade = i / trail.length;
    ctx.strokeStyle = `rgba(255,255,255,${0.25 + fade * 0.6})`;
    ctx.lineWidth = 30;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.strokeStyle = `rgba(120,180,230,${0.15 + fade * 0.4})`;
    ctx.lineWidth = 3;
    for (const off of [-11, -4, 4, 11]) {
      ctx.beginPath(); ctx.moveTo(a.x, a.y + off); ctx.lineTo(b.x, b.y + off); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawBroom(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 22) * 0.35);
  ctx.strokeStyle = "#7a4a21"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(46, -58); ctx.stroke();
  ctx.fillStyle = "#ffb400";
  roundRect(ctx, -26, -8, 52, 16, 6); ctx.fill();
  ctx.fillStyle = "rgba(122,74,33,.85)";
  for (let i = -22; i <= 22; i += 6) ctx.fillRect(i, 6, 3, 9);
  ctx.restore();
}

function drawHud(ctx, g) {
  ctx.fillStyle = "#0a2748";
  ctx.fillRect(0, 0, W, 88);
  ctx.fillStyle = "#ffb400";
  ctx.fillRect(0, 88, W, 4);
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 34px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("HOUSE CALL", 34, 36);
  ctx.font = "600 15px 'Segoe UI', system-ui, sans-serif";
  ctx.fillStyle = "#9fd0ff";
  ctx.fillText("C U R L I N G", 36, 66);

  const box = (x, label, value, color) => {
    ctx.fillStyle = "rgba(255,255,255,.08)";
    roundRect(ctx, x, 14, 168, 60, 10); ctx.fill();
    ctx.fillStyle = "#9fd0ff";
    ctx.font = "700 14px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(label, x + 16, 32);
    ctx.fillStyle = color || "#ffffff";
    ctx.font = "800 28px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(value, x + 16, 58);
  };
  box(330, "END", `${Math.min(g.end, ENDS)} / ${ENDS}${g.end > ENDS ? " +extra" : ""}`);
  box(516, "HAMMER", TEAMS[g.hammer].name, TEAMS[g.hammer].light);
  box(702, "SCORE  YOU — CPU", `${g.score[0]} — ${g.score[1]}`);
  // Stones remaining
  ctx.fillStyle = "#9fd0ff";
  ctx.font = "700 14px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("STONES LEFT", 896, 32);
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i < g.stonesLeft[0] ? TEAMS[0].color : "rgba(255,255,255,.18)";
    ctx.beginPath(); ctx.arc(908 + i * 24, 54, 8, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i < g.stonesLeft[1] ? TEAMS[1].color : "rgba(255,255,255,.18)";
    ctx.beginPath(); ctx.arc(908 + i * 24, 74, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#ff7a8a"; ctx.font = "700 13px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("YOU", 1096, 54);
  ctx.fillStyle = "#7db9f2";
  ctx.fillText("CPU", 1096, 74);
}

function drawFooter(ctx, g) {
  ctx.fillStyle = "#0a2748";
  ctx.fillRect(0, 628, W, H - 628);
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 22px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(g.message, 34, 656);
  ctx.fillStyle = "#9fd0ff";
  ctx.font = "500 16px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(g.hint, 34, 688);

  // Weight (power) meter
  const mx = 800, my = 644, mw = 300;
  ctx.fillStyle = "#9fd0ff";
  ctx.font = "700 14px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("WEIGHT", mx, my - 2);
  ctx.fillStyle = "rgba(255,255,255,.15)";
  roundRect(ctx, mx, my + 10, mw, 20, 10); ctx.fill();
  const grad = ctx.createLinearGradient(mx, 0, mx + mw, 0);
  grad.addColorStop(0, "#37c978"); grad.addColorStop(0.62, "#ffb400"); grad.addColorStop(1, "#d7263d");
  ctx.fillStyle = grad;
  if (g.power > 0) { roundRect(ctx, mx, my + 10, Math.max(20, mw * g.power), 20, 10); ctx.fill(); }
  // Draw-weight marker
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(mx + mw * 0.52, my + 6, 3, 28);
  ctx.font = "600 12px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("draw", mx + mw * 0.52 - 12, my + 46);
  ctx.fillText("takeout", mx + mw - 52, my + 46);
  // Spin indicator
  ctx.fillStyle = "#9fd0ff";
  ctx.font = "700 14px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("CURL", 1140, my - 2);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 24px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(g.spin < 0 ? "◀ in" : g.spin > 0 ? "out ▶" : "—", 1140, my + 24);
}

export function drawGame(ctx, g, t) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "#0a2748";
  ctx.fillRect(0, 0, W, H);
  drawIce(ctx);
  drawBrushTrail(ctx, g.trail);
  // Aim preview
  if (g.phase === "aim" && g.preview) {
    ctx.fillStyle = "rgba(215,38,61,.85)";
    for (const p of g.preview) {
      if (p.end) {
        ctx.strokeStyle = "rgba(215,38,61,.9)"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(p.x, p.y, STONE_R, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  for (const s of g.stones) drawStone(ctx, s);
  if (g.phase === "aim") {
    drawStone(ctx, { team: g.turn, x: HACK.x, y: HACK.y, angle: t * 0.6, counted: false });
  }
  if (g.sweeping && g.activeStone) {
    drawBroom(ctx, g.activeStone.x + 34, g.activeStone.y, t);
    ctx.fillStyle = "#d7263d";
    ctx.font = "900 40px 'Segoe UI', system-ui, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText("SWEEP!", Math.min(g.activeStone.x + 60, 1000), g.activeStone.y - 64);
  }
  drawHud(ctx, g);
  drawFooter(ctx, g);
  if (g.banner) {
    ctx.fillStyle = "rgba(6,24,44,.88)";
    roundRect(ctx, 340, 238, 600, 210, 18); ctx.fill();
    ctx.strokeStyle = "#ffb400"; ctx.lineWidth = 3; ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffb400";
    ctx.font = "800 30px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(g.banner.title, 640, 292);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 26px 'Segoe UI', system-ui, sans-serif";
    g.banner.lines.forEach((line, i) => ctx.fillText(line, 640, 340 + i * 38));
    ctx.textAlign = "left";
  }
}
