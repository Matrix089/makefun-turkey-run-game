// Keyboard and pointer input. Held keys give a slide hold; one-shot presses
// (jump, start, restart, pause) are reported once per press.
export const ACTION_JUMP = 1;
export const ACTION_START = 2;
export const ACTION_PAUSE = 4;
export const ACTION_SLIDE = 8;

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);
const SLIDE_KEYS = new Set(['ArrowDown', 'KeyS']);
const START_KEYS = new Set(['Enter', 'KeyR']);
const PAUSE_KEYS = new Set(['KeyP', 'Escape']);

export function createInput(canvas) {
  const held = new Set();
  let pressed = 0;

  function press(action) {
    pressed |= action;
  }

  function onKeyDown(event) {
    if (JUMP_KEYS.has(event.code)) {
      if (!event.repeat) press(ACTION_JUMP);
      held.add('slide-jump');
      event.preventDefault();
    } else if (SLIDE_KEYS.has(event.code)) {
      held.add('slide');
      event.preventDefault();
    } else if (START_KEYS.has(event.code)) {
      if (!event.repeat) press(ACTION_START);
    } else if (PAUSE_KEYS.has(event.code)) {
      if (!event.repeat) press(ACTION_PAUSE);
    }
  }

  function onKeyUp(event) {
    if (JUMP_KEYS.has(event.code)) held.delete('slide-jump');
    if (SLIDE_KEYS.has(event.code)) held.delete('slide');
  }

  function onPointer(event) {
    event.preventDefault();
    press(ACTION_JUMP);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointer);

  return {
    /** One-shot presses since the last call, as ACTION_* flags. */
    takePresses() {
      const out = pressed;
      pressed = 0;
      return out;
    },
    /** True while a slide key is held down. */
    sliding() {
      return held.has('slide');
    },
  };
}
