// Stone physics: friction, late curl, sweeping and collisions.
// Curl grows as the stone slows, so the bend happens near the house —
// exactly where a skip wants it. Sweeping lowers friction and holds
// the stone straighter, which is the player's main in-flight control.
import { FRICTION, SWEPT_FRICTION, STONE_R } from "./constants.js";

export function makeStone(team, x, y) {
  return {
    team, x, y, vx: 0, vy: 0, spin: 0, angle: Math.random() * Math.PI * 2,
    moving: false, delivered: false, touched: false, counted: false,
  };
}

export function speedOf(s) { return Math.hypot(s.vx, s.vy); }

// Advance every stone by dt seconds. `sweeping` applies to `sweptStone`.
export function stepStones(stones, dt, sweptStone, sweeping, onHit) {
  for (const s of stones) {
    const sp = speedOf(s);
    if (sp <= 0) { s.moving = false; continue; }
    s.moving = true;
    const isSwept = sweeping && s === sweptStone;
    const friction = isSwept ? SWEPT_FRICTION : FRICTION;
    // Lateral curl acceleration, perpendicular to travel.
    const curlStrength = s.spin * (isSwept ? 4 : 13) * Math.max(0, 1 - sp / 780);
    const px = -s.vy / sp, py = s.vx / sp;
    s.vx += px * curlStrength * dt;
    s.vy += py * curlStrength * dt;
    const newSp = Math.max(0, sp - friction * dt);
    if (newSp === 0) { s.vx = 0; s.vy = 0; s.moving = false; continue; }
    const scale = newSp / sp;
    s.vx *= scale; s.vy *= scale;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.angle += s.spin * dt * 1.6;
  }
  // Equal-mass elastic collisions with a little energy loss.
  for (let i = 0; i < stones.length; i++) {
    for (let j = i + 1; j < stones.length; j++) {
      const a = stones[i], b = stones[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const min = STONE_R * 2;
      if (dist === 0 || dist >= min) continue;
      const nx = dx / dist, ny = dy / dist;
      const overlap = (min - dist) / 2;
      a.x -= nx * overlap; a.y -= ny * overlap;
      b.x += nx * overlap; b.y += ny * overlap;
      const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (rel < 0) {
        const impulse = -rel * 0.94;
        a.vx -= impulse * nx; a.vy -= impulse * ny;
        b.vx += impulse * nx; b.vy += impulse * ny;
        a.touched = b.touched = true;
        if (onHit) onHit(Math.min(1, Math.abs(rel) / 420));
      }
    }
  }
}

export function anyMoving(stones) {
  return stones.some((s) => speedOf(s) > 2);
}

// Simulate a delivery for the aim preview: dotted path with curl.
export function previewPath(angle, power, spin) {
  const ghost = makeStone(0, 168, 360);
  const speed = 180 + power * 420;
  ghost.vx = Math.cos(angle) * speed;
  ghost.vy = Math.sin(angle) * speed;
  ghost.spin = spin;
  const pts = [];
  for (let t = 0; t < 7; t += 1 / 60) {
    stepStones([ghost], 1 / 60, null, false, null);
    if (t % 0.14 < 1 / 60) pts.push({ x: ghost.x, y: ghost.y });
    if (speedOf(ghost) <= 0) break;
  }
  pts.push({ x: ghost.x, y: ghost.y, end: true });
  return pts;
}

// Speed needed to travel `distance` and stop, for AI weight control.
export function drawSpeed(distance) {
  return Math.sqrt(2 * FRICTION * Math.max(0, distance));
}
