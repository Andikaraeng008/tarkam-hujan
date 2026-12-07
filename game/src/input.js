// Keyboard and mouse, normalised into one intent object the match reads.
export function createInput(canvas, view) {
  const keys = new Set();
  const pressed = new Set();
  const mouse = { x: view.w / 2, y: view.h / 2, down: false, clicked: false, released: false, hold: 0 };
  const prevent = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab']);
  window.addEventListener('keydown', (e) => {
    if (prevent.has(e.code)) e.preventDefault();
    if (!e.repeat) pressed.add(e.code);
    keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());
  function toView(e) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * view.w;
    mouse.y = ((e.clientY - rect.top) / rect.height) * view.h;
  }
  canvas.addEventListener('pointermove', toView);
  canvas.addEventListener('pointerdown', (e) => { toView(e); mouse.down = true; mouse.clicked = true; mouse.hold = 0; });
  window.addEventListener('pointerup', (e) => { toView(e); if (mouse.down) mouse.released = true; mouse.down = false; });
  const has = (...codes) => codes.some((c) => keys.has(c));
  const hit = (...codes) => codes.some((c) => pressed.has(c));
  return {
    mouse,
    axis() {
      let x = (has('KeyD', 'ArrowRight') ? 1 : 0) - (has('KeyA', 'ArrowLeft') ? 1 : 0);
      let y = (has('KeyS', 'ArrowDown') ? 1 : 0) - (has('KeyW', 'ArrowUp') ? 1 : 0);
      const len = Math.hypot(x, y) || 1;
      return { x: x / len, y: y / len, moving: x !== 0 || y !== 0 };
    },
    sprint: () => has('ShiftLeft', 'ShiftRight'),
    passHit: () => hit('Space', 'KeyJ'),
    loftHit: () => hit('KeyL', 'KeyU'),
    shootHeld: () => has('KeyK', 'KeyI'),
    tackleHit: () => hit('KeyX', 'KeyO'),
    switchHit: () => hit('KeyQ', 'Tab'),
    pauseHit: () => hit('KeyP', 'Escape'),
    muteHit: () => hit('KeyM'),
    helpHit: () => hit('KeyH'),
    confirmHit: () => hit('Enter', 'Space'),
    anyKeyHit: () => pressed.size > 0,
    difficultyHit() {
      if (hit('Digit1')) return 0;
      if (hit('Digit2')) return 1;
      if (hit('Digit3')) return 2;
      return -1;
    },
    tick(dt) { if (mouse.down) mouse.hold += dt; },
    endFrame() { pressed.clear(); mouse.clicked = false; mouse.released = false; },
  };
}
