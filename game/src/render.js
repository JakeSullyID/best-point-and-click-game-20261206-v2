// render.js — all canvas painting: the three scenes, Lila, the NPCs,
// particles, parallax clouds, fireflies, water shimmer, the HUD, the
// dialogue box, the inventory strip, and the title / win screens.
// Every pixel is drawn with gradients and shapes; there are no image assets.

import { COLORS, DIALOGUE_Y, H, INVENTORY_H, INVENTORY_Y, ITEM_ORDER, ITEMS, W } from './config.js';
import { HOTSPOTS, SCENE_NAMES, hotspotById } from './world.js';
import { rankFor } from './config.js';

export const MUTE_RECT = { x: 1196, y: 14, w: 70, h: 36 };
export const PLAY_AGAIN_RECT = { x: 540, y: 516, w: 200, h: 60 };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  circle(ctx, x, y, r);
  ctx.globalAlpha = 1;
}

function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

// ---------- sky, parallax, ground ----------

function drawSky(G, ctx) {
  const w = G.world;
  let top, mid, low;
  if (w.scene === 'market') { top = COLORS.skyMarketTop; mid = COLORS.skyMarketMid; low = COLORS.skyMarketLow; }
  else if (w.scene === 'dock') { top = COLORS.skyDockTop; mid = COLORS.skyDockMid; low = COLORS.skyDockLow; }
  else { top = COLORS.skyTowerTop; mid = COLORS.skyTowerMid; low = COLORS.skyTowerLow; }
  const g = ctx.createLinearGradient(0, 0, 0, 620);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 660);

  if (w.scene === 'tower') {
    for (const s of w.stars) {
      ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(w.time * 0.8 + s.tw));
      ctx.fillStyle = '#fff8dd';
      circle(ctx, s.x, s.y, s.r);
    }
    ctx.globalAlpha = 1;
    glow(ctx, 1060, 108, 130, '#f5edd0', 0.5);
    ctx.fillStyle = '#f5edd0';
    circle(ctx, 1060, 108, 46);
    ctx.fillStyle = '#e2d6ae';
    circle(ctx, 1044, 96, 9);
    circle(ctx, 1074, 122, 7);
    circle(ctx, 1052, 128, 5);
  }
  if (w.scene === 'market') {
    glow(ctx, 1090, 150, 150, '#ffb45e', 0.55);
    ctx.fillStyle = '#ffd98a';
    circle(ctx, 1090, 150, 42);
  }
  if (w.scene === 'dock') {
    glow(ctx, 180, 170, 130, '#ff9a4d', 0.5);
    ctx.fillStyle = '#ffc27a';
    circle(ctx, 180, 170, 36);
  }
}

