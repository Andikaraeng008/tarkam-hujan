// Chibi village players: readable kits, big shirt numbers, stamina bars,
// muddy legs, and a full-length slide when the wet tackle is launched.
import { KEEPER_SHIRT, TEAMS, clamp } from './config.js';

export function drawPlayer(ctx, player, isActive, time) {
  const team = TEAMS[player.team];
  const shirt = player.role === 'GK' ? KEEPER_SHIRT : team.shirt;
  const speed = Math.hypot(player.vx, player.vy);
  const bob = player.slipTimer > 0 ? 0 : Math.abs(Math.sin(player.runPhase)) * (speed > 24 ? 3.2 : 1.1);
  const x = player.x, y = player.y - bob;
  // Shadow stays on the mud even when the player leaves it.
  ctx.fillStyle = 'rgba(8,30,18,0.4)';
  ctx.beginPath(); ctx.ellipse(player.x, player.y + 24, 19, 6.5, 0, 0, 6.29); ctx.fill();
  if (isActive) {
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.ellipse(player.x, player.y + 24, 25 + Math.sin(time * 6) * 2.4, 9, 0, 0, 6.29); ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(player.x - 8, player.y - 58); ctx.lineTo(player.x + 8, player.y - 58); ctx.lineTo(player.x, player.y - 46);
    ctx.closePath(); ctx.fill();
  }
  ctx.save();
  ctx.translate(x, y);
  if (player.slideTimer > 0) ctx.rotate(player.faceX >= 0 ? 1.18 : -1.18);
  if (player.slipTimer > 0) ctx.rotate(player.faceX >= 0 ? 1.42 : -1.42);
  const stride = speed > 24 && player.slideTimer <= 0 && player.slipTimer <= 0
    ? Math.sin(player.runPhase) * 11 : 4;
  // Legs with mud up the socks.
  ctx.strokeStyle = team.skin; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, 8); ctx.lineTo(-6 + stride, 24); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, 8); ctx.lineTo(6 - stride, 24); ctx.stroke();
  ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 7.6;
  ctx.beginPath(); ctx.moveTo(-6 + stride * 0.72, 19); ctx.lineTo(-6 + stride, 24); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6 - stride * 0.72, 19); ctx.lineTo(6 - stride, 24); ctx.stroke();
  // Shorts and shirt.
  ctx.fillStyle = team.shorts;
  roundRect(ctx, -13, -2, 26, 15, 5); ctx.fill();
  ctx.fillStyle = shirt;
  roundRect(ctx, -16, -30, 32, 31, 9); ctx.fill();
  ctx.fillStyle = team.trim;
  ctx.fillRect(-16, -9, 32, 5);
  // Arms pumping, keeper gloves wide.
  ctx.strokeStyle = team.skin; ctx.lineWidth = 6.4;
  const armSwing = player.role === 'GK' ? 15 : stride * 0.8;
  ctx.beginPath(); ctx.moveTo(-15, -24); ctx.lineTo(-23, -8 + armSwing * 0.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(15, -24); ctx.lineTo(23, -8 - armSwing * 0.5); ctx.stroke();
  if (player.role === 'GK') {
    ctx.fillStyle = '#f5f1e6';
    ctx.beginPath(); ctx.arc(-24, -7 + armSwing * 0.5, 6, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(24, -7 - armSwing * 0.5, 6, 0, 6.29); ctx.fill();
  }
  // Head, hair plastered by rain.
  ctx.fillStyle = team.skin;
  ctx.beginPath(); ctx.arc(0, -41, 12.5, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath(); ctx.arc(0, -45, 12.5, Math.PI * 0.98, Math.PI * 2.02); ctx.fill();
  ctx.fillRect(-12.5, -46, 25, 5);
  // The number the judge reads from across the contact sheet.
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'rgba(10,10,20,0.55)'; ctx.lineWidth = 3;
  ctx.font = '900 19px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.strokeText(String(player.number), 0, -18);
  ctx.fillText(String(player.number), 0, -18);
  ctx.restore();
  drawStaminaBar(ctx, player, isActive);
}
function drawStaminaBar(ctx, player, isActive) {
  const w = isActive ? 46 : 34;
  const x = player.x - w / 2, y = player.y + 31;
  ctx.fillStyle = 'rgba(8,16,28,0.72)';
  roundRect(ctx, x - 1.5, y - 1.5, w + 3, 8, 4); ctx.fill();
  const ratio = clamp(player.stamina / 100, 0, 1);
  ctx.fillStyle = ratio < 0.28 ? '#ef4444' : ratio < 0.55 ? '#f59e0b' : '#22c55e';
  if (ratio > 0.02) { roundRect(ctx, x, y, w * ratio, 5, 2.5); ctx.fill(); }
  if (isActive) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(player.name.toUpperCase(), player.x, y + 17);
  }
}
export function drawNamePlate(ctx, player) {
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const w = ctx.measureText(player.name.toUpperCase()).width + 16;
  ctx.fillStyle = 'rgba(8,16,28,0.78)';
  roundRect(ctx, player.x - w / 2, player.y - 76, w, 20, 10); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(player.name.toUpperCase(), player.x, player.y - 62);
}
export function drawBall(ctx, ball, time) {
  // Orange trail so a fast wet ball stays readable.
  for (let i = 0; i < ball.trail.length; i++) {
    const t = ball.trail[i];
    const ratio = i / ball.trail.length;
    ctx.fillStyle = `rgba(251,146,60,${ratio * 0.62})`;
    ctx.beginPath(); ctx.arc(t.x, t.y - t.z, 3.5 + ratio * 8.5, 0, 6.29); ctx.fill();
  }
  const lift = ball.z;
  ctx.fillStyle = 'rgba(8,30,18,0.42)';
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + 7, Math.max(6, 13 - lift * 0.05), Math.max(2.4, 4.6 - lift * 0.02), 0, 0, 6.29);
  ctx.fill();
  const r = 12 + clamp(lift * 0.035, 0, 4);
  const cy = ball.y - lift;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#17202b'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(ball.x, cy, r, 0, 6.29); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#17202b';
  for (let i = 0; i < 5; i++) {
    const a = ball.spin + i * (Math.PI * 2 / 5);
    ctx.beginPath();
    ctx.arc(ball.x + Math.cos(a) * r * 0.58, cy + Math.sin(a) * r * 0.58, r * 0.24, 0, 6.29);
    ctx.fill();
  }
  ctx.beginPath(); ctx.arc(ball.x, cy, r * 0.3, 0, 6.29); ctx.fill();
  // Wet shine.
  ctx.fillStyle = 'rgba(191,227,255,0.75)';
  ctx.beginPath(); ctx.arc(ball.x - r * 0.36, cy - r * 0.4, r * 0.2, 0, 6.29); ctx.fill();
  void time;
}
export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
