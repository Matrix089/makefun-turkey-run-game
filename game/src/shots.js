// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh world for a fixed number of steps, steered by a
// simple autopilot that jumps the jumpable obstacles, slides under the gates
// and grabs the low corn, so the frame is what a short game really looks
// like and the same seed always gives the same frame.
import { FIELD, STEP, TURKEY } from './tuning.js';
import { EVENT_OVER } from './engine.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './painter.js';

const START_SECONDS = 6;
const PLAY_SECONDS = 24;
const END_LIMIT_SECONDS = 600;

/** The autopilot's jump: how early it leaves the ground, in seconds. */
const REACT_STRONG = 0.38;
const REACT_LAZY = 0.16;

/** The closest obstacle ahead of the turkey, if any. */
function nextObstacle(state) {
  let best = null;
  for (const obstacle of state.obstacles) {
    if (obstacle.x + obstacle.box.width < state.turkey.x) continue;
    if (best === null || obstacle.x < best.x) best = obstacle;
  }
  return best;
}

/**
 * Decide one step's input. A strong pilot acts early, double-jumps and
 * survives; a lazy one acts late and never double-jumps, so it stumbles
 * and is eventually caught by the farmer.
 */
function autopilot(state, reactSeconds, allowDouble) {
  const turkey = state.turkey;
  const obstacle = nextObstacle(state);
  if (!obstacle) return { jump: false, slide: false };
  const gapPx = obstacle.x - (turkey.x + TURKEY.width);
  const timeToReach = gapPx / Math.max(1, state.speed);
  const onGround = turkey.y >= FIELD.groundY - TURKEY.height;
  if (obstacle.kind === 'gate') {
    return { jump: false, slide: onGround && timeToReach < reactSeconds + 0.35 };
  }
  if (timeToReach < reactSeconds && onGround) return { jump: true, slide: false };
  // A second jump stays airborne longer when an obstacle is right ahead,
  // even mid-ascent: the next obstacle often arrives before the first jump
  // has landed.
  if (allowDouble && timeToReach < 0.15 && !onGround && turkey.jumps === 1) {
    return { jump: true, slide: false };
  }
  return { jump: false, slide: false };
}

/**
 * Set `world` to the named scene (start, play or end; any other name is
 * start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    // The title scene: the turkey runs cleanly for a few seconds (a strong
    // pilot steers), so the farmer stays at his starting distance and the
    // title sits over a lively, unhurt farm.
    for (let i = 0; i < START_SECONDS / STEP; i += 1) {
      const input = autopilot(world.state, REACT_STRONG, true);
      world.step(STEP, input.jump, input.slide);
    }
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  const react = name === 'end' ? REACT_LAZY : REACT_STRONG;
  for (let i = 0; i < limit / STEP; i += 1) {
    const input = autopilot(world.state, react, name !== 'end');
    if (world.step(STEP, input.jump, input.slide) & EVENT_OVER) break;
  }
  const over = world.state.over;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
