// The CPU skip. It reads the house like a player: take out the shot
// stone when it is exposed, draw behind a guard when one exists,
// otherwise draw to the button or lay a guard of its own.
import { HACK, HOUSE, HOUSE_RINGS, STONE_R } from "./constants.js";
import { drawSpeed } from "./physics.js";

function distToButton(s) {
  return Math.hypot(s.x - HOUSE.x, s.y - HOUSE.y);
}

export function planShot(stones, team, stonesLeft) {
  const mine = stones.filter((s) => s.team === team);
  const theirs = stones.filter((s) => s.team !== team);
  const shot = [...theirs].sort((a, b) => distToButton(a) - distToButton(b))[0];
  const myBest = [...mine].sort((a, b) => distToButton(a) - distToButton(b))[0];
  const iAmShot = myBest && (!shot || distToButton(myBest) < distToButton(shot));
  const guard = mine.find(
    (s) => s.x > HOUSE.x - 330 && s.x < HOUSE.x - HOUSE_RINGS[0] && Math.abs(s.y - HOUSE.y) < 70
  );
  const jitter = (amt) => (Math.random() * 2 - 1) * amt;

  // Takeout: opponent holds shot stone in the house and it is reachable.
  if (shot && distToButton(shot) < HOUSE_RINGS[0] && !iAmShot && stonesLeft <= 5) {
    const blocked = stones.some(
      (s) => s !== shot && s.x > HACK.x + 200 && s.x < shot.x - 40 &&
        Math.abs(s.y - (HACK.y + ((shot.y - HACK.y) * (s.x - HACK.x)) / (shot.x - HACK.x))) < STONE_R * 1.4
    );
    if (!blocked) {
      const d = Math.hypot(shot.x - HACK.x, shot.y - HACK.y);
      return {
        angle: Math.atan2(shot.y - HACK.y, shot.x - HACK.x) + jitter(0.004),
        speed: drawSpeed(d) * 1.38, spin: Math.random() < 0.5 ? -1 : 1, kind: "takeout",
      };
    }
  }
  // Draw behind our own guard, or to the button.
  if (guard || stonesLeft <= 3 || iAmShot) {
    const tx = HOUSE.x + jitter(26);
    const ty = HOUSE.y + (guard ? Math.sign(guard.y - HOUSE.y || 1) * 30 : jitter(30));
    const d = Math.hypot(tx - HACK.x, ty - HACK.y);
    return {
      angle: Math.atan2(ty - HACK.y, tx - HACK.x) + jitter(0.006),
      speed: drawSpeed(d) * (0.99 + Math.random() * 0.03),
      spin: Math.random() < 0.5 ? -1 : 1, kind: "draw",
    };
  }
  // Early stones: lay a centre guard.
  const tx = HOUSE.x - 210 + jitter(30);
  const ty = HOUSE.y + jitter(36);
  const d = Math.hypot(tx - HACK.x, ty - HACK.y);
  return {
    angle: Math.atan2(ty - HACK.y, tx - HACK.x) + jitter(0.005),
    speed: drawSpeed(d) * 1.0, spin: Math.random() < 0.5 ? -1 : 1, kind: "guard",
  };
}
