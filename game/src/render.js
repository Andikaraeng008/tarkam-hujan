// Everything the judge reads at a glance: scoreboard, clock, Semangat
// chain meter, wind readout, puddle warning, banners and end screens.
import { DIFFICULTY, PITCH, TEAMS, VIEW, clamp, inPuddle } from './config.js';
import { clockText, possessionPercent, windLabel } from './match.js';
import { drawBall, drawNamePlate, drawPlayer, roundRect } from './players.js';
import { drawDuskSky, drawMudTrails, drawRain, drawReferee, drawUmbrellaCrowd, drawWetPitch } from './pitch.js';

export function renderMatch(ctx, match) {
  drawDuskSky(ctx, match.time);
  drawUmbrellaCrowd(ctx, match.time, match.crowdJump);
  drawWetPitch(ctx, match.time);
  drawMudTrails(ctx, match.mud);
  drawPuddleLabels(ctx, match);
  const sorted = [...match.players].sort((a, b) => a.y - b.y);
  for (const p of sorted) drawPlayer(ctx, p, p === match.active && match.screen === 'play', match.time);
  if (match.ball.owner && match.screen === 'play') drawNamePlate(ctx, match.ball.owner);
  drawReferee(ctx, match.time, match.ball.y);
  drawBall(ctx, match.ball, match.time);
  drawParticles(ctx, match);
  drawRain(ctx, match.time, match.wind.x);
  drawScoreboard(ctx, match);
  if (match.screen === 'play' || match.screen === 'goal' || match.screen === 'penalty') drawMatchHud(ctx, match);
  if (match.screen === 'title') drawTitle(ctx, match);
  if (match.screen === 'goal' || match.screen === 'penalty') drawBanner(ctx, match);
  if (match.screen === 'fulltime') drawFullTime(ctx, match);
  if (match.paused) drawOverlayPanel(ctx, 'JEDA', ['P — lanjutkan pertandingan', 'M — suara hidup/mati', 'H — bantuan kontrol']);
  if (match.help) drawHelp(ctx);
}
function drawPuddleLabels(ctx, match) {
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const labels = [[560, 566, 'GENANGAN: BOLA MELAMBAT'], [905, 522, 'GENANGAN']];
  for (const [x, y, text] of labels) {
    ctx.fillStyle = 'rgba(8,32,54,0.66)';
    const w = ctx.measureText(text).width + 18;
    roundRect(ctx, x - w / 2, y - 13, w, 22, 11); ctx.fill();
    ctx.fillStyle = '#bfe3ff';
    ctx.fillText(text, x, y + 3);
  }
  if (match.ball.owner && inPuddle(match.ball.x, match.ball.y)) {
    ctx.fillStyle = '#ffd166';
    ctx.font = '900 15px system-ui, sans-serif';
    ctx.fillText('LICIN!', match.ball.x, match.ball.y - 62);
  }
}
function drawParticles(ctx, match) {
  for (const pt of match.particles) {
    ctx.globalAlpha = clamp(pt.life / pt.max, 0, 1);
    ctx.fillStyle = pt.colour;
    if (pt.confetti) ctx.fillRect(pt.x, pt.y, pt.size, pt.size * 0.55);
    else { ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, 6.29); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
}
export function drawScoreboard(ctx, match) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  ctx.fillStyle = 'rgba(10,14,34,0.92)';
  roundRect(ctx, 26, 18, 612, 66, 14); ctx.fill();
  ctx.restore();
  ctx.fillStyle = TEAMS[0].shirt; roundRect(ctx, 38, 30, 112, 42, 9); ctx.fill();
  ctx.fillStyle = TEAMS[1].shirt; roundRect(ctx, 292, 30, 196, 42, 9); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '900 19px system-ui, sans-serif';
  ctx.fillText('RT LIMA', 94, 52);
  ctx.font = '900 17px system-ui, sans-serif';
  ctx.fillText('KAMPUNG SEBERANG', 390, 52);
  ctx.font = '900 36px system-ui, sans-serif';
  ctx.fillText(`${match.score[0]} – ${match.score[1]}`, 221, 52);
  ctx.fillStyle = '#ffd166';
  ctx.font = '900 27px ui-monospace, monospace';
  ctx.fillText(clockText(match), 566, 44);
  ctx.fillStyle = '#bfe3ff';
  ctx.font = '800 12px system-ui, sans-serif';
  ctx.fillText(match.golden ? 'GOLDEN GOAL' : match.screen === 'penalty' ? 'ADU PENALTI' : 'FINAL TARKAM 5v5', 566, 68);
  // Wind readout: lofted balls will bend this way.
  ctx.fillStyle = 'rgba(10,14,34,0.88)';
  roundRect(ctx, 1054, 18, 200, 48, 12); ctx.fill();
  ctx.fillStyle = '#7dd3fc';
  ctx.font = '900 21px system-ui, sans-serif';
  ctx.fillText(windLabel(match), 1154, 36);
  ctx.fillStyle = '#dbeafe';
  ctx.font = '700 11.5px system-ui, sans-serif';
  ctx.fillText('umpan lambung membelok', 1154, 55);
}
function drawMatchHud(ctx, match) {
  // Semangat chain meter, bottom left.
  ctx.fillStyle = 'rgba(10,14,34,0.9)';
  roundRect(ctx, 26, 642, 330, 58, 13); ctx.fill();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd166';
  ctx.font = '900 17px system-ui, sans-serif';
  ctx.fillText(`SEMANGAT  RANTAI UMPAN ×${Math.max(0, match.chain)}`, 42, 660);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, 42, 676, 296, 13, 6); ctx.fill();
  const grad = ctx.createLinearGradient(42, 0, 338, 0);
  grad.addColorStop(0, '#f59e0b'); grad.addColorStop(1, '#ef4444');
  ctx.fillStyle = grad;
  if (match.semangat > 1) { roundRect(ctx, 42, 676, 296 * match.semangat / 100, 13, 6); ctx.fill(); }
  // Controls reminder, bottom right.
  ctx.fillStyle = 'rgba(10,14,34,0.82)';
  roundRect(ctx, 772, 642, 482, 58, 13); ctx.fill();
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText('WASD gerak · Spasi umpan · L lambung · tahan K tembak', 788, 660);
  ctx.fillText('Shift sprint · X tekel licin · Q ganti pemain · klik umpan', 788, 684);
  if (match.messageTimer > 0 && match.message) {
    ctx.font = '800 19px system-ui, sans-serif';
    const w = ctx.measureText(match.message).width + 36;
    ctx.fillStyle = 'rgba(10,14,34,0.9)';
    roundRect(ctx, 640 - w / 2, 96, w, 38, 19); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.fillText(match.message, 640, 116);
  }
  if (match.charging) drawChargeArc(ctx, match);
  if (match.screen === 'penalty' && match.penalty) drawPenaltyAim(ctx, match);
}
function drawChargeArc(ctx, match) {
  const me = match.active;
  if (!me) return;
  const goal = { x: PITCH.x + PITCH.w, y: PITCH.goalY };
  ctx.strokeStyle = 'rgba(255,209,102,0.9)';
  ctx.lineWidth = 4; ctx.setLineDash([9, 8]);
  ctx.beginPath();
  ctx.moveTo(match.ball.x, match.ball.y - 10);
  ctx.quadraticCurveTo(
    (match.ball.x + goal.x) / 2 + match.wind.x * match.charge * 1.4,
    (match.ball.y + goal.y) / 2 - 40 - match.charge * 150,
    goal.x, goal.y,
  );
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(10,14,34,0.9)';
  roundRect(ctx, me.x - 56, me.y - 96, 112, 30, 9); ctx.fill();
  ctx.fillStyle = match.charge > 0.72 ? '#ef4444' : '#ffd166';
  roundRect(ctx, me.x - 50, me.y - 88, 100 * match.charge, 13, 6); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 13px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(match.charge > 0.72 ? 'MELAMBUNG!' : 'DATAR', me.x, me.y - 81);
}
function drawPenaltyAim(ctx, match) {
  const pen = match.penalty;
  ctx.fillStyle = 'rgba(10,14,34,0.92)';
  roundRect(ctx, 390, 96, 500, 64, 14); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.fillText(`ADU PENALTI  RT LIMA ${pen.scored[0]} – ${pen.scored[1]} KAMPUNG SEBERANG`, 640, 120);
  ctx.fillStyle = '#ffd166';
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.fillText(pen.phase === 'aim' ? 'W/S arahkan · Spasi tendang — jangan sampai meleset!' : pen.result || 'Bersiap…', 640, 146);
  if (pen.phase === 'aim') {
    const tx = PITCH.x + PITCH.w - 8, ty = PITCH.goalY + pen.aimY * 92;
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(tx, ty, 17, 0, 6.29); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tx - 24, ty); ctx.lineTo(tx + 24, ty); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tx, ty - 24); ctx.lineTo(tx, ty + 24); ctx.stroke();
  }
}
function drawBanner(ctx, match) {
  if (!match.banner) return;
  ctx.fillStyle = 'rgba(10,10,30,0.42)';
  ctx.fillRect(0, 252, VIEW.w, 190);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '900 76px system-ui, sans-serif';
  ctx.strokeStyle = 'rgba(20,8,40,0.9)'; ctx.lineWidth = 12;
  ctx.strokeText(match.banner, 640, 326);
  const grad = ctx.createLinearGradient(300, 0, 980, 0);
  grad.addColorStop(0, '#ffd166'); grad.addColorStop(0.55, '#ffffff'); grad.addColorStop(1, '#7dd3fc');
  ctx.fillStyle = grad;
  ctx.fillText(match.banner, 640, 326);
  ctx.font = '800 25px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'rgba(20,8,40,0.85)'; ctx.lineWidth = 6;
  ctx.strokeText(match.bannerSub, 640, 392);
  ctx.fillText(match.bannerSub, 640, 392);
}
function drawTitle(ctx, match) {
  ctx.fillStyle = 'rgba(16,8,38,0.46)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '900 104px system-ui, sans-serif';
  ctx.strokeStyle = 'rgba(20,8,40,0.95)'; ctx.lineWidth = 16;
  ctx.strokeText('TARKAM HUJAN', 640, 196);
  const grad = ctx.createLinearGradient(240, 0, 1040, 0);
  grad.addColorStop(0, '#ffd166'); grad.addColorStop(0.5, '#ffffff'); grad.addColorStop(1, '#7dd3fc');
  ctx.fillStyle = grad;
  ctx.fillText('TARKAM HUJAN', 640, 196);
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'rgba(20,8,40,0.9)'; ctx.lineWidth = 7;
  const sub = 'Final antar-kampung 5 lawan 5 — lapangan becek, hujan senja';
  ctx.strokeText(sub, 640, 262); ctx.fillText(sub, 640, 262);
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9b8';
  ctx.fillText('RT LIMA  vs  KAMPUNG SEBERANG   ·   90 menit   ·   Golden Goal   ·   Adu Penalti', 640, 302);
  // Three wet-weather lessons, readable before kick-off.
  const cards = [
    ['GENANGAN', 'bola melambat —', 'umpan mengelilinginya'],
    ['LAPANGAN LICIN', 'tekel meluncur jauh,', 'sprint lelah = terpeleset'],
    ['ANGIN SENJA', 'umpan lambung membelok', 'tembak datar / melambung'],
  ];
  cards.forEach(([head, a, b], i) => {
    const x = 238 + i * 286;
    ctx.fillStyle = 'rgba(10,14,34,0.92)';
    roundRect(ctx, x - 132, 338, 264, 104, 16); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.font = '900 22px system-ui, sans-serif';
    ctx.fillText(head, x, 366);
    ctx.fillStyle = '#ffffff'; ctx.font = '700 17px system-ui, sans-serif';
    ctx.fillText(a, x, 396); ctx.fillText(b, x, 420);
  });
  ctx.fillStyle = '#d62828';
  roundRect(ctx, 490, 472, 300, 64, 16); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillText('▶  MULAI FINAL', 640, 505);
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`Kesulitan:  1 Kampung   2 Kabupaten   3 Provinsi      [ ${DIFFICULTY[match.difficulty].name} ]`, 640, 572);
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillStyle = '#dbeafe';
  ctx.fillText('WASD/panah gerak · Spasi umpan · L umpan lambung · tahan K tembak · Shift sprint · X tekel · klik mouse umpan', 640, 610);
  ctx.fillText('Enter atau klik untuk kick-off · H bantuan · M suara · P jeda', 640, 640);
}
function drawFullTime(ctx, match) {
  const pen = match.penalty;
  const winner = match.score[0] > match.score[1] ? 'RT LIMA' : 'KAMPUNG SEBERANG';
  ctx.fillStyle = 'rgba(16,8,38,0.52)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '900 54px system-ui, sans-serif';
  ctx.strokeStyle = 'rgba(20,8,40,0.95)'; ctx.lineWidth = 11;
  ctx.strokeText('FULL-TIME', 640, 150);
  ctx.fillStyle = '#ffd166'; ctx.fillText('FULL-TIME', 640, 150);
  ctx.font = '900 66px system-ui, sans-serif';
  const line = `${winner} MENANG ${match.score[0]}–${match.score[1]}`;
  ctx.strokeText(line, 640, 222);
  ctx.fillStyle = '#ffffff'; ctx.fillText(line, 640, 222);
  if (pen) {
    ctx.font = '800 24px system-ui, sans-serif'; ctx.fillStyle = '#bfe3ff';
    ctx.fillText(`diputuskan adu penalti ${pen.scored[0]}–${pen.scored[1]}`, 640, 268);
  }
  drawTrophy(ctx, 640, 392);
  const [possA, possB] = possessionPercent(match);
  const passRate = match.stats.passes[0] ? Math.round(match.stats.passDone[0] / match.stats.passes[0] * 100) : 0;
  ctx.fillStyle = 'rgba(10,14,34,0.93)';
  roundRect(ctx, 340, 500, 600, 112, 16); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillText(`Tembakan ${match.stats.shots[0]}–${match.stats.shots[1]}    Penguasaan ${possA}%–${possB}%    Umpan sukses ${passRate}%`, 640, 534);
  ctx.fillStyle = '#bfe3ff'; ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText(`Terpeleset di genangan: ${match.stats.slips} kali · Umpan masuk genangan: ${match.stats.puddlePasses}`, 640, 568);
  ctx.fillStyle = '#ffffff'; ctx.font = '900 23px system-ui, sans-serif';
  ctx.fillText('Enter / klik — final ulang di hujan berikutnya', 640, 652);
}
function drawTrophy(ctx, x, y) {
  const gold = ctx.createLinearGradient(x - 60, y - 80, x + 60, y + 80);
  gold.addColorStop(0, '#fff3b0'); gold.addColorStop(0.5, '#f5c542'); gold.addColorStop(1, '#b8860b');
  ctx.fillStyle = gold;
  ctx.strokeStyle = '#7c5a08'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 52, y - 72); ctx.lineTo(x + 52, y - 72);
  ctx.quadraticCurveTo(x + 48, y + 6, x + 16, y + 24);
  ctx.lineTo(x + 12, y + 52); ctx.lineTo(x + 40, y + 52); ctx.lineTo(x + 40, y + 74);
  ctx.lineTo(x - 40, y + 74); ctx.lineTo(x - 40, y + 52); ctx.lineTo(x - 12, y + 52);
  ctx.lineTo(x - 16, y + 24);
  ctx.quadraticCurveTo(x - 48, y + 6, x - 52, y - 72);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 9; ctx.strokeStyle = '#f5c542';
  ctx.beginPath(); ctx.arc(x - 62, y - 38, 26, Math.PI * 0.45, Math.PI * 1.45); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 62, y - 38, 26, -Math.PI * 0.45, Math.PI * 0.55); ctx.stroke();
  ctx.fillStyle = '#7c5a08';
  ctx.font = '900 17px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('PIALA', x, y - 34);
  ctx.fillText('TARKAM', x, y - 12);
}
function drawOverlayPanel(ctx, title, lines) {
  ctx.fillStyle = 'rgba(10,10,30,0.62)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = 'rgba(10,14,34,0.96)';
  roundRect(ctx, 390, 210, 500, 250, 20); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd166'; ctx.font = '900 52px system-ui, sans-serif';
  ctx.fillText(title, 640, 272);
  ctx.fillStyle = '#ffffff'; ctx.font = '700 22px system-ui, sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, 640, 338 + i * 38));
}
function drawHelp(ctx) {
  drawOverlayPanel(ctx, 'BANTUAN', [
    'WASD / panah — gerak pemain bercincin emas',
    'Spasi / J — umpan datar · L — umpan lambung (angin!)',
    'Tahan K — isi tembakan: singkat datar, penuh melambung',
    'Shift — sprint (stamina!) · X — tekel meluncur licin',
    'Klik mouse — umpan ke rekan terdekat titik klik',
    'Q ganti pemain · P jeda · M suara · H tutup bantuan',
  ]);
}
