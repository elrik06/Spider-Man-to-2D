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
  RemotePlayerState,
  SwingAnchor,
} from './types';

import alienBgImg from '../assets/images/biome_alien_world_1798821685763.jpg';
import aquaticBgImg from '../assets/images/biome_aquatic_ocean_1797955289619.jpg';
import christmasBgImg from '../assets/images/biome_christmas_world_1798478223927.jpg';
import cityBgImg from '../assets/images/biome_city_sunset_1797948196603.jpg';
import cloudBgImg from '../assets/images/biome_cloud_olympus_1797957624808.jpg';
import desertBgImg from '../assets/images/biome_desert_dunes_1797951520180.jpg';
import forestBgImg from '../assets/images/biome_enchanted_forest_1798014224050.jpg';
import jungleBgImg from '../assets/images/biome_jungle_night_1797948196461.jpg';
import jurassicBgImg from '../assets/images/biome_jurassic_jungle_1797954119658.jpg';
import snowBgImg from '../assets/images/biome_snow_city_1797949314281.jpg';
import titleArtImg from '../assets/images/title_spider_city_1797948195621.jpg';
import volcanoBgImg from '../assets/images/biome_volcano_magma_1797956729010.jpg';

export const ALIEN_BG_URL = alienBgImg;
export const AQUATIC_BG_URL = aquaticBgImg;
export const CHRISTMAS_BG_URL = christmasBgImg;
export const CITY_BG_URL = cityBgImg;
export const CLOUD_BG_URL = cloudBgImg;
export const FOREST_BG_URL = forestBgImg;
export const JUNGLE_BG_URL = jungleBgImg;
export const SNOW_BG_URL = snowBgImg;
export const DESERT_BG_URL = desertBgImg;
export const JURASSIC_BG_URL = jurassicBgImg;
export const VOLCANO_BG_URL = volcanoBgImg;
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
  private jurassicImg = new Image();
  private aquaticImg = new Image();
  private volcanoImg = new Image();
  private cloudImg = new Image();
  private forestImg = new Image();
  private christmasImg = new Image();
  private alienImg = new Image();
  private cityLoaded = false;
  private jungleLoaded = false;
  private snowLoaded = false;
  private desertLoaded = false;
  private jurassicLoaded = false;
  private aquaticLoaded = false;
  private volcanoLoaded = false;
  private cloudLoaded = false;
  private forestLoaded = false;
  private christmasLoaded = false;
  private alienLoaded = false;
  private motes: AmbientMote[] = [];

  constructor() {
    this.cityImg.onload = () => (this.cityLoaded = true);
    this.jungleImg.onload = () => (this.jungleLoaded = true);
    this.snowImg.onload = () => (this.snowLoaded = true);
    this.desertImg.onload = () => (this.desertLoaded = true);
    this.jurassicImg.onload = () => (this.jurassicLoaded = true);
    this.aquaticImg.onload = () => (this.aquaticLoaded = true);
    this.volcanoImg.onload = () => (this.volcanoLoaded = true);
    this.cloudImg.onload = () => (this.cloudLoaded = true);
    this.forestImg.onload = () => (this.forestLoaded = true);
    this.christmasImg.onload = () => (this.christmasLoaded = true);
    this.alienImg.onload = () => (this.alienLoaded = true);
    this.cityImg.src = CITY_BG_URL;
    this.jungleImg.src = JUNGLE_BG_URL;
    this.snowImg.src = SNOW_BG_URL;
    this.desertImg.src = DESERT_BG_URL;
    this.jurassicImg.src = JURASSIC_BG_URL;
    this.aquaticImg.src = AQUATIC_BG_URL;
    this.volcanoImg.src = VOLCANO_BG_URL;
    this.cloudImg.src = CLOUD_BG_URL;
    this.forestImg.src = FOREST_BG_URL;
    this.christmasImg.src = CHRISTMAS_BG_URL;
    this.alienImg.src = ALIEN_BG_URL;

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
    nearestAnchor: SwingAnchor | null,
    remotePlayers: RemotePlayerState[] = []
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

    // 12b. Remote Multiplayer Teammates (WebRTC PeerJS P2P)
    for (const rp of remotePlayers) {
      if (rp.dead) continue;
      if (rp.swingX !== null && rp.swingY !== null) {
        const rx = rp.x + rp.w * 0.5 + rp.facing * 8;
        const ry = rp.y + 18;
        ctx.save();
        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rp.swingX, rp.swingY);
        ctx.stroke();

        ctx.strokeStyle = rp.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rp.swingX, rp.swingY);
        ctx.stroke();
        ctx.restore();
      }

      const proxyPlayer: PlayerState = {
        x: rp.x,
        y: rp.y,
        w: rp.w,
        h: rp.h,
        vx: rp.vx,
        vy: rp.vy,
        facing: rp.facing,
        hp: rp.hp,
        maxHp: rp.maxHp,
        webEnergy: 100,
        maxWebEnergy: 100,
        grounded: rp.grounded,
        onWall: 0,
        coyoteTimer: 0,
        jumpBuffer: 0,
        jumpsRemaining: 1,
        dashTimer: rp.dashTimer,
        dashCooldown: 0,
        invulnTimer: 0,
        attackTimer: rp.attackTimer,
        attackCooldown: 0,
        comboStep: rp.comboStep,
        shootCooldown: 0,
        swingAnchor:
          rp.swingX !== null && rp.swingY !== null
            ? { id: 'remote', x: rp.swingX, y: rp.swingY, kind: 'lamp' }
            : null,
        swingLength: 0,
        swingCooldown: 0,
        wallJumpLock: 0,
        spiderSenseTimer: 0,
        animTime: rp.animTime,
        flashTimer: 0,
        dead: rp.dead,
        respawnX: rp.x,
        respawnY: rp.y,
        squashX: 1,
        squashY: 1,
        suitId: rp.suitId,
        mountId: rp.mountId,
        backpackId: rp.backpackId,
        killsTowardHeal: 0,
        crouching: rp.crouching,
        aimUpTimer: rp.aimUpTimer,
      };
      ctx.save();
      ctx.globalAlpha = 0.94;
      this.drawSpiderMan(ctx, proxyPlayer, time);
      ctx.restore();

      // Floating nickname pill + mini HP bar
      const labelX = rp.x + rp.w * 0.5;
      const labelY = rp.y - 24;
      const tag = rp.isHost ? `★ ${rp.name}` : rp.name;
      ctx.save();
      ctx.font = 'bold 11px "Plus Jakarta Sans", system-ui, sans-serif';
      const tw = ctx.measureText(tag).width;
      const boxW = Math.max(46, tw + 14);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
      ctx.strokeStyle = rp.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(labelX - boxW * 0.5, labelY - 12, boxW, 18, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tag, labelX, labelY - 3);

      // Mini HP bar under tag
      const hpRatio = Math.max(0, Math.min(1, rp.maxHp > 0 ? rp.hp / rp.maxHp : 1));
      const barW = boxW - 8;
      ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
      ctx.fillRect(labelX - barW * 0.5, labelY + 8, barW, 3);
      ctx.fillStyle = rp.color;
      ctx.fillRect(labelX - barW * 0.5, labelY + 8, barW * hpRatio, 3);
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
        : level.biome === 'jurassic'
        ? 'rgba(20, 40, 24, 0.34)'
        : level.biome === 'aquatic'
        ? 'rgba(6, 40, 58, 0.36)'
        : level.biome === 'volcano'
        ? 'rgba(42, 10, 8, 0.4)'
        : level.biome === 'cloud'
        ? 'rgba(14, 116, 144, 0.24)'
        : level.biome === 'forest'
        ? 'rgba(6, 78, 59, 0.34)'
        : level.biome === 'christmas'
        ? 'rgba(15, 23, 62, 0.3)'
        : level.biome === 'alien'
        ? 'rgba(34, 8, 62, 0.34)'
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
    } else if (biome === 'jurassic') {
      grad.addColorStop(0, '#134e4a');
      grad.addColorStop(0.48, '#3f6212');
      grad.addColorStop(0.82, '#c2410c');
      grad.addColorStop(1, '#fb923c');
    } else if (biome === 'aquatic') {
      grad.addColorStop(0, '#0c4a6e');
      grad.addColorStop(0.38, '#0284c7');
      grad.addColorStop(0.75, '#0f766e');
      grad.addColorStop(1, '#082f49');
    } else if (biome === 'volcano') {
      grad.addColorStop(0, '#1c0a0d');
      grad.addColorStop(0.45, '#5c1414');
      grad.addColorStop(0.8, '#b91c1c');
      grad.addColorStop(1, '#f97316');
    } else if (biome === 'cloud') {
      grad.addColorStop(0, '#0284c7');
      grad.addColorStop(0.45, '#38bdf8');
      grad.addColorStop(0.78, '#bae6fd');
      grad.addColorStop(1, '#fef3c7');
    } else if (biome === 'forest') {
      grad.addColorStop(0, '#064e3b');
      grad.addColorStop(0.42, '#0f766e');
      grad.addColorStop(0.78, '#4c1d95');
      grad.addColorStop(1, '#fde68a');
    } else if (biome === 'christmas') {
      grad.addColorStop(0, '#0b193d');
      grad.addColorStop(0.45, '#1e3a8a');
      grad.addColorStop(0.78, '#0f766e');
      grad.addColorStop(1, '#e0f2fe');
    } else if (biome === 'alien') {
      grad.addColorStop(0, '#14082b');
      grad.addColorStop(0.46, '#3b0764');
      grad.addColorStop(0.78, '#0f766e');
      grad.addColorStop(1, '#4ade80');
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
        : biome === 'jurassic'
        ? this.jurassicImg
        : biome === 'aquatic'
        ? this.aquaticImg
        : biome === 'volcano'
        ? this.volcanoImg
        : biome === 'cloud'
        ? this.cloudImg
        : biome === 'forest'
        ? this.forestImg
        : biome === 'christmas'
        ? this.christmasImg
        : biome === 'alien'
        ? this.alienImg
        : this.jungleImg;
    const loaded =
      biome === 'city'
        ? this.cityLoaded
        : biome === 'snow'
        ? this.snowLoaded
        : biome === 'desert'
        ? this.desertLoaded
        : biome === 'jurassic'
        ? this.jurassicLoaded
        : biome === 'aquatic'
        ? this.aquaticLoaded
        : biome === 'volcano'
        ? this.volcanoLoaded
        : biome === 'cloud'
        ? this.cloudLoaded
        : biome === 'forest'
        ? this.forestLoaded
        : biome === 'christmas'
        ? this.christmasLoaded
        : biome === 'alien'
        ? this.alienLoaded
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
        : biome === 'jurassic'
        ? 'rgba(22, 34, 18, 0.22)'
        : biome === 'aquatic'
        ? 'rgba(6, 46, 68, 0.22)'
        : biome === 'volcano'
        ? 'rgba(38, 10, 8, 0.2)'
        : biome === 'cloud'
        ? 'rgba(12, 74, 110, 0.14)'
        : biome === 'forest'
        ? 'rgba(16, 46, 38, 0.18)'
        : biome === 'christmas'
        ? 'rgba(12, 24, 58, 0.18)'
        : biome === 'alien'
        ? 'rgba(28, 10, 52, 0.2)'
        : 'rgba(5, 16, 22, 0.26)';
    ctx.fillRect(0, 0, viewW, viewH);

    // Subtle moonlight / aurora / sunbeam god rays
    if (biome === 'jungle' || biome === 'aquatic' || biome === 'cloud' || biome === 'forest' || biome === 'christmas' || biome === 'alien') {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const rayColor =
        biome === 'aquatic'
          ? '103, 232, 249'
          : biome === 'cloud'
          ? '254, 240, 138'
          : biome === 'forest'
          ? '249, 168, 212'
          : biome === 'christmas'
          ? '110, 231, 183'
          : biome === 'alien'
          ? '163, 230, 53'
          : '134, 239, 172';
      for (let i = 0; i < (biome === 'jungle' ? 3 : 4); i++) {
        const bx = viewW * (0.16 + i * 0.26) + Math.sin(time * 0.25 + i) * 34;
        const beam = ctx.createLinearGradient(bx, 0, bx - 140, viewH);
        beam.addColorStop(
          0,
          `rgba(${rayColor}, ${biome === 'aquatic' ? 0.16 : biome === 'cloud' ? 0.2 : biome === 'forest' ? 0.14 : biome === 'christmas' ? 0.15 : biome === 'alien' ? 0.13 : 0.08})`
        );
        beam.addColorStop(1, `rgba(${rayColor}, 0)`);
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(bx - 42, 0);
        ctx.lineTo(bx + 76, 0);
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
      } else if (biome === 'jurassic') {
        // Distant volcanic ridges & lush prehistoric canopy silhouettes
        ctx.fillStyle = 'rgba(20, 46, 28, 0.56)';
        ctx.beginPath();
        ctx.moveTo(bx - 30, baseY);
        ctx.lineTo(bx + bw * 0.42, baseY - bh * 0.86);
        ctx.lineTo(bx + bw * 0.58, baseY - bh * 0.86);
        ctx.lineTo(bx + bw + 34, baseY);
        ctx.closePath();
        ctx.fill();
        if (Math.abs(idx) % 3 === 0) {
          ctx.fillStyle = 'rgba(249, 115, 22, 0.35)';
          ctx.fillRect(bx + bw * 0.42, baseY - bh * 0.86, bw * 0.16, 8);
        }
      } else if (biome === 'aquatic') {
        // Sunken skyscrapers + swaying underwater kelp silhouettes
        ctx.fillStyle = 'rgba(7, 42, 62, 0.56)';
        ctx.fillRect(bx, baseY - bh * 0.9, bw, bh * 0.9);
        ctx.fillStyle = 'rgba(34, 211, 238, 0.16)';
        for (let wy = baseY - bh * 0.9 + 22; wy < baseY - 24; wy += 28) {
          for (let wx = bx + 14; wx < bx + bw - 16; wx += 24) {
            if (((Math.floor(wx + wy) * 19) % 5) < 2) {
              ctx.fillRect(wx, wy, 8, 10);
            }
          }
        }
        ctx.strokeStyle = 'rgba(20, 184, 166, 0.48)';
        ctx.lineWidth = 4;
        const sway = Math.sin(time * 1.4 + idx) * 12;
        ctx.beginPath();
        ctx.moveTo(bx + bw * 0.2, baseY);
        ctx.quadraticCurveTo(bx + bw * 0.2 + sway, baseY - 90, bx + bw * 0.18 - sway * 0.6, baseY - 190 - hash * 70);
        ctx.stroke();
      } else if (biome === 'volcano') {
        // Jagged obsidian volcanic spires with glowing magma veins
        ctx.fillStyle = 'rgba(28, 12, 12, 0.68)';
        ctx.beginPath();
        ctx.moveTo(bx - 24, baseY);
        ctx.lineTo(bx + bw * 0.36, baseY - bh * 0.92);
        ctx.lineTo(bx + bw * 0.54, baseY - bh * 0.68);
        ctx.lineTo(bx + bw * 0.72, baseY - bh * 0.84);
        ctx.lineTo(bx + bw + 28, baseY);
        ctx.closePath();
        ctx.fill();
        if (Math.abs(idx) % 2 === 0) {
          ctx.strokeStyle = `rgba(249, 115, 22, ${0.3 + Math.sin(time * 2 + idx) * 0.12})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(bx + bw * 0.36, baseY - bh * 0.9);
          ctx.lineTo(bx + bw * 0.44, baseY - bh * 0.52);
          ctx.lineTo(bx + bw * 0.32, baseY - bh * 0.2);
          ctx.stroke();
        }
      } else if (biome === 'cloud') {
        // Floating Olympus marble columns & billowing golden-white clouds
        ctx.fillStyle = 'rgba(248, 250, 252, 0.52)';
        ctx.beginPath();
        ctx.ellipse(bx + bw * 0.5, baseY - bh * 0.45, bw * 0.65, 28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(226, 232, 240, 0.48)';
        ctx.fillRect(bx + bw * 0.22, baseY - bh * 0.85, 16, bh * 0.45);
        ctx.fillRect(bx + bw * 0.64, baseY - bh * 0.78, 16, bh * 0.38);
        ctx.fillStyle = 'rgba(250, 204, 21, 0.38)';
        ctx.fillRect(bx + bw * 0.16, baseY - bh * 0.88, bw * 0.68, 7);
        if (Math.abs(idx) % 3 === 0 && Math.sin(time * 5 + idx) > 0.72) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(bx + bw * 0.5, 0);
          ctx.lineTo(bx + bw * 0.44, baseY - bh * 0.5);
          ctx.lineTo(bx + bw * 0.56, baseY - bh * 0.3);
          ctx.stroke();
        }
      } else if (biome === 'forest') {
        // Enchanted ancient mossy trunks with glowing fairy runes & pastel mushrooms
        ctx.fillStyle = 'rgba(14, 52, 42, 0.56)';
        ctx.fillRect(bx + bw * 0.2, baseY - bh * 1.15, 28, bh * 1.15);
        ctx.beginPath();
        ctx.ellipse(bx + bw * 0.2 + 14, baseY - bh * 1.05, 58, 34, 0, 0, Math.PI * 2);
        ctx.fill();
        if (Math.abs(idx) % 2 === 0) {
          const glow = 0.45 + 0.35 * Math.sin(time * 2.5 + idx);
          ctx.fillStyle = `rgba(249, 168, 212, ${glow})`;
          ctx.beginPath();
          ctx.arc(bx + bw * 0.2 + 14, baseY - bh * 0.58, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(167, 243, 208, ${glow})`;
          ctx.beginPath();
          ctx.arc(bx + bw * 0.2 + 14, baseY - bh * 0.38, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (biome === 'christmas') {
        // Snowy pine silhouettes with twinkling Christmas lights
        const cx = bx + bw * 0.35;
        ctx.fillStyle = 'rgba(15, 45, 40, 0.62)';
        ctx.beginPath();
        ctx.moveTo(cx, baseY - bh * 1.15);
        ctx.lineTo(cx - 44, baseY - bh * 0.22);
        ctx.lineTo(cx + 44, baseY - bh * 0.22);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(224, 242, 254, 0.38)';
        ctx.beginPath();
        ctx.moveTo(cx, baseY - bh * 1.15);
        ctx.lineTo(cx - 18, baseY - bh * 0.8);
        ctx.lineTo(cx + 18, baseY - bh * 0.8);
        ctx.closePath();
        ctx.fill();
        const twinkle = 0.5 + 0.5 * Math.sin(time * 5 + idx);
        ctx.fillStyle = Math.abs(idx) % 2 === 0 ? `rgba(250, 204, 21, ${twinkle})` : `rgba(239, 68, 68, ${twinkle})`;
        ctx.beginPath();
        ctx.arc(cx - 14, baseY - bh * 0.52, 3.6, 0, Math.PI * 2);
        ctx.arc(cx + 12, baseY - bh * 0.38, 3.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (biome === 'alien') {
        // Distant alien spire silhouettes with floating glowing saucers
        const cx = bx + bw * 0.4;
        ctx.fillStyle = 'rgba(46, 16, 101, 0.68)';
        ctx.beginPath();
        ctx.moveTo(cx - 28, baseY);
        ctx.lineTo(cx, baseY - bh * 1.15);
        ctx.lineTo(cx + 28, baseY);
        ctx.closePath();
        ctx.fill();
        if (Math.abs(idx) % 2 === 0) {
          const sy = baseY - bh * 1.12 + Math.sin(time * 2.2 + idx) * 8;
          ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
          ctx.beginPath();
          ctx.ellipse(cx + 20, sy, 22, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(163, 230, 53, 0.72)';
          ctx.beginPath();
          ctx.arc(cx + 20, sy - 3, 7, Math.PI, 0);
          ctx.fill();
        }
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
    } else if (p.decor === 'fern' && biome === 'jurassic') {
      const fx = x + p.w * 0.24;
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 4;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(fx, y);
        ctx.quadraticCurveTo(fx + i * 11, y - 28, fx + i * 18, y - 16 - Math.abs(i) * 4);
        ctx.stroke();
      }
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(fx, y);
        ctx.quadraticCurveTo(fx + i * 8, y - 24, fx + i * 14, y - 18);
        ctx.stroke();
      }
    } else if (p.decor === 'volcano_rock' && biome === 'jurassic') {
      const rx = x + p.w * 0.72;
      ctx.fillStyle = '#44403c';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(rx - 20, y);
      ctx.lineTo(rx - 10, y - 34);
      ctx.lineTo(rx + 8, y - 38);
      ctx.lineTo(rx + 22, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f97316';
      ctx.fillRect(rx - 8, y - 32, 14, 4);
    } else if (p.decor === 'dino_egg' && biome === 'jurassic') {
      const ex = x + p.w * 0.28;
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(ex, y - 15, 11, 15, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.arc(ex - 4, y - 18, 3, 0, Math.PI * 2);
      ctx.arc(ex + 4, y - 12, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.decor === 'coral' && biome === 'aquatic') {
      const cx = x + p.w * 0.72;
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, y);
      ctx.lineTo(cx, y - 28);
      ctx.moveTo(cx, y - 12);
      ctx.lineTo(cx - 12, y - 26);
      ctx.moveTo(cx, y - 16);
      ctx.lineTo(cx + 14, y - 30);
      ctx.stroke();
      ctx.fillStyle = '#fda4af';
      ctx.beginPath();
      ctx.arc(cx - 12, y - 26, 3.5, 0, Math.PI * 2);
      ctx.arc(cx + 14, y - 30, 3.5, 0, Math.PI * 2);
      ctx.arc(cx, y - 29, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.decor === 'shell' && biome === 'aquatic') {
      const sx = x + p.w * 0.26;
      ctx.fillStyle = '#fde68a';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, y - 4, 11, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.arc(sx, y - 8, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.decor === 'seaweed' && biome === 'aquatic') {
      const wx = x + p.w * 0.22;
      ctx.strokeStyle = '#14b8a6';
      ctx.lineWidth = 4;
      for (let i = 0; i < 3; i++) {
        const sway = Math.sin(time * 2.5 + i + wx) * 6;
        ctx.beginPath();
        ctx.moveTo(wx + i * 9, y);
        ctx.quadraticCurveTo(wx + i * 9 + sway, y - 20, wx + i * 9 - sway * 0.6, y - 40 - (i % 2) * 10);
        ctx.stroke();
      }
    } else if (p.decor === 'obsidian_spire' && biome === 'volcano') {
      const sx = x + p.w * 0.72;
      ctx.fillStyle = '#1c1917';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(sx - 18, y);
      ctx.lineTo(sx - 6, y - 48);
      ctx.lineTo(sx + 2, y - 62);
      ctx.lineTo(sx + 14, y - 34);
      ctx.lineTo(sx + 20, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx, y - 46);
      ctx.lineTo(sx + 4, y - 16);
      ctx.stroke();
    } else if (p.decor === 'volcano_vent' && biome === 'volcano') {
      const vx = x + p.w * 0.26;
      ctx.fillStyle = '#292524';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(vx - 16, y);
      ctx.lineTo(vx - 9, y - 20);
      ctx.lineTo(vx + 9, y - 20);
      ctx.lineTo(vx + 16, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      const glow = ctx.createRadialGradient(vx, y - 22, 2, vx, y - 22, 20);
      glow.addColorStop(0, 'rgba(251, 146, 60, 0.85)');
      glow.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(vx, y - 22, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(vx - 6, y - 21, 12, 4);
    } else if (p.decor === 'ember_pot' && biome === 'volcano') {
      const ex = x + p.w * 0.24;
      ctx.fillStyle = '#44403c';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2.2;
      ctx.fillRect(ex - 10, y - 16, 20, 16);
      ctx.strokeRect(ex - 10, y - 16, 20, 16);
      ctx.fillStyle = Math.sin(time * 8 + ex) > 0 ? '#fbbf24' : '#f97316';
      ctx.beginPath();
      ctx.arc(ex, y - 18, 7, Math.PI, 0);
      ctx.fill();
    } else if (p.decor === 'pillar' && biome === 'cloud') {
      const px = x + p.w * 0.74;
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2;
      ctx.fillRect(px - 10, y - 62, 20, 62);
      ctx.strokeRect(px - 10, y - 62, 20, 62);
      // Golden Greek capital & base
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 1.8;
      ctx.fillRect(px - 15, y - 68, 30, 8);
      ctx.strokeRect(px - 15, y - 68, 30, 8);
      ctx.fillRect(px - 14, y - 8, 28, 8);
      ctx.strokeRect(px - 14, y - 8, 28, 8);
    } else if (p.decor === 'cloud_puff' && biome === 'cloud') {
      const cx = x + p.w * 0.28;
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#93c5fd';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx - 12, y - 8, 12, Math.PI, 0);
      ctx.arc(cx, y - 12, 16, Math.PI, 0);
      ctx.arc(cx + 14, y - 8, 11, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (p.decor === 'lightning_rod' && biome === 'cloud') {
      const rx = x + p.w * 0.26;
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(rx, y);
      ctx.lineTo(rx, y - 42);
      ctx.stroke();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.stroke();
      const pulse = 0.55 + 0.45 * Math.sin(time * 12 + rx);
      ctx.fillStyle = `rgba(56, 189, 248, ${pulse})`;
      ctx.beginPath();
      ctx.arc(rx, y - 44, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(rx, y - 44, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.decor === 'glow_shroom' && biome === 'forest') {
      const gx = x + p.w * 0.28;
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2;
      ctx.fillRect(gx - 5, y - 22, 10, 22);
      ctx.strokeRect(gx - 5, y - 22, 10, 22);
      const glow = ctx.createRadialGradient(gx, y - 26, 2, gx, y - 26, 26);
      glow.addColorStop(0, 'rgba(244, 114, 182, 0.58)');
      glow.addColorStop(1, 'rgba(244, 114, 182, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(gx, y - 26, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.arc(gx, y - 22, 15, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(gx - 5, y - 28, 2.5, 0, Math.PI * 2);
      ctx.arc(gx + 5, y - 26, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.decor === 'fairy_lantern' && biome === 'forest') {
      const lx = x + p.w * 0.72;
      ctx.strokeStyle = '#065f46';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx, y);
      ctx.lineTo(lx, y - 40);
      ctx.quadraticCurveTo(lx + 10, y - 46, lx + 14, y - 36);
      ctx.stroke();
      const pulse = 0.7 + 0.3 * Math.sin(time * 5 + lx);
      ctx.fillStyle = `rgba(253, 224, 71, ${pulse})`;
      ctx.beginPath();
      ctx.arc(lx + 14, y - 32, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(lx + 14, y - 32, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.decor === 'rune_stone' && biome === 'forest') {
      const rx = x + p.w * 0.68;
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(rx - 14, y);
      ctx.lineTo(rx - 10, y - 42);
      ctx.lineTo(rx, y - 54);
      ctx.lineTo(rx + 10, y - 42);
      ctx.lineTo(rx + 14, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = Math.sin(time * 4 + rx) > 0 ? '#6ee7b7' : '#f9a8d4';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(rx, y - 40);
      ctx.lineTo(rx, y - 14);
      ctx.moveTo(rx - 6, y - 30);
      ctx.lineTo(rx + 6, y - 22);
      ctx.stroke();
    } else if (p.decor === 'xmas_tree' && biome === 'christmas') {
      const tx = x + p.w * 0.72;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(tx - 5, y - 14, 10, 14);
      ctx.fillStyle = '#15803d';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2;
      for (let tier = 0; tier < 3; tier++) {
        const w = 26 - tier * 6;
        const ty = y - 14 - tier * 16;
        ctx.beginPath();
        ctx.moveTo(tx - w, ty);
        ctx.lineTo(tx, ty - 24);
        ctx.lineTo(tx + w, ty);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Ornaments
      const blink = Math.sin(time * 5 + tx) > 0;
      ctx.fillStyle = blink ? '#ef4444' : '#facc15';
      ctx.beginPath();
      ctx.arc(tx - 8, y - 20, 3, 0, Math.PI * 2);
      ctx.arc(tx + 7, y - 34, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = blink ? '#38bdf8' : '#ef4444';
      ctx.beginPath();
      ctx.arc(tx + 9, y - 18, 2.8, 0, Math.PI * 2);
      ctx.arc(tx - 5, y - 44, 2.8, 0, Math.PI * 2);
      ctx.fill();
      // Star on top
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(tx, y - 70, 5.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.decor === 'gift_stack' && biome === 'christmas') {
      const gx = x + p.w * 0.28;
      // Big red box
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2;
      ctx.fillRect(gx - 14, y - 22, 28, 22);
      ctx.strokeRect(gx - 14, y - 22, 28, 22);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(gx - 3, y - 22, 6, 22);
      ctx.fillRect(gx - 14, y - 14, 28, 5);
      // Small green box on top
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(gx - 9, y - 38, 18, 16);
      ctx.strokeRect(gx - 9, y - 38, 18, 16);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(gx - 2, y - 38, 4, 16);
    } else if (p.decor === 'candy_pole' && biome === 'christmas') {
      const cx = x + p.w * 0.72;
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, y);
      ctx.lineTo(cx, y - 38);
      ctx.arc(cx + 8, y - 38, 8, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 6.5;
      ctx.stroke();
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 6.5;
      ctx.setLineDash([7, 7]);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (p.decor === 'alien_shroom' && biome === 'alien') {
      const mx = x + p.w * 0.28;
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(mx - 4, y - 24, 8, 24);
      ctx.fillStyle = '#22d3ee';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(mx, y - 25, 20, 10, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#a3e635';
      ctx.beginPath();
      ctx.arc(mx - 7, y - 28, 2.8, 0, Math.PI * 2);
      ctx.arc(mx + 6, y - 30, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.decor === 'alien_crystal' && biome === 'alien') {
      const cx = x + p.w * 0.72;
      ctx.fillStyle = '#a855f7';
      ctx.strokeStyle = '#e9d5ff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx - 10, y);
      ctx.lineTo(cx, y - 36);
      ctx.lineTo(cx + 10, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.moveTo(cx + 8, y);
      ctx.lineTo(cx + 18, y - 22);
      ctx.lineTo(cx + 22, y);
      ctx.closePath();
      ctx.fill();
    } else if (p.decor === 'ufo_beacon' && biome === 'alien') {
      const bx = x + p.w * 0.5;
      ctx.fillStyle = '#334155';
      ctx.fillRect(bx - 4, y - 32, 8, 32);
      ctx.fillStyle = '#a3e635';
      ctx.beginPath();
      ctx.arc(bx, y - 34, 7 + Math.sin(time * 6) * 1.5, 0, Math.PI * 2);
      ctx.fill();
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
    } else if (p.kind === 'fossil') {
      const fGrad = ctx.createLinearGradient(0, y, 0, y + 180);
      fGrad.addColorStop(0, '#57534e');
      fGrad.addColorStop(0.24, '#362e29');
      fGrad.addColorStop(1, '#1c1917');
      ctx.fillStyle = fGrad;
      ctx.fillRect(x, y, p.w, p.h);
      // Prehistoric fern-green top rim
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(x, y, p.w, 11);
      ctx.fillStyle = '#86efac';
      ctx.fillRect(x, y, p.w, 4);
      // Embedded fossil bones/ribs
      ctx.fillStyle = '#e7e5e4';
      for (let fx = x + 36; fx < x + p.w - 40; fx += 78) {
        ctx.beginPath();
        ctx.ellipse(fx, y + 48, 12, 5, 0.3, 0, Math.PI * 2);
        ctx.ellipse(fx + 14, y + 60, 10, 4, -0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.kind === 'fern') {
      const jGrad = ctx.createLinearGradient(0, y, 0, y + p.h);
      jGrad.addColorStop(0, '#22c55e');
      jGrad.addColorStop(0.35, '#15803d');
      jGrad.addColorStop(1, '#14532d');
      ctx.fillStyle = jGrad;
      ctx.fillRect(x, y, p.w, p.h);
      ctx.fillStyle = '#bef264';
      ctx.fillRect(x, y, p.w, 5);
    } else if (p.kind === 'coral') {
      const cGrad = ctx.createLinearGradient(0, y, 0, y + 180);
      cGrad.addColorStop(0, '#0f766e');
      cGrad.addColorStop(0.24, '#115e59');
      cGrad.addColorStop(1, '#082f49');
      ctx.fillStyle = cGrad;
      ctx.fillRect(x, y, p.w, p.h);
      ctx.fillStyle = '#2dd4bf';
      ctx.fillRect(x, y, p.w, 11);
      ctx.fillStyle = '#99f6e4';
      ctx.fillRect(x, y, p.w, 4);
      // Sunken mosaic coral nodes
      ctx.fillStyle = 'rgba(251, 113, 133, 0.45)';
      for (let cx = x + 32; cx < x + p.w - 32; cx += 64) {
        ctx.beginPath();
        ctx.arc(cx, y + 48, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.kind === 'kelp') {
      const kGrad = ctx.createLinearGradient(0, y, 0, y + p.h);
      kGrad.addColorStop(0, '#06b6d4');
      kGrad.addColorStop(0.35, '#0e7490');
      kGrad.addColorStop(1, '#164e63');
      ctx.fillStyle = kGrad;
      ctx.fillRect(x, y, p.w, p.h);
      ctx.fillStyle = '#a5f3fc';
      ctx.fillRect(x, y, p.w, 5);
    } else if (p.kind === 'obsidian') {
      const oGrad = ctx.createLinearGradient(0, y, 0, y + 180);
      oGrad.addColorStop(0, '#292524');
      oGrad.addColorStop(0.28, '#1c1917');
      oGrad.addColorStop(1, '#0c0a09');
      ctx.fillStyle = oGrad;
      ctx.fillRect(x, y, p.w, p.h);
      // Glowing molten magma crust top rim
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x, y, p.w, 10);
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(x, y, p.w, 4);
      // Glowing lava cracks in obsidian rock
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.55)';
      ctx.lineWidth = 2;
      for (let ox = x + 32; ox < x + p.w - 32; ox += 68) {
        ctx.beginPath();
        ctx.moveTo(ox, y + 10);
        ctx.lineTo(ox + 10, y + 36);
        ctx.lineTo(ox - 4, y + 64);
        ctx.stroke();
      }
    } else if (p.kind === 'basalt') {
      const bGrad = ctx.createLinearGradient(0, y, 0, y + p.h);
      bGrad.addColorStop(0, '#7c2d12');
      bGrad.addColorStop(0.4, '#44403c');
      bGrad.addColorStop(1, '#1c1917');
      ctx.fillStyle = bGrad;
      ctx.fillRect(x, y, p.w, p.h);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(x, y, p.w, 5);
    } else if (p.kind === 'cloud') {
      const cGrad = ctx.createLinearGradient(0, y, 0, y + 140);
      cGrad.addColorStop(0, '#ffffff');
      cGrad.addColorStop(0.22, '#e0f2fe');
      cGrad.addColorStop(0.65, '#93c5fd');
      cGrad.addColorStop(1, '#3b82f6');
      ctx.fillStyle = cGrad;
      ctx.fillRect(x, y, p.w, p.h);
      // Golden sunlit top rim
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x, y, p.w, 6);
      // Fluffy scalloped cloud puffs along the top edge
      ctx.fillStyle = '#ffffff';
      for (let cx = x + 18; cx < x + p.w - 14; cx += 34) {
        ctx.beginPath();
        ctx.arc(cx, y + 10, 14, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.kind === 'marble') {
      const mGrad = ctx.createLinearGradient(0, y, 0, y + p.h);
      mGrad.addColorStop(0, '#f8fafc');
      mGrad.addColorStop(0.5, '#cbd5e1');
      mGrad.addColorStop(1, '#64748b');
      ctx.fillStyle = mGrad;
      ctx.fillRect(x, y, p.w, p.h);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x, y, p.w, 5);
    } else if (p.kind === 'mossy_wood') {
      const fGrad = ctx.createLinearGradient(0, y, 0, y + 160);
      fGrad.addColorStop(0, '#065f46');
      fGrad.addColorStop(0.14, '#78350f');
      fGrad.addColorStop(0.65, '#451a03');
      fGrad.addColorStop(1, '#1c1917');
      ctx.fillStyle = fGrad;
      ctx.fillRect(x, y, p.w, p.h);
      ctx.fillStyle = '#34d399';
      ctx.fillRect(x, y, p.w, 7);
      // Glowing little fairy flowers along top moss
      for (let fx = x + 18; fx < x + p.w - 14; fx += 34) {
        ctx.fillStyle = fx % 68 < 34 ? '#f472b6' : '#fde047';
        ctx.beginPath();
        ctx.arc(fx, y + 4, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.kind === 'mushroom_cap') {
      const mGrad = ctx.createLinearGradient(0, y, 0, y + p.h);
      mGrad.addColorStop(0, '#f472b6');
      mGrad.addColorStop(0.55, '#db2777');
      mGrad.addColorStop(1, '#831843');
      ctx.fillStyle = mGrad;
      ctx.fillRect(x, y, p.w, p.h);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x, y, p.w, 4);
      for (let sx = x + 22; sx < x + p.w - 18; sx += 38) {
        ctx.fillStyle = 'rgba(254, 249, 195, 0.85)';
        ctx.beginPath();
        ctx.arc(sx, y + p.h * 0.52, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.kind === 'snow_cabin') {
      const cGrad = ctx.createLinearGradient(0, y, 0, y + 160);
      cGrad.addColorStop(0, '#78350f');
      cGrad.addColorStop(0.28, '#451a03');
      cGrad.addColorStop(1, '#1c1917');
      ctx.fillStyle = cGrad;
      ctx.fillRect(x, y, p.w, p.h);
      // Thick snowcap along chalet roof
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x, y, p.w, 12);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(x, y + 9, p.w, 4);
      // Twinkling warm Christmas string lights under roof eaves
      for (let lx = x + 16; lx < x + p.w - 12; lx += 28) {
        const phase = Math.floor(lx / 28) % 3;
        ctx.fillStyle = phase === 0 ? '#ef4444' : phase === 1 ? '#facc15' : '#22c55e';
        ctx.beginPath();
        ctx.arc(lx, y + 18, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.kind === 'candy_cane') {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x, y, p.w, p.h);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, p.w, p.h);
      ctx.clip();
      ctx.fillStyle = '#dc2626';
      for (let sx = x - 20; sx < x + p.w + 20; sx += 26) {
        ctx.beginPath();
        ctx.moveTo(sx, y);
        ctx.lineTo(sx + 13, y);
        ctx.lineTo(sx + 2, y + p.h);
        ctx.lineTo(sx - 11, y + p.h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle = 'rgba(250, 204, 21, 0.7)';
      ctx.fillRect(x, y, p.w, 3);
    } else if (p.kind === 'alien_rock') {
      const aGrad = ctx.createLinearGradient(0, y, 0, y + 160);
      aGrad.addColorStop(0, '#581c87');
      aGrad.addColorStop(0.28, '#2e1065');
      aGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = aGrad;
      ctx.fillRect(x, y, p.w, p.h);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(x, y, p.w, 6);
      ctx.fillStyle = '#a3e635';
      for (let cx = x + 18; cx < x + p.w - 14; cx += 42) {
        ctx.beginPath();
        ctx.ellipse(cx, y + 26, 9, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.kind === 'alien_pad') {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x, y, p.w, p.h);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(x, y, p.w, 6);
      ctx.fillStyle = '#a855f7';
      for (let gx = x + 12; gx < x + p.w - 12; gx += 28) {
        ctx.fillRect(gx, y + 10, 14, Math.min(6, Math.max(0, p.h - 12)));
      }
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
    } else if (h.kind === 'lava') {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(h.x, h.y + 3, h.w, h.h - 3);
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(h.x, h.y + 3, h.w, 5);
      ctx.fillStyle = '#fef08a';
      for (let bx = h.x + 10; bx < h.x + h.w - 8; bx += 16) {
        const by = h.y + 2 + Math.sin(time * 6 + bx) * 3;
        ctx.beginPath();
        ctx.arc(bx, by, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (h.kind === 'jellyfish') {
      const count = Math.max(2, Math.floor(h.w / 24));
      const sw = h.w / count;
      for (let i = 0; i < count; i++) {
        const jx = h.x + i * sw + sw * 0.5;
        const bob = Math.sin(time * 5 + i + (h.pulseOffset ?? 0)) * 3;
        const jy = h.y - 2 + bob;
        ctx.fillStyle = '#e879f9';
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(jx, jy + 8, 9, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(jx - 4, jy + 8);
        ctx.lineTo(jx - 5, jy + 18);
        ctx.moveTo(jx, jy + 8);
        ctx.lineTo(jx + 1, jy + 19);
        ctx.moveTo(jx + 4, jy + 8);
        ctx.lineTo(jx + 5, jy + 18);
        ctx.stroke();
      }
    } else if (h.kind === 'lightning_arc') {
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(h.x, h.y + 8, h.w, h.h - 8);
      const pulse = 0.65 + 0.35 * Math.sin(time * 20 + (h.pulseOffset ?? 0));
      ctx.strokeStyle = `rgba(250, 204, 21, ${pulse})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let sx = h.x; sx <= h.x + h.w; sx += 9) {
        const sy = h.y + 3 + (Math.sin(sx * 0.8 + time * 30) > 0 ? -7 : 5);
        if (sx === h.x) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    } else if (h.kind === 'bramble') {
      ctx.fillStyle = '#065f46';
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 2;
      const spikes = Math.max(3, Math.floor(h.w / 14));
      const sw = h.w / spikes;
      for (let i = 0; i < spikes; i++) {
        ctx.beginPath();
        ctx.moveTo(h.x + i * sw, h.y + h.h);
        ctx.lineTo(h.x + i * sw + sw * 0.5, h.y - 6);
        ctx.lineTo(h.x + (i + 1) * sw, h.y + h.h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (h.kind === 'ice_present') {
      // Spiky frosted holly-ice trap strip with red berries
      ctx.fillStyle = '#15803d';
      ctx.strokeStyle = '#e0f2fe';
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
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(h.x + i * sw + sw * 0.5, h.y + h.h - 4, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#15803d';
      }
    } else if (h.kind === 'plasma_pool') {
      // Bubbling neon green & violet extraterrestrial plasma pool
      ctx.fillStyle = '#581c87';
      ctx.fillRect(h.x, h.y + 4, h.w, h.h - 4);
      ctx.fillStyle = '#a3e635';
      ctx.fillRect(h.x, h.y + 4, h.w, 5);
      for (let px = h.x + 10; px < h.x + h.w - 8; px += 16) {
        const py = h.y + 3 + Math.sin(time * 5 + px) * 3;
        ctx.fillStyle = (Math.floor(px / 16) % 2 === 0) ? '#22d3ee' : '#a3e635';
        ctx.beginPath();
        ctx.arc(px, py, 4.2, 0, Math.PI * 2);
        ctx.fill();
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
        : biome === 'jurassic'
        ? 'rgba(249, 115, 22, 0.38)'
        : biome === 'aquatic'
        ? 'rgba(34, 211, 238, 0.38)'
        : biome === 'volcano'
        ? 'rgba(249, 115, 22, 0.42)'
        : biome === 'cloud'
        ? 'rgba(250, 204, 21, 0.4)'
        : biome === 'forest'
        ? 'rgba(244, 114, 182, 0.38)'
        : biome === 'christmas'
        ? 'rgba(250, 204, 21, 0.42)'
        : biome === 'alien'
        ? 'rgba(163, 230, 53, 0.42)'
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
        : biome === 'jurassic'
        ? '#f97316'
        : biome === 'aquatic'
        ? '#22d3ee'
        : biome === 'volcano'
        ? '#ef4444'
        : biome === 'cloud'
        ? '#facc15'
        : biome === 'forest'
        ? '#f472b6'
        : biome === 'christmas'
        ? '#ef4444'
        : biome === 'alien'
        ? '#a3e635'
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
    ctx.fillStyle =
      biome === 'city' ||
      biome === 'desert' ||
      biome === 'jurassic' ||
      biome === 'volcano' ||
      biome === 'cloud' ||
      biome === 'christmas'
        ? '#fde68a'
        : biome === 'aquatic'
        ? '#a5f3fc'
        : biome === 'forest'
        ? '#fbcfe8'
        : biome === 'alien'
        ? '#bef264'
        : '#a7f3d0';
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
        : biome === 'volcano'
        ? 'rgba(249, 115, 22, 0.55)'
        : biome === 'cloud'
        ? 'rgba(250, 204, 21, 0.6)'
        : biome === 'forest'
        ? 'rgba(244, 114, 182, 0.6)'
        : biome === 'christmas'
        ? 'rgba(250, 204, 21, 0.68)'
        : biome === 'alien'
        ? 'rgba(34, 211, 238, 0.65)'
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
      : biome === 'jurassic'
      ? '#fb923c'
      : biome === 'aquatic'
      ? '#22d3ee'
      : biome === 'volcano'
      ? '#f97316'
      : biome === 'cloud'
      ? '#facc15'
      : biome === 'forest'
      ? '#f472b6'
      : biome === 'christmas'
      ? '#ef4444'
      : biome === 'alien'
      ? '#a3e635'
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
    } else if (p.mountId === 'trex') {
      // Spider-T-Rex mount wearing a red & blue Spider-Man costume!
      const moving = Math.abs(p.vx) > 25 && p.grounded;
      const stride = moving ? Math.sin(time * 16) * 7 : 0;
      const tailWag = Math.sin(time * 7) * 4;
      const bob = moving ? Math.abs(Math.cos(time * 16)) * 2.5 : Math.sin(time * 4) * 1.2;
      const inkM = '#070b12';

      ctx.save();
      ctx.translate(0, -bob);

      // Striped red & blue T-Rex tail
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = inkM;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-18, -19);
      ctx.lineTo(-48, -14 + tailWag);
      ctx.lineTo(-22, -7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath();
      ctx.moveTo(-29, -17 + tailWag * 0.4);
      ctx.lineTo(-37, -15.5 + tailWag * 0.6);
      ctx.lineTo(-34, -10 + tailWag * 0.4);
      ctx.lineTo(-27, -10.5 + tailWag * 0.2);
      ctx.closePath();
      ctx.fill();

      // Back heavy leg (blue suit + red boot)
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath();
      ctx.roundRect(-14 - stride, -15, 11, 15, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-13 - stride, -5, 12, 5);

      // Chunky T-Rex body (red Spider-Man torso with blue belly)
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.ellipse(-2, -19, 21, 13, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath();
      ctx.ellipse(2, -13, 14, 7, 0, 0, Math.PI);
      ctx.fill();
      // Subtle web-grid lines across torso
      ctx.strokeStyle = 'rgba(7,11,18,0.32)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-14, -22);
      ctx.lineTo(14, -22);
      ctx.moveTo(-4, -31);
      ctx.lineTo(-2, -12);
      ctx.stroke();

      // Tiny Spider emblem on T-Rex flank
      ctx.fillStyle = '#070b12';
      ctx.beginPath();
      ctx.ellipse(4, -20, 3.2, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Front heavy leg (blue suit + red boot)
      ctx.fillStyle = '#1e3a8a';
      ctx.strokeStyle = inkM;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(-4 + stride, -15, 11, 15, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-3 + stride, -5, 12, 5);

      // Tiny cute red-gloved T-Rex arm
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(14, -19);
      ctx.lineTo(22, -14);
      ctx.stroke();

      // T-Rex head wearing full Spider-Man mask!
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = inkM;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(10, -39, 26, 17, 6);
      ctx.fill();
      ctx.stroke();

      // Lower jaw with crisp white teeth
      const jawOpen = Math.abs(p.vx) > 200 ? 4.5 : 1.8;
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.roundRect(12, -23 + jawOpen, 22, 8, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(19, -22);
      ctx.lineTo(21.5, -18);
      ctx.lineTo(24, -22);
      ctx.moveTo(26, -22);
      ctx.lineTo(28.5, -18);
      ctx.lineTo(31, -22);
      ctx.fill();

      // Mask web lines
      ctx.strokeStyle = 'rgba(7,11,18,0.38)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(22, -39);
      ctx.lineTo(22, -22);
      ctx.moveTo(10, -31);
      ctx.lineTo(36, -31);
      ctx.stroke();

      // Expressive white Spider-Man eye on T-Rex head
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = inkM;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(19, -32);
      ctx.quadraticCurveTo(26, -38, 31, -33);
      ctx.quadraticCurveTo(26, -27, 19, -30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
      // Lift Spider-Man so he sits triumphantly on the Spider-T-Rex's back
      ctx.translate(-6, -24 - bob);
    } else if (p.mountId === 'shark') {
      // Spider-Shark mount wearing red & blue Spider-Man suit!
      const bob = Math.sin(time * 6.5) * 2.5;
      const tailWag = Math.sin(time * 12) * 6;
      const inkS = '#070b12';
      ctx.save();
      ctx.translate(0, -bob);

      // Forked Spider-Man shark tail fin
      ctx.fillStyle = '#1e3a8a';
      ctx.strokeStyle = inkS;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-26, -16);
      ctx.lineTo(-48, -28 + tailWag);
      ctx.lineTo(-40, -14 + tailWag * 0.6);
      ctx.lineTo(-50, -2 + tailWag);
      ctx.lineTo(-24, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sleek dorsal fin (crimson Spider-Man fin)
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(-8, -26);
      ctx.lineTo(-18, -42);
      ctx.lineTo(4, -27);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Main shark body (red Spider-Man upper half, blue lower belly)
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.ellipse(2, -16, 33, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath();
      ctx.ellipse(2, -10, 26, 7.5, 0, 0, Math.PI);
      ctx.fill();

      // Side pectoral fin
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath();
      ctx.moveTo(4, -12);
      ctx.lineTo(-8, -2);
      ctx.lineTo(14, -9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Web lines across snout/head
      ctx.strokeStyle = 'rgba(7,11,18,0.34)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(14, -29);
      ctx.lineTo(14, -4);
      ctx.moveTo(2, -19);
      ctx.lineTo(35, -19);
      ctx.stroke();

      // Black spider emblem on flank
      ctx.fillStyle = '#070b12';
      ctx.beginPath();
      ctx.ellipse(-2, -17, 3.2, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // White grinning shark teeth
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(16, -12);
      ctx.lineTo(19, -7);
      ctx.lineTo(22, -12);
      ctx.moveTo(22, -12);
      ctx.lineTo(25, -7);
      ctx.lineTo(28, -12);
      ctx.fill();

      // Sharp angled white Spider-Man eye
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = inkS;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(14, -21);
      ctx.quadraticCurveTo(22, -27, 29, -22);
      ctx.quadraticCurveTo(22, -16, 14, -19);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
      // Lift Spider-Man so he rides right behind the dorsal fin
      ctx.translate(-2, -21 - bob);
    } else if (p.mountId === 'dragon') {
      // Legendary Spider-Dragon mount wearing crimson/gold Spider-Man armor!
      const bob = Math.sin(time * 7) * 3;
      const wingFlap = Math.sin(time * 13) * 14;
      const tailWag = Math.sin(time * 8) * 5;
      const inkD = '#070b12';
      ctx.save();
      ctx.translate(0, -bob);

      // Flame breath puff when moving fast
      if (Math.abs(p.vx) > 120) {
        const flameLen = 14 + Math.sin(time * 48) * 7;
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(34, -22);
        ctx.lineTo(34 + flameLen, -17);
        ctx.lineTo(34, -12);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(34, -20);
        ctx.lineTo(34 + flameLen * 0.55, -17);
        ctx.lineTo(34, -14);
        ctx.closePath();
        ctx.fill();
      }

      // Back dragon wing
      ctx.fillStyle = '#7f1d1d';
      ctx.strokeStyle = inkD;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-6, -24);
      ctx.lineTo(-34, -54 + wingFlap);
      ctx.lineTo(-10, -40 + wingFlap * 0.5);
      ctx.lineTo(4, -26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Long spiked dragon tail
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.moveTo(-22, -16);
      ctx.lineTo(-54, -8 + tailWag);
      ctx.lineTo(-22, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Golden spade tip
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(-54, -8 + tailWag);
      ctx.lineTo(-62, -14 + tailWag);
      ctx.lineTo(-60, -2 + tailWag);
      ctx.closePath();
      ctx.fill();

      // Armored dragon body
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.ellipse(2, -16, 26, 13, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Dark indigo armored belly
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.ellipse(2, -9, 19, 6, 0, 0, Math.PI);
      ctx.fill();

      // Front dragon wing (membraned with golden web struts)
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = inkD;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-8, -22);
      ctx.lineTo(-26, -58 + wingFlap * 1.1);
      ctx.lineTo(-4, -44 + wingFlap * 0.6);
      ctx.lineTo(8, -50 + wingFlap * 0.8);
      ctx.lineTo(4, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Golden horn + neck + Spider-Man-masked dragon head
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(18, -32);
      ctx.lineTo(8, -46);
      ctx.lineTo(24, -36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.roundRect(14, -34, 24, 17, 6);
      ctx.fill();
      ctx.stroke();
      // Sharp white Spider-Man eye
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = inkD;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(20, -27);
      ctx.quadraticCurveTo(28, -33, 35, -28);
      ctx.quadraticCurveTo(28, -22, 20, -25);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
      // Lift Spider-Man onto the dragon's saddle
      ctx.translate(-2, -23 - bob);
    } else if (p.mountId === 'lightning_sheep') {
      // Mount 6: Mouton Éclair (Electric Storm Sheep)
      const inkS = '#070b12';
      const bob = Math.sin(time * 10) * 2.5;
      const step = Math.sin(time * 16) * 5;
      ctx.save();
      ctx.translate(0, bob);

      // Electric cyan-gold aura behind sheep
      const sglow = ctx.createRadialGradient(0, -14, 6, 0, -14, 46);
      sglow.addColorStop(0, 'rgba(56, 189, 248, 0.52)');
      sglow.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = sglow;
      ctx.beginPath();
      ctx.arc(0, -14, 46, 0, Math.PI * 2);
      ctx.fill();

      // Crackling lightning bolts arcing off fleece
      ctx.strokeStyle = Math.sin(time * 24) > 0 ? '#facc15' : '#38bdf8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-26, -12);
      ctx.lineTo(-36, -20);
      ctx.lineTo(-28, -28);
      ctx.moveTo(-6, -30);
      ctx.lineTo(-2, -42);
      ctx.lineTo(8, -32);
      ctx.stroke();

      // Bouncing legs with golden hooves
      ctx.strokeStyle = inkS;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-14, -4);
      ctx.lineTo(-14 - step, 10);
      ctx.moveTo(10, -4);
      ctx.lineTo(10 + step, 10);
      ctx.stroke();
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // Fluffy electric white wool cloud body
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(-18, -14, 13, 0, Math.PI * 2);
      ctx.arc(-4, -20, 16, 0, Math.PI * 2);
      ctx.arc(10, -15, 13, 0, Math.PI * 2);
      ctx.arc(0, -8, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Sheep head (storm blue face with curled golden ram horn & Spider-eye)
      ctx.fillStyle = '#0369a1';
      ctx.strokeStyle = inkS;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(24, -18, 12, 10, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Curled golden lightning horn
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(17, -26, 7, Math.PI * 0.2, Math.PI * 1.65);
      ctx.stroke();

      // Glowing white-cyan eye
      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = inkS;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(28, -19, 4, 3, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
      // Lift Spider-Man onto the fluffy electric fleece
      ctx.translate(-2, -19 - bob);
    } else if (p.mountId === 'falcon') {
      // Mount 7: Faucon Royal
      const inkF = '#070b12';
      const bob = Math.sin(time * 9) * 3;
      const flap = Math.sin(time * 14) * 14;
      ctx.save();
      ctx.translate(0, bob);

      // Golden sky aura
      const fglow = ctx.createRadialGradient(0, -14, 6, 0, -14, 48);
      fglow.addColorStop(0, 'rgba(251, 191, 36, 0.48)');
      fglow.addColorStop(1, 'rgba(146, 64, 14, 0)');
      ctx.fillStyle = fglow;
      ctx.beginPath();
      ctx.arc(0, -14, 48, 0, Math.PI * 2);
      ctx.fill();

      // Sweeping feathered back wing
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = inkF;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-4, -18);
      ctx.quadraticCurveTo(-24, -44 - flap, -42, -26 - flap * 0.6);
      ctx.quadraticCurveTo(-24, -10, -4, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tail feathers
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.moveTo(-16, -8);
      ctx.lineTo(-42, -2);
      ctx.lineTo(-38, 8);
      ctx.lineTo(-14, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Streamlined falcon body & cream chest
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.ellipse(2, -10, 24, 13, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.ellipse(10, -5, 14, 7, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // Head & hooked golden beak
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.ellipse(24, -20, 11, 9.5, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(33, -22);
      ctx.lineTo(44, -18);
      ctx.lineTo(35, -13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Fierce amber eye
      ctx.fillStyle = '#070b12';
      ctx.beginPath();
      ctx.arc(27, -21, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(27.8, -21.8, 1.1, 0, Math.PI * 2);
      ctx.fill();

      // Front wing
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.moveTo(-2, -12);
      ctx.quadraticCurveTo(-18, -32 + flap, -34, -14 + flap * 0.6);
      ctx.quadraticCurveTo(-14, -2, 6, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
      ctx.translate(-2, -20 - bob);
    } else if (p.mountId === 'unicorn') {
      // Mount 8: Licorne Enchantée
      const inkU = '#070b12';
      const bob = Math.sin(time * 9) * 3;
      const gallop = Math.sin(time * 16) * 7;
      ctx.save();
      ctx.translate(0, bob);

      // Rainbow fairy aura
      const uglow = ctx.createRadialGradient(0, -16, 6, 0, -16, 54);
      uglow.addColorStop(0, 'rgba(244, 114, 182, 0.45)');
      uglow.addColorStop(0.55, 'rgba(192, 132, 252, 0.25)');
      uglow.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = uglow;
      ctx.beginPath();
      ctx.arc(0, -16, 54, 0, Math.PI * 2);
      ctx.fill();

      // Flowing pastel rainbow tail
      const tailGrad = ctx.createLinearGradient(-18, -14, -46, -2);
      tailGrad.addColorStop(0, '#f472b6');
      tailGrad.addColorStop(0.5, '#c084fc');
      tailGrad.addColorStop(1, '#38bdf8');
      ctx.strokeStyle = tailGrad;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-18, -14);
      ctx.quadraticCurveTo(-34, -20 + Math.sin(time * 10) * 6, -44, -2);
      ctx.stroke();

      // Galloping legs with golden hooves
      ctx.strokeStyle = inkU;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-14, -4);
      ctx.lineTo(-18 - gallop, 10);
      ctx.moveTo(10, -4);
      ctx.lineTo(14 + gallop, 10);
      ctx.stroke();
      ctx.strokeStyle = '#fdf4ff';
      ctx.lineWidth = 3.8;
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(-18 - gallop, 11, 3.2, 0, Math.PI * 2);
      ctx.arc(14 + gallop, 11, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Pearlescent body & arched neck
      ctx.fillStyle = '#fdf4ff';
      ctx.strokeStyle = inkU;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(-2, -13, 23, 12.5, -0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(12, -18);
      ctx.lineTo(22, -32);
      ctx.lineTo(30, -24);
      ctx.lineTo(20, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pastel rainbow mane
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(18, -32);
      ctx.quadraticCurveTo(8, -26, 6, -15);
      ctx.stroke();
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(16, -29);
      ctx.quadraticCurveTo(6, -24, 4, -14);
      ctx.stroke();

      // Unicorn head & golden spiral horn
      ctx.fillStyle = '#fdf4ff';
      ctx.strokeStyle = inkU;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(27, -27, 11, 7.5, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(27, -33);
      ctx.lineTo(42, -46);
      ctx.lineTo(32, -30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sparkling eye
      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.arc(29, -28, 2.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      ctx.translate(-2, -22 - bob);
    } else if (p.mountId === 'rocket') {
      // Mount 9: Fusée Araignée (Retro-futuristic Space Rocket)
      const inkR = '#070b12';
      const bob = Math.sin(time * 11) * 2.5;
      const flame = 18 + Math.sin(time * 32) * 7;
      ctx.save();
      ctx.translate(0, bob);

      // Roaring plasma exhaust flame
      const fglow = ctx.createRadialGradient(-34, -10, 4, -38, -10, flame + 14);
      fglow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
      fglow.addColorStop(0.5, 'rgba(249, 115, 22, 0.72)');
      fglow.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = fglow;
      ctx.beginPath();
      ctx.arc(-38, -10, flame + 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(-26, -18);
      ctx.lineTo(-26 - flame - 14, -10);
      ctx.lineTo(-26, -2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(-26, -14);
      ctx.lineTo(-26 - flame - 2, -10);
      ctx.lineTo(-26, -6);
      ctx.closePath();
      ctx.fill();

      // Rear crimson stabilizer fins
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = inkR;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-14, -20);
      ctx.lineTo(-32, -32);
      ctx.lineTo(-26, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(-32, 12);
      ctx.lineTo(-26, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Silver-white cylindrical rocket fuselage
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.ellipse(2, -10, 30, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Red nose cone
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(22, -20);
      ctx.quadraticCurveTo(48, -10, 22, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing cyan cockpit porthole
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(8, -11, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(6.5, -12.5, 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      ctx.translate(-4, -20 - bob);
    }

    const running = p.grounded && Math.abs(p.vx) > 25 && p.mountId === 'none' && !p.crouching;
    const swinging = Boolean(p.swingAnchor);
    const attacking = p.attackTimer > 0;
    const cycle = p.animTime * 15;

    if (p.crouching) {
      // Compact low crouch keeping Spider-Man's feet firmly on the ground
      ctx.scale(1.16, 0.64);
    }

    let bodyTilt = 0;
    if (swinging) bodyTilt = 0.35;
    else if (p.crouching) bodyTilt = 0.28;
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

    // Aquaman golden trident & aquatic halo behind Spider-Man
    if (suit.id === 'aquaman') {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-14, -18);
      ctx.lineTo(-14, -64);
      ctx.moveTo(-21, -55);
      ctx.lineTo(-21, -63);
      ctx.moveTo(-7, -55);
      ctx.lineTo(-7, -63);
      ctx.moveTo(-21, -55);
      ctx.lineTo(-7, -55);
      ctx.stroke();
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, -34, 24 + Math.sin(time * 7) * 2, time * 1.8, time * 1.8 + Math.PI * 1.35);
      ctx.stroke();
    }

    // Spider-Man Zeus lightning crown & golden Olympus aura bolts
    if (suit.id === 'zeus') {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-16, -24);
      ctx.lineTo(-22, -40);
      ctx.lineTo(-14, -46);
      ctx.lineTo(-20, -64);
      ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -35, 26 + Math.sin(time * 9) * 2.5, time * 2.4, time * 2.4 + Math.PI * 1.4);
      ctx.stroke();
      if (Math.sin(time * 26) > -0.25) {
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(14, -48);
        ctx.lineTo(22, -40);
        ctx.lineTo(15, -30);
        ctx.stroke();
      }
    }

    // Spider-Man Père Noël swirling snowflakes aura (legacy owners)
    if (suit.id === 'santa') {
      ctx.fillStyle = '#f8fafc';
      for (let i = 0; i < 6; i++) {
        const ang = time * 2.1 + (i * Math.PI * 2) / 6;
        const fx = Math.cos(ang) * (24 + Math.sin(time * 4 + i) * 3);
        const fy = -34 + Math.sin(ang) * 20;
        ctx.beginPath();
        ctx.arc(fx, fy, i % 2 === 0 ? 2.6 : 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Spider-Man 2027 New Year holographic gold & cyan firework aura
    if (suit.id === 'spider2027') {
      ctx.save();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(0, -34, 28, time * 1.4, time * 1.4 + Math.PI * 1.55);
      ctx.stroke();
      ctx.setLineDash([]);
      for (let i = 0; i < 8; i++) {
        const ang = time * 2.5 + (i * Math.PI * 2) / 8;
        const rad = 25 + Math.sin(time * 5 + i * 1.3) * 4;
        const sx = Math.cos(ang) * rad;
        const sy = -34 + Math.sin(ang) * (rad * 0.78);
        ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#22d3ee';
        ctx.beginPath();
        ctx.arc(sx, sy, i % 2 === 0 ? 2.4 : 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Equipped Backpack rendered right behind Spider-Man's torso!
    if (p.backpackId !== 'none') {
      ctx.save();
      if (p.backpackId === 'docock') {
        // 4 articulated mechanical Dr Octopus tentacle arms emerging from the pack!
        for (let i = 0; i < 4; i++) {
          const side = i < 2 ? -1 : 1;
          const up = i % 2 === 0 ? -1 : 1;
          const sway = Math.sin(time * 6 + i * 1.7) * 5;
          const tx = side * (22 + (i % 2) * 6);
          const ty = -30 + up * (16 + (i < 2 ? 4 : 0)) + sway;
          ctx.strokeStyle = ink;
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(-11, -30 + up * 4);
          ctx.quadraticCurveTo(side * 12, ty - 8, tx, ty);
          ctx.stroke();
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 3.6;
          ctx.stroke();
          // Golden claw tip
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(tx, ty, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (p.backpackId === 'venom') {
        // Wriggling black symbiote tendrils from Venom backpack
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 4;
        for (let i = 0; i < 3; i++) {
          const sway = Math.sin(time * 9 + i * 1.8) * 6;
          ctx.beginPath();
          ctx.moveTo(-14, -36 + i * 7);
          ctx.quadraticCurveTo(-24, -40 + i * 9 + sway, -30, -32 + i * 10);
          ctx.stroke();
        }
      } else if (p.backpackId === 'gwen') {
        // Soft neon-magenta Spider-Gwen aura behind pack
        const gGlow = ctx.createRadialGradient(-14, -30, 2, -14, -30, 20);
        gGlow.addColorStop(0, 'rgba(244, 114, 182, 0.55)');
        gGlow.addColorStop(1, 'rgba(244, 114, 182, 0)');
        ctx.fillStyle = gGlow;
        ctx.beginPath();
        ctx.arc(-14, -30, 20, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.backpackId === 'zeus') {
        // Electric Zeus backpack halo & crackling lightning bolt
        const zGlow = ctx.createRadialGradient(-14, -30, 2, -14, -30, 22);
        zGlow.addColorStop(0, 'rgba(250, 204, 21, 0.65)');
        zGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = zGlow;
        ctx.beginPath();
        ctx.arc(-14, -30, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-21, -38);
        ctx.lineTo(-27, -30);
        ctx.lineTo(-21, -24);
        ctx.stroke();
      } else if (p.backpackId === 'flower') {
        // Blooming Sac Fleur pink-gold pollen aura & petals
        const flGlow = ctx.createRadialGradient(-14, -30, 2, -14, -30, 23);
        flGlow.addColorStop(0, 'rgba(244, 114, 182, 0.65)');
        flGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = flGlow;
        ctx.beginPath();
        ctx.arc(-14, -30, 23, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.ellipse(-22, -26, 6, 3, -0.5, 0, Math.PI * 2);
        ctx.ellipse(-21, -36, 6, 3, 0.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.backpackId === 'pack2027') {
        // Futuristic Sac 2027 with cyan/gold glow & orbiting sparkle thruster
        const pglow = ctx.createRadialGradient(-14, -30, 2, -14, -30, 24);
        pglow.addColorStop(0, 'rgba(34, 211, 238, 0.58)');
        pglow.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = pglow;
        ctx.beginPath();
        ctx.arc(-14, -30, 24, 0, Math.PI * 2);
        ctx.fill();
        // Twin gold micro-boosters at bottom corners
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(-18, -19, 2.4 + Math.sin(time * 14) * 0.6, 0, Math.PI * 2);
        ctx.arc(-11, -19, 2.4 + Math.cos(time * 14) * 0.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.backpackId === 'alien_pack') {
        // Bioluminescent Alien bio-pod backpack with glowing lime aura & mini tentacles
        const aglow = ctx.createRadialGradient(-14, -30, 2, -14, -30, 25);
        aglow.addColorStop(0, 'rgba(74, 222, 128, 0.62)');
        aglow.addColorStop(1, 'rgba(88, 28, 135, 0)');
        ctx.fillStyle = aglow;
        ctx.beginPath();
        ctx.arc(-14, -30, 25, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#a3e635';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-19, -36);
        ctx.quadraticCurveTo(-28, -44 + Math.sin(time * 8) * 3, -31, -38);
        ctx.moveTo(-20, -26);
        ctx.quadraticCurveTo(-29, -22 + Math.cos(time * 8) * 3, -31, -28);
        ctx.stroke();
      }

      const bpFill =
        p.backpackId === 'normal'
          ? '#3b82f6'
          : p.backpackId === 'spiderman'
          ? '#dc2626'
          : p.backpackId === 'venom'
          ? '#090d16'
          : p.backpackId === 'docock'
          ? '#475569'
          : p.backpackId === 'zeus'
          ? '#f8fafc'
          : p.backpackId === 'flower'
          ? '#f472b6'
          : p.backpackId === 'pack2027'
          ? '#0f172a'
          : p.backpackId === 'alien_pack'
          ? '#581c87'
          : '#f8fafc';
      const bpStroke =
        p.backpackId === 'gwen'
          ? '#f472b6'
          : p.backpackId === 'venom'
          ? '#a855f7'
          : p.backpackId === 'docock'
          ? '#facc15'
          : p.backpackId === 'zeus'
          ? '#facc15'
          : p.backpackId === 'flower'
          ? '#065f46'
          : p.backpackId === 'pack2027'
          ? '#facc15'
          : p.backpackId === 'alien_pack'
          ? '#a3e635'
          : ink;
      ctx.fillStyle = bpFill;
      ctx.strokeStyle = bpStroke;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-21, -39, 13, 19, 4);
      ctx.fill();
      ctx.stroke();
      // Accent front zip pocket / emblem stripe
      ctx.fillStyle =
        p.backpackId === 'normal'
          ? '#fbbf24'
          : p.backpackId === 'spiderman'
          ? '#1d4ed8'
          : p.backpackId === 'venom'
          ? '#f8fafc'
          : p.backpackId === 'docock'
          ? '#facc15'
          : p.backpackId === 'zeus'
          ? '#0284c7'
          : p.backpackId === 'flower'
          ? '#fde047'
          : p.backpackId === 'pack2027'
          ? '#22d3ee'
          : p.backpackId === 'alien_pack'
          ? '#a3e635'
          : '#0f172a';
      ctx.fillRect(-19, -29, 9, 5);
      ctx.restore();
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
      suit.id === 'omega' ||
      suit.id === 'aquaman' ||
      suit.id === 'zeus'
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

    // Spider-Man Père Noël white fur trim & black/gold Santa belt (legacy owners)
    if (suit.id === 'santa') {
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-11, -21, 22, 5.5, 3);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-10.5, -41.5, 21, 5, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-10, -26.5, 20, 4.5);
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.2;
      ctx.fillRect(-3.6, -27.2, 7.2, 5.9);
      ctx.strokeRect(-3.6, -27.2, 7.2, 5.9);
    }

    // Spider-Man 2027 gold champagne cyber chest lines & cyan core
    if (suit.id === 'spider2027') {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-9, -38);
      ctx.lineTo(-4, -30);
      ctx.lineTo(-9, -22);
      ctx.moveTo(9, -38);
      ctx.lineTo(4, -30);
      ctx.lineTo(9, -22);
      ctx.stroke();
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(0, -30, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Front arm
    ctx.strokeStyle = ink;
    ctx.lineWidth = 9;
    ctx.beginPath();
    if (swinging) {
      ctx.moveTo(6, -34);
      ctx.lineTo(14, -52);
    } else if (p.aimUpTimer > 0) {
      // Shooting web straight up into the air!
      ctx.moveTo(6, -34);
      ctx.lineTo(8, -58);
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
      suit.id === 'omega' ||
      suit.id === 'aquaman' ||
      suit.id === 'zeus' ||
      suit.id === 'spider2027' ||
      suit.id === 'astronaut'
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

    // Iconic swaying Santa hat with fluffy white trim & bouncing pom-pom (legacy owners)
    if (suit.id === 'santa') {
      const sway = Math.sin(time * 8 + (running ? 1.5 : 0)) * 2.5 - (p.vx * 0.008) * p.facing;
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-11, -55);
      ctx.quadraticCurveTo(-2, -73, -15 + sway, -68);
      ctx.quadraticCurveTo(-8 + sway * 0.6, -63, 12, -55);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.roundRect(-12.5, -59.5, 26, 6.2, 3.2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-16 + sway, -67, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Holographic floating "2027" crest above mask for Spider-Man 2027
    if (suit.id === 'spider2027') {
      const floatY = Math.sin(time * 4.2) * 1.8;
      ctx.save();
      ctx.translate(1, -67 + floatY);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-14, -6.5, 28, 12, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#22d3ee';
      ctx.font = 'bold 8.5px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.scale(p.facing, 1);
      ctx.fillText('2027', 0, 0);
      ctx.restore();
    }

    // Space helmet outer dome & golden reflective visor for Spider-Man Astronaute
    if (suit.id === 'astronaut') {
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.fillStyle = 'rgba(186, 230, 253, 0.2)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(1, -48, 14.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Curved reflective golden-amber helmet visor
      ctx.fillStyle = 'rgba(253, 224, 71, 0.45)';
      ctx.beginPath();
      ctx.ellipse(5, -49, 6.2, 5.2, 0.15, 0, Math.PI * 2);
      ctx.fill();
      // Orange space collar ring
      ctx.fillStyle = '#f97316';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-10, -37.5, 22, 4.5, 2);
      ctx.fill();
      ctx.stroke();
      // Tiny orbiting stars
      for (let i = 0; i < 3; i++) {
        const ang = time * 2.4 + (i * Math.PI * 2) / 3;
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * 24, -42 + Math.sin(ang) * 14, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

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
          : biome === 'jurassic'
          ? '#b91c1c'
          : biome === 'aquatic'
          ? '#0891b2'
          : biome === 'volcano'
          ? '#c2410c'
          : biome === 'cloud'
          ? '#0284c7'
          : biome === 'forest'
          ? '#059669'
          : biome === 'christmas'
          ? '#b91c1c'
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
      // Jungle bio-hunter, Frost prowler, Desert scorpion-drone, Abyssal, Volcanic, Storm, Forest or Christmas stalker
      ctx.fillStyle = flash
        ? '#ffffff'
        : biome === 'snow'
        ? '#0c4a6e'
        : biome === 'desert'
        ? '#78350f'
        : biome === 'jurassic'
        ? '#7f1d1d'
        : biome === 'aquatic'
        ? '#164e63'
        : biome === 'volcano'
        ? '#450a0a'
        : biome === 'cloud'
        ? '#0369a1'
        : biome === 'forest'
        ? '#065f46'
        : biome === 'christmas'
        ? '#991b1b'
        : '#1e1b4b';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-18, -18, 36, 36, 10);
      ctx.fill();
      ctx.stroke();
      // Glowing eyes
      ctx.fillStyle =
        biome === 'snow'
          ? '#7dd3fc'
          : biome === 'desert'
          ? '#fbbf24'
          : biome === 'jurassic'
          ? '#fb923c'
          : biome === 'aquatic'
          ? '#22d3ee'
          : biome === 'volcano'
          ? '#fde047'
          : biome === 'cloud'
          ? '#fef08a'
          : biome === 'forest'
          ? '#f472b6'
          : biome === 'christmas'
          ? '#facc15'
          : '#4ade80';
      ctx.beginPath();
      ctx.moveTo(4, -10);
      ctx.lineTo(14, -6);
      ctx.lineTo(5, -3);
      ctx.closePath();
      ctx.fill();
      // Claws
      ctx.strokeStyle =
        biome === 'snow'
          ? '#e0f2fe'
          : biome === 'desert'
          ? '#fde68a'
          : biome === 'jurassic'
          ? '#fed7aa'
          : biome === 'aquatic'
          ? '#a5f3fc'
          : biome === 'volcano'
          ? '#fb923c'
          : biome === 'cloud'
          ? '#bae6fd'
          : biome === 'forest'
          ? '#fbcfe8'
          : biome === 'christmas'
          ? '#e0f2fe'
          : '#a7f3d0';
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
          : biome === 'jurassic'
          ? '#3f6212'
          : biome === 'aquatic'
          ? '#0f766e'
          : biome === 'volcano'
          ? '#991b1b'
          : biome === 'cloud'
          ? '#1d4ed8'
          : biome === 'forest'
          ? '#047857'
          : biome === 'christmas'
          ? '#15803d'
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
          : biome === 'cloud'
          ? '#facc15'
          : biome === 'forest'
          ? '#f472b6'
          : biome === 'christmas'
          ? '#dc2626'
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
    } else if (b.kind === 'trex') {
      // Le T-Rex (World 5 Jurassic Final Boss)
      const tailWave = Math.sin(time * 5.5) * 8;
      const jawOpen = b.state === 'telegraph' || b.state === 'barrage' ? 12 : Math.abs(Math.sin(time * 4)) * 5;
      const stride = Math.sin(time * 10) * 8;

      // Volcanic heat aura
      const aura = ctx.createRadialGradient(0, 0, 16, 0, 0, 96);
      aura.addColorStop(0, b.phase >= 3 ? 'rgba(239, 68, 68, 0.42)' : 'rgba(249, 115, 22, 0.34)');
      aura.addColorStop(1, 'rgba(185, 28, 28, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 96, 0, Math.PI * 2);
      ctx.fill();

      // Massive ridged tail
      ctx.fillStyle = flash ? '#ffffff' : '#3f6212';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-24, 2);
      ctx.lineTo(-82, 12 + tailWave);
      ctx.lineTo(-22, 26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dorsal armored spines
      ctx.fillStyle = b.phase >= 2 ? '#ef4444' : '#c2410c';
      for (let i = 0; i < 4; i++) {
        const sx = -26 + i * 12;
        const sy = -18 - i * 4;
        ctx.beginPath();
        ctx.moveTo(sx - 6, sy + 10);
        ctx.lineTo(sx, sy - 6);
        ctx.lineTo(sx + 6, sy + 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Back muscular leg
      ctx.fillStyle = flash ? '#ffffff' : '#365314';
      ctx.beginPath();
      ctx.roundRect(-24 - stride, 16, 20, 44, 7);
      ctx.fill();
      ctx.stroke();

      // Towering T-Rex torso
      ctx.fillStyle = flash ? '#ffffff' : '#4d7c0f';
      ctx.beginPath();
      ctx.ellipse(-2, 4, 38, 28, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Armored ochre belly stripes
      ctx.fillStyle = '#a16207';
      ctx.beginPath();
      ctx.ellipse(4, 14, 26, 12, -0.1, 0, Math.PI);
      ctx.fill();

      // Front muscular leg
      ctx.fillStyle = flash ? '#ffffff' : '#4d7c0f';
      ctx.beginPath();
      ctx.roundRect(-2 + stride, 18, 22, 42, 7);
      ctx.fill();
      ctx.stroke();

      // Tiny clawed fore-arm
      ctx.strokeStyle = ink;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(22, 2);
      ctx.lineTo(36, 12);
      ctx.stroke();
      ctx.strokeStyle = '#65a30d';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Colossal T-Rex skull / upper jaw
      ctx.fillStyle = flash ? '#ffffff' : '#4d7c0f';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(10, -48, 56, 30, 10);
      ctx.fill();
      ctx.stroke();

      // Lower roaring jaw
      ctx.fillStyle = flash ? '#ffffff' : '#3f6212';
      ctx.beginPath();
      ctx.roundRect(14, -20 + jawOpen, 48, 14, 6);
      ctx.fill();
      ctx.stroke();

      // Fierce glowing mouth interior during telegraph/barrage
      if (b.state === 'telegraph' || b.state === 'barrage') {
        ctx.fillStyle = '#f97316';
        ctx.fillRect(24, -18, 34, jawOpen + 2);
      }

      // Razor teeth row
      ctx.fillStyle = '#fefce8';
      for (let tx = 24; tx <= 56; tx += 8) {
        ctx.beginPath();
        ctx.moveTo(tx, -19);
        ctx.lineTo(tx + 3.5, -11);
        ctx.lineTo(tx + 7, -19);
        ctx.closePath();
        ctx.fill();
      }

      // Fierce glowing amber/crimson predator eye
      ctx.fillStyle = b.phase >= 3 ? '#ef4444' : '#fde047';
      ctx.beginPath();
      ctx.moveTo(26, -38);
      ctx.lineTo(40, -34);
      ctx.lineTo(31, -28);
      ctx.closePath();
      ctx.fill();
    } else if (b.kind === 'venomshark') {
      // Le Requin Venom (World 6 Aquatic Final Boss)
      const tailWag = Math.sin(time * 9) * 12;
      const jawOpen = b.state === 'telegraph' || b.state === 'barrage' ? 14 : Math.abs(Math.sin(time * 5)) * 5;

      // Symbiote cyan-purple underwater aura
      const aura = ctx.createRadialGradient(0, 0, 18, 0, 0, 104);
      aura.addColorStop(0, b.phase >= 3 ? 'rgba(168, 85, 247, 0.44)' : 'rgba(34, 211, 238, 0.36)');
      aura.addColorStop(1, 'rgba(8, 47, 73, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 104, 0, Math.PI * 2);
      ctx.fill();

      // Whipping symbiote tendrils behind dorsal back
      ctx.strokeStyle = flash ? '#ffffff' : '#0b1020';
      ctx.lineWidth = 7;
      for (let i = 0; i < 4; i++) {
        const off = i * 1.5;
        ctx.beginPath();
        ctx.moveTo(-18, -14 + i * 9);
        ctx.quadraticCurveTo(
          -62,
          -26 + i * 12 + Math.sin(time * 7 + off) * 18,
          -86 + Math.cos(time * 5 + off) * 14,
          -6 + i * 14
        );
        ctx.stroke();
      }
      ctx.strokeStyle = b.phase >= 2 ? '#a855f7' : '#22d3ee';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Forked symbiotic shark tail
      ctx.fillStyle = flash ? '#ffffff' : '#090d16';
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-42, 0);
      ctx.lineTo(-82, -26 + tailWag);
      ctx.lineTo(-68, tailWag * 0.5);
      ctx.lineTo(-84, 28 + tailWag);
      ctx.lineTo(-40, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Massive sharp dorsal fin
      ctx.fillStyle = flash ? '#ffffff' : '#0b1020';
      ctx.strokeStyle = b.phase >= 2 ? '#a855f7' : '#22d3ee';
      ctx.beginPath();
      ctx.moveTo(-16, -24);
      ctx.lineTo(-32, -62);
      ctx.lineTo(14, -26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glossy black muscular shark body
      ctx.fillStyle = flash ? '#ffffff' : '#0b1020';
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(4, 0, 58, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glowing symbiote veins across flank
      ctx.strokeStyle = b.phase >= 2 ? '#c084fc' : '#67e8f9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-24, -8);
      ctx.lineTo(-2, 4);
      ctx.lineTo(14, -10);
      ctx.moveTo(-2, 4);
      ctx.lineTo(-14, 16);
      ctx.stroke();

      // Lower gaping jaw with crimson tongue
      ctx.fillStyle = flash ? '#ffffff' : '#090d16';
      ctx.beginPath();
      ctx.roundRect(14, 6 + jawOpen * 0.6, 46, 15, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.ellipse(38, 10 + jawOpen * 0.4, 16, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Razor jagged white teeth
      ctx.fillStyle = '#f8fafc';
      for (let tx = 20; tx <= 54; tx += 7) {
        ctx.beginPath();
        ctx.moveTo(tx, 6);
        ctx.lineTo(tx + 3, 14);
        ctx.lineTo(tx + 6, 6);
        ctx.closePath();
        ctx.fill();
      }

      // Fierce jagged white Venom eye
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(16, -10);
      ctx.quadraticCurveTo(32, -26, 46, -14);
      ctx.quadraticCurveTo(32, -2, 16, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (b.kind === 'dragon') {
      // Le Dragon de Lave (World 7 Volcano Final Boss - 500 PV)
      const wingFlap = Math.sin(time * 9) * 26;
      const tailWag = Math.sin(time * 6) * 12;
      const jawOpen = b.state === 'telegraph' || b.state === 'barrage' ? 14 : Math.abs(Math.sin(time * 4)) * 5;

      // Blazing magma aura
      const aura = ctx.createRadialGradient(0, 0, 18, 0, 0, 118);
      aura.addColorStop(0, b.phase >= 3 ? 'rgba(250, 204, 21, 0.48)' : 'rgba(249, 115, 22, 0.38)');
      aura.addColorStop(1, 'rgba(127, 29, 29, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 118, 0, Math.PI * 2);
      ctx.fill();

      // Back volcanic wing
      ctx.fillStyle = flash ? '#ffffff' : '#450a0a';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-18, -12);
      ctx.lineTo(-76, -80 + wingFlap);
      ctx.lineTo(-22, -56 + wingFlap * 0.5);
      ctx.lineTo(14, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Spiked sweeping tail with glowing flame blade
      ctx.fillStyle = flash ? '#ffffff' : '#991b1b';
      ctx.beginPath();
      ctx.moveTo(-36, 10);
      ctx.lineTo(-96, 26 + tailWag);
      ctx.lineTo(-34, 30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(-96, 26 + tailWag);
      ctx.lineTo(-116, 12 + tailWag);
      ctx.lineTo(-108, 34 + tailWag);
      ctx.closePath();
      ctx.fill();

      // Massive armored dragon torso
      ctx.fillStyle = flash ? '#ffffff' : '#b91c1c';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(-2, 6, 52, 30, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Molten gold belly plates
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.ellipse(6, 18, 34, 12, -0.06, 0, Math.PI);
      ctx.fill();

      // Front gigantic wing with glowing lava veins
      ctx.fillStyle = flash ? '#ffffff' : '#7f1d1d';
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-14, -8);
      ctx.lineTo(-60, -86 + wingFlap * 1.15);
      ctx.lineTo(-14, -56 + wingFlap * 0.65);
      ctx.lineTo(16, -68 + wingFlap * 0.85);
      ctx.lineTo(10, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Horns + fierce dragon head
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(26, -30);
      ctx.lineTo(4, -58);
      ctx.lineTo(36, -38);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = flash ? '#ffffff' : '#dc2626';
      ctx.beginPath();
      ctx.roundRect(18, -36, 52, 26, 9);
      ctx.fill();
      ctx.stroke();

      // Lower roaring jaw + molten fire glow
      ctx.fillStyle = flash ? '#ffffff' : '#991b1b';
      ctx.beginPath();
      ctx.roundRect(22, -10 + jawOpen * 0.5, 44, 13, 6);
      ctx.fill();
      ctx.stroke();
      if (b.state === 'telegraph' || b.state === 'barrage') {
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(34, -10, 32, jawOpen * 0.5 + 4);
      }

      // Razor teeth
      ctx.fillStyle = '#fefce8';
      for (let tx = 30; tx <= 58; tx += 8) {
        ctx.beginPath();
        ctx.moveTo(tx, -10);
        ctx.lineTo(tx + 3.5, -2);
        ctx.lineTo(tx + 7, -10);
        ctx.closePath();
        ctx.fill();
      }

      // Glowing yellow-amber eye
      ctx.fillStyle = b.phase >= 3 ? '#ffffff' : '#fef08a';
      ctx.beginPath();
      ctx.moveTo(32, -28);
      ctx.lineTo(48, -24);
      ctx.lineTo(38, -18);
      ctx.closePath();
      ctx.fill();
    } else if (b.kind === 'zeus') {
      // Zeus, Roi de l'Olympe (World 8 Cloud Final Boss - 500 PV)
      const hoverBob = Math.sin(time * 5) * 4;
      const capeWave = Math.sin(time * 7) * 8;

      // Radiant storm halo aura
      const aura = ctx.createRadialGradient(0, -10, 18, 0, -10, 112);
      aura.addColorStop(0, b.phase >= 3 ? 'rgba(250, 204, 21, 0.5)' : 'rgba(56, 189, 248, 0.44)');
      aura.addColorStop(1, 'rgba(2, 132, 199, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -10, 112, 0, Math.PI * 2);
      ctx.fill();

      // Storm cloud throne beneath Zeus's feet
      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-28, 36 + hoverBob * 0.5, 22, 0, Math.PI * 2);
      ctx.arc(0, 40 + hoverBob * 0.5, 26, 0, Math.PI * 2);
      ctx.arc(28, 36 + hoverBob * 0.5, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Flowing royal sky-blue cape
      ctx.fillStyle = flash ? '#ffffff' : '#0369a1';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-18, -24);
      ctx.lineTo(-58, 22 + capeWave);
      ctx.lineTo(-26, 32 + capeWave * 0.5);
      ctx.lineTo(14, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // White toga & golden Olympian chestplate
      ctx.fillStyle = flash ? '#ffffff' : '#f8fafc';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.roundRect(-24, -26, 48, 60, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-20, -24, 40, 22);
      ctx.strokeRect(-20, -24, 40, 22);

      // Golden sash belt
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-24, 6, 48, 9);

      // Flowing white beard & fierce Olympian head
      ctx.fillStyle = '#fde68a';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(2, -44, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // White cloud beard
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(-14, -40);
      ctx.lineTo(-10, -14);
      ctx.lineTo(4, -6);
      ctx.lineTo(18, -14);
      ctx.lineTo(18, -40);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Golden laurel crown
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(2, -50, 19, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();

      // Glowing cyan lightning eyes
      ctx.fillStyle = b.state === 'telegraph' ? '#fef08a' : '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(9, -46, 5, 3.2, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // Giant crackling thunderbolt staff in hand
      ctx.strokeStyle = ink;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(32, 34);
      ctx.lineTo(36, -64);
      ctx.stroke();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(36, -68);
      ctx.lineTo(24, -40);
      ctx.lineTo(42, -32);
      ctx.lineTo(28, -4);
      ctx.lineTo(40, 26);
      ctx.stroke();
      if (Math.sin(time * 24) > -0.2) {
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
    } else if (b.kind === 'hedgehog') {
      // World 9 Final Boss: Le Hérisson Enchanté (500 PV)
      const hglow = ctx.createRadialGradient(0, 0, 14, 0, 0, 82);
      hglow.addColorStop(0, 'rgba(244, 114, 182, 0.34)');
      hglow.addColorStop(0.55, 'rgba(52, 211, 153, 0.2)');
      hglow.addColorStop(1, 'rgba(6, 78, 59, 0)');
      ctx.fillStyle = hglow;
      ctx.beginPath();
      ctx.arc(0, 0, 82, 0, Math.PI * 2);
      ctx.fill();

      if (b.state === 'swoop') {
        // Spinning spiky enchanted ball charge!
        ctx.save();
        ctx.rotate(time * 22);
        const spikes = 14;
        ctx.fillStyle = flash ? '#ffffff' : '#065f46';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let i = 0; i < spikes * 2; i++) {
          const ang = (i * Math.PI) / spikes;
          const r = i % 2 === 0 ? 54 : 34;
          if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
          else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        // Spiky glowing emerald & pink crest of quills
        ctx.fillStyle = flash ? '#ffffff' : '#065f46';
        ctx.strokeStyle = '#070b12';
        ctx.lineWidth = 3;
        for (let i = 0; i < 9; i++) {
          const ang = Math.PI * 0.68 + (i / 8) * Math.PI * 0.96;
          const tipR = 62 + (i % 2) * 8;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang - 0.16) * 28, Math.sin(ang - 0.16) * 28 - 2);
          ctx.lineTo(Math.cos(ang) * tipR, Math.sin(ang) * tipR - 2);
          ctx.lineTo(Math.cos(ang + 0.16) * 28, Math.sin(ang + 0.16) * 28 - 2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Glowing quill tip
          ctx.fillStyle = i % 2 === 0 ? '#f472b6' : '#fde047';
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * tipR, Math.sin(ang) * tipR - 2, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = flash ? '#ffffff' : '#065f46';
        }

        // Cute-fierce rounded hedgehog body
        ctx.fillStyle = flash ? '#ffffff' : '#78350f';
        ctx.strokeStyle = '#070b12';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(-4, 6, 44, 34, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Soft cream snout & belly
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.ellipse(26, 8, 22, 16, 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Little dark nose
        ctx.fillStyle = '#070b12';
        ctx.beginPath();
        ctx.arc(46, 7, 5, 0, Math.PI * 2);
        ctx.fill();

        // Fierce glowing enchanted eye
        ctx.fillStyle = b.phase >= 2 ? '#f472b6' : '#fde047';
        ctx.beginPath();
        ctx.ellipse(26, -3, 6.5, 5, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Leaf & flower crown on top of head!
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.ellipse(4, -30, 12, 5, -0.4, 0, Math.PI * 2);
        ctx.ellipse(18, -30, 12, 5, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.arc(11, -33, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(11, -33, 2.8, 0, Math.PI * 2);
        ctx.fill();

        // Sturdy little paws
        ctx.fillStyle = '#451a03';
        ctx.beginPath();
        ctx.ellipse(-18, 39, 11, 7, 0, 0, Math.PI * 2);
        ctx.ellipse(16, 39, 11, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (b.kind === 'goblin_elf') {
      // World 10 Final Boss: Le Lutin Gobelin (500 PV)
      const gglow = ctx.createRadialGradient(0, 0, 12, 0, 0, 82);
      gglow.addColorStop(0, 'rgba(239, 68, 68, 0.36)');
      gglow.addColorStop(0.55, 'rgba(34, 197, 94, 0.22)');
      gglow.addColorStop(1, 'rgba(15, 23, 62, 0)');
      ctx.fillStyle = gglow;
      ctx.beginPath();
      ctx.arc(0, 0, 82, 0, Math.PI * 2);
      ctx.fill();

      // Festive candy-cane glider wings under feet
      ctx.fillStyle = flash ? '#ffffff' : '#dc2626';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-54, 34);
      ctx.lineTo(0, 18);
      ctx.lineTo(54, 34);
      ctx.lineTo(42, 46);
      ctx.lineTo(-42, 46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // White glider stripes
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-30, 32, 10, 12);
      ctx.fillRect(20, 32, 10, 12);

      // Green elf tunic body
      ctx.fillStyle = flash ? '#ffffff' : '#15803d';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-22, -6, 44, 36, 10);
      ctx.fill();
      ctx.stroke();
      // Golden belt buckle
      ctx.fillStyle = '#070b12';
      ctx.fillRect(-22, 14, 44, 8);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-7, 12, 14, 12);

      // Red scarf fluttering behind
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-14, -4);
      ctx.quadraticCurveTo(-34, -2 + Math.sin(time * 10) * 6, -48, 8);
      ctx.stroke();

      // Mischievous Goblin-Elf pointed ears
      ctx.fillStyle = flash ? '#ffffff' : '#4ade80';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-18, -20);
      ctx.lineTo(-44, -28);
      ctx.lineTo(-18, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(18, -20);
      ctx.lineTo(44, -28);
      ctx.lineTo(18, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Goblin-Elf head
      ctx.fillStyle = flash ? '#ffffff' : '#4ade80';
      ctx.beginPath();
      ctx.ellipse(0, -18, 22, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glowing mischievous eyes & grin
      ctx.fillStyle = b.phase >= 2 ? '#ef4444' : '#facc15';
      ctx.beginPath();
      ctx.ellipse(-8, -21, 5.5, 4, 0.25, 0, Math.PI * 2);
      ctx.ellipse(8, -21, 5.5, 4, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(-10, -8);
      ctx.quadraticCurveTo(0, -1, 10, -8);
      ctx.lineTo(6, -11);
      ctx.lineTo(-6, -11);
      ctx.closePath();
      ctx.fill();

      // Long pointy Christmas Goblin-Elf hat with white fur & golden jingle bell!
      const hatSway = Math.sin(time * 7) * 5;
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-22, -30);
      ctx.quadraticCurveTo(-8 + hatSway, -66, -24 + hatSway * 1.4, -56);
      ctx.quadraticCurveTo(6, -50, 22, -30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.roundRect(-24, -34, 48, 8, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(-24 + hatSway * 1.4, -56, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Holding glowing red ornament bomb
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(28, 4, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(25, -7, 6, 4);
    } else if (b.kind === 'alien_overlord') {
      // World 11 Final Boss: Le Seigneur Alien in hovering UFO saucer (500 PV)
      const aglow = ctx.createRadialGradient(0, 0, 12, 0, 0, 92);
      aglow.addColorStop(0, 'rgba(163, 230, 53, 0.44)');
      aglow.addColorStop(0.55, 'rgba(168, 85, 247, 0.28)');
      aglow.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = aglow;
      ctx.beginPath();
      ctx.arc(0, 0, 92, 0, Math.PI * 2);
      ctx.fill();

      // Tractor beam glow underneath saucer
      const tbeam = ctx.createLinearGradient(0, 20, 0, 72);
      tbeam.addColorStop(0, 'rgba(163, 230, 53, 0.42)');
      tbeam.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = tbeam;
      ctx.beginPath();
      ctx.moveTo(-26, 20);
      ctx.lineTo(26, 20);
      ctx.lineTo(48, 72);
      ctx.lineTo(-48, 72);
      ctx.closePath();
      ctx.fill();

      // Glass dome cockpit
      ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 6, 36, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Alien Overlord head inside glass dome
      ctx.fillStyle = flash ? '#ffffff' : '#84cc16';
      ctx.strokeStyle = '#070b12';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, -10, 17, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Antennae
      ctx.strokeStyle = '#a3e635';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-9, -26);
      ctx.lineTo(-17, -42);
      ctx.moveTo(9, -26);
      ctx.lineTo(17, -42);
      ctx.stroke();
      ctx.fillStyle = '#c084fc';
      ctx.beginPath();
      ctx.arc(-17, -42, 4, 0, Math.PI * 2);
      ctx.arc(17, -42, 4, 0, Math.PI * 2);
      ctx.fill();
      // Huge dark-violet alien eyes
      ctx.fillStyle = b.phase >= 2 ? '#ef4444' : '#0f172a';
      ctx.beginPath();
      ctx.ellipse(-7, -12, 6, 8, 0.25, 0, Math.PI * 2);
      ctx.ellipse(7, -12, 6, 8, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(-6, -14, 2.2, 0, Math.PI * 2);
      ctx.arc(6, -14, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Metallic flying saucer hull
      ctx.fillStyle = flash ? '#ffffff' : '#334155';
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 14, 58, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Flashing saucer rim lights
      for (let i = -2; i <= 2; i++) {
        const blink = Math.floor(time * 8 + i + 4) % 2 === 0;
        ctx.fillStyle = blink ? '#a3e635' : '#22d3ee';
        ctx.beginPath();
        ctx.arc(i * 20, 16, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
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
    } else if (pr.kind === 'meteor') {
      const glow = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, 26);
      glow.addColorStop(0, 'rgba(251, 146, 60, 0.92)');
      glow.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#44403c';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(pr.x - 3, pr.y - 3, pr.radius * 0.35, 0, Math.PI * 2);
      ctx.fill();
    } else if (pr.kind === 'tide') {
      const glow = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, 24);
      glow.addColorStop(0, 'rgba(34, 211, 238, 0.92)');
      glow.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0b1020';
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(pr.x, pr.y, pr.radius * 1.5, pr.radius * 0.9, Math.atan2(pr.vy, pr.vx), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (pr.kind === 'fireball') {
      const glow = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, 28);
      glow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
      glow.addColorStop(0.5, 'rgba(249, 115, 22, 0.72)');
      glow.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.radius * 0.52, 0, Math.PI * 2);
      ctx.fill();
    } else if (pr.kind === 'lightning') {
      const ang = Math.atan2(pr.vy, pr.vx);
      const glow = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, 26);
      glow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
      glow.addColorStop(0.5, 'rgba(56, 189, 248, 0.72)');
      glow.addColorStop(1, 'rgba(2, 132, 199, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(ang);
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.lineTo(-4, -7);
      ctx.lineTo(-2, -1);
      ctx.lineTo(18, 0);
      ctx.lineTo(2, 7);
      ctx.lineTo(0, 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (pr.kind === 'quill') {
      const ang = Math.atan2(pr.vy, pr.vx);
      const glow = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, 20);
      glow.addColorStop(0, 'rgba(244, 114, 182, 0.85)');
      glow.addColorStop(1, 'rgba(52, 211, 153, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(ang);
      ctx.fillStyle = '#065f46';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.lineTo(-4, -5.5);
      ctx.lineTo(18, 0);
      ctx.lineTo(-4, 5.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (pr.kind === 'ornament') {
      const oglow = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, 22);
      oglow.addColorStop(0, 'rgba(250, 204, 21, 0.85)');
      oglow.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = oglow;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pr.id % 2 === 0 ? '#dc2626' : '#16a34a';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(pr.x - 4, pr.y - pr.radius - 4, 8, 5);
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.beginPath();
      ctx.arc(pr.x - pr.radius * 0.35, pr.y - pr.radius * 0.3, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (pr.kind === 'plasma_orb') {
      const pglow = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, 24);
      pglow.addColorStop(0, 'rgba(163, 230, 53, 0.92)');
      pglow.addColorStop(0.6, 'rgba(192, 132, 252, 0.5)');
      pglow.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = pglow;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a3e635';
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(pr.x - 3, pr.y - 3, 3.2, 0, Math.PI * 2);
      ctx.fill();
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
      } else if (biome === 'jurassic') {
        const mx = ((m.x + time * m.speedX * 0.7) % 1) * viewW;
        const my = ((m.y - time * m.speedY * 0.55) % 1 + 1) % 1 * viewH;
        const pulse = 0.5 + 0.5 * Math.sin(time * 4 + m.phase);
        ctx.fillStyle = `rgba(251, 146, 60, ${0.3 + pulse * 0.5})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.r * 1.25, 0, Math.PI * 2);
        ctx.fill();
      } else if (biome === 'aquatic') {
        // Rising translucent ocean bubbles!
        const mx = ((m.x + Math.sin(time * 1.5 + m.phase) * 0.025 + 1) % 1) * viewW;
        const my = ((m.y - time * m.speedY * 0.7) % 1 + 1) % 1 * viewH;
        ctx.strokeStyle = 'rgba(165, 243, 252, 0.72)';
        ctx.fillStyle = 'rgba(207, 250, 254, 0.16)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(mx, my, m.r * 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (biome === 'volcano') {
        // Rising glowing embers & volcanic ash
        const mx = ((m.x + Math.sin(time * 2 + m.phase) * 0.03 + 1) % 1) * viewW;
        const my = ((m.y - time * m.speedY * 0.85) % 1 + 1) % 1 * viewH;
        const pulse = 0.45 + 0.55 * Math.sin(time * 6 + m.phase);
        ctx.fillStyle =
          m.r > 2.6
            ? `rgba(254, 240, 138, ${pulse * 0.85})`
            : `rgba(249, 115, 22, ${pulse * 0.78})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.r * 1.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (biome === 'cloud') {
        // Shimmering golden Olympus sun-motes & electric cyan sparks
        const mx = ((m.x + time * m.speedX * 1.1) % 1) * viewW;
        const my = ((m.y + Math.sin(time * 2.1 + m.phase) * 0.035 + 1) % 1) * viewH;
        const pulse = 0.45 + 0.55 * Math.sin(time * 5 + m.phase);
        ctx.fillStyle =
          m.r > 2.5
            ? `rgba(125, 211, 252, ${pulse * 0.85})`
            : `rgba(254, 240, 138, ${pulse * 0.8})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.r * 1.15, 0, Math.PI * 2);
        ctx.fill();
      } else if (biome === 'forest') {
        // Enchanted fairy dust motes (pink, emerald, gold)
        const mx = ((m.x + time * m.speedX * 0.55) % 1) * viewW;
        const my = ((m.y + Math.sin(time * 1.8 + m.phase) * 0.045 + 1) % 1) * viewH;
        const pulse = 0.4 + 0.6 * Math.sin(time * 4.5 + m.phase);
        ctx.fillStyle =
          m.r > 2.8
            ? `rgba(249, 168, 212, ${pulse * 0.85})`
            : m.r > 2.1
            ? `rgba(253, 224, 71, ${pulse * 0.82})`
            : `rgba(110, 231, 183, ${pulse * 0.8})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.r * 1.35, 0, Math.PI * 2);
        ctx.fill();
      } else if (biome === 'christmas') {
        // Gentle falling snowflakes + warm twinkling gold & red Christmas sparkles
        if (m.r > 2.9) {
          const mx = ((m.x + time * m.speedX * 0.5) % 1) * viewW;
          const my = ((m.y + Math.sin(time * 2 + m.phase) * 0.04 + 1) % 1) * viewH;
          const pulse = 0.45 + 0.55 * Math.sin(time * 5 + m.phase);
          ctx.fillStyle =
            Math.floor(m.phase * 10) % 2 === 0
              ? `rgba(250, 204, 21, ${pulse * 0.85})`
              : `rgba(239, 68, 68, ${pulse * 0.8})`;
          ctx.beginPath();
          ctx.arc(mx, my, m.r * 1.15, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const mx = ((m.x + time * m.speedX * 1.4 + Math.sin(time * 1.3 + m.phase) * 0.02) % 1) * viewW;
          const my = ((m.y + time * m.speedY * 0.9) % 1) * viewH;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
          ctx.beginPath();
          ctx.arc(mx, my, m.r * 1.15, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (biome === 'alien') {
        // Rising bioluminescent alien spores (neon lime, cyan, violet)
        const mx = ((m.x + Math.sin(time * 1.6 + m.phase) * 0.03 + 1) % 1) * viewW;
        const my = ((m.y - time * m.speedY * 0.45) % 1 + 1) % 1 * viewH;
        const pulse = 0.45 + 0.55 * Math.sin(time * 5 + m.phase);
        ctx.fillStyle =
          m.r > 2.8
            ? `rgba(163, 230, 53, ${pulse * 0.85})`
            : m.r > 2.1
            ? `rgba(34, 211, 238, ${pulse * 0.82})`
            : `rgba(192, 132, 252, ${pulse * 0.8})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.r * 1.25, 0, Math.PI * 2);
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