function drawClouds(G, ctx) {
  const w = G.world;
  for (const c of w.clouds) {
    const x = ((c.x + w.time * c.speed) % 1500) - 110;
    // Flat, wide puffs: an ellipse per lobe, never a round bubble.
    ctx.globalAlpha = c.shade;
    ctx.fillStyle = '#ffe9c9';
    ctx.beginPath(); ctx.ellipse(x, c.y, c.w * 0.30, c.w * 0.11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + c.w * 0.28, c.y + 8, c.w * 0.22, c.w * 0.09, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x - c.w * 0.28, c.y + 10, c.w * 0.20, c.w * 0.08, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawSkyline(G, ctx) {
  const w = G.world;
  const t = w.time;
  // Far layer: slow rooftops and a minaret dome silhouette.
  ctx.fillStyle = 'rgba(30,18,40,0.55)';
  const farOff = (t * 3) % 320;
  for (let i = -1; i < 5; i++) {
    const x = i * 320 - farOff;
    ctx.fillRect(x, 430, 180, 190);
    ctx.beginPath();
    ctx.moveTo(x, 430); ctx.lineTo(x + 90, 392); ctx.lineTo(x + 180, 430);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillRect(1020, 330, 26, 290);
  circle(ctx, 1033, 322, 22);
  // Near layer: faster, darker rooftops with lit windows.
  ctx.fillStyle = 'rgba(24,12,30,0.8)';
  const nearOff = (t * 7) % 260;
  for (let i = -1; i < 6; i++) {
    const x = i * 260 - nearOff;
    ctx.fillRect(x, 500, 150, 130);
    ctx.beginPath();
    ctx.moveTo(x, 500); ctx.lineTo(x + 75, 468); ctx.lineTo(x + 150, 500);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,190,90,0.85)';
    ctx.fillRect(x + 30, 530, 14, 18);
    ctx.fillRect(x + 96, 530, 14, 18);
    ctx.fillStyle = 'rgba(24,12,30,0.8)';
  }
}

function drawGround(G, ctx) {
  const w = G.world;
  if (w.scene === 'dock') {
    ctx.fillStyle = '#3a2c1c';
    ctx.fillRect(0, 470, W, 190);
    ctx.fillStyle = '#5d4429';
    for (let x = 0; x < W; x += 64) ctx.fillRect(x, 470, 2, 178);
    // Water band with shimmer.
    const wg = ctx.createLinearGradient(0, 520, 0, 648);
    wg.addColorStop(0, '#2a8a86');
    wg.addColorStop(1, '#123f4e');
    ctx.fillStyle = wg;
    ctx.fillRect(0, 520, W, 128);
    ctx.strokeStyle = 'rgba(255,220,150,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const y = 536 + i * 12;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 32) {
        const yy = y + Math.sin(x * 0.02 + w.time * 1.6 + i) * 3;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    // Lantern reflections on the water.
    if (w.flags.dockLit) {
      ctx.globalAlpha = 0.5 + 0.2 * Math.sin(w.time * 3);
      ctx.fillStyle = '#ffb84d';
      ctx.fillRect(138, 560, 26, 70);
      ctx.globalAlpha = 1;
    }
    return;
  }
  const g = ctx.createLinearGradient(0, 560, 0, 660);
  if (w.scene === 'market') { g.addColorStop(0, '#6b4630'); g.addColorStop(1, '#3d2718'); }
  else { g.addColorStop(0, '#2e2e55'); g.addColorStop(1, '#171733'); }
  ctx.fillStyle = g;
  ctx.fillRect(0, 560, W, 100);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let x = 20; x < W; x += 90) ctx.fillRect(x, 600 + (x % 180 === 0 ? 8 : 0), 46, 3);
}

// ---------- structures ----------

function drawLanternPost(ctx, x, y, lit, scale, flame) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#2c1e12';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -118); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -118); ctx.quadraticCurveTo(26, -128, 34, -104); ctx.stroke();
  ctx.fillStyle = '#2c1e12';
  ctx.fillRect(-14, 0, 28, 8);
  // Hanging paper lantern.
  if (lit) glow(ctx, 34, -86, 74, '#ffb84d', 0.8);
  ctx.fillStyle = lit ? '#ffb84d' : '#d98a4a';
  ctx.beginPath(); ctx.ellipse(34, -86, 24, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = lit ? '#a33d12' : '#7a4a20';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(34, -86, 24, 30, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -86); ctx.lineTo(56, -86); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, -98); ctx.lineTo(52, -98); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, -74); ctx.lineTo(52, -74); ctx.stroke();
  ctx.fillStyle = '#7a2d12';
  ctx.fillRect(28, -120, 12, 8);
  ctx.fillRect(28, -58, 12, 8);
  if (lit && flame) {
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.ellipse(34, -86, 9, 13, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawStall(ctx, w) {
  const x = 430, y = 470;
  // Awning: red and cream stripes.
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#f7ead1' : '#c0392b';
    ctx.beginPath();
    ctx.moveTo(x - 130 + i * 44, y - 150);
    ctx.lineTo(x - 86 + i * 44, y - 150);
    ctx.lineTo(x - 96 + i * 44, y - 118);
    ctx.lineTo(x - 140 + i * 44, y - 118);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#54371f';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x - 128, y - 150); ctx.lineTo(x - 128, y + 60); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 128, y - 150); ctx.lineTo(x + 128, y + 60); ctx.stroke();
  // Counter and goods.
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(x - 120, y - 20, 240, 84);
  ctx.fillStyle = '#54371f';
  ctx.fillRect(x - 120, y - 20, 240, 10);
  // Baskets of fruit and the fish.
  ctx.fillStyle = '#e07840';
  circle(ctx, x - 80, y - 34, 14); circle(ctx, x - 58, y - 30, 13); circle(ctx, x - 70, y - 44, 12);
  ctx.fillStyle = '#7fc24a';
  circle(ctx, x + 40, y - 34, 12); circle(ctx, x + 62, y - 30, 11);
  if (!w.flags.fishTaken) {
    ctx.fillStyle = '#b8d4e8';
    ctx.beginPath(); ctx.ellipse(x + 8, y - 34, 20, 8, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 26, y - 34); ctx.lineTo(x + 36, y - 42); ctx.lineTo(x + 36, y - 26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1c2a3a';
    circle(ctx, x - 6, y - 36, 2);
  }
  if (!w.flags.drawerOpen) {
    ctx.fillStyle = '#8a5a34';
    ctx.fillRect(x - 30, y + 18, 60, 34);
    ctx.fillStyle = '#f4c542';
    circle(ctx, x, y + 35, 5);
  }
  // Grandmother behind the counter.
  ctx.fillStyle = '#8a6f4d';
  circle(ctx, x - 150, y - 96, 20);
  ctx.fillStyle = '#e8b48a';
  circle(ctx, x - 150, y - 92, 15);
  ctx.fillStyle = '#7a4a8a';
  ctx.beginPath(); ctx.arc(x - 150, y - 98, 16, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#5e8a4a';
  ctx.beginPath(); ctx.moveTo(x - 172, y - 40); ctx.lineTo(x - 150, y - 78); ctx.lineTo(x - 128, y - 40); ctx.closePath(); ctx.fill();
}

function drawFountain(ctx, w) {
  const x = 640, y = 470;
  ctx.fillStyle = '#9a8a7a';
  ctx.beginPath(); ctx.ellipse(x, y + 46, 86, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7fb8c9';
  ctx.beginPath(); ctx.ellipse(x, y + 40, 72, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a7a6a';
  ctx.fillRect(x - 12, y - 30, 24, 80);
  ctx.fillStyle = '#a89a8a';
  ctx.beginPath(); ctx.ellipse(x, y - 30, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(200,235,245,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 22, y - 28); ctx.quadraticCurveTo(x - 46, y + 6, x - 40, y + 38); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 22, y - 28); ctx.quadraticCurveTo(x + 46, y + 6, x + 40, y + 38); ctx.stroke();
  ctx.fillStyle = '#f4c542';
  circle(ctx, x - 30, y + 38, 3); circle(ctx, x + 18, y + 42, 3); circle(ctx, x + 44, y + 36, 2.5);
}

function drawBoard(ctx) {
  const x = 168, y = 330;
  ctx.fillStyle = '#54371f';
  ctx.fillRect(x - 8, y + 30, 10, 90);
  ctx.fillRect(x + 46, y + 30, 10, 90);
  ctx.fillStyle = '#8a5a34';
  ctx.fillRect(x - 62, y - 52, 150, 92);
  ctx.fillStyle = '#f7ead1';
  ctx.fillRect(x - 52, y - 42, 130, 72);
  ctx.fillStyle = '#241a12';
  ctx.fillRect(x - 44, y - 34, 90, 8);
  ctx.fillRect(x - 44, y - 18, 114, 5);
  ctx.fillRect(x - 44, y - 6, 70, 5);
  ctx.fillStyle = '#c0392b';
  circle(ctx, x + 56, y - 30, 8);
}

function drawCart(ctx, w) {
  const x = 922, y = 460;
  // Umbrella.
  ctx.fillStyle = '#2a9d8f';
  ctx.beginPath(); ctx.moveTo(x - 90, y - 120); ctx.quadraticCurveTo(x, y - 190, x + 90, y - 120); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#1c6a60';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y - 186); ctx.lineTo(x, y - 120); ctx.stroke();
  // Cart body.
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(x - 80, y - 30, 160, 70);
  ctx.fillStyle = '#54371f';
  ctx.fillRect(x - 80, y - 30, 160, 10);
  ctx.fillStyle = '#3a2a1a';
  circle(ctx, x - 52, y + 52, 16);
  circle(ctx, x + 52, y + 52, 16);
  // Jars of oil.
  ctx.fillStyle = '#d98a2b';
  rr(ctx, x - 60, y - 66, 26, 36, 5); ctx.fill();
  rr(ctx, x - 26, y - 66, 26, 36, 5); ctx.fill();
  ctx.fillStyle = '#f4c542';
  circle(ctx, x + 50, y - 40, 14);
  // Bu Ratna.
  ctx.fillStyle = '#3a2a4a';
  circle(ctx, x + 118, y - 96, 19);
  ctx.fillStyle = '#e8b48a';
  circle(ctx, x + 118, y - 92, 14);
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.arc(x + 118, y - 98, 15, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#e8a34c';
  ctx.beginPath(); ctx.moveTo(x + 96, y - 34); ctx.lineTo(x + 118, y - 78); ctx.lineTo(x + 140, y - 34); ctx.closePath(); ctx.fill();
}

function drawMochi(ctx, w) {
  const x = 1078, y = 566;
  const bob = Math.sin(w.time * 2) * 2;
  ctx.fillStyle = '#8a5a34';
  ctx.fillRect(x - 66, y - 8, 132, 26);
  ctx.fillStyle = '#6a4426';
  ctx.fillRect(x - 66, y - 8, 132, 6);
  // Tabby cat, sitting.
  ctx.fillStyle = '#e07840';
  ctx.beginPath(); ctx.ellipse(x, y - 22 + bob, 26, 20, 0, 0, Math.PI * 2); ctx.fill();
  circle(ctx, x, y - 52 + bob, 15);
  ctx.beginPath(); ctx.moveTo(x - 12, y - 62 + bob); ctx.lineTo(x - 16, y - 76 + bob); ctx.lineTo(x - 4, y - 64 + bob); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 12, y - 62 + bob); ctx.lineTo(x + 16, y - 76 + bob); ctx.lineTo(x + 4, y - 64 + bob); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#a34a20';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 8, y - 34 + bob); ctx.lineTo(x - 8, y - 10 + bob); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, y - 34 + bob); ctx.lineTo(x + 8, y - 10 + bob); ctx.stroke();
  // Tail, raised when fed.
  ctx.strokeStyle = '#e07840';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + 22, y - 10 + bob);
  if (w.flags.mochiFed) ctx.quadraticCurveTo(x + 48, y - 30 + bob, x + 44, y - 58 + bob);
  else ctx.quadraticCurveTo(x + 48, y - 6 + bob, x + 40, y - 14 + bob);
  ctx.stroke();
  ctx.fillStyle = '#1c2a3a';
  circle(ctx, x - 5, y - 54 + bob, 2);
  circle(ctx, x + 5, y - 54 + bob, 2);
  if (!w.flags.mochiFed) {
    // The brass key, guarded under her paw.
    ctx.fillStyle = '#f4c542';
    circle(ctx, x - 34, y - 8, 7);
    ctx.fillRect(x - 30, y - 10, 16, 4);
  }
}

function drawDarma(ctx, w) {
  const x = 332, y = 470;
  const bob = Math.sin(w.time * 1.4) * 2;
  ctx.fillStyle = '#e8b48a';
  circle(ctx, x, y - 88 + bob, 15);
  ctx.fillStyle = '#d9a05a';
  ctx.beginPath(); ctx.ellipse(x, y - 100 + bob, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 14, y - 118 + bob, 28, 14);
  ctx.fillStyle = '#3a6a8a';
  ctx.beginPath(); ctx.moveTo(x - 22, y - 30 + bob); ctx.lineTo(x, y - 74 + bob); ctx.lineTo(x + 22, y - 30 + bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(x - 20, y - 30 + bob, 40, 26);
  ctx.fillStyle = '#1c2a3a';
  circle(ctx, x - 5, y - 90 + bob, 2);
  circle(ctx, x + 5, y - 90 + bob, 2);
}

function drawBoat(ctx, w) {
  const x = 566, y = 512;
  const bob = Math.sin(w.time * 1.8) * 3;
  ctx.fillStyle = '#7a3a1a';
  ctx.beginPath();
  ctx.moveTo(x - 110, y + bob);
  ctx.quadraticCurveTo(x, y + 34 + bob, x + 110, y + bob);
  ctx.lineTo(x + 92, y - 12 + bob);
  ctx.lineTo(x - 92, y - 12 + bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a34a20';
  ctx.fillRect(x - 92, y - 12 + bob, 184, 8);
  ctx.strokeStyle = '#54371f';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, y - 12 + bob); ctx.lineTo(x, y - 84 + bob); ctx.stroke();
  ctx.fillStyle = '#f7ead1';
  ctx.beginPath(); ctx.moveTo(x, y - 84 + bob); ctx.lineTo(x + 52, y - 18 + bob); ctx.lineTo(x, y - 18 + bob); ctx.closePath(); ctx.fill();
}

function drawJetty(ctx, w) {
  const x0 = 940, y = 532;
  ctx.fillStyle = '#54371f';
  ctx.fillRect(x0, y - 6, 170, 10);
  for (let i = 0; i < 4; i++) {
    const px = x0 + 8 + i * 40;
    if (!w.flags.jettyFixed && i >= 2) {
      // Broken planks: one hangs, one is gone.
      ctx.save();
      ctx.translate(px, y + 4);
      ctx.rotate(i === 2 ? 0.5 : 0);
      ctx.fillStyle = '#7a5230';
      ctx.fillRect(0, 0, 34, 8);
      ctx.restore();
      continue;
    }
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(px, y - 6, 34, 10);
  }
  if (w.flags.jettyFixed) {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x0 + 84, y - 8); ctx.lineTo(x0 + 124, y - 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x0 + 84, y + 4); ctx.lineTo(x0 + 124, y + 4); ctx.stroke();
  }
}

function drawCrates(ctx, w) {
  const x = 822, y = 498;
  ctx.fillStyle = '#8a5a34';
  ctx.fillRect(x - 70, y - 10, 60, 56);
  ctx.fillRect(x - 6, y - 10, 60, 56);
  ctx.fillRect(x - 38, y - 62, 60, 56);
  ctx.strokeStyle = '#54371f';
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 70, y - 10, 60, 56);
  ctx.strokeRect(x - 6, y - 10, 60, 56);
  ctx.strokeRect(x - 38, y - 62, 60, 56);
  if (!w.flags.flintTaken) {
    ctx.fillStyle = '#9a9a9a';
    ctx.beginPath(); ctx.moveTo(x - 30, y - 66); ctx.lineTo(x - 14, y - 76); ctx.lineTo(x - 2, y - 64); ctx.closePath(); ctx.fill();
  }
}

function drawTower(ctx, w) {
  const x = 640;
  // Stone tower body.
  ctx.fillStyle = '#3a3a66';
  ctx.fillRect(x - 130, 300, 260, 300);
  ctx.fillStyle = '#2c2c50';
  for (let yy = 320; yy < 590; yy += 34) {
    for (let xx = x - 130; xx < x + 130; xx += 52) {
      ctx.fillRect(xx + ((yy / 34) % 2 ? 26 : 0), yy, 48, 3);
    }
  }
  // Arched doorway.
  ctx.fillStyle = '#171733';
  ctx.beginPath();
  ctx.moveTo(x - 44, 598); ctx.lineTo(x - 44, 520);
  ctx.quadraticCurveTo(x, 470, x + 44, 520);
  ctx.lineTo(x + 44, 598); ctx.closePath(); ctx.fill();
  // Great lamp housing on top.
  ctx.fillStyle = '#6a4a1a';
  ctx.fillRect(x - 70, 210, 140, 96);
  ctx.fillStyle = '#8a6a2a';
  ctx.beginPath(); ctx.moveTo(x - 84, 212); ctx.lineTo(x, 168); ctx.lineTo(x + 84, 212); ctx.closePath(); ctx.fill();
  // The lens: a glass circle that glows when clean and lit.
  if (w.flags.lampLit) glow(ctx, x, 282, 150, '#ffd76a', 0.9);
  else if (w.flags.lensClean) glow(ctx, x, 282, 60, '#cfe8ff', 0.5);
  ctx.fillStyle = w.flags.lensClean ? '#cfe8ff' : '#8a94a8';
  circle(ctx, x, 282, 40);
  ctx.strokeStyle = '#3a2a12';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x, 282, 40, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 22, 262); ctx.lineTo(x + 4, 296); ctx.stroke();
  // Lamp body with flame.
  ctx.fillStyle = '#4a3410';
  rr(ctx, x - 46, 330, 92, 66, 10); ctx.fill();
  if (w.flags.lampLit) {
    glow(ctx, x, 396, 90, '#ff9a3c', 0.85);
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.ellipse(x, 396, 16, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3c0';
    ctx.beginPath(); ctx.ellipse(x, 400, 8, 14, 0, 0, Math.PI * 2); ctx.fill();
  } else if (w.flags.lampFilled) {
    ctx.fillStyle = '#2a6a4a';
    ctx.fillRect(x - 34, 372, 68, 12);
  }
  // Lever on the right.
  const lx = 1062, ly = 420;
  ctx.fillStyle = '#5a5a6a';
  ctx.fillRect(lx - 10, ly - 40, 20, 90);
  ctx.strokeStyle = '#2c2c3a';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(lx, ly - 40);
  ctx.lineTo(w.flags.leverPulled ? lx + 34 : lx - 34, ly - 78);
  ctx.stroke();
  ctx.fillStyle = '#c0392b';
  circle(ctx, w.flags.leverPulled ? lx + 34 : lx - 34, ly - 78, 10);
  // Logbook table.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(912, 520, 90, 12);
  ctx.fillRect(920, 532, 8, 40);
  ctx.fillRect(986, 532, 8, 40);
  ctx.fillStyle = '#f7ead1';
  ctx.save();
  ctx.translate(957, 516);
  ctx.rotate(-0.12);
  ctx.fillRect(-26, -10, 52, 20);
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-20, -3); ctx.lineTo(20, -3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-20, 4); ctx.lineTo(14, 4); ctx.stroke();
  ctx.restore();
  // Gull.
  if (!w.flags.gullGone) {
    const gx = w.gullX + Math.sin(w.time * 1.2) * 6;
    const gy = w.gullY + Math.sin(w.time * 2.1) * 3;
    ctx.fillStyle = '#f4f4f4';
    ctx.beginPath(); ctx.ellipse(gx, gy, 20, 12, 0, 0, Math.PI * 2); ctx.fill();
    circle(ctx, gx + 16, gy - 8, 8);
    ctx.fillStyle = '#e8a34c';
    ctx.beginPath(); ctx.moveTo(gx + 22, gy - 8); ctx.lineTo(gx + 32, gy - 5); ctx.lineTo(gx + 22, gy - 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1c2a3a';
    circle(ctx, gx + 18, gy - 10, 2);
  }
  // Stairs down, left.
  ctx.fillStyle = '#2c2c50';
  for (let i = 0; i < 5; i++) ctx.fillRect(60 + i * 16, 560 - i * 12, 90, 12);
}

// ---------- people ----------

function drawLila(ctx, w) {
  const l = w.lila;
  const bob = l.walking ? Math.abs(Math.sin(l.step)) * 4 : Math.sin(w.time * 2) * 1.5;
  const x = l.x, y = l.y - bob;
  const swing = l.walking ? Math.sin(l.step) * 10 : 0;
  // Legs.
  ctx.strokeStyle = '#3a2a4a';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x, y - 34); ctx.lineTo(x - 6 + swing, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - 34); ctx.lineTo(x + 6 - swing, y); ctx.stroke();
  // Dress: teal, silhouette-readable.
  ctx.fillStyle = '#2a9d8f';
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 66); ctx.lineTo(x + 12, y - 66);
  ctx.lineTo(x + 20, y - 28); ctx.lineTo(x - 20, y - 28);
  ctx.closePath(); ctx.fill();
  // Arms.
  ctx.strokeStyle = '#e8b48a';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x - 10, y - 60); ctx.lineTo(x - 16 - swing * 0.4, y - 38); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 10, y - 60); ctx.lineTo(x + 16 + swing * 0.4, y - 38); ctx.stroke();
  // Head and hair.
  ctx.fillStyle = '#e8b48a';
  circle(ctx, x, y - 76, 13);
  ctx.fillStyle = '#241a2a';
  ctx.beginPath(); ctx.arc(x, y - 80, 14, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 80, 13, 0.4, Math.PI * 0.9); ctx.fill();
  circle(ctx, x - 12, y - 86, 5);
  // The red scarf: it flows behind her as she walks.
  ctx.strokeStyle = COLORS.clothRed;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x, y - 68);
  const tail = l.dir * (l.walking ? 26 : 14);
  ctx.quadraticCurveTo(x - tail * 0.6, y - 62 + Math.sin(w.time * 5) * 3, x - tail, y - 56 + Math.sin(w.time * 6) * 4);
  ctx.stroke();
  ctx.fillStyle = COLORS.clothRed;
  ctx.beginPath(); ctx.moveTo(x - tail, y - 56); ctx.lineTo(x - tail - 8, y - 50); ctx.lineTo(x - tail + 2, y - 48); ctx.closePath(); ctx.fill();
  // Soft shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(l.x, l.y + 2, 20, 5, 0, 0, Math.PI * 2); ctx.fill();
}

