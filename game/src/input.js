// input.js — keyboard and mouse state, translated into game intents.
export function createInput(canvas) {
  const input = {
    keys: { up: false, down: false, left: false, right: false },
    mouse: { x: 0, y: 0, down: false, clicked: false },
    pressed: new Set(),
  };
  const keyMap = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right' };
  window.addEventListener('keydown', e => {
    if (keyMap[e.code]) { input.keys[keyMap[e.code]] = true; e.preventDefault(); }
    if (!e.repeat) input.pressed.add(e.code);
  });
  window.addEventListener('keyup', e => { if (keyMap[e.code]) input.keys[keyMap[e.code]] = false; });
  const setMouse = e => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - r.left) * canvas.width / r.width;
    input.mouse.y = (e.clientY - r.top) * canvas.height / r.height;
  };
  canvas.addEventListener('mousemove', setMouse);
  canvas.addEventListener('mousedown', e => { setMouse(e); input.mouse.down = true; input.mouse.clicked = true; });
  window.addEventListener('mouseup', () => { input.mouse.down = false; });
  return input;
}
export function consumePress(input, code) {
  if (input.pressed.has(code)) { input.pressed.delete(code); return true; }
  return false;
}
export function endInputFrame(input) { input.pressed.clear(); input.mouse.clicked = false; }
