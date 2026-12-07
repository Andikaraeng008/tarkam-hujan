// Match state and rules for TARKAM HUJAN: 5v5, 90 dusk minutes, a pass
// chain that builds Semangat, stamina that punishes sprinting through
// puddles, golden goal, and a penalty shootout if the rain cannot split them.
import { DIFFICULTY, FORMATION, MATCH, PITCH, WET, clamp, dist, inPuddle, pitchPoint } from './config.js';
import { ballSpeed, createBall, kickBall, stepBall, stepSlide } from './physics.js';
import { bestPassTarget, goalMouth, homePosition, nearestOf, passLaneScore, shootingLaneOpen } from './tactics.js';
import { makeRng } from './random.js';

const NAMES = [['Slamet', 'Budi', 'Dedi', 'Rian', 'Fajar'], ['Made', 'Joko', 'Anton', 'Bimo', 'Dimas']];

export function createMatch(seed = 1) {
  const match = {
    rng: makeRng(seed), seed, screen: 'title', paused: false, help: false,
    difficulty: 1, time: 0, clock: 0, score: [0, 0], golden: false,
    players: [], ball: createBall(), active: null, charge: 0, charging: false,
    chain: 0, chainTeam: -1, semangat: 0, wind: { x: 18, y: -8 },
    banner: '', bannerSub: '', message: '', messageTimer: 0, timer: 0,
    particles: [], mud: [], crowdJump: 0, stats: null, penalty: null,
    passFrom: null, passTeam: -1, switchTimer: 0, aiClock: 0, lastScorer: -1,
  };
  resetStats(match);
  buildPlayers(match);
  kickoff(match, 0, true);
  return match;
}
function resetStats(match) {
  match.stats = { shots: [0, 0], passes: [0, 0], passDone: [0, 0], possession: [0, 0], slips: 0, puddlePasses: 0 };
}
function buildPlayers(match) {
  match.players = [];
  for (let team = 0; team < 2; team++) {
    FORMATION.forEach((slot, i) => {
      const home = pitchPoint(slot.fx, slot.fy, team);
      match.players.push({
        team, role: slot.role, number: slot.number, fx: slot.fx, fy: slot.fy,
        name: NAMES[team][i], baseSpeed: slot.speed,
        x: home.x, y: home.y, vx: 0, vy: 0, faceX: team === 0 ? 1 : -1, faceY: 0,
        stamina: 100, slipTimer: 0, slideTimer: 0, tackleCooldown: 0, kickCooldown: 0, runPhase: i * 1.7,
      });
    });
  }
}
export function kickoff(match, concedingTeam, silent = false) {
  for (const p of match.players) {
    const home = pitchPoint(p.fx, p.fy, p.team);
    p.x = home.x; p.y = home.y; p.vx = 0; p.vy = 0;
    p.faceX = p.team === 0 ? 1 : -1; p.faceY = 0;
    p.slipTimer = 0; p.slideTimer = 0;
    if (!silent) p.stamina = clamp(p.stamina + 18, 0, 100);
  }
  const taker = match.players.find((p) => p.team === concedingTeam && p.number === 10);
  taker.x = 640 + (concedingTeam === 0 ? -26 : 26); taker.y = PITCH.goalY;
  match.ball = createBall();
  match.ball.owner = taker; match.ball.lastTouch = concedingTeam;
  match.ball.x = 640; match.ball.y = PITCH.goalY;
  match.chain = 0; match.chainTeam = -1; match.passFrom = null;
  match.active = nearestOf(match.players, match.ball, (p) => p.team === 0 && p.role !== 'GK');
  if (!silent) say(match, concedingTeam === 0 ? 'Kick-off RT Lima — baca genangan sebelum mengumpan!' : 'Kick-off Kampung Seberang — tekan mereka!');
}
export function startMatch(match) {
  match.score = [0, 0]; match.clock = 0; match.golden = false; match.time = 0;
  match.semangat = 0; match.penalty = null; match.lastScorer = -1;
  resetStats(match);
  for (const p of match.players) p.stamina = 100;
  kickoff(match, 0, true);
  match.screen = 'play';
  say(match, 'Final tarkam dimulai! Hujan senja, lapangan becek.');
}
function say(match, text, seconds = 3.4) { match.message = text; match.messageTimer = seconds; }
export function windLabel(match) {
  const w = match.wind;
  const arrow = Math.abs(w.x) >= Math.abs(w.y) ? (w.x >= 0 ? '→' : '←') : (w.y >= 0 ? '↓' : '↑');
  return `ANGIN ${arrow} ${(Math.hypot(w.x, w.y) / 12).toFixed(1)}`;
}
function spawnSplash(match, x, y, count = 10, colour = '#bfe3ff') {
  for (let i = 0; i < count; i++) {
    match.particles.push({
      x, y, vx: match.rng.range(-90, 90), vy: match.rng.range(-130, -20),
      life: match.rng.range(0.25, 0.6), max: 0.6, size: match.rng.range(1.5, 3.6), colour, grav: 420,
    });
  }
}
function spawnConfetti(match) {
  const colours = ['#ffd166', '#ef476f', '#06d6a0', '#7dd3fc', '#f5f1e6'];
  for (let i = 0; i < 130; i++) {
    match.particles.push({
      x: match.rng.range(80, 1200), y: match.rng.range(-30, 150),
      vx: match.rng.range(-40, 40) + match.wind.x, vy: match.rng.range(50, 150),
      life: match.rng.range(1.4, 2.8), max: 2.8, size: match.rng.range(3, 6),
      colour: match.rng.pick(colours), grav: 26, confetti: true,
    });
  }
}
function updateParticles(match, dt) {
  for (const pt of match.particles) {
    pt.life -= dt; pt.vy += (pt.grav || 0) * dt;
    pt.x += pt.vx * dt; pt.y += pt.vy * dt;
  }
  match.particles = match.particles.filter((pt) => pt.life > 0);
  for (const m of match.mud) m.life -= dt;
  match.mud = match.mud.filter((m) => m.life > 0);
  if (match.mud.length > 240) match.mud.splice(0, match.mud.length - 240);
}

