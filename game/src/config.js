// TARKAM HUJAN tuning: a muddy 5v5 village final played in dusk rain.
// Puddles slow a rolling ball, wet grass stretches every slide, and the
// evening wind bends any ball that leaves the ground.

export const VIEW = { w: 1280, h: 720 };
export const PITCH = { x: 96, y: 168, w: 1088, h: 472, goalY: 404, goalH: 138, goalDepth: 34 };
export const MATCH = {
  minutes: 90, secondsPerMinute: 2, goldenMinutes: 10,
  celebrateSeconds: 3.2, kickoffSeconds: 1.1,
};
export const TEAMS = [
  { id: 0, name: 'RT LIMA', short: 'RTL', shirt: '#d62828', trim: '#ffd166', shorts: '#f5f1e6', skin: '#8d5a3b' },
  { id: 1, name: 'KAMPUNG SEBERANG', short: 'KSB', shirt: '#1d4ed8', trim: '#7dd3fc', shorts: '#172554', skin: '#a06a42' },
];
export const KEEPER_SHIRT = '#facc15';
export const REFEREE_SHIRT = '#111827';
// Formation homes in pitch fractions, mirrored for the blue team.
export const FORMATION = [
  { role: 'GK', number: 1, fx: 0.035, fy: 0.50, speed: 196 },
  { role: 'DF', number: 4, fx: 0.20, fy: 0.30, speed: 218 },
  { role: 'MF', number: 8, fx: 0.34, fy: 0.66, speed: 232 },
  { role: 'MF', number: 10, fx: 0.40, fy: 0.38, speed: 238 },
  { role: 'FW', number: 9, fx: 0.47, fy: 0.54, speed: 250 },
];
// Standing water: read the puddles before you pass through them.
export const PUDDLES = [
  { x: 330, y: 300, rx: 96, ry: 34 },
  { x: 560, y: 520, rx: 118, ry: 40 },
  { x: 700, y: 268, rx: 84, ry: 30 },
  { x: 905, y: 470, rx: 128, ry: 44 },
  { x: 1010, y: 292, rx: 72, ry: 27 },
  { x: 455, y: 408, rx: 62, ry: 24 },
];
export const WET = {
  ballDragDry: 0.42, ballDragPuddle: 2.6, playerDrag: 7.5, slideDrag: 1.15,
  windMax: 46, loftGravity: 620, slipStamina: 28,
};
export const DIFFICULTY = [
  { name: 'Kampung', aiSpeed: 0.86, press: 0.55, shot: 0.62 },
  { name: 'Kabupaten', aiSpeed: 0.97, press: 0.78, shot: 0.78 },
  { name: 'Provinsi', aiSpeed: 1.08, press: 1.0, shot: 0.92 },
];
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const lerp = (a, b, t) => a + (b - a) * t;
export function inPuddle(x, y) {
  return PUDDLES.some((p) => ((x - p.x) / p.rx) ** 2 + ((y - p.y) / p.ry) ** 2 <= 1);
}
export function pitchPoint(fx, fy, team) {
  const x = team === 0 ? PITCH.x + fx * PITCH.w : PITCH.x + (1 - fx) * PITCH.w;
  return { x, y: PITCH.y + fy * PITCH.h };
}
