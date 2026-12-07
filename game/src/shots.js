// Screenshot staging through real match state: the same players, ball,
// scoreboard and clock the game itself uses, frozen at telling moments.
import { PITCH } from './config.js';

export const SHOT_NAMES = ['cover', 'title', 'goal', 'fulltime'];
export function stageShot(match, name) {
  if (name === 'title') {
    match.screen = 'title';
    match.score = [0, 0]; match.clock = 0;
    placeKickoffScene(match);
    return true;
  }
  if (name === 'cover') {
    // 67th minute: Fajar strikes flat through the rain, keeper diving,
    // chain at three, Semangat lit, puddles shining in the lane.
    match.screen = 'play';
    match.score = [1, 0]; match.clock = 67.38;
    match.chain = 3; match.chainTeam = 0; match.semangat = 78;
    match.wind = { x: 30, y: -12 };
    match.message = 'Rantai umpan ×3 — Fajar menembak datar melewati genangan!';
    match.messageTimer = 99;
    spreadPlayers(match, [
      [150, 404], [392, 300], [520, 520], [700, 356], [902, 438],
      [1128, 372], [986, 268], [826, 548], [760, 300], [612, 452],
    ]);
    const striker = match.players[4];
    striker.faceX = 1; striker.faceY = -0.12; striker.stamina = 64;
    match.active = striker;
    match.ball.owner = null;
    match.ball.x = 972; match.ball.y = 424; match.ball.z = 10;
    match.ball.vx = 760; match.ball.vy = -70;
    match.ball.trail = Array.from({ length: 14 }, (_, i) => ({
      x: 902 + i * 5.4, y: 436 - i * 0.9, z: i * 0.7,
    }));
    match.players[5].faceX = -1;
    return true;
  }
  if (name === 'goal') {
    match.screen = 'goal';
    match.score = [2, 0]; match.clock = 78.68;
    match.banner = 'GOOOL RT LIMA!';
    match.bannerSub = 'Penonton berpayung melompat — final tarkam meledak!';
    match.crowdJump = 3; match.chain = 4; match.semangat = 92;
    match.wind = { x: -22, y: 10 };
    match.message = ''; match.messageTimer = 0;
    spreadPlayers(match, [
      [180, 404], [470, 320], [610, 530], [820, 350], [1010, 470],
      [1116, 404], [950, 280], [880, 560], [730, 300], [560, 450],
    ]);
    match.active = match.players[4];
    match.ball.owner = null;
    match.ball.x = PITCH.x + PITCH.w + 18; match.ball.y = 392; match.ball.z = 18;
    match.ball.trail = Array.from({ length: 12 }, (_, i) => ({ x: 1040 + i * 14, y: 430 - i * 3.4, z: i * 1.5 }));
    for (let i = 0; i < 90; i++) {
      match.particles.push({
        x: 90 + (i * 37) % 1100, y: 90 + (i * 53) % 300,
        vx: 0, vy: 40, life: 2, max: 2.4, size: 4.5,
        colour: ['#ffd166', '#ef476f', '#06d6a0', '#7dd3fc'][i % 4], grav: 20, confetti: true,
      });
    }
    return true;
  }
  if (name === 'fulltime') {
    match.screen = 'fulltime';
    match.score = [2, 1]; match.clock = 90;
    match.stats.shots = [9, 6];
    match.stats.passes = [64, 51]; match.stats.passDone = [50, 36];
    match.stats.possession = [97, 83];
    match.stats.slips = 4; match.stats.puddlePasses = 3;
    match.crowdJump = 3; match.chain = 0; match.semangat = 65;
    match.message = ''; match.messageTimer = 0;
    spreadPlayers(match, [
      [220, 404], [430, 310], [560, 530], [730, 350], [880, 460],
      [1080, 404], [930, 290], [850, 560], [690, 300], [520, 450],
    ]);
    match.ball.owner = match.players[4];
    match.ball.x = 902; match.ball.y = 474; match.ball.z = 0; match.ball.trail = [];
    return true;
  }
  return false;
}
function spreadPlayers(match, positions) {
  match.players.forEach((p, i) => {
    p.x = positions[i][0]; p.y = positions[i][1];
    p.vx = p.team === 0 ? 90 : -70; p.vy = (i % 3 - 1) * 26;
    p.faceX = p.team === 0 ? 1 : -1; p.faceY = 0;
    p.stamina = [88, 72, 58, 81, 64, 90, 69, 55, 76, 61][i];
    p.slipTimer = 0; p.slideTimer = 0;
    p.runPhase = i * 1.31;
  });
}
function placeKickoffScene(match) {
  spreadPlayers(match, [
    [150, 404], [330, 300], [470, 520], [614, 404], [560, 300],
    [1130, 404], [950, 300], [810, 520], [690, 404], [740, 300],
  ]);
  match.ball.owner = match.players[3];
  match.ball.x = 640; match.ball.y = 404; match.ball.z = 0; match.ball.trail = [];
  match.active = match.players[3];
  match.chain = 0; match.semangat = 0;
  match.message = ''; match.messageTimer = 0;
}