function drawSparkle(ctx, x, y, t) {
  const s = 5 + Math.sin(t * 3) * 1.5;
  ctx.fillStyle = 'rgba(244,197,66,0.95)';
  ctx.beginPath();
  ctx.moveTo(x, y - s * 2);
  ctx.quadraticCurveTo(x + s * 0.4, y - s * 0.4, x + s * 2, y);
  ctx.quadraticCurveTo(x + s * 0.4, y + s * 0.4, x, y + s * 2);
  ctx.quadraticCurveTo(x - s * 0.4, y + s * 0.4, x - s * 2, y);
  ctx.quadraticCurveTo(x - s * 0.4, y - s * 0.4, x, y - s * 2);
  ctx.fill();
}

function hotspotStillUseful(G, hs) {
  const f = G.world.flags;
  switch (hs.id) {
    case 'board': return !f.boardRead;
    case 'stall': return !f.fishTaken || (!f.drawerOpen && f.mochiFed) || !f.clothTaken;
    case 'mochi': return !f.mochiFed;
    case 'cart': return !f.traded;
    case 'squareLantern': return !f.squareLit;
    case 'dockLantern': return !f.dockLit;
    case 'crates': return !f.flintTaken || !f.ropeTaken;
    case 'jetty': return !f.jettyFixed;
    case 'greatLamp': return !f.lampLit;
    case 'lens': return !f.lensClean;
    case 'gull': return !f.gullGone;
    case 'lever': return !f.leverPulled;
    default: return false;
  }
}

