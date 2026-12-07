// The scene: dusk sky over a village pitch, umbrella crowd on bamboo
// stands, chalk lines dissolving in rain, and shining puddles everywhere.
import { PITCH, PUDDLES, VIEW } from './config.js';
import { makeRng } from './random.js';

const crowdRng = makeRng(777);
const CROWD = Array.from({ length: 170 }, (_, i) => ({
  x: 26 + (i % 85) * 14.6 + crowdRng.range(-3, 3),
  row: Math.floor(i / 85),
  colour: crowdRng.pick(['#ef476f', '#ffd166', '#06d6a0', '#7dd3fc', '#f5f1e6', '#fb923c']),
  umbrella: crowdRng.pick(['#dc2626', '#2563eb', '#f59e0b', '#059669', '#7c3aed', '#0ea5e9']),
  phase: crowdRng.range(0, 6.28),
}));
const RAIN = Array.from({ length: 150 }, () => ({
  x: crowdRng.range(0, VIEW.w), y: crowdRng.range(0, VIEW.h),
  len: crowdRng.range(11, 24), speed: crowdRng.range(520, 860),
}));

export function drawDuskSky(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 190);
  sky.addColorStop(0, '#241243');
  sky.addColorStop(0.45, '#6d28d9');
  sky.addColorStop(0.78, '#e2603f');
  sky.addColorStop(1, '#f7b267');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.w, 196);
  // Low sun behind rain cloud.
  const sun = ctx.createRadialGradient(1052, 128, 8, 1052, 128, 120);
  sun.addColorStop(0, 'rgba(255,214,140,0.95)');
  sun.addColorStop(0.35, 'rgba(247,178,103,0.55)');
  sun.addColorStop(1, 'rgba(247,178,103,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(900, 0, 320, 220);
  ctx.fillStyle = '#ffd98c';
  ctx.beginPath(); ctx.arc(1052, 128, 34, 0, 6.29); ctx.fill();
  // Village rooftops and palms as a wet silhouette.
  ctx.fillStyle = '#2a1748';
  const roofs = [[0, 150, 130], [118, 138, 104], [232, 154, 150], [880, 146, 120], [1010, 136, 112], [1136, 152, 144]];
  for (const [x, y, w] of roofs) {
    ctx.fillRect(x, y, w, 52);
    ctx.beginPath();
    ctx.moveTo(x - 8, y); ctx.lineTo(x + w / 2, y - 34); ctx.lineTo(x + w + 8, y); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#2a1748'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const x of [402, 838]) {
    ctx.beginPath(); ctx.moveTo(x, 196); ctx.quadraticCurveTo(x + 14, 140, x + 30, 104); ctx.stroke();
    ctx.lineWidth = 5;
    for (let i = 0; i < 6; i++) {
      const a = -0.4 - i * 0.42;
      ctx.beginPath(); ctx.moveTo(x + 30, 104);
      ctx.quadraticCurveTo(x + 30 + Math.cos(a) * 42, 104 + Math.sin(a) * 30 - 14, x + 30 + Math.cos(a) * 74, 104 + Math.sin(a) * 44 + 16);
      ctx.stroke();
    }
    ctx.lineWidth = 7;
  }
  // Floodlight towers just switched on against the rain.
  for (const x of [70, 1210]) {
    ctx.strokeStyle = '#1c1033'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(x, 196); ctx.lineTo(x, 62); ctx.stroke();
    const glow = ctx.createRadialGradient(x, 54, 4, x, 54, 96);
    glow.addColorStop(0, 'rgba(255,246,200,0.9)');
    glow.addColorStop(1, 'rgba(255,246,200,0)');
    ctx.fillStyle = glow; ctx.fillRect(x - 100, -40, 200, 200);
    ctx.fillStyle = '#fff6c8';
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) ctx.fillRect(x - 24 + c * 17, 38 + r * 17, 13, 13);
  }
  void time;
}
export function drawUmbrellaCrowd(ctx, time, jump) {
  ctx.fillStyle = '#3b2416';
  ctx.fillRect(0, 128, VIEW.w, 44);
  ctx.fillStyle = '#5a3a20';
  for (let x = 8; x < VIEW.w; x += 46) ctx.fillRect(x, 128, 7, 44);
  for (const fan of CROWD) {
    const bounce = jump > 0
      ? Math.abs(Math.sin(time * 9 + fan.phase)) * 13
      : Math.sin(time * 2.1 + fan.phase) * 1.6;
    const y = 146 + fan.row * 19 - bounce;
    ctx.fillStyle = fan.colour;
    ctx.beginPath(); ctx.arc(fan.x, y + 8, 6.4, 0, 6.29); ctx.fill();
    ctx.fillRect(fan.x - 6, y + 12, 12, 9);
    // Umbrella canopy: the tarkam crowd came prepared.
    ctx.fillStyle = fan.umbrella;
    ctx.beginPath();
    ctx.arc(fan.x, y + 3, 13, Math.PI, 0);
    ctx.quadraticCurveTo(fan.x + 6, y - 2, fan.x, y + 3);
    ctx.quadraticCurveTo(fan.x - 6, y - 2, fan.x - 13, y + 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,12,30,0.75)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(fan.x, y - 10); ctx.lineTo(fan.x, y + 12); ctx.stroke();
  }
}
export function drawWetPitch(ctx, time) {
  ctx.fillStyle = '#173d27';
  ctx.fillRect(0, 168, VIEW.w, VIEW.h - 168);
  // Mowing stripes, darkened by rain.
  const stripeW = PITCH.w / 10;
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 ? '#2b7a49' : '#256b3f';
    ctx.fillRect(PITCH.x + i * stripeW, PITCH.y, stripeW + 1, PITCH.h);
  }
  ctx.fillStyle = '#1e5c36';
  ctx.fillRect(0, PITCH.y, PITCH.x, PITCH.h);
  ctx.fillRect(PITCH.x + PITCH.w, PITCH.y, VIEW.w - PITCH.x - PITCH.w, PITCH.h);
  ctx.fillRect(0, PITCH.y + PITCH.h, VIEW.w, VIEW.h - PITCH.y - PITCH.h);
  // Mud worn bare around the centre and goal mouths.
  ctx.fillStyle = 'rgba(112,78,46,0.5)';
  for (const [x, y, rx, ry] of [[640, 404, 150, 58], [150, 404, 92, 76], [1130, 404, 92, 76], [640, 610, 300, 34]]) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.29); ctx.fill();
  }
  drawPuddles(ctx, time);
  drawChalkLines(ctx);
  drawGoal(ctx, 0);
  drawGoal(ctx, 1);
  // Corner flags drooping in the rain.
  ctx.fillStyle = '#ffd166';
  for (const [x, y] of [[PITCH.x, PITCH.y], [PITCH.x + PITCH.w, PITCH.y], [PITCH.x, PITCH.y + PITCH.h], [PITCH.x + PITCH.w, PITCH.y + PITCH.h]]) {
    ctx.strokeStyle = '#f5f1e6'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.lineTo(x + 20, y - 23); ctx.lineTo(x, y - 16); ctx.closePath(); ctx.fill();
  }
}
function drawPuddles(ctx, time) {
  for (const p of PUDDLES) {
    const sheen = ctx.createRadialGradient(p.x - p.rx * 0.3, p.y - p.ry * 0.4, 4, p.x, p.y, p.rx);
    sheen.addColorStop(0, 'rgba(191,227,255,0.88)');
    sheen.addColorStop(0.55, 'rgba(96,150,205,0.72)');
    sheen.addColorStop(1, 'rgba(52,96,150,0.55)');
    ctx.fillStyle = sheen;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = 'rgba(230,245,255,0.65)'; ctx.lineWidth = 2;
    ctx.stroke();
    // Rain rings expanding on the standing water.
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 4; i++) {
      const phase = (time * 0.9 + i * 0.27 + p.x * 0.001) % 1;
      ctx.globalAlpha = 0.55 * (1 - phase);
      ctx.beginPath();
      ctx.ellipse(p.x + Math.sin(i * 7.3 + p.y) * p.rx * 0.5, p.y + Math.cos(i * 5.1) * p.ry * 0.45, 4 + phase * 17, 2 + phase * 6, 0, 0, 6.29);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}
function drawChalkLines(ctx) {
  ctx.strokeStyle = 'rgba(245,241,230,0.92)';
  ctx.lineWidth = 4;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  ctx.beginPath(); ctx.moveTo(640, PITCH.y); ctx.lineTo(640, PITCH.y + PITCH.h); ctx.stroke();
  ctx.beginPath(); ctx.arc(640, PITCH.goalY, 82, 0, 6.29); ctx.stroke();
  ctx.fillStyle = '#f5f1e6';
  ctx.beginPath(); ctx.arc(640, PITCH.goalY, 5, 0, 6.29); ctx.fill();
  for (const side of [0, 1]) {
    const x = side === 0 ? PITCH.x : PITCH.x + PITCH.w;
    const dir = side === 0 ? 1 : -1;
    ctx.strokeRect(side === 0 ? x : x - 150, PITCH.goalY - 128, 150, 256);
    ctx.strokeRect(side === 0 ? x : x - 62, PITCH.goalY - 70, 62, 140);
    ctx.beginPath(); ctx.arc(x + dir * 104, PITCH.goalY, 4.5, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(x + dir * 104, PITCH.goalY, 62, side === 0 ? -0.93 : Math.PI - 0.93, side === 0 ? 0.93 : Math.PI + 0.93); ctx.stroke();
  }
}
function drawGoal(ctx, side) {
  const x = side === 0 ? PITCH.x : PITCH.x + PITCH.w;
  const dir = side === 0 ? -1 : 1;
  const top = PITCH.goalY - PITCH.goalH / 2, bottom = PITCH.goalY + PITCH.goalH / 2;
  ctx.fillStyle = 'rgba(235,245,255,0.20)';
  ctx.fillRect(side === 0 ? x + dir * PITCH.goalDepth : x, top, PITCH.goalDepth, PITCH.goalH);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.4;
  for (let i = 0; i <= 4; i++) {
    const gx = x + dir * (PITCH.goalDepth / 4) * i;
    ctx.beginPath(); ctx.moveTo(gx, top); ctx.lineTo(gx, bottom); ctx.stroke();
  }
  for (let i = 0; i <= 6; i++) {
    const gy = top + (PITCH.goalH / 6) * i;
    ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + dir * PITCH.goalDepth, gy); ctx.stroke();
  }
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, top); ctx.lineTo(x, bottom);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, top, 5, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(x, bottom, 5, 0, 6.29); ctx.fill();
}
export function drawRain(ctx, time, windX) {
  ctx.strokeStyle = 'rgba(191,227,255,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  const slant = windX * 0.16;
  for (const drop of RAIN) {
    const y = (drop.y + time * drop.speed) % (VIEW.h + 40) - 20;
    const x = ((drop.x + time * windX * 1.6) % (VIEW.w + 60) + VIEW.w + 60) % (VIEW.w + 60) - 30;
    ctx.moveTo(x, y);
    ctx.lineTo(x + slant, y + drop.len);
  }
  ctx.stroke();
}
export function drawReferee(ctx, time, ballY) {
  // The village referee patrols the near touchline, umbrella in one hand.
  const x = 640 + Math.sin(time * 0.22) * 330;
  const y = 668 + clampRef(ballY);
  ctx.fillStyle = 'rgba(8,30,18,0.4)';
  ctx.beginPath(); ctx.ellipse(x, y + 16, 14, 5, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#8d5a3b';
  ctx.beginPath(); ctx.arc(x, y - 26, 9, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.fillRect(x - 10, y - 18, 20, 24);
  ctx.fillStyle = '#f5f1e6';
  ctx.fillRect(x - 10, y - 12, 20, 4);
  ctx.fillRect(x - 10, y - 2, 20, 4);
  ctx.fillStyle = '#facc15';
  ctx.beginPath(); ctx.arc(x + 4, y - 30, 20, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#111827'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x + 4, y - 50); ctx.lineTo(x + 4, y - 8); ctx.stroke();
}
function clampRef(ballY) { return Math.max(-6, Math.min(6, (ballY - 404) * 0.02)); }
export function drawMudTrails(ctx, mud) {
  for (const m of mud) {
    ctx.fillStyle = `rgba(96,64,38,${Math.min(0.55, m.life * 0.24)})`;
    ctx.beginPath(); ctx.ellipse(m.x, m.y, m.size, m.size * 0.36, 0, 0, 6.29); ctx.fill();
  }
}
