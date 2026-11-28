// The painter: everything the player sees, drawn with canvas shapes only.
// No images, no fonts from the network; the only typeface is the system
// sans-serif stack, so the game renders the same offline.
import { ESCAPE_METRES, FIELD, PALETTE, TURKEY } from './tuning.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const CLOUDS = [
  { x: 120, y: 90, s: 1.0 },
  { x: 480, y: 60, s: 0.7 },
  { x: 820, y: 120, s: 1.2 },
  { x: 1120, y: 70, s: 0.8 },
];
const TREES = [90, 260, 520, 760, 1010, 1210];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function heart(ctx, x, y, size, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(-9, -3, -5, -10, 0, -5);
  ctx.bezierCurveTo(5, -10, 9, -3, 0, 5);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawSky(distancePx) {
    const sky = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(1, PALETTE.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);

    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(1090, 96, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 233, 168, 0.35)';
    ctx.beginPath();
    ctx.arc(1090, 96, 66, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 248, 230, 0.9)';
    for (const cloud of CLOUDS) {
      const cx = (((cloud.x - distancePx * 0.08) % 1400) + 1400) % 1400 - 60;
      ctx.beginPath();
      ctx.ellipse(cx, cloud.y, 52 * cloud.s, 20 * cloud.s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 34 * cloud.s, cloud.y + 6, 36 * cloud.s, 16 * cloud.s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHills(distancePx) {
    ctx.fillStyle = PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.groundY);
    for (let x = 0; x <= FIELD.width; x += 80) {
      const y = FIELD.groundY - 90 - Math.sin((x + distancePx * 0.2) * 0.006) * 46;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(FIELD.width, FIELD.groundY);
    ctx.closePath();
    ctx.fill();

    // The old red barn, sliding by slowly.
    const barnX = (((-distancePx * 0.35) % 1600) + 1600) % 1600 - 200;
    ctx.fillStyle = PALETTE.barn;
    ctx.fillRect(barnX, FIELD.groundY - 150, 150, 150);
    ctx.fillStyle = PALETTE.barnRoof;
    ctx.beginPath();
    ctx.moveTo(barnX - 12, FIELD.groundY - 150);
    ctx.lineTo(barnX + 75, FIELD.groundY - 205);
    ctx.lineTo(barnX + 162, FIELD.groundY - 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.fillRect(barnX + 58, FIELD.groundY - 96, 34, 96);
    ctx.strokeStyle = PALETTE.barnRoof;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(barnX + 58, FIELD.groundY - 96);
    ctx.lineTo(barnX + 92, FIELD.groundY);
    ctx.moveTo(barnX + 92, FIELD.groundY - 96);
    ctx.lineTo(barnX + 58, FIELD.groundY);
    ctx.stroke();

    ctx.fillStyle = PALETTE.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.groundY);
    for (let x = 0; x <= FIELD.width; x += 80) {
      const y = FIELD.groundY - 34 - Math.sin((x + distancePx * 0.45) * 0.008 + 2) * 18;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(FIELD.width, FIELD.groundY);
    ctx.closePath();
    ctx.fill();
  }

  function drawGround(distancePx) {
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = PALETTE.groundTop;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 10);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    for (let i = 0; i < 24; i += 1) {
      const x = (((i * 173 - distancePx) % 1400) + 1400) % 1400 - 60;
      ctx.fillRect(x, FIELD.groundY + 22 + (i % 3) * 18, 46, 4);
    }
    // A fence line drifting past in the distance.
    ctx.fillStyle = PALETTE.fenceWood;
    for (let i = 0; i < 10; i += 1) {
      const x = (((i * 160 - distancePx * 0.9) % 1500) + 1500) % 1500 - 80;
      ctx.fillRect(x, FIELD.groundY - 42, 8, 42);
    }
    ctx.fillRect(0, FIELD.groundY - 34, FIELD.width, 5);
    ctx.fillRect(0, FIELD.groundY - 18, FIELD.width, 5);
    for (const tx of TREES) {
      const x = (((tx - distancePx * 0.55) % 1400) + 1400) % 1400 - 60;
      ctx.fillStyle = PALETTE.treeTrunk;
      ctx.fillRect(x - 5, FIELD.groundY - 66, 10, 66);
      ctx.fillStyle = PALETTE.tree;
      ctx.beginPath();
      ctx.arc(x, FIELD.groundY - 92, 34, 0, Math.PI * 2);
      ctx.arc(x - 22, FIELD.groundY - 70, 22, 0, Math.PI * 2);
      ctx.arc(x + 22, FIELD.groundY - 70, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8912d';
      ctx.beginPath();
      ctx.arc(x - 12, FIELD.groundY - 100, 5, 0, Math.PI * 2);
      ctx.arc(x + 14, FIELD.groundY - 82, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawCorn(corn) {
    ctx.save();
    ctx.translate(corn.x, corn.y);
    ctx.fillStyle = PALETTE.cornYellow;
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 9, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c98f1d';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-6, -5);
    ctx.lineTo(-6, 5);
    ctx.moveTo(0, -8);
    ctx.lineTo(0, 8);
    ctx.moveTo(6, -5);
    ctx.lineTo(6, 5);
    ctx.stroke();
    ctx.fillStyle = '#5d7a2a';
    ctx.beginPath();
    ctx.moveTo(12, -2);
    ctx.lineTo(24, -10);
    ctx.lineTo(20, 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawOven(box, t) {
    ctx.fillStyle = PALETTE.ovenBody;
    roundRect(ctx, box.x, box.y, box.width, box.height, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.ovenDoor;
    roundRect(ctx, box.x + 10, box.y + 34, box.width - 20, box.height - 46, 5);
    ctx.fill();
    const glow = 0.65 + Math.sin(t * 6) * 0.25;
    ctx.fillStyle = `rgba(255, 154, 60, ${glow})`;
    roundRect(ctx, box.x + 18, box.y + 44, box.width - 36, 26, 4);
    ctx.fill();
    ctx.fillStyle = '#8a8a94';
    ctx.fillRect(box.x + 12, box.y + 8, box.width - 24, 12);
    ctx.fillStyle = '#ff5a3c';
    ctx.beginPath();
    ctx.arc(box.x + 22, box.y + 14, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ovenBody;
    ctx.fillRect(box.x + box.width / 2 - 14, box.y - 26, 28, 26);
  }

  function drawKnife(box, t) {
    ctx.save();
    ctx.translate(box.x + box.width / 2, box.y + box.height / 2);
    ctx.rotate(Math.sin(t * 2.4) * 0.35);
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(-34, -8);
    ctx.lineTo(18, -12);
    ctx.lineTo(34, 0);
    ctx.lineTo(18, 12);
    ctx.lineTo(-34, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.knifeHandle;
    roundRect(ctx, -52, -9, 22, 18, 5);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(box.x + box.width / 2, FIELD.groundY + 6, box.width / 2, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFence(box) {
    ctx.fillStyle = PALETTE.fenceWood;
    ctx.fillRect(box.x, box.y, 10, box.height);
    ctx.fillRect(box.x + box.width - 10, box.y, 10, box.height);
    ctx.fillRect(box.x, box.y + 12, box.width, 9);
    ctx.fillRect(box.x, box.y + 34, box.width, 9);
    ctx.beginPath();
    ctx.moveTo(box.x, box.y);
    ctx.lineTo(box.x + 5, box.y - 8);
    ctx.lineTo(box.x + 10, box.y);
    ctx.moveTo(box.x + box.width - 10, box.y);
    ctx.lineTo(box.x + box.width - 5, box.y - 8);
    ctx.lineTo(box.x + box.width, box.y);
    ctx.fill();
  }

  function drawHay(box) {
    ctx.fillStyle = PALETTE.hayGold;
    ctx.beginPath();
    ctx.ellipse(box.x + box.width / 2, box.y + box.height / 2, box.width / 2, box.height / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b57e1e';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.ellipse(box.x + box.width / 2, box.y + box.height / 2, box.width / 2 - 10, (box.height / 2 - 8) * (1 - Math.abs(i) * 0.3), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawGate(box) {
    // A tall plank barn door on posts: solid from the lintel down to the
    // gap the turkey slides under, with a painted warning board.
    ctx.fillStyle = PALETTE.fenceWood;
    ctx.fillRect(box.x - 4, FIELD.groundY - 226, 12, 226);
    ctx.fillRect(box.x + box.width - 8, FIELD.groundY - 226, 12, 226);
    ctx.fillStyle = '#8a5f33';
    ctx.fillRect(box.x - 10, box.y, box.width + 20, box.height);
    ctx.strokeStyle = '#5d3a1e';
    ctx.lineWidth = 3;
    for (let i = 1; i <= 3; i += 1) {
      const px = box.x - 10 + ((box.width + 20) / 4) * i;
      ctx.beginPath();
      ctx.moveTo(px, box.y);
      ctx.lineTo(px, box.y + box.height);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(box.x - 10, box.y);
    ctx.lineTo(box.x + box.width + 10, box.y + box.height);
    ctx.stroke();
    ctx.fillStyle = '#5d3a1e';
    ctx.fillRect(box.x - 10, box.y, box.width + 20, 8);
    ctx.fillStyle = '#fff3d6';
    ctx.fillRect(box.x + 8, box.y + 26, box.width - 16, 44);
    ctx.fillStyle = '#a33b2e';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KEEP', box.x + box.width / 2, box.y + 44);
    ctx.fillText('OUT', box.x + box.width / 2, box.y + 60);
  }

  function drawObstacle(obstacle, t) {
    if (obstacle.kind === 'oven') drawOven(obstacle.box, t);
    else if (obstacle.kind === 'knife') drawKnife(obstacle.box, t);
    else if (obstacle.kind === 'fence') drawFence(obstacle.box);
    else if (obstacle.kind === 'hay') drawHay(obstacle.box);
    else if (obstacle.kind === 'gate') drawGate(obstacle.box);
  }

  function drawTurkey(state, t) {
    const turkey = state.turkey;
    const running = turkey.y >= FIELD.groundY - TURKEY.height;
    const legSwing = Math.sin(t * 16) * 12;
    const flash = turkey.invulnerable > 0 && Math.floor(t * 12) % 2 === 0;
    ctx.save();
    if (flash) ctx.globalAlpha = 0.45;
    const bodyY = turkey.y + (turkey.sliding ? TURKEY.height - TURKEY.slideHeight + 18 : 26);
    const bodyX = turkey.x + TURKEY.width / 2;
    // Tail feathers fanning behind.
    ctx.fillStyle = PALETTE.turkeyTail;
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.translate(bodyX - 22, bodyY + 2);
      ctx.rotate(-0.5 + i * 0.35);
      ctx.beginPath();
      ctx.ellipse(-16, 0, 20, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Legs: running legs swing to the ground; tucked legs fold under the
    // body while airborne, and short legs while sliding.
    ctx.strokeStyle = '#e8912d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (running && !turkey.sliding) {
      ctx.moveTo(bodyX - 6, bodyY + 20);
      ctx.lineTo(bodyX - 6 + legSwing, FIELD.groundY + 2);
      ctx.moveTo(bodyX + 8, bodyY + 20);
      ctx.lineTo(bodyX + 8 - legSwing, FIELD.groundY + 2);
    } else if (turkey.sliding) {
      ctx.moveTo(bodyX - 6, bodyY + 12);
      ctx.lineTo(bodyX - 14, bodyY + 24);
      ctx.moveTo(bodyX + 8, bodyY + 12);
      ctx.lineTo(bodyX + 16, bodyY + 24);
    } else {
      ctx.moveTo(bodyX - 6, bodyY + 20);
      ctx.lineTo(bodyX - 12, bodyY + 34);
      ctx.moveTo(bodyX + 8, bodyY + 20);
      ctx.lineTo(bodyX + 14, bodyY + 34);
    }
    ctx.stroke();
    // Body.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(bodyX, bodyY, 30, turkey.sliding ? 14 : 22, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = PALETTE.turkeyWing;
    ctx.beginPath();
    ctx.ellipse(bodyX - 2, bodyY + 2, 18, 12, -0.3 + Math.sin(t * 16) * 0.08, 0, Math.PI * 2);
    ctx.fill();
    // Head and beak, up front.
    const headX = bodyX + (turkey.sliding ? 26 : 24);
    const headY = bodyY - (turkey.sliding ? 6 : 22);
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath();
    ctx.arc(headX, headY, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(headX + 10, headY - 2);
    ctx.lineTo(headX + 22, headY + 2);
    ctx.lineTo(headX + 10, headY + 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyWattle;
    ctx.beginPath();
    ctx.ellipse(headX + 8, headY + 10, 4, 6, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(headX + 4, headY - 3, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFarmer(state, t, warn) {
    const turkey = state.turkey;
    const farmerX = turkey.x - state.gap - 46;
    if (farmerX < -90) return;
    const swing = Math.sin(t * 14) * 10;
    const y = FIELD.groundY;
    ctx.save();
    // Legs, mid-stride.
    ctx.strokeStyle = PALETTE.farmerOveralls;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(farmerX + 22, y - 52);
    ctx.lineTo(farmerX + 22 + swing, y);
    ctx.moveTo(farmerX + 34, y - 52);
    ctx.lineTo(farmerX + 34 - swing, y);
    ctx.stroke();
    // Overalls and shirt.
    ctx.fillStyle = PALETTE.farmerOveralls;
    roundRect(ctx, farmerX + 12, y - 96, 32, 48, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.fillRect(farmerX + 10, y - 118, 36, 26);
    // Reaching arms.
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(farmerX + 40, y - 112);
    ctx.lineTo(farmerX + 62, y - 100 + Math.sin(t * 14) * 4);
    ctx.moveTo(farmerX + 40, y - 104);
    ctx.lineTo(farmerX + 60, y - 84);
    ctx.stroke();
    // Head, nose and straw hat.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(farmerX + 28, y - 132, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(farmerX + 42, y - 130, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(farmerX + 28, y - 142, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(farmerX + 14, y - 160, 28, 18);
    ctx.fillStyle = '#a33b2e';
    ctx.fillRect(farmerX + 14, y - 146, 28, 5);
    ctx.restore();
    if (warn && state.gap < 60) {
      ctx.fillStyle = PALETTE.dangerText;
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HE IS RIGHT BEHIND YOU!', FIELD.width / 2, 120);
    }
  }

  function drawHud(state, stageName) {
    ctx.fillStyle = PALETTE.hudBg;
    roundRect(ctx, 16, 14, 560, 52, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.hudText;
    ctx.textAlign = 'left';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText(`SCORE ${state.score}`, 32, 48);
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(`${Math.floor(state.distanceM)} m / ${ESCAPE_METRES} m`, 220, 48);
    ctx.fillText(stageName, 430, 48);
    for (let i = 0; i < 3; i += 1) {
      heart(ctx, 620 + i * 36, 40, 26, i < state.lives ? '#ff5a6e' : 'rgba(255,255,255,0.25)');
    }
    // Escape progress bar.
    const barX = 16;
    const barW = 320;
    ctx.fillStyle = 'rgba(40, 20, 8, 0.55)';
    roundRect(ctx, barX, 76, barW, 14, 7);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    roundRect(ctx, barX, 76, barW * Math.min(1, state.distanceM / ESCAPE_METRES), 14, 7);
    ctx.fill();
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('ESCAPE', barX + barW + 10, 88);
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(30, 12, 4, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.titleText;
    ctx.font = 'bold 92px system-ui, sans-serif';
    ctx.fillText('GOBBLE DASH', FIELD.width / 2, 220);
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillStyle = '#ffd23e';
    ctx.fillText("A turkey's great escape from Thanksgiving dinner", FIELD.width / 2, 268);
    ctx.fillStyle = PALETTE.titleText;
    ctx.font = '21px system-ui, sans-serif';
    ctx.fillText('The farmer is coming. Outrun him for 1200 m, dodge the ovens and carving knives,', FIELD.width / 2, 330);
    ctx.fillText('grab the corn, and do not let him catch you.', FIELD.width / 2, 360);
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('SPACE / CLICK — jump (twice for a double jump)      DOWN — slide under gates', FIELD.width / 2, 420);
    ctx.fillText('P — pause      ENTER — start', FIELD.width / 2, 452);
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('Press ENTER or click to run!', FIELD.width / 2, 520);
    if (best > 0) {
      ctx.fillStyle = PALETTE.titleText;
      ctx.font = '20px system-ui, sans-serif';
      ctx.fillText(`Best score: ${best}`, FIELD.width / 2, 566);
    }
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(30, 12, 4, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.titleText;
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText('PAUSED', FIELD.width / 2, 340);
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText('Press P to keep running', FIELD.width / 2, 392);
  }

  function drawOver(state, best) {
    ctx.fillStyle = 'rgba(30, 12, 4, 0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    if (state.escaped) {
      ctx.fillStyle = '#ffd23e';
      ctx.font = 'bold 84px system-ui, sans-serif';
      ctx.fillText('ESCAPED!', FIELD.width / 2, 230);
      ctx.fillStyle = PALETTE.titleText;
      ctx.font = '24px system-ui, sans-serif';
      ctx.fillText('You made it past the farm, the ovens and the farmer.', FIELD.width / 2, 282);
      ctx.fillText('Thanksgiving dinner will have to wait for someone else.', FIELD.width / 2, 314);
    } else {
      ctx.fillStyle = PALETTE.dangerText;
      ctx.font = 'bold 84px system-ui, sans-serif';
      ctx.fillText('CAUGHT!', FIELD.width / 2, 230);
      ctx.fillStyle = PALETTE.titleText;
      ctx.font = '24px system-ui, sans-serif';
      ctx.fillText('The farmer caught up — dinner is served, and it is you.', FIELD.width / 2, 282);
      ctx.fillText('Shake those tail feathers and try again.', FIELD.width / 2, 314);
    }
    ctx.fillStyle = PALETTE.titleText;
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(
      `Score ${state.score}   •   Distance ${Math.floor(state.distanceM)} m   •   Corn ${state.cornCount}   •   Dodges ${state.dodges}`,
      FIELD.width / 2,
      380,
    );
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(`Time ${state.runTime.toFixed(1)} s   •   Best ${best}`, FIELD.width / 2, 420);
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText('Press ENTER or click to run again', FIELD.width / 2, 490);
  }

  function draw(state, screen, best, stageName) {
    const t = state.elapsed;
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    drawSky(state.distancePx);
    drawHills(state.distancePx);
    drawGround(state.distancePx);
    for (const corn of state.corns) drawCorn(corn);
    for (const obstacle of state.obstacles) drawObstacle(obstacle, t);
    drawFarmer(state, t, screen === SCREEN_PLAY);
    drawTurkey(state, t);
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(state, stageName);
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    else if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawOver(state, best);
  }

  return { draw };
}