// ---------- HUD, dialogue, inventory ----------

function drawHud(G, ctx) {
  const w = G.world;
  ctx.fillStyle = 'rgba(20,12,24,0.55)';
  rr(ctx, 14, 12, 250, 62, 10); ctx.fill();
  ctx.fillStyle = '#f7ead1';
  ctx.font = 'bold 21px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Score ' + w.score + ' / 200', 28, 40);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#f4c542';
  const litCount = (w.flags.squareLit ? 1 : 0) + (w.flags.dockLit ? 1 : 0) + (w.flags.lampLit ? 1 : 0);
  ctx.fillText('Lanterns ' + litCount + ' of 3 lit', 28, 62);
  // Scene name, top centre.
  ctx.fillStyle = 'rgba(20,12,24,0.55)';
  const name = SCENE_NAMES[w.scene];
  ctx.font = 'bold 19px sans-serif';
  const nw = ctx.measureText(name).width + 36;
  rr(ctx, W / 2 - nw / 2, 12, nw, 36, 10); ctx.fill();
  ctx.fillStyle = '#f7ead1';
  ctx.textAlign = 'center';
  ctx.fillText(name, W / 2, 37);
  // Mute button.
  ctx.fillStyle = 'rgba(20,12,24,0.55)';
  rr(ctx, MUTE_RECT.x, MUTE_RECT.y, MUTE_RECT.w, MUTE_RECT.h, 9); ctx.fill();
  ctx.fillStyle = G.muted ? '#8a8a8a' : '#f7ead1';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(G.muted ? 'Muted' : 'Sound', MUTE_RECT.x + MUTE_RECT.w / 2, MUTE_RECT.y + 24);
  ctx.textAlign = 'left';
}

