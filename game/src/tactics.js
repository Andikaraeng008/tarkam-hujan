// Village tactics: press the ball carrier, hold a shape shifted toward the
// ball, and attack by passing around puddles instead of through them.
import { PITCH, clamp, dist, inPuddle, pitchPoint } from './config.js';

export function homePosition(player, ball, possessionTeam) {
  const home = pitchPoint(player.fx, player.fy, player.team);
  if (player.role === 'GK') {
    const lineX = player.team === 0 ? PITCH.x + 34 : PITCH.x + PITCH.w - 34;
    const stepOut = clamp((Math.abs(ball.x - lineX) - 260) / 900, 0, 0.16) * PITCH.w * (player.team === 0 ? 1 : -1);
    return { x: lineX + stepOut, y: clamp(PITCH.goalY + (ball.y - PITCH.goalY) * 0.42, PITCH.goalY - 86, PITCH.goalY + 86) };
  }
  const shift = possessionTeam === player.team ? 0.16 : 0.10;
  const attackDir = player.team === 0 ? 1 : -1;
  return {
    x: clamp(home.x + (ball.x - 640) * shift + (possessionTeam === player.team ? attackDir * 42 : -attackDir * 18), PITCH.x + 26, PITCH.x + PITCH.w - 26),
    y: clamp(home.y + (ball.y - PITCH.goalY) * 0.18, PITCH.y + 30, PITCH.y + PITCH.h - 30),
  };
}
export function nearestOf(players, point, filter = () => true) {
  let best = null, bestD = Infinity;
  for (const p of players) {
    if (!filter(p)) continue;
    const d = dist(p, point);
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}
// Score a pass lane: open grass is good, a puddle in the lane is a trap,
// a defender standing in it is worse. This is the "read the water" brain.
export function passLaneScore(from, to, opponents) {
  let score = 100 - dist(from, to) * 0.045;
  for (let t = 0.15; t < 1; t += 0.15) {
    const x = from.x + (to.x - from.x) * t, y = from.y + (to.y - from.y) * t;
    if (inPuddle(x, y)) score -= 17;
    for (const o of opponents) if (Math.hypot(o.x - x, o.y - y) < 46) score -= 22;
  }
  if (inPuddle(to.x, to.y)) score -= 26;
  return score;
}
export function bestPassTarget(carrier, teammates, opponents, preferForward = true) {
  const dir = carrier.team === 0 ? 1 : -1;
  let best = null, bestScore = -Infinity;
  for (const mate of teammates) {
    if (mate === carrier || mate.role === 'GK') continue;
    let score = passLaneScore(carrier, mate, opponents);
    if (preferForward) score += (mate.x - carrier.x) * dir * 0.06;
    if (score > bestScore) { bestScore = score; best = mate; }
  }
  return best;
}
export function goalMouth(team) {
  return { x: team === 0 ? PITCH.x + PITCH.w : PITCH.x, y: PITCH.goalY };
}
export function laneCrossesPuddle(from, to) {
  for (let t = 0.1; t < 1; t += 0.1) {
    if (inPuddle(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t)) return true;
  }
  return false;
}
export function shootingLaneOpen(carrier, opponents) {
  const goal = goalMouth(carrier.team);
  return passLaneScore(carrier, goal, opponents) > 18 && dist(carrier, goal) < 430;
}
