// Wet-ball physics: puddles brake a rolling ball hard, lofted balls ride
// the wind, and every slide travels further than it would on dry grass.
import { PITCH, WET, clamp, inPuddle } from './config.js';

export function createBall() {
  return {
    x: 640, y: PITCH.goalY, vx: 0, vy: 0, z: 0, vz: 0,
    owner: null, lastTouch: 0, looseTimer: 0, trail: [], spin: 0,
  };
}
export function ballSpeed(ball) { return Math.hypot(ball.vx, ball.vy); }
export function ballInPuddle(ball) { return ball.z <= 1 && inPuddle(ball.x, ball.y); }
export function kickBall(ball, dirX, dirY, power, loft = 0) {
  const len = Math.hypot(dirX, dirY) || 1;
  ball.vx = (dirX / len) * power;
  ball.vy = (dirY / len) * power;
  ball.vz = loft;
  ball.z = Math.max(ball.z, loft > 0 ? 2 : 0);
  ball.owner = null;
  ball.looseTimer = 0;
}
// Returns events: 'goal0' | 'goal1' | 'post' | 'out-side' | 'out-end0' | 'out-end1' | 'splash'
export function stepBall(ball, dt, wind, events) {
  if (ball.owner) {
    ball.x = ball.owner.x + ball.owner.faceX * 20;
    ball.y = ball.owner.y + ball.owner.faceY * 14 + 8;
    ball.vx = ball.owner.vx; ball.vy = ball.owner.vy;
    ball.z = 0; ball.vz = 0;
    pushTrail(ball);
    return;
  }
  ball.looseTimer += dt;
  const airborne = ball.z > 1;
  if (airborne) {
    ball.vz -= WET.loftGravity * dt;
    ball.z += ball.vz * dt;
    ball.vx += wind.x * dt;              // the dusk wind bends a lofted ball
    ball.vy += wind.y * dt;
    if (ball.z <= 0) {
      ball.z = 0; ball.vz = 0;
      ball.vx *= inPuddle(ball.x, ball.y) ? 0.35 : 0.72; // a puddle kills the bounce
      ball.vy *= inPuddle(ball.x, ball.y) ? 0.35 : 0.72;
      events.push(inPuddle(ball.x, ball.y) ? 'splash' : 'bounce');
    }
  } else {
    const drag = inPuddle(ball.x, ball.y) ? WET.ballDragPuddle : WET.ballDragDry;
    const keep = Math.exp(-drag * dt);
    ball.vx *= keep; ball.vy *= keep;
    if (inPuddle(ball.x, ball.y) && ballSpeed(ball) > 130) events.push('splash');
    if (ballSpeed(ball) < 6) { ball.vx = 0; ball.vy = 0; }
  }
  const prevX = ball.x;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.spin += ballSpeed(ball) * dt * 0.045;
  pushTrail(ball);

  const goalTop = PITCH.goalY - PITCH.goalH / 2, goalBottom = PITCH.goalY + PITCH.goalH / 2;
  const inMouth = ball.y > goalTop + 6 && ball.y < goalBottom - 6 && ball.z < 64;
  // Goal lines: inside the mouth is a goal, the posts clang, else it is out.
  for (const side of [0, 1]) {
    const lineX = side === 0 ? PITCH.x : PITCH.x + PITCH.w;
    const crossed = side === 0 ? (prevX >= lineX && ball.x < lineX) : (prevX <= lineX && ball.x > lineX);
    if (!crossed) continue;
    if (inMouth) { events.push(side === 0 ? 'goal1' : 'goal0'); return; }
    const nearPost = Math.abs(ball.y - goalTop) < 13 || Math.abs(ball.y - goalBottom) < 13;
    if (nearPost && ball.z < 70) {
      ball.x = lineX + (side === 0 ? 9 : -9);
      ball.vx = -ball.vx * 0.55; ball.vy += (ball.y < PITCH.goalY ? -60 : 60);
      events.push('post');
      return;
    }
    events.push(side === 0 ? 'out-end0' : 'out-end1');
    return;
  }
  if (ball.y < PITCH.y - 14 || ball.y > PITCH.y + PITCH.h + 14) events.push('out-side');
  ball.x = clamp(ball.x, PITCH.x - PITCH.goalDepth - 26, PITCH.x + PITCH.w + PITCH.goalDepth + 26);
  ball.y = clamp(ball.y, PITCH.y - 60, PITCH.y + PITCH.h + 60);
}
function pushTrail(ball) {
  ball.trail.push({ x: ball.x, y: ball.y, z: ball.z });
  if (ball.trail.length > 16) ball.trail.shift();
}
// A sliding player on wet grass: long travel, slow stop, mud everywhere.
export function stepSlide(player, dt) {
  const keep = Math.exp(-WET.slideDrag * dt);
  player.vx *= keep; player.vy *= keep;
  player.x += player.vx * dt;
  player.y += player.vy * dt;
  return Math.hypot(player.vx, player.vy) < 46;
}
