// The world: the turkey runs, the farmer chases, the farm throws obstacles.
// One fixed-step update at a time; the painter only reads `state`.
import {
  ESCAPE_METRES,
  FARMER,
  FIELD,
  LIVES,
  OBSTACLES,
  POINTS,
  PX_PER_METRE,
  RUN,
  SPAWN,
  STAGES,
  TURKEY,
} from './tuning.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_CORN = 4;
export const EVENT_ESCAPED = 8;
export const EVENT_DODGE = 16;

function stageFor(distanceM) {
  let index = 0;
  for (let i = 0; i < STAGES.length; i += 1) {
    if (distanceM >= STAGES[i].from) index = i;
  }
  return index;
}

function obstacleBox(kind, x) {
  const spec = OBSTACLES[kind];
  if (kind === 'gate') {
    return {
      x,
      y: FIELD.groundY - spec.beamTop,
      width: spec.width,
      height: spec.beamTop - spec.gap,
    };
  }
  return { x, y: FIELD.groundY - spec.height, width: spec.width, height: spec.height };
}

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  const state = {
    turkey: { x: TURKEY.x, y: FIELD.groundY - TURKEY.height, vy: 0, jumps: 0, sliding: false, invulnerable: 0 },
    obstacles: [],
    corns: [],
    distancePx: 0,
    distanceM: 0,
    score: 0,
    cornCount: 0,
    dodges: 0,
    lives: LIVES,
    gap: FARMER.startGap,
    speed: RUN.baseSpeed,
    stage: 0,
    elapsed: 0,
    over: false,
    escaped: false,
    runTime: 0,
  };

  let spawnTimer = SPAWN.firstGapSeconds;
  let cornTimer = 0.6;

  function reset() {
    state.turkey.x = TURKEY.x;
    state.turkey.y = FIELD.groundY - TURKEY.height;
    state.turkey.vy = 0;
    state.turkey.jumps = 0;
    state.turkey.sliding = false;
    state.turkey.invulnerable = 0;
    state.obstacles.length = 0;
    state.corns.length = 0;
    state.distancePx = 0;
    state.distanceM = 0;
    state.score = 0;
    state.cornCount = 0;
    state.dodges = 0;
    state.lives = LIVES;
    state.gap = FARMER.startGap;
    state.speed = RUN.baseSpeed;
    state.stage = 0;
    state.elapsed = 0;
    state.over = false;
    state.escaped = false;
    state.runTime = 0;
    spawnTimer = SPAWN.firstGapSeconds;
    cornTimer = 0.6;
  }

  function pickKind() {
    const stage = STAGES[state.stage];
    const table = Object.keys(OBSTACLES).map((kind) => [kind, stage[kind] ?? 1]);
    return random.weighted(table);
  }

  function spawnObstacle() {
    const kind = pickKind();
    state.obstacles.push({
      kind,
      x: FIELD.width + 60,
      box: obstacleBox(kind, FIELD.width + 60),
      passed: false,
    });
  }

  function spawnCornRow() {
    // Three cobs in a row: low ones to grab while running, high ones that
    // reward a jump. The row never overlaps an obstacle's lane.
    const high = random.next() < 0.5;
    const baseY = high ? FIELD.groundY - 150 : FIELD.groundY - 34;
    for (let i = 0; i < 3; i += 1) {
      state.corns.push({ x: FIELD.width + 60 + i * 52, y: baseY, taken: false });
    }
  }

  function turkeyBox() {
    const height = state.turkey.sliding ? TURKEY.slideHeight : TURKEY.height;
    return {
      x: state.turkey.x,
      y: state.turkey.y + (TURKEY.height - height),
      width: TURKEY.width,
      height,
    };
  }

  function recomputeScore() {
    state.score =
      Math.floor(state.distanceM) * POINTS.metre +
      state.cornCount * POINTS.corn +
      state.dodges * POINTS.dodge;
  }

  /**
   * Advance the world one fixed step. `jump` is a one-shot press, `slide`
   * is held. Returns an EVENT_* bitmask.
   */
  function step(dt, jump, slide) {
    if (state.over) return 0;
    let events = 0;
    state.elapsed += dt;
    state.runTime += dt;

    const turkey = state.turkey;
    const onGround = turkey.y >= FIELD.groundY - TURKEY.height;
    if (onGround) {
      turkey.y = FIELD.groundY - TURKEY.height;
      turkey.vy = 0;
      turkey.jumps = 0;
    }

    if (jump && turkey.jumps < 2) {
      turkey.vy = turkey.jumps === 0 ? -TURKEY.jumpSpeed : -TURKEY.doubleJumpSpeed;
      turkey.jumps += 1;
      turkey.sliding = false;
    }
    turkey.sliding = slide && onGround && turkey.jumps === 0;

    turkey.vy += TURKEY.gravity * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y > FIELD.groundY - TURKEY.height) {
      turkey.y = FIELD.groundY - TURKEY.height;
      turkey.vy = 0;
      turkey.jumps = 0;
    }
    if (turkey.invulnerable > 0) turkey.invulnerable -= dt;

    state.speed = Math.min(RUN.maxSpeed, RUN.baseSpeed + state.distanceM * RUN.speedPerMetre);
    state.distancePx += state.speed * dt;
    state.distanceM = state.distancePx / PX_PER_METRE;
    state.stage = stageFor(state.distanceM);

    // The farmer never stops: the gap shrinks every second, and only clean
    // running and corn push him back.
    state.gap -= FARMER.gainPerSecond * dt;

    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnObstacle();
      const pace = RUN.baseSpeed / state.speed;
      spawnTimer = random.next() * (SPAWN.maxGapSeconds - SPAWN.minGapSeconds) + SPAWN.minGapSeconds;
      spawnTimer *= pace;
    }
    cornTimer -= dt;
    if (cornTimer <= 0) {
      if (random.next() < SPAWN.cornChance) spawnCornRow();
      cornTimer = random.next() * 2.2 + 1.4;
    }

    const box = turkeyBox();
    for (const obstacle of state.obstacles) {
      obstacle.x -= state.speed * dt;
      obstacle.box = obstacleBox(obstacle.kind, obstacle.x);
      if (!obstacle.passed && obstacle.x + obstacle.box.width < turkey.x) {
        obstacle.passed = true;
        state.dodges += 1;
        state.gap = Math.min(FARMER.startGap + 60, state.gap + FARMER.dodgeBonus);
        events |= EVENT_DODGE;
      }
      if (turkey.invulnerable <= 0 && overlaps(box, obstacle.box)) {
        state.lives -= 1;
        state.gap -= FARMER.hitPenalty;
        turkey.invulnerable = 1.2;
        events |= EVENT_HIT;
      }
    }
    state.obstacles = state.obstacles.filter((o) => o.x + o.box.width > -80);

    for (const corn of state.corns) {
      corn.x -= state.speed * dt;
      if (!corn.taken && overlaps(box, { x: corn.x - 14, y: corn.y - 14, width: 28, height: 28 })) {
        corn.taken = true;
        state.cornCount += 1;
        state.gap = Math.min(FARMER.startGap + 60, state.gap + FARMER.cornBonus);
        events |= EVENT_CORN;
      }
    }
    state.corns = state.corns.filter((c) => !c.taken && c.x > -40);

    recomputeScore();

    if (state.distanceM >= ESCAPE_METRES) {
      state.over = true;
      state.escaped = true;
      events |= EVENT_ESCAPED | EVENT_OVER;
    } else if (state.lives <= 0 || state.gap <= 0) {
      state.over = true;
      state.escaped = false;
      events |= EVENT_OVER;
    }
    return events;
  }

  return { state, reset, step, turkeyBox };
}