export function updateMatch(match, dt, input, audio) {
  match.time += dt;
  match.wind.x = Math.sin(match.time * 0.11 + match.seed % 7) * WET.windMax;
  match.wind.y = Math.cos(match.time * 0.083) * WET.windMax * 0.55;
  if (match.messageTimer > 0) match.messageTimer -= dt;
  if (match.crowdJump > 0) match.crowdJump -= dt;
  updateParticles(match, dt);

  if (match.screen === 'title' || match.screen === 'fulltime') {
    const d = input.difficultyHit();
    if (d >= 0) { match.difficulty = d; audio.click(); }
    if (input.confirmHit() || input.mouse.clicked) { audio.unlock(); audio.whistle(); startMatch(match); }
    idlePlayers(match, dt);
    return;
  }
  if (input.pauseHit()) { match.paused = !match.paused; audio.click(); }
  if (input.helpHit()) match.help = !match.help;
  if (match.paused || match.help) return;

  if (match.screen === 'goal') {
    match.timer -= dt;
    idlePlayers(match, dt);
    if (match.timer <= 0) afterGoal(match, audio);
    return;
  }
  if (match.screen === 'penalty') { updatePenalty(match, dt, input, audio); return; }
  if (match.screen !== 'play') return;

  match.clock += dt / MATCH.secondsPerMinute;
  const limit = match.golden ? MATCH.minutes + MATCH.goldenMinutes : MATCH.minutes;
  if (match.clock >= limit) { endOfTime(match, audio); return; }

  const owner = match.ball.owner;
  if (owner) match.stats.possession[owner.team] += dt;
  updateHuman(match, dt, input, audio);
  updateAi(match, dt, audio);
  movePlayers(match, dt, audio);
  const events = [];
  stepBall(match.ball, dt, match.wind, events);
  for (const event of events) handleBallEvent(match, event, audio);
  if (match.screen === 'play') collectBall(match, audio);
}
function idlePlayers(match, dt) {
  for (const p of match.players) { p.runPhase += dt * 2; p.vx *= 0.9; p.vy *= 0.9; }
}
function afterGoal(match, audio) {
  if (match.pendingGoldenKickoff) {
    match.pendingGoldenKickoff = false;
    match.screen = 'play';
    kickoff(match, 0);
    say(match, 'Golden goal — satu gol mengangkat Piala Tarkam!');
    audio.whistle();
    return;
  }
  if (match.golden) { finishMatch(match, audio); return; }
  match.screen = 'play';
  kickoff(match, 1 - match.lastScorer);
  audio.whistle();
}
function endOfTime(match, audio) {
  if (match.score[0] !== match.score[1]) { finishMatch(match, audio); return; }
  if (!match.golden) {
    match.golden = true;
    match.banner = 'GOLDEN GOAL!';
    match.bannerSub = 'Seri di 90 menit — gol berikutnya mengangkat piala';
    match.screen = 'goal'; match.timer = 2.6; match.lastScorer = -1;
    match.crowdJump = 2.6;
    audio.whistle(true);
    // afterGoal would kick off; golden restart handled by flag below
    match.pendingGoldenKickoff = true;
    return;
  }
  startPenalties(match, audio);
}
function finishMatch(match, audio) {
  match.screen = 'fulltime';
  match.banner = match.score[0] === match.score[1] ? 'SERI — PENALTI MENENTUKAN' : 'FULL-TIME';
  audio.whistle(true);
  match.crowdJump = 3;
  spawnConfetti(match);
}
function handleBallEvent(match, event, audio) {
  const ball = match.ball;
  if (event === 'splash') { spawnSplash(match, ball.x, ball.y, 7); return; }
  if (event === 'bounce') { spawnSplash(match, ball.x, ball.y, 3, '#d9c8a9'); return; }
  if (event === 'post') { audio.post(); say(match, 'TIANG! Bola memantul di genangan…'); spawnSplash(match, ball.x, ball.y, 12); return; }
  if (event === 'goal0' || event === 'goal1') {
    const team = event === 'goal0' ? 0 : 1;
    match.score[team]++;
    match.lastScorer = team;
    match.banner = team === 0 ? 'GOOOL RT LIMA!' : 'GOL KAMPUNG SEBERANG';
    match.bannerSub = team === 0 ? 'Penonton berpayung melompat — final tarkam meledak!' : 'Tamu mencuri gol di lapangan becek…';
    match.screen = 'goal';
    match.timer = MATCH.celebrateSeconds;
    match.crowdJump = MATCH.celebrateSeconds;
    match.chain = 0;
    spawnConfetti(match);
    spawnSplash(match, ball.x, ball.y, 26);
    audio.goal();
    return;
  }
  if (match.screen !== 'play') return;
  if (event === 'out-side') {
    const team = 1 - ball.lastTouch;
    ball.x = clamp(ball.x, PITCH.x + 30, PITCH.x + PITCH.w - 30);
    ball.y = ball.y < PITCH.goalY ? PITCH.y + 16 : PITCH.y + PITCH.h - 16;
    giveBall(match, nearestOf(match.players, ball, (p) => p.team === team && p.role !== 'GK'));
    say(match, `Lemparan ke dalam untuk ${team === 0 ? 'RT Lima' : 'Kampung Seberang'}.`);
    audio.whistle();
  }
  if (event === 'out-end0' || event === 'out-end1') {
    const defending = event === 'out-end0' ? 0 : 1;
    if (ball.lastTouch === defending) {
      const corner = nearestOf(match.players, ball, (p) => p.team === 1 - defending && p.role !== 'GK');
      ball.x = defending === 0 ? PITCH.x + 22 : PITCH.x + PITCH.w - 22;
      ball.y = ball.y < PITCH.goalY ? PITCH.y + 22 : PITCH.y + PITCH.h - 22;
      giveBall(match, corner);
      say(match, 'Sepak pojok! Angin bisa membelokkan umpan lambungnya.');
    } else {
      const keeper = match.players.find((p) => p.team === defending && p.role === 'GK');
      giveBall(match, keeper);
      say(match, 'Tendangan gawang — kiper membaca arah angin.');
    }
    audio.whistle();
  }
}
function giveBall(match, player) {
  if (!player) return;
  match.ball.owner = player;
  match.ball.vx = 0; match.ball.vy = 0; match.ball.z = 0; match.ball.vz = 0;
  match.ball.lastTouch = player.team;
  match.ball.x = player.x; match.ball.y = player.y;
  match.passFrom = null;
  if (player.team === 0 && player.role !== 'GK') match.active = player;
}
function collectBall(match, audio) {
  const ball = match.ball;
  if (ball.owner || ball.looseTimer < 0.08) return;
  const speed = ballSpeed(ball);
  for (const p of match.players) {
    if (p.slipTimer > 0 || p.kickCooldown > 0) continue;
    const reach = p.role === 'GK' ? 50 : 26;
    if (dist(p, ball) > reach) continue;
    if (ball.z > (p.role === 'GK' ? 74 : 30)) continue;
    if (speed > 360 && p.role === 'GK') {
      // A wet save: parried sideways into the mud, still alive.
      ball.vx = -ball.vx * 0.34;
      ball.vy = (ball.y < PITCH.goalY ? -1 : 1) * match.rng.range(140, 260);
      ball.z = 6; ball.vz = 90; ball.lastTouch = p.team; p.kickCooldown = 0.5;
      spawnSplash(match, ball.x, ball.y, 18);
      say(match, `Penyelamatan ${p.name}! Bola ditepis ke genangan.`);
      audio.splash();
      return;
    }
    if (speed > 520) continue; // too hot to control on a wet pitch
    const wasPass = match.passFrom && match.passTeam === p.team && match.passFrom !== p;
    giveBall(match, p);
    if (wasPass) {
      match.stats.passDone[p.team]++;
      if (match.chainTeam === p.team) match.chain++; else { match.chain = 1; match.chainTeam = p.team; }
      if (p.team === 0) {
        match.semangat = clamp(match.semangat + 9 + match.chain * 3, 0, 100);
        if (match.chain >= 3) say(match, `Rantai umpan ×${match.chain}! Semangat RT Lima menyala.`);
      }
    } else if (match.passTeam !== -1 && match.passTeam !== p.team) {
      match.chain = 0; match.chainTeam = -1;
      say(match, 'Umpan dipotong! Genangan memperlambat bola tadi.');
    }
    if (inPuddle(p.x, p.y)) spawnSplash(match, p.x, p.y + 12, 8);
    return;
  }
  if (speed < 8 && !ball.owner) {
    // A dead ball in a puddle: nearest player walks in and claims it.
    const p = nearestOf(match.players, ball, (q) => q.slipTimer <= 0);
    if (p && dist(p, ball) < 34) giveBall(match, p);
  }
}
function doPass(match, carrier, target, lofted, audio) {
  if (!target || carrier.kickCooldown > 0) return;
  const lead = 0.32;
  const tx = target.x + target.vx * lead, ty = target.y + target.vy * lead;
  const d = Math.hypot(tx - carrier.x, ty - carrier.y);
  const lane = passLaneScore(carrier, target, match.players.filter((p) => p.team !== carrier.team));
  const power = clamp(d * (lofted ? 1.55 : 1.9), 300, lofted ? 760 : 680);
  kickBall(match.ball, tx - carrier.x, ty - carrier.y, power, lofted ? clamp(d * 0.62, 170, 360) : 0);
  match.ball.lastTouch = carrier.team;
  match.passFrom = carrier; match.passTeam = carrier.team;
  match.stats.passes[carrier.team]++;
  if (lane < 34 && !lofted) { match.stats.puddlePasses++; if (carrier.team === 0) say(match, 'Hati-hati — jalur umpan itu melewati genangan!'); }
  carrier.kickCooldown = 0.35;
  carrier.faceX = Math.sign(tx - carrier.x) || carrier.faceX;
  audio.kick(lofted ? 0.65 : 0.4);
  spawnSplash(match, carrier.x, carrier.y + 12, 5);
}
function doShoot(match, carrier, aim, charge, audio) {
  const goal = goalMouth(carrier.team);
  const tx = aim?.x ?? goal.x, ty = aim?.y ?? goal.y;
  const power = 540 + charge * 560;
  const loft = charge * charge * 330; // soft = flat skimmer, full = rising strike
  kickBall(match.ball, tx - carrier.x, ty - carrier.y, power, loft);
  match.ball.lastTouch = carrier.team;
  match.passFrom = null; match.passTeam = -1;
  match.stats.shots[carrier.team]++;
  carrier.kickCooldown = 0.5;
  if (carrier.team === 0) match.semangat = clamp(match.semangat - 12, 0, 100);
  audio.kick(0.55 + charge * 0.45);
  spawnSplash(match, carrier.x, carrier.y + 12, 12);
  say(match, charge > 0.72 ? 'Tembakan melambung — angin ikut menentukan!' : 'Tembakan datar menyusuri lapangan becek!');
}
function updateHuman(match, dt, input, audio) {
  const ball = match.ball;
  match.switchTimer -= dt;
  if (input.switchHit()) {
    const reds = match.players.filter((p) => p.team === 0 && p.role !== 'GK' && p !== match.active);
    match.active = nearestOf(reds, ball) || match.active;
    audio.click();
  }
  if (ball.owner?.team === 0 && ball.owner.role !== 'GK') match.active = ball.owner;
  else if (match.switchTimer <= 0) {
    match.switchTimer = 0.3;
    const nearest = nearestOf(match.players, ball, (p) => p.team === 0 && p.role !== 'GK' && p.slipTimer <= 0);
    if (nearest && (!ball.owner || ball.owner.team === 1)) match.active = nearest;
  }
  const me = match.active;
  if (!me) return;
  const axis = input.axis();
  const hasBall = ball.owner === me;
  const sprinting = input.sprint() && axis.moving && me.stamina > 2;
  const boost = 1 + match.semangat / 420;
  const speed = me.baseSpeed * (sprinting ? 1.42 : 1) * (hasBall ? 0.94 : 1) * boost;
  me.desiredVx = axis.x * speed;
  me.desiredVy = axis.y * speed;
  if (axis.moving) { me.faceX = axis.x || me.faceX; me.faceY = axis.y; }
  if (sprinting) {
    me.stamina = clamp(me.stamina - dt * 17, 0, 100);
    // Tired legs + standing water = a slip. Deterministic, but earned.
    if (inPuddle(me.x, me.y) && me.stamina < WET.slipStamina && match.rng.chance(dt * 1.5)) {
      me.slipTimer = 1.15; me.vx *= 0.25; me.vy *= 0.25;
      match.stats.slips++;
      if (hasBall) { ball.owner = null; ball.vx = me.faceX * 120; ball.vy = me.faceY * 120; match.chain = 0; }
      say(match, `${me.name} terpeleset! Stamina habis di genangan.`);
      audio.slip(); spawnSplash(match, me.x, me.y + 10, 20, '#a9805a');
    }
  } else me.stamina = clamp(me.stamina + dt * (axis.moving ? 4.5 : 9), 0, 100);

  if (hasBall && input.passHit()) {
    const mates = match.players.filter((p) => p.team === 0);
    let target;
    if (axis.moving) {
      target = mates.filter((p) => p !== me && p.role !== 'GK')
        .sort((a, b) => aimScore(me, a, axis) - aimScore(me, b, axis))[0];
    } else target = bestPassTarget(me, mates, match.players.filter((p) => p.team === 1));
    doPass(match, me, target, false, audio);
  }
  if (hasBall && input.loftHit()) {
    const target = bestPassTarget(me, match.players.filter((p) => p.team === 0), match.players.filter((p) => p.team === 1));
    doPass(match, me, target, true, audio);
    say(match, 'Umpan lambung — perhatikan belokan anginnya!');
  }
  if (hasBall && input.mouse.clicked) {
    const target = nearestOf(match.players, input.mouse, (p) => p.team === 0 && p !== me && p.role !== 'GK');
    if (target && dist(target, input.mouse) < 190) doPass(match, me, target, input.mouse.hold > 0.35, audio);
  }
  if (hasBall && (input.shootHeld() || (input.mouse.down && input.mouse.hold > 0.22))) {
    match.charging = true;
    match.charge = clamp(match.charge + dt / 0.85, 0, 1);
  } else if (match.charging) {
    match.charging = false;
    if (hasBall) {
      const goal = goalMouth(0);
      const aimY = goal.y + axis.y * 86 + (input.mouse.released ? clamp(input.mouse.y - goal.y, -90, 90) * 0.5 : 0);
      doShoot(match, me, { x: goal.x + 30, y: aimY }, match.charge, audio);
    }
    match.charge = 0;
  }
  if (!hasBall && input.tackleHit() && me.tackleCooldown <= 0 && me.slipTimer <= 0) {
    // Wet slide tackle: travels far, so timing is everything.
    const dirX = axis.moving ? axis.x : Math.sign(ball.x - me.x) || 1;
    const dirY = axis.moving ? axis.y : clamp((ball.y - me.y) / 120, -1, 1);
    const len = Math.hypot(dirX, dirY) || 1;
    me.vx = (dirX / len) * 560; me.vy = (dirY / len) * 560;
    me.slideTimer = 1; me.tackleCooldown = 1.1;
    me.stamina = clamp(me.stamina - 7, 0, 100);
    audio.splash(); spawnSplash(match, me.x, me.y + 12, 16, '#a9805a');
  }
}
function aimScore(from, to, axis) {
  const dx = to.x - from.x, dy = to.y - from.y;
  const d = Math.hypot(dx, dy) || 1;
  return d - ((dx / d) * axis.x + (dy / d) * axis.y) * 420;
}
function updateAi(match, dt, audio) {
  const ball = match.ball;
  const diff = DIFFICULTY[match.difficulty];
  match.aiClock -= dt;
  const owner = ball.owner;
  for (const p of match.players) {
    if (p === match.active && p.team === 0) continue;
    p.desiredVx = 0; p.desiredVy = 0;
    if (p.slipTimer > 0 || p.slideTimer > 0) continue;
    let target = homePosition(p, ball, owner ? owner.team : -1);
    let urgency = 0.82;
    if (owner === p && p.team === 1) {
      const goal = goalMouth(1);
      target = { x: goal.x + 120, y: goal.y + Math.sin(match.time * 1.3 + p.number) * 90 };
      urgency = 0.96;
      if (inPuddle(p.x + p.faceX * 60, p.y)) target.y += p.y < PITCH.goalY ? -90 : 90; // dribble around water
      if (match.aiClock <= 0 && p.kickCooldown <= 0) {
        match.aiClock = match.rng.range(0.95, 1.8) / diff.press;
        const pressured = nearestOf(match.players, p, (q) => q.team === 0) && dist(nearestOf(match.players, p, (q) => q.team === 0), p) < 105;
        const closeEnough = dist(p, goal) < 330;
        if (closeEnough && shootingLaneOpen(p, match.players.filter((q) => q.team === 0)) && match.rng.chance(diff.shot * 0.62)) {
          doShoot(match, p, { x: goal.x - 20, y: goal.y + match.rng.range(-84, 84) }, match.rng.range(0.3, 0.72), audio);
        } else if (pressured || match.rng.chance(0.55)) {
          const mate = bestPassTarget(p, match.players.filter((q) => q.team === 1), match.players.filter((q) => q.team === 0));
          doPass(match, p, mate, match.rng.chance(0.24), audio);
        }
      }
    } else if (!owner) {
      const chaser = nearestOf(match.players, ball, (q) => q.team === p.team && q.role !== 'GK');
      if (chaser === p && !(p.team === 0 && p === match.active)) { target = { x: ball.x, y: ball.y }; urgency = 1.02; }
      if (p.role === 'GK' && dist(p, ball) < 150) { target = { x: ball.x, y: ball.y }; urgency = 1; }
    } else if (owner.team !== p.team) {
      const presser = nearestOf(match.players, owner, (q) => q.team === p.team && q.role !== 'GK' && q !== match.active);
      if (presser === p) {
        // The nearest defender presses whoever carries it, both ways:
        // red teammates help the human, blue hunts in a pack.
        target = { x: owner.x, y: owner.y };
        urgency = p.team === 1 ? diff.press + 0.22 : 0.98;
      }
      if (presser === p && p.team === 1) {
        target = { x: owner.x, y: owner.y }; urgency = diff.press + 0.22;
        if (dist(p, owner) < 58 && p.tackleCooldown <= 0 && match.rng.chance(dt * 1.7 * diff.press)) {
          p.tackleCooldown = 1.4;
          if (match.rng.chance(0.52)) {
            giveBall(match, p); match.chain = 0;
            say(match, `${p.name} merebut bola dengan tekel licin!`);
            audio.splash();
          } else {
            p.slipTimer = 1.05; match.stats.slips++;
            say(match, `${p.name} meluncur melewati bola — terlalu licin!`);
            audio.slip(); spawnSplash(match, p.x, p.y + 10, 16, '#a9805a');
          }
        }
      }
    } else if (p.role === 'GK' && owner === p) {
      if (p.kickCooldown <= 0) {
        const mate = bestPassTarget(p, match.players.filter((q) => q.team === p.team), match.players.filter((q) => q.team !== p.team), false);
        p.kickCooldown = 0.8;
        doPass(match, p, mate, true, audio);
      }
    }
    if (owner?.team === 0 && owner.role === 'GK' && p === owner) {
      if (p.kickCooldown <= 0) {
        const mate = bestPassTarget(p, match.players.filter((q) => q.team === 0), match.players.filter((q) => q.team === 1), false);
        p.kickCooldown = 0.8;
        doPass(match, p, mate, true, audio);
        say(match, 'Slamet melempar jauh melewati genangan.');
      }
    }
    const dx = target.x - p.x, dy = target.y - p.y;
    const d = Math.hypot(dx, dy);
    const aiFactor = p.team === 1 ? diff.aiSpeed : 0.94;
    const speed = p.baseSpeed * urgency * aiFactor * (p.stamina < 18 ? 0.78 : 1);
    if (d > 8) {
      p.desiredVx = (dx / d) * speed * clamp(d / 70, 0.25, 1);
      p.desiredVy = (dy / d) * speed * clamp(d / 70, 0.25, 1);
      p.faceX = dx / d; p.faceY = dy / d;
    }
    p.stamina = clamp(p.stamina + dt * (urgency > 0.95 ? -3.2 : 5), 12, 100);
  }
}
function movePlayers(match, dt, audio) {
  const ball = match.ball;
  for (const p of match.players) {
    p.kickCooldown = Math.max(0, p.kickCooldown - dt);
    p.tackleCooldown = Math.max(0, p.tackleCooldown - dt);
    if (p.slipTimer > 0) {
      p.slipTimer -= dt;
      p.vx *= Math.exp(-3.4 * dt); p.vy *= Math.exp(-3.4 * dt);
    } else if (p.slideTimer > 0) {
      if (stepSlide(p, dt)) p.slideTimer = 0;
      match.mud.push({ x: p.x, y: p.y + 14, life: 2.6, size: 13 });
      spawnSplash(match, p.x, p.y + 12, 1, '#a9805a');
      // Slide contact steals a carried ball; missing leaves you in the mud.
      if (ball.owner && ball.owner.team !== p.team && dist(p, ball.owner) < 38) {
        const victim = ball.owner;
        giveBall(match, p);
        match.chain = 0; p.slideTimer = 0;
        say(match, `Tekel meluncur ${p.name} merebut bola dari ${victim.name}!`);
        audio.splash();
      }
    } else {
      const grip = inPuddle(p.x, p.y) ? 4.6 : 9.5; // wet feet answer slowly
      const blend = 1 - Math.exp(-grip * dt);
      p.vx += ((p.desiredVx || 0) - p.vx) * blend;
      p.vy += ((p.desiredVy || 0) - p.vy) * blend;
    }
    p.x = clamp(p.x + p.vx * dt, PITCH.x - 18, PITCH.x + PITCH.w + 18);
    p.y = clamp(p.y + p.vy * dt, PITCH.y - 8, PITCH.y + PITCH.h + 8);
    const speed = Math.hypot(p.vx, p.vy);
    p.runPhase += dt * (2 + speed * 0.045);
    if (speed > 130 && inPuddle(p.x, p.y) && match.rng.chance(dt * 9)) {
      spawnSplash(match, p.x, p.y + 14, 2);
      match.mud.push({ x: p.x, y: p.y + 15, life: 2.2, size: 8 });
    }
  }
  // Gentle separation so 5v5 never stacks into one blob.
  for (let i = 0; i < match.players.length; i++) {
    for (let j = i + 1; j < match.players.length; j++) {
      const a = match.players[i], b = match.players[j];
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d > 0.01 && d < 30) {
        const push = (30 - d) * 0.32;
        a.x -= (dx / d) * push; a.y -= (dy / d) * push;
        b.x += (dx / d) * push; b.y += (dy / d) * push;
      }
    }
  }
}
// --- Penalty shootout: three each, aim with the stick, beat the dive. ---
function startPenalties(match, audio) {
  match.screen = 'penalty';
  match.penalty = { round: 0, taken: [0, 0], scored: [0, 0], phase: 'aim', timer: 0, aimY: 0, result: '', keeperDive: 0, shotY: 0 };
  match.banner = 'ADU PENALTI';
  match.bannerSub = 'Tiga tendangan tiap tim — arahkan dengan W/S, tendang dengan Spasi';
  audio.whistle(true);
  placePenalty(match);
}
function placePenalty(match) {
  const pen = match.penalty;
  const shooterTeam = pen.taken[0] <= pen.taken[1] ? 0 : 1;
  pen.shooterTeam = shooterTeam;
  const shooter = match.players.find((p) => p.team === shooterTeam && p.number === 9);
  const keeper = match.players.find((p) => p.team === 1 - shooterTeam && p.role === 'GK');
  for (const p of match.players) { p.vx = 0; p.vy = 0; }
  shooter.x = 880; shooter.y = PITCH.goalY; shooter.faceX = 1; shooter.faceY = 0;
  keeper.x = PITCH.x + PITCH.w - 26; keeper.y = PITCH.goalY; keeper.faceX = -1;
  match.ball.owner = null; match.ball.x = 920; match.ball.y = PITCH.goalY;
  match.ball.vx = 0; match.ball.vy = 0; match.ball.z = 0;
  pen.shooter = shooter; pen.keeper = keeper; pen.phase = shooterTeam === 0 ? 'aim' : 'wait'; pen.timer = 1.1;
}
function updatePenalty(match, dt, input, audio) {
  const pen = match.penalty;
  if (!pen) return;
  if (pen.phase === 'aim') {
    const axis = input.axis();
    pen.aimY = clamp(pen.aimY + axis.y * dt * 1.7, -1, 1);
    if (input.confirmHit() || input.mouse.clicked) {
      pen.shotY = pen.aimY;
      pen.keeperDive = match.rng.pick([-1, 0, 1]);
      pen.phase = 'flight'; pen.timer = 0.55;
      kickBall(match.ball, 260, pen.shotY * 150, 760, Math.abs(pen.shotY) * 130);
      audio.kick(0.8);
    }
  } else if (pen.phase === 'wait') {
    pen.timer -= dt;
    if (pen.timer <= 0) {
      pen.shotY = match.rng.range(-0.92, 0.92);
      pen.keeperDive = match.rng.pick([-1, 0, 1]);
      pen.phase = 'flight'; pen.timer = 0.55;
      kickBall(match.ball, 260, pen.shotY * 150, 740, Math.abs(pen.shotY) * 120);
      audio.kick(0.8);
    }
  } else if (pen.phase === 'flight') {
    const events = [];
    stepBall(match.ball, dt, match.wind, events);
    pen.keeper.y += pen.keeperDive * dt * 260;
    pen.timer -= dt;
    if (pen.timer <= 0) {
      const saved = Math.abs(pen.shotY - pen.keeperDive * 0.78) < 0.42;
      const missed = Math.abs(pen.shotY) > 0.97;
      pen.taken[pen.shooterTeam]++;
      if (!saved && !missed) pen.scored[pen.shooterTeam]++;
      pen.result = missed ? 'MELESET DI ATAS GENANGAN!' : saved ? 'DITEPI KIPER!' : 'GOL PENALTI!';
      match.banner = pen.result;
      match.bannerSub = `Penalti RT Lima ${pen.scored[0]} — ${pen.scored[1]} Kampung Seberang`;
      match.crowdJump = 1.4;
      if (!saved && !missed) { audio.goal(); spawnConfetti(match); } else audio.splash();
      pen.phase = 'result'; pen.timer = 1.7;
    }
  } else if (pen.phase === 'result') {
    pen.timer -= dt;
    if (pen.timer <= 0) {
      const done = pen.taken[0] >= 3 && pen.taken[1] >= 3 && pen.scored[0] !== pen.scored[1];
      const early = Math.min(pen.taken[0], pen.taken[1]) < 3
        && Math.abs(pen.scored[0] - pen.scored[1]) > (3 - Math.min(pen.taken[0], pen.taken[1]));
      if (done || early) {
        match.score[pen.scored[0] > pen.scored[1] ? 0 : 1]++;
        finishMatch(match, audio);
      } else placePenalty(match);
    }
  }
}
export function clockText(match) {
  const total = Math.floor(match.clock * 60);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}
export function possessionPercent(match) {
  const [a, b] = match.stats.possession;
  const total = a + b || 1;
  return [Math.round((a / total) * 100), Math.round((b / total) * 100)];
}