function drawDialogue(G, ctx) {
  const w = G.world;
  if (!w.dialogue.text || w.time > w.dialogue.until) return;
  const x = 140, y = DIALOGUE_Y, bw = 1000, bh = 96;
  ctx.fillStyle = 'rgba(24,14,10,0.88)';
  rr(ctx, x, y, bw, bh, 14); ctx.fill();
  ctx.strokeStyle = '#f4c542';
  ctx.lineWidth = 2;
  rr(ctx, x, y, bw, bh, 14); ctx.stroke();
  ctx.fillStyle = '#f4c542';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(w.dialogue.speaker, x + 24, y + 28);
  ctx.fillStyle = '#f7ead1';
  ctx.font = '22px sans-serif';
  const lines = wrapText(ctx, w.dialogue.text, bw - 48);
  lines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, x + 24, y + 58 + i * 28));
}

function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 48, s / 48);
  if (id === 'fish') {
    ctx.fillStyle = '#b8d4e8';
    ctx.beginPath(); ctx.ellipse(0, 0, 18, 8, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(26, -8); ctx.lineTo(26, 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1c2a3a'; circle(ctx, -10, -2, 2);
  } else if (id === 'key') {
    ctx.strokeStyle = '#f4c542'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-8, -8, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, -2); ctx.lineTo(16, 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, 10); ctx.lineTo(16, 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, 14); ctx.lineTo(20, 8); ctx.stroke();
  } else if (id === 'coin') {
    ctx.fillStyle = '#f4c542'; circle(ctx, 0, 0, 15);
    ctx.strokeStyle = '#a3741a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#a3741a'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('S', 0, 6);
  } else if (id === 'oil') {
    ctx.fillStyle = '#d98a2b'; rr(ctx, -14, -8, 24, 26, 5); ctx.fill();
    ctx.fillStyle = '#8a5a1a'; ctx.fillRect(-6, -18, 8, 12);
    ctx.beginPath(); ctx.moveTo(10, -6); ctx.lineTo(22, -16); ctx.lineTo(24, -10); ctx.lineTo(12, 2); ctx.closePath(); ctx.fill();
  } else if (id === 'flint') {
    ctx.fillStyle = '#8a8a8a';
    ctx.beginPath(); ctx.moveTo(-16, 6); ctx.lineTo(-6, -12); ctx.lineTo(8, -10); ctx.lineTo(14, 8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#e8e8e8'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-2, 12); ctx.lineTo(20, -2); ctx.stroke();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.moveTo(20, -8); ctx.lineTo(24, -14); ctx.lineTo(26, -6); ctx.closePath(); ctx.fill();
  } else if (id === 'rope') {
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, 8); ctx.quadraticCurveTo(22, 16, 18, 22); ctx.stroke();
  } else if (id === 'cloth') {
    ctx.fillStyle = '#e8f0f8'; rr(ctx, -16, -12, 32, 24, 4); ctx.fill();
    ctx.strokeStyle = '#7a9ab8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, 12); ctx.stroke();
  }
  ctx.restore();
}

