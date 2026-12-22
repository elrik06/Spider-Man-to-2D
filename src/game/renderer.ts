import { getSuit } from './suits';
import type {
  BiomeId,
  Boss,
  Enemy,
  FloatingText,
  Hazard,
  LevelDef,
  Particle,
  Pickup,
  Platform,
  PlayerState,
  Projectile,
  SwingAnchor,
} from './types';

import cityBgImg from '../assets/images/biome_city_sunset_1797948196603.jpg';
import desertBgImg from '../assets/images/biome_desert_dunes_1797951520180.jpg';
import jungleBgImg from '../assets/images/biome_jungle_night_1797948196461.jpg';
import snowBgImg from '../assets/images/biome_snow_city_1797949314281.jpg';
import titleArtImg from '../assets/images/title_spider_city_1797948195621.jpg';

export const CITY_BG_URL = cityBgImg;
export const JUNGLE_BG_URL = jungleBgImg;
export const SNOW_BG_URL = snowBgImg;
export const DESERT_BG_URL = desertBgImg;
export const TITLE_ART_URL = titleArtImg;

interface AmbientMote {
  x: number;
  y: number;
  r: number;
  speedX: number;
  speedY: number;
  phase: number;
}

export class GameRenderer {
  private cityImg = new Image();
  private jungleImg = new Image();
  private snowImg = new Image();
  private desertImg = new Image();
  private cityLoaded = false;
  private jungleLoaded = false;
  private snowLoaded = false;
  private desertLoaded = false;
  private motes: AmbientMote[] = [];

