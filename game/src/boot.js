// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the
// painter draws what is there. The game moves between four screens: title,
// play, paused and over.
//
// ?seed=N fixes the farm's pattern. ?shot=start|play|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, STAGES, STEP } from './tuning.js';
import { createRandom } from './rng.js';
import { createWorld, EVENT_CORN, EVENT_DODGE, EVENT_HIT, EVENT_OVER } from './engine.js';
import { ACTION_JUMP, ACTION_PAUSE, ACTION_START, createInput } from './controls.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './painter.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit.
  }
}

function stageName(distanceM) {
  let name = STAGES[0].name;
  for (const stage of STAGES) if (distanceM >= stage.from) name = stage.name;
  return name;
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, stageName(world.state.distanceM));
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Three lives. Outrun the farmer for 1200 metres.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    if (world.state.escaped) audio.win();
    else audio.lose();
    announce(
      world.state.escaped
        ? `Escaped! Score ${world.state.score}. Best ${best}.`
        : `Caught. Score ${world.state.score}. Best ${best}.`,
    );
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    const presses = input.takePresses();
    if (presses & ACTION_JUMP) audio.unlock();

    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      if (presses & (ACTION_START | ACTION_JUMP)) {
        audio.unlock();
        startGame();
      }
    } else if (screen === SCREEN_PLAY) {
      if (presses & ACTION_PAUSE) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
      } else {
        accumulator += elapsed;
        let firstStep = true;
        while (accumulator >= STEP) {
          accumulator -= STEP;
          // The frame's one-shot jump press belongs to the first step only.
          const jump = firstStep && Boolean(presses & ACTION_JUMP);
          firstStep = false;
          const events = world.step(STEP, jump, input.sliding());
          if (events & EVENT_CORN) audio.corn();
          if (events & EVENT_DODGE) audio.dodge();
          if (events & EVENT_HIT) {
            audio.hit();
            announce(`Ouch! ${world.state.lives} lives left. The farmer is closer.`);
          }
          if (events & EVENT_OVER) {
            endGame();
            break;
          }
        }
      }
    } else if (screen === SCREEN_PAUSED) {
      if (presses & ACTION_PAUSE) {
        screen = SCREEN_PLAY;
        last = performance.now();
        announce('Playing.');
      }
    }
    renderer.draw(world.state, screen, best, stageName(world.state.distanceM));
  }

  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