export function inventorySlotRect(i) {
  const slotW = 108, slotH = 60;
  const total = ITEM_ORDER.length * slotW + (ITEM_ORDER.length - 1) * 6;
  const x0 = (W - total) / 2;
  return { x: x0 + i * (slotW + 6), y: INVENTORY_Y + 6, w: slotW, h: slotH };
}

function drawInventory(G, ctx) {
  const w = G.world;
  ctx.fillStyle = 'rgba(16,10,18,0.92)';
  ctx.fillRect(0, INVENTORY_Y, W, INVENTORY_H);
  ctx.fillStyle = '#f4c542';
  ctx.fillRect(0, INVENTORY_Y, W, 3);
  ctx.fillStyle = '#f7ead1';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Satchel', 18, INVENTORY_Y + 30);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#c9b896';
  ctx.fillText('click an item, then a place', 18, INVENTORY_Y + 52);
  for (let i = 0; i < ITEM_ORDER.length; i++) {
    const id = ITEM_ORDER[i];
    const r = inventorySlotRect(i);
    const held = w.inventory.includes(id);
    const sel = w.selected === id;
    ctx.fillStyle = sel ? 'rgba(244,197,66,0.35)' : 'rgba(255,255,255,0.06)';
    rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.strokeStyle = sel ? '#f4c542' : 'rgba(247,234,209,0.35)';
    ctx.lineWidth = sel ? 3 : 1.5;
    rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.stroke();
    if (held) {
      drawItemIcon(ctx, id, r.x + 26, r.y + 30, 40);
      ctx.fillStyle = '#f7ead1';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(ITEMS[id].name, r.x + 50, r.y + 26);
      ctx.font = '11px sans-serif';
      ctx.fillStyle = '#c9b896';
      const n = (i + 1) + '';
      ctx.fillText('key ' + n, r.x + 50, r.y + 44);
    } else {
      ctx.fillStyle = 'rgba(247,234,209,0.28)';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('—', r.x + r.w / 2, r.y + 36);
    }
  }
  ctx.textAlign = 'left';
}