  constructor() {
    this.cityImg.onload = () => (this.cityLoaded = true);
    this.jungleImg.onload = () => (this.jungleLoaded = true);
    this.snowImg.onload = () => (this.snowLoaded = true);
    this.desertImg.onload = () => (this.desertLoaded = true);
    this.cityImg.src = CITY_BG_URL;
    this.jungleImg.src = JUNGLE_BG_URL;
    this.snowImg.src = SNOW_BG_URL;
    this.desertImg.src = DESERT_BG_URL;

    for (let i = 0; i < 64; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.4 + Math.random() * 2.8,
        speedX: 0.012 + Math.random() * 0.032,
        speedY: 0.06 + Math.random() * 0.14,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public render(
    ctx: CanvasRenderingContext2D,
    viewW: number,
    viewH: number,
    time: number,
    camX: number,
    camY: number,
    shakeX: number,
    shakeY: number,
    level: LevelDef,
    player: PlayerState,
    boss: Boss | null,
    projectiles: Projectile[],
    particles: Particle[],
    floatingTexts: FloatingText[],
    nearestAnchor: SwingAnchor | null
  ): void {
    ctx.save();

    // 1. Background sky + parallax generated biome artwork
    this.drawBackdrop(ctx, viewW, viewH, camX, level.biome, time);

    // 2. Midground architectural/jungle parallax silhouette layer
    this.drawMidground(ctx, viewW, viewH, camX, level.biome, time);

    // 3. World transform
    ctx.translate(Math.round(-camX + shakeX), Math.round(-camY + shakeY));

    // 4. Platforms
    for (const p of level.platforms) {
      if (p.broken) continue;
      if (p.x + p.w < camX - 120 || p.x > camX + viewW + 120) continue;
      this.drawPlatform(ctx, p, level.biome, time);
    }

    // 5. Hazards
    for (const h of level.hazards) {
      if (h.x + h.w < camX - 60 || h.x > camX + viewW + 60) continue;
      this.drawHazard(ctx, h, time);
    }

    // 6. Checkpoints
    for (const cp of level.checkpoints) {
      this.drawCheckpoint(ctx, cp.x, cp.y, cp.activated, level.biome, time);
    }

    // 7. Exit portal (visible when active)
    if (level.exit.active) {
      this.drawExitPortal(ctx, level.exit.x, level.exit.y, level.exit.w, level.exit.h, level.biome, time);
    }

    // 8. Swing anchors
    for (const a of level.anchors) {
      if (a.x < camX - 80 || a.x > camX + viewW + 80) continue;
      this.drawAnchor(ctx, a, nearestAnchor?.id === a.id && !player.swingAnchor, level.biome, time);
    }

    // 9. Pickups
    for (const pk of level.pickups) {
      if (pk.collected) continue;
      if (pk.x < camX - 40 || pk.x > camX + viewW + 40) continue;
      this.drawPickup(ctx, pk, time);
    }

    // 10. Enemies
    for (const e of level.enemies) {
      if (!e.alive) continue;
      if (e.x + e.w < camX - 80 || e.x > camX + viewW + 80) continue;
      this.drawEnemy(ctx, e, level.biome, time);
    }

    // 11. Boss
    if (boss && !boss.defeated) {
      this.drawBoss(ctx, boss, time);
    }

    // 12. Active web swing line
    if (player.swingAnchor) {
      const px = player.x + player.w * 0.5 + player.facing * 8;
      const py = player.y + 18;
      ctx.save();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(player.swingAnchor.x, player.swingAnchor.y);
      ctx.stroke();

      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(player.swingAnchor.x, player.swingAnchor.y);
      ctx.stroke();
      ctx.restore();
    }

    // 13. Player (Spider-Man)
    if (!player.dead) {
      this.drawSpiderMan(ctx, player, time);
    }

    // 14. Projectiles
    const playerSuit = getSuit(player.suitId);
    for (const pr of projectiles) {
      this.drawProjectile(ctx, pr, time, playerSuit.webColor);
    }

    // 15. Particles
    for (const pt of particles) {
      this.drawParticle(ctx, pt);
    }

    // 16. Comic floating text
    for (const ft of floatingTexts) {
      const alpha = Math.max(0, Math.min(1, ft.life / (ft.maxLife * 0.45)));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `800 italic ${ft.size}px "Barlow Condensed", sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#070b12';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    ctx.restore();

    // 17. Foreground atmospheric motes (fireflies / dusk dust)
    this.drawAmbientMotes(ctx, viewW, viewH, level.biome, time);

    // 18. Subtle edge vignette for crisp comic framing
    const vig = ctx.createRadialGradient(
      viewW * 0.5,
      viewH * 0.48,
      viewW * 0.28,
      viewW * 0.5,
      viewH * 0.5,
      viewW * 0.72
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(
      1,
      level.biome === 'city'
        ? 'rgba(15, 23, 42, 0.34)'
        : level.biome === 'snow'
        ? 'rgba(15, 34, 60, 0.28)'
        : level.biome === 'desert'
        ? 'rgba(92, 42, 12, 0.28)'
        : 'rgba(2, 6, 15, 0.52)'
    );
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, viewW, viewH);
  }

  private drawBackdrop(
    ctx: CanvasRenderingContext2D,
    viewW: number,
    viewH: number,
    camX: number,
    biome: BiomeId,
    time: number
  ): void {
    const grad = ctx.createLinearGradient(0, 0, 0, viewH);
    if (biome === 'city') {
      grad.addColorStop(0, '#162440');
      grad.addColorStop(0.55, '#594257');
      grad.addColorStop(0.85, '#c96a41');
      grad.addColorStop(1, '#f0ae66');
    } else if (biome === 'snow') {
      grad.addColorStop(0, '#1e3a5f');
      grad.addColorStop(0.5, '#6495c2');
      grad.addColorStop(1, '#dcebf7');
    } else if (biome === 'desert') {
      grad.addColorStop(0, '#0f5c78');
      grad.addColorStop(0.45, '#d97706');
      grad.addColorStop(0.8, '#f59e0b');
      grad.addColorStop(1, '#fde68a');
    } else {
      grad.addColorStop(0, '#040a14');
      grad.addColorStop(0.5, '#0c1f29');
      grad.addColorStop(1, '#12332e');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);

    const img =
      biome === 'city'
        ? this.cityImg
        : biome === 'snow'
        ? this.snowImg
        : biome === 'desert'
        ? this.desertImg
        : this.jungleImg;
    const loaded =
      biome === 'city'
        ? this.cityLoaded
        : biome === 'snow'
        ? this.snowLoaded
        : biome === 'desert'
        ? this.desertLoaded
        : this.jungleLoaded;
    if (loaded) {
      const scale = Math.max(viewH / img.height, 1.0);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const scroll = -((camX * 0.14) % drawW);
      ctx.save();
      ctx.globalAlpha = 0.94;
      for (let x = scroll - drawW; x < viewW + drawW; x += drawW) {
        ctx.drawImage(img, x, (viewH - drawH) * 0.5, drawW, drawH);
      }
      ctx.restore();
    }

    // Soft atmospheric tint for clean gameplay silhouette separation
    ctx.fillStyle =
      biome === 'city'
        ? 'rgba(20, 18, 32, 0.2)'
        : biome === 'snow'
        ? 'rgba(15, 35, 65, 0.18)'
        : biome === 'desert'
        ? 'rgba(66, 32, 6, 0.16)'
        : 'rgba(5, 16, 22, 0.26)';
    ctx.fillRect(0, 0, viewW, viewH);

    // Subtle moonlight shafts in Jungle biome
    if (biome === 'jungle') {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 3; i++) {
        const bx = viewW * (0.2 + i * 0.3) + Math.sin(time * 0.2 + i) * 30;
        const beam = ctx.createLinearGradient(bx, 0, bx - 120, viewH);
        beam.addColorStop(0, 'rgba(134, 239, 172, 0.08)');
        beam.addColorStop(1, 'rgba(134, 239, 172, 0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(bx - 40, 0);
        ctx.lineTo(bx + 70, 0);
        ctx.lineTo(bx - 80, viewH);
        ctx.lineTo(bx - 210, viewH);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawMidground(
    ctx: CanvasRenderingContext2D,
    viewW: number,
    viewH: number,
    camX: number,
    biome: BiomeId,
    time: number
  ): void {
    const tileW = 260;
    const scroll = -((camX * 0.32) % tileW);
    const baseY = viewH;
    ctx.save();
    for (let i = -2; i < Math.ceil(viewW / tileW) + 3; i++) {
      const idx = Math.floor((camX * 0.32) / tileW) + i;
      const hash = Math.abs(Math.sin(idx * 127.1) * 43758.5453) % 1;
      const bx = i * tileW + scroll;
      const bw = 90 + hash * 120;
      const bh = 120 + (Math.abs(Math.cos(idx * 41.7)) % 1) * 190;

      if (biome === 'city') {
        ctx.fillStyle = 'rgba(20, 27, 45, 0.62)';
        ctx.fillRect(bx, baseY - bh, bw, bh);
        // Subtle warm lit windows
        ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
        for (let wy = baseY - bh + 20; wy < baseY - 24; wy += 24) {
          for (let wx = bx + 14; wx < bx + bw - 16; wx += 22) {
            if (((Math.floor(wx + wy) * 13) % 5) < 2) {
              ctx.fillRect(wx, wy, 8, 10);
            }
          }
        }
      } else if (biome === 'snow') {
        ctx.fillStyle = 'rgba(30, 58, 92, 0.45)';
        ctx.fillRect(bx, baseY - bh, bw, bh);
        // Snow cap on distant silhouette
        ctx.fillStyle = 'rgba(241, 245, 249, 0.65)';
        ctx.fillRect(bx - 2, baseY - bh, bw + 4, 8);
        ctx.fillStyle = 'rgba(253, 224, 71, 0.22)';
        for (let wy = baseY - bh + 24; wy < baseY - 24; wy += 26) {
          for (let wx = bx + 14; wx < bx + bw - 16; wx += 24) {
            if (((Math.floor(wx + wy) * 17) % 5) < 2) {
              ctx.fillRect(wx, wy, 7, 9);
            }
          }
        }
      } else if (biome === 'desert') {
        // Distant flat-top sandstone mesas & ancient dune silhouettes
        ctx.fillStyle = 'rgba(120, 53, 15, 0.42)';
        ctx.beginPath();
        ctx.moveTo(bx - 18, baseY);
        ctx.lineTo(bx + 12, baseY - bh * 0.72);
        ctx.lineTo(bx + bw - 12, baseY - bh * 0.72);
        ctx.lineTo(bx + bw + 22, baseY);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
        ctx.fillRect(bx + 14, baseY - bh * 0.72, Math.max(0, bw - 28), 6);
      } else {
        ctx.fillStyle = 'rgba(8, 22, 24, 0.72)';
        ctx.fillRect(bx, baseY - bh, bw, bh);
        // Hanging silhouette vine
        ctx.strokeStyle = 'rgba(20, 83, 65, 0.55)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        const sway = Math.sin(time * 0.9 + idx) * 8;
        ctx.moveTo(bx + bw * 0.3, 0);
        ctx.quadraticCurveTo(bx + bw * 0.3 + sway, 90, bx + bw * 0.28 + sway * 1.4, 170 + hash * 90);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  private drawPlatform(ctx: CanvasRenderingContext2D, p: Platform, biome: BiomeId, time: number): void {
    ctx.save();
    const shake = p.crumbleTimer && p.crumbleTimer > 0 ? Math.sin(time * 60) * 3 : 0;
    const x = p.x + shake;
    const y = p.y;

    // Platform decorations behind ledge
    if (p.decor === 'watertower' && biome === 'city' && p.w >= 160) {
      const tx = x + p.w * 0.7;
      ctx.fillStyle = '#3b2d2a';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(tx - 16, y);
      ctx.lineTo(tx - 8, y - 34);
      ctx.moveTo(tx + 16, y);
      ctx.lineTo(tx + 8, y - 34);
      ctx.stroke();
      ctx.fillStyle = '#7c4d3a';
      ctx.fillRect(tx - 20, y - 76, 40, 44);
      ctx.strokeRect(tx - 20, y - 76, 40, 44);
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(tx - 24, y - 76);
      ctx.lineTo(tx, y - 96);
      ctx.lineTo(tx + 24, y - 76);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (p.decor === 'antenna' && biome === 'city') {
      const ax = x + p.w * 0.24;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ax, y);
      ctx.lineTo(ax, y - 74);
      ctx.stroke();
      ctx.fillStyle = Math.sin(time * 4) > 0 ? '#ef4444' : '#7f1d1d';
      ctx.beginPath();
      ctx.arc(ax, y - 76, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.decor === 'billboard' && biome === 'city' && p.w >= 240) {
      const bx = x + p.w * 0.16;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(bx + 12, y - 38, 8, 38);
      ctx.fillRect(bx + 68, y - 38, 8, 38);
      ctx.fillStyle = '#e11d48';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 3;
      ctx.fillRect(bx, y - 82, 88, 48);
      ctx.strokeRect(bx, y - 82, 88, 48);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(bx + 10, y - 72, 68, 10);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(bx + 10, y - 54, 42, 8);
    } else if (p.decor === 'lantern' && biome === 'jungle') {
      const lx = x + p.w * 0.2;
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx, y);
      ctx.lineTo(lx, y - 58);
      ctx.stroke();
      const glow = ctx.createRadialGradient(lx, y - 62, 2, lx, y - 62, 28);
      glow.addColorStop(0, 'rgba(134, 239, 172, 0.85)');
      glow.addColorStop(1, 'rgba(134, 239, 172, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, y - 62, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d9f99d';
      ctx.beginPath();
      ctx.arc(lx, y - 62, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.decor === 'mushrooms' && biome === 'jungle') {
      for (let i = 0; i < 3; i++) {
        const mx = x + 28 + i * 24;
        ctx.fillStyle = '#065f46';
        ctx.fillRect(mx - 2, y - 10, 4, 10);
        ctx.fillStyle = i === 1 ? '#5eead4' : '#34d399';
        ctx.beginPath();
        ctx.arc(mx, y - 11, 7 - (i % 2) * 2, Math.PI, 0);
        ctx.fill();
      }
    } else if (p.decor === 'pine' && biome === 'snow') {
      const tx = x + p.w * 0.72;
      ctx.fillStyle = '#451a03';
      ctx.fillRect(tx - 5, y - 18, 10, 18);
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2.2;
      for (let layer = 0; layer < 3; layer++) {
        const ly = y - 18 - layer * 20;
        const lw = 28 - layer * 6;
        ctx.fillStyle = '#0f5132';
        ctx.beginPath();
        ctx.moveTo(tx - lw, ly);
        ctx.lineTo(tx, ly - 28);
        ctx.lineTo(tx + lw, ly);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Snow dusting
        ctx.fillStyle = '#f1f5f9';
        ctx.beginPath();
        ctx.moveTo(tx - lw * 0.45, ly - 15);
        ctx.lineTo(tx, ly - 28);
        ctx.lineTo(tx + lw * 0.45, ly - 15);
        ctx.closePath();
        ctx.fill();
      }
    } else if (p.decor === 'snowman' && biome === 'snow') {
      const sx = x + p.w * 0.25;
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, y - 12, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx, y - 28, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Red scarf
      ctx.fillStyle = '#e11d48';
      ctx.fillRect(sx - 9, y - 22, 18, 4);
      // Carrot nose
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(sx + 2, y - 29);
      ctx.lineTo(sx + 12, y - 27);
      ctx.lineTo(sx + 2, y - 26);
      ctx.closePath();
      ctx.fill();
    } else if (p.decor === 'lampost' && biome === 'snow') {
      const lx = x + p.w * 0.18;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(lx, y);
      ctx.lineTo(lx, y - 62);
      ctx.lineTo(lx + 10, y - 62);
      ctx.stroke();
      const glow = ctx.createRadialGradient(lx + 10, y - 58, 2, lx + 10, y - 58, 28);
      glow.addColorStop(0, 'rgba(253, 224, 71, 0.85)');
      glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx + 10, y - 58, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(lx + 10, y - 58, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.decor === 'cactus' && biome === 'desert') {
      const cx = x + p.w * 0.25;
      ctx.fillStyle = '#15803d';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(cx - 6, y - 42, 12, 42, 6);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(cx - 18, y - 28, 12, 8, 4);
      ctx.roundRect(cx - 18, y - 38, 7, 16, 4);
      ctx.roundRect(cx + 6, y - 22, 12, 8, 4);
      ctx.roundRect(cx + 11, y - 34, 7, 18, 4);
      ctx.fill();
      ctx.stroke();
    } else if (p.decor === 'obelisk' && biome === 'desert') {
      const ox = x + p.w * 0.72;
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(ox - 12, y);
      ctx.lineTo(ox - 7, y - 58);
      ctx.lineTo(ox, y - 72);
      ctx.lineTo(ox + 7, y - 58);
      ctx.lineTo(ox + 12, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(ox - 2, y - 48, 4, 34);
    } else if (p.decor === 'banner' && biome === 'desert') {
      const bx = x + p.w * 0.2;
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx, y);
      ctx.lineTo(bx, y - 66);
      ctx.stroke();
      const sway = Math.sin(time * 5 + bx) * 5;
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx + 2, y - 62);
      ctx.lineTo(bx + 28 + sway, y - 52);
      ctx.lineTo(bx + 2, y - 38);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Main platform body
    if (p.kind === 'roof') {
      const bGrad = ctx.createLinearGradient(0, y, 0, y + 160);
      bGrad.addColorStop(0, '#334155');
      bGrad.addColorStop(0.18, '#1e293b');
      bGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = bGrad;
      ctx.fillRect(x, y, p.w, p.h);

      // Rooftop cap
      ctx.fillStyle = '#64748b';
      ctx.fillRect(x, y, p.w, 12);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(x, y, p.w, 3);

      // Lit building windows
      for (let wy = y + 32; wy < y + Math.min(p.h - 20, 260); wy += 36) {
        for (let wx = x + 20; wx < x + p.w - 30; wx += 42) {
          const lit = ((Math.floor(wx * 0.1) + Math.floor(wy * 0.1)) % 3) !== 0;
          ctx.fillStyle = lit ? 'rgba(253, 224, 71, 0.35)' : 'rgba(15, 23, 42, 0.7)';
          ctx.fillRect(wx, wy, 18, 20);
        }
      }
    } else if (p.kind === 'steel') {
      ctx.fillStyle = '#334155';
      ctx.fillRect(x, y, p.w, p.h);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(x, y, p.w, 6);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      for (let gx = x + 10; gx < x + p.w - 10; gx += 26) {
        ctx.beginPath();
        ctx.moveTo(gx, y + 6);
        ctx.lineTo(gx + 13, y + p.h);
        ctx.lineTo(gx + 26, y + 6);
        ctx.stroke();
      }
    } else if (p.kind === 'moving') {
      ctx.fillStyle = biome === 'city' ? '#b45309' : '#115e59';
      ctx.fillRect(x, y, p.w, p.h);
      ctx.fillStyle = biome === 'city' ? '#fbbf24' : '#5eead4';
      ctx.fillRect(x + 4, y + 3, p.w - 8, 5);
      // Hazard stripes
      ctx.fillStyle = 'rgba(15, 23, 42, 0.4)';
      for (let sx = x + 12; sx < x + p.w - 12; sx += 28) {
        ctx.fillRect(sx, y + 12, 10, p.h - 16);
      }
    } else if (p.kind === 'crumble') {
      ctx.fillStyle = biome === 'city' ? '#78350f' : '#365314';
      ctx.fillRect(x, y, p.w, p.h);
      ctx.fillStyle = biome === 'city' ? '#f97316' : '#84cc16';
      ctx.fillRect(x, y, p.w, 4);
      // Cracks
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + p.w * 0.3, y);
      ctx.lineTo(x + p.w * 0.34, y + 16);
      ctx.lineTo(x + p.w * 0.28, y + p.h);
      ctx.moveTo(x + p.w * 0.72, y);
      ctx.lineTo(x + p.w * 0.67, y + 18);
      ctx.stroke();
    } else if (p.kind === 'ruin') {
      const rGrad = ctx.createLinearGradient(0, y, 0, y + 180);
      rGrad.addColorStop(0, '#1e3a38');
      rGrad.addColorStop(0.25, '#132629');
      rGrad.addColorStop(1, '#071216');
      ctx.fillStyle = rGrad;
      ctx.fillRect(x, y, p.w, p.h);
      // Lush moss lip
      ctx.fillStyle = '#15803d';
      ctx.fillRect(x, y, p.w, 12);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(x, y, p.w, 3);
      // Hanging vines over edge
      ctx.strokeStyle = '#166534';
      ctx.lineWidth = 4;
      for (let vx = x + 18; vx < x + p.w - 18; vx += 38) {
        const vl = 18 + Math.sin(vx * 0.08) * 14 + 14;
        ctx.beginPath();
        ctx.moveTo(vx, y + 10);
        ctx.quadraticCurveTo(vx + Math.sin(time * 1.4 + vx) * 4, y + vl * 0.6, vx, y + vl);
        ctx.stroke();
      }
      // Ruined window recesses
      for (let wy = y + 36; wy < y + Math.min(p.h - 24, 240); wy += 40) {
        for (let wx = x + 22; wx < x + p.w - 30; wx += 48) {
          ctx.fillStyle = 'rgba(5, 16, 18, 0.72)';
          ctx.fillRect(wx, wy, 20, 22);
        }
      }
    } else if (p.kind === 'snowroof') {
      const sGrad = ctx.createLinearGradient(0, y, 0, y + 180);
      sGrad.addColorStop(0, '#3b5170');
      sGrad.addColorStop(0.22, '#22354f');
      sGrad.addColorStop(1, '#102033');
      ctx.fillStyle = sGrad;
      ctx.fillRect(x, y, p.w, p.h);
      // Thick fluffy white snow cap
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(x, y, p.w, 12);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x, y, p.w, 6);
      // Hanging tiny icicles along edge
      ctx.fillStyle = '#bae6fd';
      for (let ix = x + 16; ix < x + p.w - 16; ix += 32) {
        const il = 8 + ((ix * 7) % 12);
        ctx.beginPath();
        ctx.moveTo(ix - 4, y + 12);
        ctx.lineTo(ix + 4, y + 12);
        ctx.lineTo(ix, y + 12 + il);
        ctx.closePath();
        ctx.fill();
      }
      // Warm glowing frosted windows
      for (let wy = y + 36; wy < y + Math.min(p.h - 24, 240); wy += 38) {
        for (let wx = x + 22; wx < x + p.w - 30; wx += 44) {
          const lit = ((Math.floor(wx * 0.1) + Math.floor(wy * 0.1)) % 3) === 0;
          ctx.fillStyle = lit ? 'rgba(253, 224, 71, 0.42)' : 'rgba(186, 230, 253, 0.22)';
          ctx.fillRect(wx, wy, 18, 20);
        }
      }
    } else if (p.kind === 'ice') {
      const iGrad = ctx.createLinearGradient(0, y, 0, y + p.h);
      iGrad.addColorStop(0, '#e0f2fe');
      iGrad.addColorStop(0.28, '#7dd3fc');
      iGrad.addColorStop(1, '#0284c7');
      ctx.fillStyle = iGrad;
      ctx.fillRect(x, y, p.w, p.h);
      // Diagonal ice sheen highlights
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      for (let sx = x + 10; sx < x + p.w - 20; sx += 38) {
        ctx.beginPath();
        ctx.moveTo(sx, y);
        ctx.lineTo(sx + 14, y);
        ctx.lineTo(sx + 4, y + p.h);
        ctx.lineTo(sx - 6, y + p.h);
        ctx.closePath();
        ctx.fill();
      }
    } else if (p.kind === 'sandstone') {
      const dGrad = ctx.createLinearGradient(0, y, 0, y + 180);
      dGrad.addColorStop(0, '#d97706');
      dGrad.addColorStop(0.24, '#92400e');
      dGrad.addColorStop(1, '#451a03');
      ctx.fillStyle = dGrad;
      ctx.fillRect(x, y, p.w, p.h);
      // Warm golden sand lip
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(x, y, p.w, 11);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(x, y, p.w, 4);
      // Stratified sandstone blocks
      ctx.strokeStyle = 'rgba(69, 26, 3, 0.45)';
      ctx.lineWidth = 2;
      for (let sy = y + 32; sy < y + Math.min(p.h - 16, 220); sy += 34) {
        ctx.beginPath();
        ctx.moveTo(x, sy);
        ctx.lineTo(x + p.w, sy);
        ctx.stroke();
      }
    } else if (p.kind === 'dune') {
      const uGrad = ctx.createLinearGradient(0, y, 0, y + p.h);
      uGrad.addColorStop(0, '#fde68a');
      uGrad.addColorStop(0.45, '#f59e0b');
      uGrad.addColorStop(1, '#b45309');
      ctx.fillStyle = uGrad;
      ctx.fillRect(x, y, p.w, p.h);
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(x, y, p.w, 5);
    } else {
      // Moss bridge
      ctx.fillStyle = '#164e3f';
      ctx.fillRect(x, y, p.w, p.h);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(x, y, p.w, 6);
    }

    // Crisp comic ink outline
    ctx.strokeStyle = '#070b12';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, p.w, p.h);
    ctx.restore();
  }

  private drawHazard(ctx: CanvasRenderingContext2D, h: Hazard, time: number): void {
    ctx.save();
    if (h.kind === 'electric') {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(h.x, h.y + 6, h.w, h.h - 6);
      const pulse = 0.65 + 0.35 * Math.sin(time * 16 + (h.pulseOffset ?? 0));
      ctx.strokeStyle = `rgba(56, 189, 248, ${pulse})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let sx = h.x; sx <= h.x + h.w; sx += 10) {
        const sy = h.y + 4 + (Math.sin(sx * 0.6 + time * 26) > 0 ? -5 : 4);
        if (sx === h.x) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    } else if (h.kind === 'thorns') {
      ctx.fillStyle = '#a855f7';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2;
      const spikes = Math.max(3, Math.floor(h.w / 14));
      const sw = h.w / spikes;
      for (let i = 0; i < spikes; i++) {
        ctx.beginPath();
        ctx.moveTo(h.x + i * sw, h.y + h.h);
        ctx.lineTo(h.x + i * sw + sw * 0.5, h.y - 4);
        ctx.lineTo(h.x + (i + 1) * sw, h.y + h.h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (h.kind === 'icicles') {
      ctx.fillStyle = '#bae6fd';
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 2;
      const spikes = Math.max(3, Math.floor(h.w / 14));
      const sw = h.w / spikes;
      for (let i = 0; i < spikes; i++) {
        ctx.beginPath();
        ctx.moveTo(h.x + i * sw, h.y + h.h);
        ctx.lineTo(h.x + i * sw + sw * 0.5, h.y - 7);
        ctx.lineTo(h.x + (i + 1) * sw, h.y + h.h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (h.kind === 'spikes') {
      ctx.fillStyle = '#b45309';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      const spikes = Math.max(3, Math.floor(h.w / 14));
      const sw = h.w / spikes;
      for (let i = 0; i < spikes; i++) {
        ctx.beginPath();
        ctx.moveTo(h.x + i * sw, h.y + h.h);
        ctx.lineTo(h.x + i * sw + sw * 0.5, h.y - 8);
        ctx.lineTo(h.x + (i + 1) * sw, h.y + h.h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#84cc16';
      ctx.fillRect(h.x, h.y + 4, h.w, h.h - 4);
      ctx.fillStyle = '#d9f99d';
      for (let bx = h.x + 10; bx < h.x + h.w - 8; bx += 18) {
        const by = h.y + 3 + Math.sin(time * 4 + bx) * 2.5;
        ctx.beginPath();
        ctx.arc(bx, by, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawCheckpoint(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    activated: boolean,
    biome: BiomeId,
    time: number
  ): void {
    ctx.save();
    ctx.strokeStyle = '#070b12';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 66);
    ctx.stroke();

    ctx.strokeStyle = activated ? '#38bdf8' : '#64748b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 66);
    ctx.stroke();

    // Flag / spider beacon
    const wave = Math.sin(time * 5) * 4;
    ctx.fillStyle = activated ? '#e11d48' : biome === 'city' ? '#475569' : '#1e3a38';
    ctx.strokeStyle = '#070b12';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y - 64);
    ctx.lineTo(x + 36, y - 52 + wave);
    ctx.lineTo(x, y - 40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (activated) {
      const g = ctx.createRadialGradient(x, y - 66, 2, x, y - 66, 22);
      g.addColorStop(0, 'rgba(56, 189, 248, 0.9)');
      g.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y - 66, 22, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawExitPortal(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    biome: BiomeId,
    time: number
  ): void {
    const cx = x + w * 0.5;
    const cy = y + h * 0.5;
    ctx.save();
    // Glowing vertical signal beam
    const beam = ctx.createLinearGradient(0, y - 220, 0, y + h);
    beam.addColorStop(0, 'rgba(244, 63, 94, 0)');
    beam.addColorStop(
      1,
      biome === 'city'
        ? 'rgba(244, 63, 94, 0.28)'
        : biome === 'snow'
        ? 'rgba(56, 189, 248, 0.34)'
        : biome === 'desert'
        ? 'rgba(251, 191, 36, 0.36)'
        : 'rgba(52, 211, 153, 0.32)'
    );
    ctx.fillStyle = beam;
    ctx.fillRect(x - 10, y - 220, w + 20, h + 220);

    // Portal frame
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle =
      biome === 'city'
        ? '#f43f5e'
        : biome === 'snow'
        ? '#38bdf8'
        : biome === 'desert'
        ? '#fbbf24'
        : '#34d399';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 34);
    ctx.fill();
    ctx.stroke();

    // Inner swirling rings
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2;
    const r = 14 + Math.sin(time * 5) * 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r, time * 2, time * 2 + Math.PI * 1.4);
    ctx.stroke();

    // Label arrow
    ctx.fillStyle = biome === 'city' || biome === 'desert' ? '#fde68a' : '#a7f3d0';
    ctx.font = '800 16px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SORTIE', cx, y - 14 + Math.sin(time * 4) * 3);
    ctx.restore();
  }

  private drawAnchor(
    ctx: CanvasRenderingContext2D,
    a: SwingAnchor,
    highlighted: boolean,
    biome: BiomeId,
    time: number
  ): void {
    ctx.save();
    // Support cable / vine upward
    ctx.strokeStyle =
      biome === 'city'
        ? 'rgba(148, 163, 184, 0.35)'
        : biome === 'desert'
        ? 'rgba(251, 191, 36, 0.5)'
        : 'rgba(52, 211, 153, 0.45)';
    ctx.lineWidth = biome === 'city' ? 2 : 3;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(a.x, a.y - 260);
    ctx.stroke();

    if (highlighted) {
      const pulse = 18 + Math.sin(time * 10) * 4;
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(a.x, a.y, pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.fillStyle = highlighted
      ? '#f43f5e'
      : biome === 'city'
      ? '#e2e8f0'
      : biome === 'snow'
      ? '#7dd3fc'
      : biome === 'desert'
      ? '#fbbf24'
      : '#4ade80';
    ctx.strokeStyle = '#070b12';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(a.x, a.y, highlighted ? 9 : 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawPickup(ctx: CanvasRenderingContext2D, pk: Pickup, time: number): void {
    const bob = Math.sin(time * 4 + pk.bobOffset) * 5;
    const x = pk.x;
    const y = pk.y + bob;
    ctx.save();
    if (pk.kind === 'token') {
      const glow = ctx.createRadialGradient(x, y, 2, x, y, 18);
      glow.addColorStop(0, 'rgba(251, 191, 36, 0.65)');
      glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Tiny spider glyph
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.arc(x, y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (pk.kind === 'health') {
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 2.5, y - 6, 5, 12);
      ctx.fillRect(x - 6, y - 2.5, 12, 5);
    } else {
      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x, y, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x - 6, y);
      ctx.lineTo(x + 6, y);
      ctx.moveTo(x, y - 6);
      ctx.lineTo(x, y + 6);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawSpiderMan(ctx: CanvasRenderingContext2D, p: PlayerState, time: number): void {
    const cx = p.x + p.w * 0.5;
    const cy = p.y + p.h * 0.5;

    ctx.save();
    if (p.invulnTimer > 0 && Math.floor(time * 18) % 2 === 0 && p.dashTimer <= 0) {
      ctx.globalAlpha = 0.5;
    }

    // Spider-Sense zig-zag halo when danger is imminent
    if (p.spiderSenseTimer > 0) {
      ctx.save();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.5;
      for (let i = -2; i <= 2; i++) {
        const ang = -Math.PI * 0.5 + i * 0.48;
        const x1 = cx + Math.cos(ang) * 26;
        const y1 = p.y - 6 + Math.sin(ang) * 14;
        const x2 = cx + Math.cos(ang) * 38;
        const y2 = p.y - 12 + Math.sin(ang) * 22;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo((x1 + x2) * 0.5 + (i % 2 === 0 ? 4 : -4), (y1 + y2) * 0.5);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.translate(cx, p.y + p.h);
    ctx.scale(p.facing * p.squashX, p.squashY);

    // Equipped Mount rendered right underneath Spider-Man!
    if (p.mountId === 'moto') {
      const spin = time * (Math.abs(p.vx) > 25 ? 24 : 3);
      // Exhaust flame when moving
      if (Math.abs(p.vx) > 40) {
        const flameLen = 14 + Math.sin(time * 55) * 6 + Math.min(18, Math.abs(p.vx) * 0.03);
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(-26, -12);
        ctx.lineTo(-26 - flameLen, -8);
        ctx.lineTo(-26, -3);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(-26, -10);
        ctx.lineTo(-26 - flameLen * 0.55, -8);
        ctx.lineTo(-26, -5);
        ctx.closePath();
        ctx.fill();
      }
      // Two chunky stunt wheels
      for (const wx of [-18, 20]) {
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#070b12';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(wx, -9, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(wx, -9, 4.5, spin, spin + Math.PI * 1.2);
        ctx.stroke();
      }
      // Red/blue Spider-Moto chassis
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-26, -10);
      ctx.lineTo(-10, -21);
      ctx.lineTo(14, -21);
      ctx.lineTo(28, -12);
      ctx.lineTo(22, -7);
      ctx.lineTo(-22, -7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Blue fairing stripe & headlight
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(-8, -17, 18, 6);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(26, -12, 3.2, 0, Math.PI * 2);
      ctx.fill();
      // Lift Spider-Man so he rides on top of the saddle
      ctx.translate(0, -14);
    } else if (p.mountId === 'jet') {
      const hoverY = Math.sin(time * 9) * 2.5;
      ctx.translate(0, -10 + hoverY);
      // Thruster cyan glow
      const thruster = 18 + Math.sin(time * 50) * 6;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.beginPath();
      ctx.moveTo(-26, -4);
      ctx.lineTo(-26 - thruster, 1);
      ctx.lineTo(-26, 6);
      ctx.closePath();
      ctx.fill();
      // Sleek spider-wing hover-glider
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-34, -2);
      ctx.lineTo(-12, -10);
      ctx.lineTo(24, -10);
      ctx.lineTo(36, 0);
      ctx.lineTo(18, 7);
      ctx.lineTo(-22, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Crimson spider nose accent
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.moveTo(10, -7);
      ctx.lineTo(28, -2);
      ctx.lineTo(10, 3);
      ctx.closePath();
      ctx.fill();
      ctx.translate(0, -5);
    }

    const running = p.grounded && Math.abs(p.vx) > 25 && p.mountId === 'none';
    const swinging = Boolean(p.swingAnchor);
    const attacking = p.attackTimer > 0;
    const cycle = p.animTime * 15;

    let bodyTilt = 0;
    if (swinging) bodyTilt = 0.35;
    else if (p.mountId !== 'none') bodyTilt = Math.max(-0.18, Math.min(0.24, p.vx * 0.0003));
    else if (!p.grounded) bodyTilt = Math.max(-0.28, Math.min(0.32, p.vy * 0.00045));
    else if (running) bodyTilt = 0.22;
    else if (attacking) bodyTilt = 0.4;
    ctx.rotate(bodyTilt);

    const suit = getSuit(p.suitId);
    const ink = '#070b12';
    const red = p.flashTimer > 0 ? '#ffffff' : suit.primary;
    const blue = p.flashTimer > 0 ? '#fca5a5' : suit.secondary;

    // Signature suit energy aura behind Spider-Man
    if (suit.auraColor) {
      const aura = ctx.createRadialGradient(0, -32, 4, 0, -32, 34);
      aura.addColorStop(0, suit.auraColor);
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -32, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Iron-Spider signature golden mechanical back-arms
    if (suit.id === 'iron') {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(-6, -34);
      ctx.lineTo(-22, -48);
      ctx.lineTo(-14, -64);
      ctx.moveTo(-4, -30);
      ctx.lineTo(-24, -28);
      ctx.lineTo(-30, -40);
      ctx.stroke();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Volt suit crackling arcs
    if (suit.id === 'volt' && Math.sin(time * 28) > -0.2) {
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-14, -36);
      ctx.lineTo(-20, -28);
      ctx.lineTo(-12, -22);
      ctx.moveTo(12, -44);
      ctx.lineTo(19, -38);
      ctx.lineTo(13, -30);
      ctx.stroke();
    }

    // Phoenix solar flame wings
    if (suit.id === 'phoenix') {
      const flap = Math.sin(time * 12) * 5;
      ctx.fillStyle = 'rgba(251, 146, 60, 0.8)';
      ctx.beginPath();
      ctx.moveTo(-6, -34);
      ctx.lineTo(-32, -52 + flap);
      ctx.lineTo(-24, -32);
      ctx.lineTo(-34, -22 + flap * 0.6);
      ctx.lineTo(-8, -22);
      ctx.closePath();
      ctx.fill();
    }

    // Cryo drifting ice halo shards
    if (suit.id === 'cryo') {
      ctx.fillStyle = '#e0f2fe';
      for (let i = 0; i < 3; i++) {
        const ang = time * 2.8 + (i * Math.PI * 2) / 3;
        const sx = Math.cos(ang) * 24;
        const sy = -34 + Math.sin(ang) * 18;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 5);
        ctx.lineTo(sx + 4, sy);
        ctx.lineTo(sx, sy + 5);
        ctx.lineTo(sx - 4, sy);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Pharaoh golden sun crown behind head
    if (suit.id === 'pharaoh') {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(1, -48, 17, Math.PI * 0.9, Math.PI * 2.1);
      ctx.stroke();
    }

    // Omega radiant divine ring behind Spider-Man
    if (suit.id === 'omega') {
      const r = 24 + Math.sin(time * 8) * 2;
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, -34, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, -34, r + 6, time * 2, time * 2 + Math.PI * 1.3);
      ctx.stroke();
    }

    // Legs animation
    const legSwing = running ? Math.sin(cycle) * 10 : swinging ? 8 : !p.grounded ? -6 : 0;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Back leg
    ctx.strokeStyle = ink;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(-2, -18);
    ctx.lineTo(-8 - legSwing, -8);
    ctx.lineTo(-10 - legSwing * 0.7, -2);
    ctx.stroke();
    ctx.strokeStyle = blue;
    ctx.lineWidth = 6.5;
    ctx.stroke();
    // Primary boot
    ctx.strokeStyle = red;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(-9 - legSwing * 0.85, -5);
    ctx.lineTo(-10 - legSwing * 0.7, -2);
    ctx.stroke();

    // Front leg (extends in kick during melee)
    ctx.strokeStyle = ink;
    ctx.lineWidth = 11;
    ctx.beginPath();
    if (attacking) {
      ctx.moveTo(2, -20);
      ctx.lineTo(24, -18);
      ctx.lineTo(30, -14);
    } else {
      ctx.moveTo(3, -18);
      ctx.lineTo(6 + legSwing, -8);
      ctx.lineTo(8 + legSwing * 0.8, -2);
    }
    ctx.stroke();
    ctx.strokeStyle = blue;
    ctx.lineWidth = 6.5;
    ctx.stroke();
    if (attacking) {
      ctx.strokeStyle = suit.webColor;
      ctx.lineWidth = suit.cosmicWave ? 5 : 3;
      ctx.beginPath();
      ctx.arc(24, -16, suit.cosmicWave ? 19 : 12, -0.95, 0.95);
      ctx.stroke();
    }

    // Back arm
    ctx.strokeStyle = ink;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-4, -34);
    ctx.lineTo(running ? -14 + legSwing * 0.6 : -12, -22);
    ctx.stroke();
    ctx.strokeStyle = red;
    ctx.lineWidth = 5;
    ctx.stroke();

    // Torso (styled by equipped suit)
    ctx.fillStyle = red;
    ctx.strokeStyle =
      suit.id === 'cosmic' ||
      suit.id === 'volt' ||
      suit.id === 'phoenix' ||
      suit.id === 'cryo' ||
      suit.id === 'pharaoh' ||
      suit.id === 'omega'
        ? suit.accent
        : ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-10, -40, 20, 24, 6);
    ctx.fill();
    ctx.stroke();

    // Secondary side torso panels
    ctx.fillStyle = blue;
    ctx.fillRect(-9, -30, 5, 13);
    ctx.fillRect(4, -30, 5, 13);

    // Chest spider emblem
    ctx.fillStyle = suit.emblemColor;
    ctx.beginPath();
    ctx.ellipse(0, -30, suit.id === 'symbiote' ? 4.8 : 3.2, suit.id === 'symbiote' ? 5.6 : 4.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Front arm
    ctx.strokeStyle = ink;
    ctx.lineWidth = 9;
    ctx.beginPath();
    if (swinging) {
      ctx.moveTo(6, -34);
      ctx.lineTo(14, -52);
    } else if (p.shootCooldown > 0.08) {
      ctx.moveTo(6, -34);
      ctx.lineTo(22, -32);
    } else {
      ctx.moveTo(5, -34);
      ctx.lineTo(14 - legSwing * 0.6, -24);
    }
    ctx.stroke();
    ctx.strokeStyle = red;
    ctx.lineWidth = 5;
    ctx.stroke();

    // Head (classic round mask in suit color)
    ctx.fillStyle = red;
    ctx.strokeStyle =
      suit.id === 'cosmic' ||
      suit.id === 'phoenix' ||
      suit.id === 'cryo' ||
      suit.id === 'pharaoh' ||
      suit.id === 'omega'
        ? suit.accent
        : ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(1, -48, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Subtle web lines on mask
    ctx.strokeStyle = 'rgba(7, 11, 18, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(1, -59);
    ctx.lineTo(1, -37);
    ctx.moveTo(-10, -48);
    ctx.lineTo(12, -48);
    ctx.stroke();

    // Expressive angled eyes in suit color
    ctx.fillStyle = suit.eyeColor;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(2, -49);
    ctx.quadraticCurveTo(9, suit.id === 'symbiote' ? -56 : -54, suit.id === 'symbiote' ? 12 : 11, -50);
    ctx.quadraticCurveTo(8, -44, 2, -47);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
    void cy;
  }

  private drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy, biome: BiomeId, time: number): void {
    const cx = e.x + e.w * 0.5;
    const cy = e.y + e.h * 0.5;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(e.facing, 1);

    const flash = e.flashTimer > 0;
    const ink = '#070b12';

    if (e.kind === 'drone') {
      const hover = Math.sin(time * 6 + e.animTime) * 4;
      ctx.translate(0, hover);
      ctx.fillStyle =
        flash
          ? '#ffffff'
          : biome === 'city'
          ? '#475569'
          : biome === 'snow'
          ? '#38bdf8'
          : biome === 'desert'
          ? '#b45309'
          : '#1e3a38';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 20, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rotors
      ctx.fillStyle = '#94a3b8';
      const rw = 14 + Math.sin(time * 40) * 6;
      ctx.fillRect(-rw * 0.5, -18, rw, 4);

      // Glowing scanner eye
      ctx.fillStyle = e.state === 'windup' ? '#fef08a' : '#ef4444';
      ctx.beginPath();
      ctx.arc(10, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'turret') {
      ctx.fillStyle = flash ? '#ffffff' : '#334155';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.fillRect(-16, 4, 32, 16);
      ctx.strokeRect(-16, 4, 32, 16);
      ctx.fillStyle = flash ? '#ffffff' : '#64748b';
      ctx.beginPath();
      ctx.arc(0, 0, 14, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      // Barrel
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(4, -9, 20, 7);
      ctx.strokeRect(4, -9, 20, 7);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, -6, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'stalker') {
      // Jungle bio-hunter, Frost prowler, or Desert scorpion-drone
      ctx.fillStyle = flash
        ? '#ffffff'
        : biome === 'snow'
        ? '#0c4a6e'
        : biome === 'desert'
        ? '#78350f'
        : '#1e1b4b';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-18, -18, 36, 36, 10);
      ctx.fill();
      ctx.stroke();
      // Glowing eyes
      ctx.fillStyle = biome === 'snow' ? '#7dd3fc' : biome === 'desert' ? '#fbbf24' : '#4ade80';
      ctx.beginPath();
      ctx.moveTo(4, -10);
      ctx.lineTo(14, -6);
      ctx.lineTo(5, -3);
      ctx.closePath();
      ctx.fill();
      // Claws
      ctx.strokeStyle = biome === 'snow' ? '#e0f2fe' : biome === 'desert' ? '#fde68a' : '#a7f3d0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(14, 4);
      ctx.lineTo(24, 10);
      ctx.moveTo(12, 12);
      ctx.lineTo(22, 18);
      ctx.stroke();
    } else {
      // Armored thug / merc
      ctx.fillStyle =
        flash
          ? '#ffffff'
          : biome === 'city'
          ? '#334155'
          : biome === 'snow'
          ? '#1e40af'
          : biome === 'desert'
          ? '#92400e'
          : '#14532d';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.fillRect(-13, -12, 26, 26);
      ctx.strokeRect(-13, -12, 26, 26);
      // Helmet
      ctx.fillStyle =
        flash
          ? '#ffffff'
          : biome === 'city'
          ? '#b91c1c'
          : biome === 'snow'
          ? '#e2e8f0'
          : biome === 'desert'
          ? '#f59e0b'
          : '#3f6212';
      ctx.beginPath();
      ctx.arc(0, -18, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Visor
      ctx.fillStyle = '#facc15';
      ctx.fillRect(2, -20, 8, 4);
      // Legs
      const step = Math.sin(time * 9 + e.animTime) * 5;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-6, 14);
      ctx.lineTo(-6 - step, 24);
      ctx.moveTo(6, 14);
      ctx.lineTo(6 + step, 24);
      ctx.stroke();
    }

    // Webbed visual effect
    if (e.webbedTimer > 0) {
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.92)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-e.w * 0.45, -e.h * 0.35);
      ctx.lineTo(e.w * 0.45, e.h * 0.35);
      ctx.moveTo(e.w * 0.45, -e.h * 0.35);
      ctx.lineTo(-e.w * 0.45, e.h * 0.35);
      ctx.stroke();
    }

    ctx.restore();

    // Small HP bar above damaged enemy
    if (e.hp < e.maxHp) {
      const bw = 38;
      ctx.fillStyle = '#070b12';
      ctx.fillRect(cx - bw * 0.5, e.y - 14, bw, 6);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(cx - bw * 0.5 + 1, e.y - 13, (bw - 2) * Math.max(0, e.hp / e.maxHp), 4);
    }
  }

  private drawBoss(ctx: CanvasRenderingContext2D, b: Boss, time: number): void {
    const cx = b.x + b.w * 0.5;
    const cy = b.y + b.h * 0.5;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(b.facing, 1);

    const flash = b.flashTimer > 0;
    const ink = '#070b12';

    // Telegraph warning aura
    if (b.state === 'telegraph') {
      const pulse = 0.5 + 0.5 * Math.sin(time * 28);
      ctx.strokeStyle = `rgba(250, 204, 21, ${pulse})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(b.w, b.h) * 0.72, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (b.kind === 'goblin') {
      // Le Bouffon Noir on his armored glider
      // Thruster flame
      ctx.fillStyle = b.phase >= 2 ? '#a855f7' : '#f97316';
      ctx.beginPath();
      ctx.moveTo(-26, 28);
      ctx.lineTo(-56 - Math.sin(time * 40) * 14, 34);
      ctx.lineTo(-26, 40);
      ctx.closePath();
      ctx.fill();

      // Bat-wing glider
      ctx.fillStyle = flash ? '#ffffff' : '#1e293b';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-48, 22);
      ctx.lineTo(48, 22);
      ctx.lineTo(62, 34);
      ctx.lineTo(0, 42);
      ctx.lineTo(-62, 34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Flowing purple cape
      ctx.fillStyle = flash ? '#ffffff' : '#6b21a8';
      ctx.beginPath();
      ctx.moveTo(-14, -22);
      ctx.quadraticCurveTo(-50, -6 + Math.sin(time * 10) * 8, -46, 24);
      ctx.lineTo(-10, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Armored torso
      ctx.fillStyle = flash ? '#ffffff' : '#15803d';
      ctx.beginPath();
      ctx.roundRect(-20, -24, 40, 46, 8);
      ctx.fill();
      ctx.stroke();

      // Helmeted head + glowing amber eyes
      ctx.fillStyle = flash ? '#ffffff' : '#4c1d95';
      ctx.beginPath();
      ctx.arc(2, -36, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(4, -40);
      ctx.lineTo(16, -44);
      ctx.lineTo(14, -33);
      ctx.closePath();
      ctx.fill();

      // Held pumpkin bomb during bombard state
      if (b.state === 'bombard' || b.state === 'telegraph') {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(30, -14, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (b.kind === 'hunter') {
      // Le Chasseur Venimeux (Final Boss - Symbiotic Bio-Hunter)
      // Whipping tendrils behind back
      ctx.strokeStyle = flash ? '#ffffff' : '#0f172a';
      ctx.lineWidth = 8;
      for (let i = 0; i < 4; i++) {
        const off = i * 1.4;
        ctx.beginPath();
        ctx.moveTo(-12, -16 + i * 12);
        ctx.quadraticCurveTo(
          -55,
          -20 + i * 16 + Math.sin(time * 7 + off) * 18,
          -72 + Math.cos(time * 5 + off) * 14,
          -5 + i * 18
        );
        ctx.stroke();
      }

      // Broad monstrous torso
      ctx.fillStyle = flash ? '#ffffff' : '#0b1020';
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-30, -34, 60, 68, 16);
      ctx.fill();
      ctx.stroke();

      // Glowing bio-veins
      ctx.strokeStyle = b.phase >= 2 ? '#a855f7' : '#34d399';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-12, -22);
      ctx.lineTo(0, -6);
      ctx.lineTo(12, -22);
      ctx.moveTo(0, -6);
      ctx.lineTo(0, 18);
      ctx.stroke();

      // Fierce head + jagged white eyes + grin
      ctx.fillStyle = flash ? '#ffffff' : '#090d16';
      ctx.strokeStyle = '#34d399';
      ctx.beginPath();
      ctx.ellipse(6, -42, 22, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(4, -46);
      ctx.quadraticCurveTo(18, -56, 24, -48);
      ctx.quadraticCurveTo(18, -38, 4, -43);
      ctx.closePath();
      ctx.fill();

      // Clawed front arm
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(22, -4);
      ctx.lineTo(44, -12);
      ctx.moveTo(24, 6);
      ctx.lineTo(46, 4);
      ctx.moveTo(22, 16);
      ctx.lineTo(42, 20);
      ctx.stroke();
    } else if (b.kind === 'frost') {
      // Le Colosse de Givre (World 3 Snow Final Boss)
      // Frost aura
      const aura = ctx.createRadialGradient(0, 0, 12, 0, 0, 74);
      aura.addColorStop(0, 'rgba(186, 230, 253, 0.4)');
      aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 74, 0, Math.PI * 2);
      ctx.fill();

      // Jagged ice shoulder crystals
      ctx.fillStyle = flash ? '#ffffff' : '#7dd3fc';
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-40, -14);
      ctx.lineTo(-56, -44);
      ctx.lineTo(-22, -32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(22, -32);
      ctx.lineTo(54, -46);
      ctx.lineTo(40, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Heavy cryo-armored torso
      ctx.fillStyle = flash ? '#ffffff' : '#0ea5e9';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-34, -36, 68, 74, 14);
      ctx.fill();
      ctx.stroke();

      // Glowing core emblem
      ctx.fillStyle = b.phase >= 2 ? '#c084fc' : '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(14, 0);
      ctx.lineTo(0, 18);
      ctx.lineTo(-14, 0);
      ctx.closePath();
      ctx.fill();

      // Crowned frost helmet
      ctx.fillStyle = flash ? '#ffffff' : '#0369a1';
      ctx.beginPath();
      ctx.roundRect(-20, -56, 40, 28, 8);
      ctx.fill();
      ctx.stroke();

      // Glowing visor slit
      ctx.fillStyle = b.phase >= 3 ? '#f43f5e' : '#e0f2fe';
      ctx.fillRect(0, -45, 16, 6);

      // Massive icy gauntlets
      ctx.fillStyle = flash ? '#ffffff' : '#bae6fd';
      ctx.fillRect(26, -8, 26, 26);
      ctx.strokeRect(26, -8, 26, 26);
    } else if (b.kind === 'scorpion') {
      // Le Scorpion de Sable (World 4 Final Boss)
      const tailWave = Math.sin(time * 5) * 6;
      // Glowing desert heat aura
      const aura = ctx.createRadialGradient(0, 0, 12, 0, 0, 82);
      aura.addColorStop(0, 'rgba(251, 191, 36, 0.35)');
      aura.addColorStop(1, 'rgba(217, 119, 6, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 82, 0, Math.PI * 2);
      ctx.fill();

      // Segmented curved scorpion tail rising above back
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      const tailSegs = [
        { x: -34, y: 12, r: 12 },
        { x: -46, y: -6, r: 11 },
        { x: -42 + tailWave * 0.4, y: -28, r: 10 },
        { x: -24 + tailWave * 0.7, y: -46, r: 9 },
        { x: -4 + tailWave, y: -56, r: 10 },
      ];
      for (const seg of tailSegs) {
        ctx.fillStyle = flash ? '#ffffff' : '#b45309';
        ctx.beginPath();
        ctx.arc(seg.x, seg.y, seg.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Venomous glowing stinger tip
      ctx.fillStyle = b.phase >= 2 ? '#ef4444' : '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(2 + tailWave, -64);
      ctx.lineTo(22 + tailWave, -48);
      ctx.lineTo(0 + tailWave, -48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Armored golden carapace
      ctx.fillStyle = flash ? '#ffffff' : '#d97706';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(0, 8, 44, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Crimson armor stripe plates
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.roundRect(-22, -6, 44, 14, 6);
      ctx.fill();

      // Four scuttling legs
      ctx.strokeStyle = ink;
      ctx.lineWidth = 5;
      for (let i = 0; i < 4; i++) {
        const lx = -22 + i * 14;
        const step = Math.sin(time * 12 + i * 1.4) * 5;
        ctx.beginPath();
        ctx.moveTo(lx, 24);
        ctx.lineTo(lx - 4, 38 + step);
        ctx.lineTo(lx + 4, 46);
        ctx.stroke();
      }

      // Giant snapping pincer claw
      const snap = Math.abs(Math.sin(time * 6)) * 6;
      ctx.fillStyle = flash ? '#ffffff' : '#f59e0b';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(28, 6);
      ctx.lineTo(58, -12 - snap);
      ctx.lineTo(48, 4);
      ctx.lineTo(60, 18 + snap);
      ctx.lineTo(28, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing amber eyes
      ctx.fillStyle = b.phase >= 3 ? '#f43f5e' : '#fef08a';
      ctx.beginPath();
      ctx.arc(24, -4, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawProjectile(
    ctx: CanvasRenderingContext2D,
    pr: Projectile,
    time: number,
    playerWebColor = '#f8fafc'
  ): void {
    ctx.save();
    if (pr.kind === 'web') {
      ctx.fillStyle = playerWebColor;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(pr.x, pr.y, pr.radius * 1.45, pr.radius * 0.92, Math.atan2(pr.vy, pr.vx), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (pr.kind === 'pumpkin') {
      const glow = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, 22);
      glow.addColorStop(0, 'rgba(249, 115, 22, 0.8)');
      glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f97316';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(pr.x - 4, pr.y - 3, 3, 3);
      ctx.fillRect(pr.x + 2, pr.y - 3, 3, 3);
    } else if (pr.kind === 'spore') {
      ctx.fillStyle = '#84cc16';
      ctx.strokeStyle = '#ecfccb';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.radius + Math.sin(time * 12) * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (pr.kind === 'tendril') {
      ctx.fillStyle = '#a855f7';
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(pr.x, pr.y, pr.radius * 1.6, pr.radius * 0.8, Math.atan2(pr.vy, pr.vx), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (pr.kind === 'iceshard') {
      ctx.fillStyle = '#bae6fd';
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 2.2;
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(Math.atan2(pr.vy, pr.vx));
      ctx.beginPath();
      ctx.moveTo(pr.radius * 1.9, 0);
      ctx.lineTo(-pr.radius * 0.8, -pr.radius * 0.75);
      ctx.lineTo(-pr.radius * 1.2, 0);
      ctx.lineTo(-pr.radius * 0.8, pr.radius * 0.75);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (pr.kind === 'sandblast') {
      const glow = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, 20);
      glow.addColorStop(0, 'rgba(251, 191, 36, 0.9)');
      glow.addColorStop(1, 'rgba(180, 83, 9, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(pr.x, pr.y, pr.radius * 1.7, pr.radius * 0.85, Math.atan2(pr.vy, pr.vx), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawParticle(ctx: CanvasRenderingContext2D, pt: Particle): void {
    const ratio = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    ctx.globalAlpha = pt.alpha * ratio;
    if (pt.kind === 'ring') {
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 4 * ratio;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * (1.8 - ratio * 0.8), 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * (pt.kind === 'smoke' ? 1.5 - ratio * 0.5 : ratio), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawAmbientMotes(
    ctx: CanvasRenderingContext2D,
    viewW: number,
    viewH: number,
    biome: BiomeId,
    time: number
  ): void {
    ctx.save();
    for (const m of this.motes) {
      if (biome === 'jungle') {
        const mx = ((m.x + time * m.speedX * 0.35) % 1) * viewW;
        const my = ((m.y + Math.sin(time + m.phase) * 0.03 + 1) % 1) * viewH;
        const pulse = 0.35 + 0.65 * Math.sin(time * 3.5 + m.phase);
        ctx.fillStyle = `rgba(217, 249, 157, ${pulse * 0.7})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.r * 1.35, 0, Math.PI * 2);
        ctx.fill();
      } else if (biome === 'snow') {
        const mx = ((m.x + time * m.speedX * 1.8 + Math.sin(time * 1.4 + m.phase) * 0.015) % 1) * viewW;
        const my = ((m.y + time * m.speedY) % 1) * viewH;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
        ctx.beginPath();
        ctx.arc(mx, my, m.r * 1.15, 0, Math.PI * 2);
        ctx.fill();
      } else if (biome === 'desert') {
        const mx = ((m.x + time * m.speedX * 4.2) % 1) * viewW;
        const my = ((m.y + Math.sin(time * 2.2 + m.phase) * 0.04 + 1) % 1) * viewH;
        ctx.fillStyle = 'rgba(253, 230, 138, 0.34)';
        ctx.beginPath();
        ctx.ellipse(mx, my, m.r * 2.2, m.r * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const mx = ((m.x + time * m.speedX * 0.6) % 1) * viewW;
        const my = ((m.y + Math.sin(time + m.phase) * 0.03 + 1) % 1) * viewH;
        ctx.fillStyle = 'rgba(253, 224, 71, 0.16)';
        ctx.beginPath();
        ctx.arc(mx, my, m.r * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