function drawParticles(G, ctx) {
  const w = G.world;
  for (const p of w.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    circle(ctx, p.x, p.y, p.size);
  }
  ctx.globalAlpha = 1;
}

function drawFireflies(G, ctx) {
  const w = G.world;
  for (const f of w.fireflies) {
    const x = f.x + Math.sin(w.time * f.speed + f.phase) * 24;
    const y = f.y + Math.cos(w.time * f.speed * 0.7 + f.phase) * 12;
    const a = 0.25 + 0.55 * Math.abs(Math.sin(w.time * 1.5 + f.phase));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffe9a8';
    circle(ctx, x, y, f.size);
    ctx.globalAlpha = a * 0.4;
    circle(ctx, x, y, f.size * 3);
  }
  ctx.globalAlpha = 1;
}

function drawHover(G, ctx) {
  const h = G.hover;
  if (!h || G.screen !== 'play') return;
  const hs = hotspotById(G.world.scene, h);
  if (!hs) return;
  ctx.strokeStyle = 'rgba(244,197,66,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(hs.cx, hs.cy, hs.r * 0.72, 0, Math.PI * 2); ctx.stroke();
  drawSparkle(ctx, hs.cx, hs.cy - hs.r - 6, G.world.time);
  // Verb + target label near the cursor.
  const w = G.world;
  const label = w.selected
    ? 'Use ' + ITEMS[w.selected].name + ' on ' + hs.label
    : hs.verb + ' ' + hs.label;
  ctx.font = 'bold 17px sans-serif';
  const lw = ctx.measureText(label).width + 28;
  let lx = Math.min(Math.max(G.mouse.x + 18, 10), W - lw - 10);
  let ly = Math.min(Math.max(G.mouse.y - 44, 56), H - 60);
  ctx.fillStyle = 'rgba(24,14,10,0.92)';
  rr(ctx, lx, ly, lw, 32, 8); ctx.fill();
  ctx.strokeStyle = '#f4c542';
  ctx.lineWidth = 1.5;
  rr(ctx, lx, ly, lw, 32, 8); ctx.stroke();
  ctx.fillStyle = '#f7ead1';
  ctx.textAlign = 'left';
  ctx.fillText(label, lx + 14, ly + 22);
}

// ---------- screens ----------

function drawTitle(G, ctx) {
  const w = G.world;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2c1e4e');
  g.addColorStop(0.55, '#a34a30');
  g.addColorStop(1, '#e8a34c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  drawClouds(G, ctx);
  glow(ctx, 640, 300, 260, '#ffb84d', 0.5);
  drawLanternPost(ctx, 640, 560, true, 1.6, true);
  // Lila silhouetted under the lantern.
  ctx.save();
  ctx.translate(0, 0);
  const saved = w.lila.x;
  w.lila.x = 640;
  drawLila(ctx, w);
  w.lila.x = saved;
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f7ead1';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('The Lanterns of', 640, 120);
  ctx.fillText('Pasar Senja', 640, 192);
  ctx.fillStyle = '#f4c542';
  ctx.font = '24px sans-serif';
  ctx.fillText('A point-and-click tale of one girl, three lanterns, and a rising tide.', 640, 236);
  ctx.fillStyle = '#f7ead1';
  ctx.font = 'bold 26px sans-serif';
  const pulse = 0.7 + 0.3 * Math.sin(w.time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillText('Click anywhere to begin', 640, 660);
  ctx.globalAlpha = 1;
  ctx.font = '17px sans-serif';
  ctx.fillStyle = '#e8dcc0';
  ctx.fillText('Click a glowing spot to walk there · Click an item, then a place, to use it · M mutes', 640, 692);
}

function drawWin(G, ctx) {
  const w = G.world;
  // Dim the tower scene behind the win panel.
  ctx.fillStyle = 'rgba(10,8,24,0.82)';
  ctx.fillRect(0, 0, W, H);
  const end = w.ending || { title: 'Three Lights', text: '' };
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f4c542';
  ctx.font = 'bold 56px sans-serif';
  ctx.fillText(end.title, 640, 130);
  ctx.fillStyle = '#f7ead1';
  ctx.font = '22px sans-serif';
  const lines = wrapText(ctx, end.text, 860);
  lines.forEach((ln, i) => ctx.fillText(ln, 640, 190 + i * 32));
  // Lanterns lit.
  const lit = (w.flags.squareLit ? 1 : 0) + (w.flags.dockLit ? 1 : 0) + (w.flags.lampLit ? 1 : 0);
  ctx.font = 'bold 24px sans-serif';
  ctx.fillStyle = '#ffd76a';
  ctx.fillText('Lanterns lit: ' + lit + ' of 3', 640, 300);
  ctx.fillStyle = '#f7ead1';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('Score ' + w.score + ' / 200', 640, 352);
  ctx.fillStyle = '#f4c542';
  ctx.font = 'bold 84px sans-serif';
  ctx.fillText('Rank ' + rankFor(w.score), 640, 452);
  // Play Again button.
  const b = PLAY_AGAIN_RECT;
  ctx.fillStyle = '#c0392b';
  rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
  ctx.strokeStyle = '#f4c542';
  ctx.lineWidth = 2;
  rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.stroke();
  ctx.fillStyle = '#f7ead1';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('Play Again', 640, b.y + 39);
}

export function draw(G, ctx) {
  const w = G.world;
  ctx.clearRect(0, 0, W, H);
  if (G.screen === 'title') {
    drawTitle(G, ctx);
    return;
  }
  if (G.screen === 'win') {
    drawScene(G, ctx);
    drawWin(G, ctx);
    return;
  }
  drawScene(G, ctx);
}

function drawScene(G, ctx) {
  const w = G.world;
  drawSky(G, ctx);
  drawClouds(G, ctx);
  if (w.scene !== 'tower') drawSkyline(G, ctx);
  drawGround(G, ctx);
  if (w.scene === 'market') {
    drawBoard(ctx);
    drawStall(ctx, w);
    drawFountain(ctx, w);
    drawLanternPost(ctx, 772, 470, w.flags.squareLit, 1, true);
    drawCart(ctx, w);
    drawMochi(ctx, w);
    // Exit markers: a wooden arch to the dock, stairs up to the tower.
    ctx.fillStyle = '#54371f';
    ctx.fillRect(1216, 420, 14, 140);
    ctx.fillRect(1216, 420, 48, 14);
    ctx.fillStyle = '#f4c542';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DOCK →', 1216, 410);
    ctx.fillStyle = '#2c2c50';
    for (let i = 0; i < 4; i++) ctx.fillRect(56 + i * 14, 540 - i * 12, 70, 12);
    ctx.fillStyle = '#f7ead1';
    ctx.fillText('TOWER ↑', 100, 480);
  } else if (w.scene === 'dock') {
    drawLanternPost(ctx, 152, 500, w.flags.dockLit, 1, true);
    drawDarma(ctx, w);
    drawBoat(ctx, w);
    drawCrates(ctx, w);
    drawJetty(ctx, w);
    // Tide gauge post.
    ctx.fillStyle = '#54371f';
    ctx.fillRect(1144, 360, 12, 160);
    ctx.fillStyle = '#f7ead1';
    ctx.fillRect(1144, 380, 12, 8);
    ctx.fillRect(1144, 420, 12, 8);
    ctx.fillRect(1144, 460, 12, 8);
    ctx.fillStyle = '#f4c542';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TIDE', 1150, 348);
    ctx.fillStyle = '#f7ead1';
    ctx.fillText('← MARKET', 60, 480);
  } else {
    drawTower(ctx, w);
  }
  // Sparkle markers on hotspots that still have something to do.
  for (const hs of (HOTSPOTS[w.scene] || [])) {
    if (hotspotStillUseful(G, hs)) drawSparkle(ctx, hs.cx, hs.cy - hs.r - 4, w.time + hs.cx);
  }
  drawLila(ctx, w);
  drawParticles(G, ctx);
  drawFireflies(G, ctx);
  drawHud(G, ctx);
  if (G.screen !== 'win') {
    // On the win screen the overlay panel speaks; the dialogue box and the
    // satchel would only clutter it.
    drawDialogue(G, ctx);
    drawInventory(G, ctx);
  }
  drawHover(G, ctx);
}
