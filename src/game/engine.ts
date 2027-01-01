import { audioEngine } from './audio';
import { getBackpack } from './backpacks';
import { gamepadManager } from './gamepad';
import { buildLevel } from './levels';
import { getMount } from './mounts';
import { multiplayerManager, type ShotEventData } from './multiplayer';
import { GameRenderer } from './renderer';
import { getSuit } from './suits';
import type {
  BackpackId,
  Boss,
  Enemy,
  FloatingText,
  HudSnapshot,
  LevelDef,
  LevelSummary,
  MountId,
  Particle,
  Platform,
  PlayerState,
  Projectile,
  RemotePlayerState,
  SuitId,
  SwingAnchor,
} from './types';

export interface EngineCallbacks {
  onHudUpdate: (hud: HudSnapshot) => void;
  onLevelComplete: (summary: LevelSummary) => void;
  onPlayerDefeated: () => void;
  onPauseToggle: () => void;
}

export interface TouchInputState {
  left: boolean;
  right: boolean;
  crouch: boolean;
  jump: boolean;
  swing: boolean;
  shoot: boolean;
  shootUp: boolean;
  melee: boolean;
  dash: boolean;
}

function aabbOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function dist(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(bx - ax, by - ay);
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private renderer = new GameRenderer();
  private callbacks: EngineCallbacks;

  private rafId: number | null = null;
  private lastTs = 0;
  private worldTime = 0;
  private hudTimer = 0;
  private hitstopTimer = 0;
  private shakeMag = 0;

  private level: LevelDef;
  private player: PlayerState;
  private boss: Boss | null = null;
  private projectiles: Projectile[] = [];
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];
  private nextProjectileId = 1;

  private camX = 0;
  private camY = 0;
  private paused = false;
  private finished = false;
  private score = 0;
  private combo = 0;
  private comboTimer = 0;
  private elapsed = 0;
  private damageTaken = 0;
  private tokensCollected = 0;
  private checkpointNotice = 0;
  private pendingTimers: number[] = [];

  // Input tracking
  private keys = new Set<string>();
  private keyJustPressed = new Set<string>();
  private mouseLeftPressed = false;
  private mouseAimUp = false;
  private mouseRightHeld = false;
  private mouseRightPressed = false;
  public touch: TouchInputState = {
    left: false,
    right: false,
    crouch: false,
    jump: false,
    swing: false,
    shoot: false,
    shootUp: false,
    melee: false,
    dash: false,
  };
  private prevTouch = { jump: false, swing: false, shoot: false, shootUp: false, melee: false, dash: false };

  private suitId: SuitId = 'classic';
  private mountId: MountId = 'none';
  private backpackId: BackpackId = 'none';
  private remotePlayers: RemotePlayerState[] = [];
  private mpSyncTimer = 0;

  constructor(
    canvas: HTMLCanvasElement,
    levelId: number,
    suitId: SuitId,
    mountId: MountId,
    backpackId: BackpackId,
    callbacks: EngineCallbacks
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Impossible de créer le contexte 2D');
    }
    this.ctx = ctx;
    this.suitId = suitId;
    this.mountId = mountId;
    this.backpackId = backpackId;
    this.callbacks = callbacks;

    this.level = buildLevel(levelId);
    this.player = this.createPlayer(this.level);
    this.boss = this.createBoss(this.level);
    this.snapCamera();
    this.bindEvents();
    this.resize();
    audioEngine.startMusic(this.level.isBoss ? 'boss' : this.level.biome);
  }

  public setSuit(suitId: SuitId): void {
    this.suitId = suitId;
    const spec = getSuit(suitId);
    const mountBonus = getMount(this.mountId)?.bonusHp ?? 0;
    const bpBonus = getBackpack(this.backpackId)?.bonusHp ?? 0;
    this.player.suitId = suitId;
    this.player.maxHp = spec.maxHp + mountBonus + bpBonus;
    this.player.hp = Math.min(this.player.maxHp, Math.max(this.player.hp, this.player.maxHp));
    this.player.maxWebEnergy = spec.maxWebEnergy;
    this.player.webEnergy = spec.maxWebEnergy;
    this.emitHud();
  }

  public setMount(mountId: MountId): void {
    this.mountId = mountId;
    const spec = getSuit(this.suitId);
    const mount = getMount(mountId);
    const bp = getBackpack(this.backpackId);
    this.player.mountId = mountId;
    this.player.maxHp = spec.maxHp + (mount?.bonusHp ?? 0) + (bp?.bonusHp ?? 0);
    this.player.hp = Math.min(this.player.maxHp, Math.max(this.player.hp, this.player.maxHp));
    this.player.jumpsRemaining =
      2 + spec.extraAirJumps + (mount?.extraAirJumps ?? 0) + (bp?.extraAirJumps ?? 0);
    this.emitHud();
  }

  public setBackpack(backpackId: BackpackId): void {
    this.backpackId = backpackId;
    const spec = getSuit(this.suitId);
    const mount = getMount(this.mountId);
    const bp = getBackpack(backpackId);
    this.player.backpackId = backpackId;
    this.player.maxHp = spec.maxHp + (mount?.bonusHp ?? 0) + (bp?.bonusHp ?? 0);
    this.player.hp = Math.min(this.player.maxHp, Math.max(this.player.hp, this.player.maxHp));
    this.player.jumpsRemaining =
      2 + spec.extraAirJumps + (mount?.extraAirJumps ?? 0) + (bp?.extraAirJumps ?? 0);
    this.emitHud();
  }

  public setRemotePlayers(players: RemotePlayerState[]): void {
    this.remotePlayers = players;
  }

  public applyRemoteShot(shot: ShotEventData): void {
    this.projectiles.push({
      id: this.nextProjectileId++,
      owner: 'player',
      kind: 'web',
      x: shot.x,
      y: shot.y,
      vx: shot.vx,
      vy: shot.vy,
      radius: 6.5,
      damage: 0, // Visual-only: shooter handles damage & sends hit event to host
      life: 0.9,
      gravity: Math.abs(shot.vy) > Math.abs(shot.vx) ? 30 : 50,
    });
  }

  public applyRemotePickup(pickupId: string): void {
    const pk = this.level.pickups.find((p) => p.id === pickupId);
    if (!pk || pk.collected) return;
    pk.collected = true;
    if (pk.kind === 'token') {
      this.tokensCollected += 1;
      this.score += 50;
      this.spawnBurst(pk.x, pk.y, '#fbbf24', 5, 110);
    } else if (pk.kind === 'health') {
      this.spawnBurst(pk.x, pk.y, '#4ade80', 6, 120);
    } else {
      this.spawnBurst(pk.x, pk.y, '#7dd3fc', 6, 120);
    }
  }

  public applyRemoteEnemyHit(enemyId: string, damage: number): void {
    const e = this.level.enemies.find((en) => en.id === enemyId);
    if (!e || !e.alive) return;
    this.damageEnemy(e, damage, true);
  }

  public applyRemoteEnemySync(enemyId: string, hp: number, alive: boolean): void {
    const e = this.level.enemies.find((en) => en.id === enemyId);
    if (!e) return;
    const wasAlive = e.alive;
    e.hp = hp;
    e.alive = alive;
    e.flashTimer = 0.12;
    if (wasAlive && !alive) {
      audioEngine.playEnemyDefeat();
      this.spawnBurst(e.x + e.w * 0.5, e.y + e.h * 0.5, '#facc15', 14, 220);
      this.addFloatingText(e.x + e.w * 0.5, e.y, 'BAM!', '#facc15', 24);
    }
  }

  public applyRemoteBossHit(damage: number): void {
    this.damageBoss(damage, true);
  }

  public applyRemoteBossSync(hp: number, phase: number, defeated: boolean): void {
    const b = this.boss;
    if (!b) return;
    const wasDefeated = b.defeated;
    b.hp = hp;
    b.phase = phase as 1 | 2 | 3;
    b.defeated = defeated;
    b.flashTimer = 0.1;
    if (!wasDefeated && defeated) {
      b.hp = 0;
      this.shakeMag = 20;
      audioEngine.playExplosion();
      audioEngine.playLevelClear();
      this.spawnBurst(b.x + b.w * 0.5, b.y + b.h * 0.5, '#f97316', 32, 340);
      this.level.exit.active = true;
      this.addFloatingText(b.x + b.w * 0.5, b.y - 20, 'VICTOIRE !', '#fde047', 42);
    }
  }

  public triggerRemoteLevelComplete(): void {
    this.completeLevel(true);
  }

  private createPlayer(level: LevelDef): PlayerState {
    const spec = getSuit(this.suitId);
    const mount = getMount(this.mountId);
    const bp = getBackpack(this.backpackId);
    const maxHp = spec.maxHp + (mount?.bonusHp ?? 0) + (bp?.bonusHp ?? 0);
    return {
      x: level.spawnX,
      y: level.spawnY,
      w: 32,
      h: 56,
      vx: 0,
      vy: 0,
      facing: 1,
      hp: maxHp,
      maxHp,
      webEnergy: spec.maxWebEnergy,
      maxWebEnergy: spec.maxWebEnergy,
      grounded: false,
      onWall: 0,
      coyoteTimer: 0,
      jumpBuffer: 0,
      jumpsRemaining: 2 + spec.extraAirJumps + (mount?.extraAirJumps ?? 0) + (bp?.extraAirJumps ?? 0),
      dashTimer: 0,
      dashCooldown: 0,
      invulnTimer: 0.6,
      attackTimer: 0,
      attackCooldown: 0,
      comboStep: 0,
      shootCooldown: 0,
      swingAnchor: null,
      swingLength: 0,
      swingCooldown: 0,
      wallJumpLock: 0,
      spiderSenseTimer: 0,
      animTime: 0,
      flashTimer: 0,
      dead: false,
      respawnX: level.spawnX,
      respawnY: level.spawnY,
      squashX: 1,
      squashY: 1,
      suitId: this.suitId,
      mountId: this.mountId,
      backpackId: this.backpackId,
      killsTowardHeal: 0,
      crouching: false,
      aimUpTimer: 0,
    };
  }

  private createBoss(level: LevelDef): Boss | null {
    if (!level.isBoss || !level.bossSpawn || !level.bossKind) return null;
    const kind = level.bossKind;
    const isGoblin = kind === 'goblin';
    const isFrost = kind === 'frost';
    const isScorpion = kind === 'scorpion';
    const isTrex = kind === 'trex';
    const isVenomShark = kind === 'venomshark';
    const isDragon = kind === 'dragon';
    const isZeus = kind === 'zeus';
    const isHedgehog = kind === 'hedgehog';
    const isGoblinElf = kind === 'goblin_elf';
    const isAlienOverlord = kind === 'alien_overlord';
    return {
      kind,
      name: isGoblin
        ? 'Le Bouffon Noir'
        : isFrost
        ? 'Le Colosse de Givre'
        : isScorpion
        ? 'Le Scorpion de Sable'
        : isTrex
        ? 'Le T-Rex'
        : isVenomShark
        ? 'Le Requin Venom'
        : isDragon
        ? 'Le Dragon de Lave'
        : isZeus
        ? 'Zeus'
        : isHedgehog
        ? 'Le Hérisson Enchanté'
        : isGoblinElf
        ? 'Le Lutin Gobelin'
        : isAlienOverlord
        ? 'Le Seigneur Alien'
        : 'Le Chasseur Venimeux',
      subtitle: isGoblin
        ? 'Maître des cieux · Monde 1'
        : isFrost
        ? 'Seigneur de la tempête · Monde 3'
        : isScorpion
        ? 'Terreur des dunes · Monde 4'
        : isTrex
        ? 'Roi du Jurassique · Monde 5'
        : isVenomShark
        ? 'Roi des Abysses · Monde 6'
        : isDragon
        ? 'Seigneur du Volcan · Monde 7'
        : isZeus
        ? 'Roi de l’Olympe · Monde 8'
        : isHedgehog
        ? 'Gardien de la Forêt · Monde 9'
        : isGoblinElf
        ? 'Farceur de Noël · Monde 10'
        : isAlienOverlord
        ? 'Maître des Étoiles · Monde 11'
        : 'Maître de la jungle · Monde 2',
      x: level.bossSpawn.x,
      y: level.bossSpawn.y,
      w: isGoblin ? 88 : isFrost ? 98 : isScorpion ? 112 : isTrex ? 132 : isVenomShark ? 144 : isDragon ? 156 : isZeus ? 112 : isHedgehog ? 112 : isGoblinElf ? 104 : isAlienOverlord ? 128 : 92,
      h: isGoblin ? 92 : isFrost ? 104 : isScorpion ? 96 : isTrex ? 124 : isVenomShark ? 98 : isDragon ? 118 : isZeus ? 124 : isHedgehog ? 94 : isGoblinElf ? 108 : isAlienOverlord ? 104 : 98,
      vx: 0,
      vy: 0,
      hp: isGoblin ? 100 : isFrost ? 200 : isScorpion ? 300 : isTrex ? 400 : isVenomShark ? 500 : isDragon ? 500 : isZeus ? 500 : isHedgehog ? 500 : isGoblinElf ? 500 : isAlienOverlord ? 500 : 150,
      maxHp: isGoblin ? 100 : isFrost ? 200 : isScorpion ? 300 : isTrex ? 400 : isVenomShark ? 500 : isDragon ? 500 : isZeus ? 500 : isHedgehog ? 500 : isGoblinElf ? 500 : isAlienOverlord ? 500 : 150,
      phase: 1,
      facing: -1,
      state: isGoblin || isDragon || isZeus || isGoblinElf || isAlienOverlord ? 'hover' : 'idle',
      stateTimer: 1.5,
      attackIndex: 0,
      flashTimer: 0,
      invulnTimer: 0,
      arenaLeft: level.bossSpawn.arenaLeft,
      arenaRight: level.bossSpawn.arenaRight,
      arenaFloor: level.bossSpawn.arenaFloor,
      animTime: 0,
      targetX: level.bossSpawn.x,
      targetY: level.bossSpawn.y,
      defeated: false,
    };
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.resize);
    window.addEventListener('keydown', this.onKeyDown, { passive: false });
    window.addEventListener('keyup', this.onKeyUp);
    this.canvas.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
    this.canvas.addEventListener('contextmenu', this.onContextMenu);
  }

  private clearPendingTimers(): void {
    for (const id of this.pendingTimers) {
      window.clearTimeout(id);
    }
    this.pendingTimers = [];
  }

  public destroy(): void {
    this.clearPendingTimers();
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.canvas.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mouseup', this.onMouseUp);
    this.canvas.removeEventListener('contextmenu', this.onContextMenu);
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (!paused) {
      this.lastTs = performance.now();
    }
  }

  public loadLevel(levelId: number): void {
    this.clearPendingTimers();
    this.level = buildLevel(levelId);
    this.player = this.createPlayer(this.level);
    this.boss = this.createBoss(this.level);
    this.projectiles = [];
    this.particles = [];
    this.floatingTexts = [];
    this.score = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.elapsed = 0;
    this.damageTaken = 0;
    this.tokensCollected = 0;
    this.checkpointNotice = 0;
    this.finished = false;
    this.paused = false;
    this.snapCamera();
    audioEngine.startMusic(this.level.isBoss ? 'boss' : this.level.biome);
    this.emitHud();
  }

  public start(): void {
    if (this.rafId !== null) return;
    this.lastTs = performance.now();
    this.emitHud();
    const loop = (ts: number) => {
      const rawDt = (ts - this.lastTs) / 1000;
      this.lastTs = ts;
      const dt = Math.min(0.033, Math.max(0.001, rawDt));

      this.tick(dt);
      this.draw();
      this.rafId = window.requestAnimationFrame(loop);
    };
    this.rafId = window.requestAnimationFrame(loop);
  }

  private resize = (): void => {
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    const w = Math.max(320, Math.floor(rect?.width ?? window.innerWidth));
    const h = Math.max(320, Math.floor(rect?.height ?? window.innerHeight));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  private getViewSize(): { w: number; h: number } {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    return { w: this.canvas.width / dpr, h: this.canvas.height / dpr };
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    audioEngine.unlock();
    const code = e.code;
    if (
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)
    ) {
      e.preventDefault();
    }
    if (!this.keys.has(code)) {
      this.keyJustPressed.add(code);
    }
    this.keys.add(code);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private onMouseDown = (e: MouseEvent): void => {
    audioEngine.unlock();
    if (e.button === 0) {
      this.mouseLeftPressed = true;
      // Clicking above Spider-Man aims the web shot straight upward into the air!
      const rect = this.canvas.getBoundingClientRect();
      const clickWorldX = e.clientX - rect.left + this.camX;
      const clickWorldY = e.clientY - rect.top + this.camY;
      const px = this.player.x + this.player.w * 0.5;
      const py = this.player.y + this.player.h * 0.45;
      const dy = clickWorldY - py;
      const dx = clickWorldX - px;
      this.mouseAimUp = dy < -28 && Math.abs(dy) > Math.abs(dx) * 0.72;
    }
    if (e.button === 2) {
      this.mouseRightHeld = true;
      this.mouseRightPressed = true;
    }
  };

  private onMouseUp = (e: MouseEvent): void => {
    if (e.button === 2) this.mouseRightHeld = false;
  };

  private onContextMenu = (e: MouseEvent): void => {
    e.preventDefault();
  };

  private snapCamera(): void {
    const { w, h } = this.getViewSize();
    const tx = this.player.x - w * 0.36;
    const ty = this.player.y - h * 0.56;
    this.camX = Math.max(0, Math.min(Math.max(0, this.level.width - w), tx));
    this.camY = Math.max(-140, Math.min(Math.max(-60, this.level.height - h), ty));
  }

  private tick(dt: number): void {
    // Always sample gamepad so pause button works even while paused
    const gp = gamepadManager.sample();
    const keyPause = this.keyJustPressed.has('Escape') || this.keyJustPressed.has('KeyP');
    if (keyPause || gp.pausePressed) {
      this.keyJustPressed.clear();
      this.callbacks.onPauseToggle();
      return;
    }

    if (this.paused || this.finished) {
      this.keyJustPressed.clear();
      this.mouseLeftPressed = false;
      this.mouseRightPressed = false;
      return;
    }

    this.worldTime += dt;
    this.elapsed += dt;

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      return;
    }

    if (this.shakeMag > 0) {
      this.shakeMag = Math.max(0, this.shakeMag - dt * 32);
    }
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }
    if (this.checkpointNotice > 0) this.checkpointNotice -= dt;

    // Combined input (Keyboard + Gamepad + Touch)
    let moveX = gp.moveX;
    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA') || this.keys.has('KeyQ') || this.touch.left) moveX -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD') || this.touch.right) moveX += 1;
    moveX = Math.max(-1, Math.min(1, moveX));

    const touchJumpPressed = this.touch.jump && !this.prevTouch.jump;
    const touchSwingPressed = this.touch.swing && !this.prevTouch.swing;
    const touchShootPressed = this.touch.shoot && !this.prevTouch.shoot;
    const touchShootUpPressed = this.touch.shootUp && !this.prevTouch.shootUp;
    const touchMeleePressed = this.touch.melee && !this.prevTouch.melee;
    const touchDashPressed = this.touch.dash && !this.prevTouch.dash;
    this.prevTouch = {
      jump: this.touch.jump,
      swing: this.touch.swing,
      shoot: this.touch.shoot,
      shootUp: this.touch.shootUp,
      melee: this.touch.melee,
      dash: this.touch.dash,
    };

    const crouchHeld =
      gp.moveY > 0.45 ||
      this.keys.has('ArrowDown') ||
      this.keys.has('KeyS') ||
      this.touch.crouch;

    const aimUpHeld =
      gp.moveY < -0.45 ||
      this.keys.has('ArrowUp') ||
      this.keys.has('KeyW') ||
      this.keys.has('KeyZ');

    const shootUpKeyPressed =
      this.keyJustPressed.has('KeyR') ||
      this.keyJustPressed.has('KeyI') ||
      touchShootUpPressed;

    const jumpHeld =
      gp.jumpHeld ||
      this.keys.has('Space') ||
      this.keys.has('ArrowUp') ||
      this.keys.has('KeyW') ||
      this.keys.has('KeyZ') ||
      this.touch.jump;
    const jumpPressed =
      gp.jumpPressed ||
      this.keyJustPressed.has('Space') ||
      this.keyJustPressed.has('ArrowUp') ||
      this.keyJustPressed.has('KeyW') ||
      this.keyJustPressed.has('KeyZ') ||
      touchJumpPressed;

    const swingHeld =
      gp.swingHeld ||
      this.keys.has('ShiftLeft') ||
      this.keys.has('ShiftRight') ||
      this.keys.has('KeyE') ||
      this.mouseRightHeld ||
      this.touch.swing;
    const swingPressed =
      gp.swingPressed ||
      this.keyJustPressed.has('ShiftLeft') ||
      this.keyJustPressed.has('ShiftRight') ||
      this.keyJustPressed.has('KeyE') ||
      this.mouseRightPressed ||
      touchSwingPressed;

    const shootPressed =
      gp.shootPressed ||
      this.keyJustPressed.has('KeyJ') ||
      this.keyJustPressed.has('KeyF') ||
      this.mouseLeftPressed ||
      touchShootPressed ||
      shootUpKeyPressed;

    const shootUp = shootUpKeyPressed || this.mouseAimUp || aimUpHeld;

    const meleePressed =
      gp.meleePressed ||
      this.keyJustPressed.has('KeyK') ||
      this.keyJustPressed.has('KeyX') ||
      touchMeleePressed;

    const dashPressed =
      gp.dashPressed ||
      this.keyJustPressed.has('KeyL') ||
      this.keyJustPressed.has('KeyC') ||
      touchDashPressed;

    // Clear one-frame edge triggers
    this.keyJustPressed.clear();
    this.mouseLeftPressed = false;
    this.mouseAimUp = false;
    this.mouseRightPressed = false;

    this.updatePlatforms(dt);
    this.updatePlayer(
      dt,
      moveX,
      crouchHeld,
      jumpHeld,
      jumpPressed,
      swingHeld,
      swingPressed,
      shootPressed,
      shootUp,
      meleePressed,
      dashPressed
    );
    this.updatePickups();
    this.updateCheckpoints();
    this.updateHazards();
    this.updateEnemies(dt);
    if (this.boss && !this.boss.defeated) {
      this.updateBoss(dt);
    }
    this.updateProjectiles(dt);
    this.updateParticles(dt);
    this.updateFloatingTexts(dt);
    this.updateCamera(dt);
    this.checkExit();

    this.hudTimer += dt;
    if (this.hudTimer >= 0.06) {
      this.hudTimer = 0;
      this.emitHud();
    }

    if (multiplayerManager.isConnected()) {
      this.mpSyncTimer += dt;
      if (this.mpSyncTimer >= 0.05) {
        this.mpSyncTimer = 0;
        const p = this.player;
        multiplayerManager.sendLocalState({
          x: Math.round(p.x * 10) / 10,
          y: Math.round(p.y * 10) / 10,
          w: p.w,
          h: p.h,
          vx: Math.round(p.vx),
          vy: Math.round(p.vy),
          facing: p.facing,
          hp: p.hp,
          maxHp: p.maxHp,
          suitId: p.suitId,
          mountId: p.mountId,
          backpackId: p.backpackId,
          grounded: p.grounded,
          crouching: p.crouching,
          aimUpTimer: p.aimUpTimer,
          attackTimer: p.attackTimer,
          comboStep: p.comboStep,
          dashTimer: p.dashTimer,
          animTime: p.animTime,
          dead: p.dead,
          swingX: p.swingAnchor ? p.swingAnchor.x : null,
          swingY: p.swingAnchor ? p.swingAnchor.y : null,
        });
      }
    }
  }

  private updatePlatforms(dt: number): void {
    for (const p of this.level.platforms) {
      p.vx = 0;
      p.vy = 0;
      if (p.kind === 'moving' && p.moveRange && p.moveSpeed) {
        const oldX = p.x;
        const oldY = p.y;
        const offset = Math.sin(this.worldTime * p.moveSpeed + (p.movePhase ?? 0)) * p.moveRange;
        if (p.moveAxis === 'x') p.x = p.baseX + offset;
        else p.y = p.baseY + offset;
        p.vx = (p.x - oldX) / dt;
        p.vy = (p.y - oldY) / dt;
      } else if (p.kind === 'crumble') {
        if (p.broken) {
          p.respawnTimer = (p.respawnTimer ?? 0) - dt;
          if (p.respawnTimer <= 0) {
            p.broken = false;
            p.crumbleTimer = 0;
          }
        } else if (p.crumbleTimer && p.crumbleTimer > 0) {
          p.crumbleTimer -= dt;
          if (p.crumbleTimer <= 0) {
            p.broken = true;
            p.respawnTimer = 3.2;
            this.spawnBurst(p.x + p.w * 0.5, p.y + 10, '#f97316', 10, 180);
          }
        }
      }
    }
  }

  private findNearestAnchor(): SwingAnchor | null {
    const px = this.player.x + this.player.w * 0.5;
    const py = this.player.y + 16;
    let best: SwingAnchor | null = null;
    let bestScore = Infinity;
    for (const a of this.level.anchors) {
      const d = dist(px, py, a.x, a.y);
      if (d > 390 || d < 45) continue;
      if (a.y > py + 55) continue;
      const forwardBias = (a.x - px) * this.player.facing >= -40 ? 0.72 : 1.35;
      const score = d * forwardBias;
      if (score < bestScore) {
        bestScore = score;
        best = a;
      }
    }
    return best;
  }

  private updatePlayer(
    dt: number,
    moveX: number,
    crouchHeld: boolean,
    jumpHeld: boolean,
    jumpPressed: boolean,
    swingHeld: boolean,
    swingPressed: boolean,
    shootPressed: boolean,
    shootUp: boolean,
    meleePressed: boolean,
    dashPressed: boolean
  ): void {
    const p = this.player;
    if (p.dead) return;

    p.animTime += dt;
    p.squashX += (1 - p.squashX) * Math.min(1, dt * 14);
    p.squashY += (1 - p.squashY) * Math.min(1, dt * 14);
    if (p.invulnTimer > 0) p.invulnTimer -= dt;
    if (p.flashTimer > 0) p.flashTimer -= dt;
    if (p.dashCooldown > 0) p.dashCooldown -= dt;
    if (p.attackTimer > 0) p.attackTimer -= dt;
    if (p.attackCooldown > 0) p.attackCooldown -= dt;
    if (p.shootCooldown > 0) p.shootCooldown -= dt;
    if (p.aimUpTimer > 0) p.aimUpTimer -= dt;
    if (p.swingCooldown > 0) p.swingCooldown -= dt;
    if (p.wallJumpLock > 0) p.wallJumpLock -= dt;
    if (p.spiderSenseTimer > 0) p.spiderSenseTimer -= dt;

    // Crouch hitbox resizing anchored to Spider-Man's feet (56 standing -> 34 crouching)
    const STAND_H = 56;
    const CROUCH_H = 34;
    const wantCrouch = crouchHeld && p.grounded && !p.swingAnchor && p.dashTimer <= 0 && !jumpPressed;
    if (wantCrouch && !p.crouching) {
      p.y += STAND_H - CROUCH_H;
      p.h = CROUCH_H;
      p.crouching = true;
    } else if (!wantCrouch && p.crouching) {
      const standTop = p.y - (STAND_H - CROUCH_H);
      const blockedAbove = this.level.platforms.some(
        (pl) =>
          !pl.broken &&
          pl.kind !== 'moving' &&
          aabbOverlap(p.x + 2, standTop, p.w - 4, STAND_H - CROUCH_H, pl.x, pl.y, pl.w, pl.h)
      );
      if (!blockedAbove) {
        p.y = standTop;
        p.h = STAND_H;
        p.crouching = false;
      }
    }

    const suit = getSuit(p.suitId);
    const mount = getMount(p.mountId);
    const bp = getBackpack(p.backpackId);
    const totalSpeedMult = suit.speedMult * (mount?.speedMult ?? 1);
    const totalExtraJumps = suit.extraAirJumps + (mount?.extraAirJumps ?? 0) + (bp?.extraAirJumps ?? 0);
    const webBonusDmg = (mount?.bonusWebDamage ?? 0) + (bp?.bonusWebDamage ?? 0);
    const jumpBoost = mount?.jumpBoost ?? 1;

    // Web energy regenerates smoothly (faster with upgraded suits & backpacks)
    p.webEnergy = Math.min(
      p.maxWebEnergy,
      p.webEnergy + dt * 22 * suit.webRegenMult * (bp?.webRegenMult ?? 1)
    );

    if (jumpPressed) p.jumpBuffer = 0.14;
    else if (p.jumpBuffer > 0) p.jumpBuffer -= dt;

    if (p.grounded) p.coyoteTimer = 0.12;
    else if (p.coyoteTimer > 0) p.coyoteTimer -= dt;

    if (Math.abs(moveX) > 0.12 && p.wallJumpLock <= 0) {
      p.facing = moveX > 0 ? 1 : -1;
    }

    // Dash / Dodge
    if (dashPressed && p.dashCooldown <= 0) {
      if (p.crouching) {
        p.y -= STAND_H - CROUCH_H;
        p.h = STAND_H;
        p.crouching = false;
      }
      p.dashTimer = 0.18;
      p.dashCooldown = 0.55 * suit.dashCooldownMult;
      p.invulnTimer = Math.max(p.invulnTimer, 0.24);
      p.swingAnchor = null;
      p.vx = p.facing * 720 * totalSpeedMult;
      p.vy = 0;
      p.squashX = 1.3;
      p.squashY = 0.78;
      audioEngine.playDash();
      this.spawnBurst(p.x + p.w * 0.5, p.y + p.h * 0.5, mount?.glowColor ?? suit.webColor, 7, 130);
    }

    // Web Shot (single / double / triple fan, horizontally OR straight up into the air!)
    if (shootPressed && p.shootCooldown <= 0 && p.webEnergy >= 10) {
      p.shootCooldown = suit.shootCooldown;
      p.webEnergy -= 10;
      if (shootUp) {
        p.aimUpTimer = 0.24;
        const baseX = p.x + p.w * 0.5 + p.facing * 6;
        const baseY = p.y - 2;
        if (suit.webCount === 1) {
          this.projectiles.push({
            id: this.nextProjectileId++,
            owner: 'player',
            kind: 'web',
            x: baseX,
            y: baseY,
            vx: 0,
            vy: -900,
            radius: 7,
            damage: suit.webDamage + webBonusDmg,
            life: 1.0,
            gravity: 35,
          });
        } else if (suit.webCount === 2) {
          for (const dx of [-10, 10]) {
            this.projectiles.push({
              id: this.nextProjectileId++,
              owner: 'player',
              kind: 'web',
              x: baseX + dx,
              y: baseY,
              vx: dx * 9,
              vy: -930,
              radius: 7.5,
              damage: suit.webDamage + webBonusDmg,
              life: 1.05,
              gravity: 25,
            });
          }
        } else {
          for (const vx of [-140, 0, 140]) {
            this.projectiles.push({
              id: this.nextProjectileId++,
              owner: 'player',
              kind: 'web',
              x: baseX,
              y: baseY,
              vx,
              vy: -960,
              radius: 8,
              damage: suit.webDamage + webBonusDmg,
              life: 1.1,
              gravity: 20,
            });
          }
        }
        audioEngine.playWebShoot();
        this.addFloatingText(baseX, p.y - 10, 'THWIP ↑', suit.webColor, 18);
        if (multiplayerManager.isConnected()) {
          multiplayerManager.sendShotFired({
            x: baseX,
            y: baseY,
            vx: 0,
            vy: -900,
            w: 14,
            h: 14,
            color: suit.webColor,
          });
        }
      } else {
        const baseX = p.x + p.w * 0.5 + p.facing * 18;
        const baseY = p.y + (p.crouching ? 12 : 22);
        if (suit.webCount === 1) {
          this.projectiles.push({
            id: this.nextProjectileId++,
            owner: 'player',
            kind: 'web',
            x: baseX,
            y: baseY,
            vx: p.facing * 880,
            vy: -20,
            radius: 7,
            damage: suit.webDamage + webBonusDmg,
            life: 1.0,
            gravity: 70,
          });
        } else if (suit.webCount === 2) {
          for (const dy of [-9, 9]) {
            this.projectiles.push({
              id: this.nextProjectileId++,
              owner: 'player',
              kind: 'web',
              x: baseX,
              y: baseY + dy,
              vx: p.facing * 920,
              vy: dy * 3,
              radius: 7.5,
              damage: suit.webDamage + webBonusDmg,
              life: 1.05,
              gravity: 40,
            });
          }
        } else {
          for (const vy of [-135, 0, 135]) {
            this.projectiles.push({
              id: this.nextProjectileId++,
              owner: 'player',
              kind: 'web',
              x: baseX,
              y: baseY,
              vx: p.facing * 950,
              vy,
              radius: 8,
              damage: suit.webDamage + webBonusDmg,
              life: 1.1,
              gravity: 25,
            });
          }
        }
        audioEngine.playWebShoot();
        if (multiplayerManager.isConnected()) {
          multiplayerManager.sendShotFired({
            x: baseX,
            y: baseY,
            vx: p.facing * 880,
            vy: -20,
            w: 14,
            h: 14,
            color: suit.webColor,
          });
        }
      this.addFloatingText(
        p.x + p.w * 0.5 + p.facing * 18,
        p.y - 6,
        suit.id === 'volt'
          ? 'ZAP!'
          : suit.id === 'cosmic'
          ? 'NOVA!'
          : suit.id === 'phoenix'
          ? 'SOLAR!'
          : suit.id === 'cryo'
          ? 'CRYO!'
          : suit.id === 'pharaoh'
          ? 'OR!'
          : suit.id === 'omega'
          ? 'OMÉGA!'
          : suit.id === 'aquaman'
          ? 'AQUA!'
          : suit.id === 'zeus'
          ? 'FOUDRE!'
          : suit.id === 'santa'
          ? 'HO HO!'
          : suit.id === 'spider2027'
          ? '2027!'
          : suit.id === 'astronaut'
          ? 'ORBITE!'
          : 'THWIP!',
        suit.webColor,
        18
      );
      }
    }

    // Melee strike / lunge kick
    if (meleePressed && p.attackCooldown <= 0) {
      p.attackTimer = 0.18;
      p.attackCooldown = 0.28;
      p.comboStep = (p.comboStep + 1) % 3;
      p.vx += p.facing * (p.grounded ? 190 : 120) * totalSpeedMult;
      audioEngine.playMelee();
      this.performMeleeHit();
    }

    // Start Web Swing
    if (swingPressed && !p.swingAnchor && p.swingCooldown <= 0) {
      const anchor = this.findNearestAnchor();
      if (anchor) {
        p.swingAnchor = anchor;
        const px = p.x + p.w * 0.5;
        const py = p.y + 20;
        p.swingLength = Math.max(95, Math.min(255, dist(px, py, anchor.x, anchor.y)));
        p.jumpsRemaining = 2 + totalExtraJumps;
        if (Math.abs(p.vx) < 220) {
          p.vx += p.facing * 190;
        }
        audioEngine.playSwing();
        this.spawnBurst(anchor.x, anchor.y, '#f8fafc', 5, 90);
      }
    }

    // Active Dash motion
    if (p.dashTimer > 0) {
      p.dashTimer -= dt;
      this.particles.push({
        x: p.x + p.w * 0.5,
        y: p.y + p.h * 0.5,
        vx: 0,
        vy: 0,
        size: 16,
        color: '#ef4444',
        alpha: 0.45,
        life: 0.14,
        maxLife: 0.14,
        gravity: 0,
      });
    } else if (p.swingAnchor && swingHeld) {
      // Pendulum Web-Swinging Physics
      const ax = p.swingAnchor.x;
      const ay = p.swingAnchor.y;
      const px = p.x + p.w * 0.5;
      const py = p.y + 20;

      p.vy += 1280 * dt;
      p.vx += moveX * 520 * dt;

      const dx = px - ax;
      const dy = py - ay;
      const curDist = Math.hypot(dx, dy) || 1;
      if (curDist > p.swingLength) {
        const nx = dx / curDist;
        const ny = dy / curDist;
        const pullX = ax + nx * p.swingLength;
        const pullY = ay + ny * p.swingLength;
        p.x = pullX - p.w * 0.5;
        p.y = pullY - 20;
        // Remove outward radial velocity
        const radialVel = p.vx * nx + p.vy * ny;
        if (radialVel > 0) {
          p.vx -= radialVel * nx;
          p.vy -= radialVel * ny;
        }
        // Subtle swing boost for joyous feel
        p.vx *= 1.004;
      }

      // Release swing with jump boost!
      if (jumpPressed) {
        p.swingAnchor = null;
        p.swingCooldown = 0.18;
        p.vy = Math.min(p.vy - 340, -640);
        p.vx = p.vx * 1.16 + moveX * 140;
        p.jumpsRemaining = 1 + totalExtraJumps;
        p.squashX = 0.78;
        p.squashY = 1.28;
        audioEngine.playJump();
        this.spawnBurst(px, py, '#f8fafc', 7, 140);
      }
    } else {
      // Release swing when button let go
      if (p.swingAnchor && !swingHeld) {
        p.swingAnchor = null;
        p.swingCooldown = 0.14;
        if (p.vy > -180) p.vy -= 140;
      }

      // Crisp horizontal movement (with playful slight slide on ice platforms)
      const onIce =
        p.grounded &&
        this.level.platforms.some(
          (pl) =>
            !pl.broken &&
            pl.kind === 'ice' &&
            Math.abs(p.y + p.h - pl.y) < 6 &&
            p.x + p.w > pl.x &&
            p.x < pl.x + pl.w
        );
      const maxSpeed = (onIce ? 430 : 385) * totalSpeedMult * (p.crouching ? 0.42 : 1);
      const accel = (p.grounded ? (onIce ? 1150 : 2600) : 1700) * totalSpeedMult * (p.crouching ? 0.65 : 1);
      const friction = p.grounded ? (onIce ? 420 : 2200) : 380;

      if (p.wallJumpLock <= 0) {
        if (Math.abs(moveX) > 0.08) {
          p.vx += moveX * accel * dt;
          if (Math.abs(p.vx) > maxSpeed && p.grounded) {
            p.vx += (Math.sign(moveX) * maxSpeed - p.vx) * Math.min(1, dt * 10);
          } else if (Math.abs(p.vx) > Math.max(580, maxSpeed * 1.1)) {
            p.vx = Math.sign(p.vx) * Math.max(580, maxSpeed * 1.1);
          }
        } else {
          if (Math.abs(p.vx) <= friction * dt) p.vx = 0;
          else p.vx -= Math.sign(p.vx) * friction * dt;
        }
      }

      // Mount exhaust/dust trail when riding fast
      if (mount && Math.abs(p.vx) > 220 && Math.random() < 0.4) {
        this.particles.push({
          x: p.x + p.w * 0.5 - p.facing * 20,
          y: p.y + p.h - 10,
          vx: -p.facing * 40,
          vy: -12 + Math.random() * 24,
          size: mount.id === 'jet' ? 5 : 6,
          color: mount.glowColor,
          alpha: 0.65,
          life: 0.22,
          maxLife: 0.22,
          gravity: 0,
          kind: 'smoke',
        });
      }

      // Gravity + wall slide clamp + Jet Mount hover/glide!
      const isGliding = Boolean(mount?.canGlide && jumpHeld && p.vy > 0 && !p.grounded);
      const gravity = isGliding ? 260 : p.vy < 0 && !jumpHeld ? 2150 : 1480;
      p.vy += gravity * dt;
      if (isGliding && p.vy > 110) {
        p.vy = 110;
      }
      if (p.onWall !== 0 && p.vy > 190 && moveX * p.onWall > 0) {
        p.vy = 190;
      }
      p.vy = Math.min(p.vy, 980);

      // Jump / Wall-jump / Multi-jump
      if (p.jumpBuffer > 0) {
        if (p.coyoteTimer > 0) {
          p.vy = -610 * jumpBoost;
          p.grounded = false;
          p.coyoteTimer = 0;
          p.jumpBuffer = 0;
          p.jumpsRemaining = 1 + totalExtraJumps;
          p.squashX = 0.8;
          p.squashY = 1.24;
          audioEngine.playJump();
        } else if (p.onWall !== 0) {
          p.vy = -590 * jumpBoost;
          p.vx = -p.onWall * 410;
          p.facing = (-p.onWall) as 1 | -1;
          p.wallJumpLock = 0.14;
          p.jumpBuffer = 0;
          p.jumpsRemaining = 1 + totalExtraJumps;
          p.squashX = 0.82;
          p.squashY = 1.22;
          audioEngine.playJump();
          this.spawnBurst(p.x + (p.onWall > 0 ? p.w : 0), p.y + p.h * 0.5, '#cbd5e1', 6, 120);
        } else if (p.jumpsRemaining > 0) {
          p.vy = -560 * jumpBoost;
          p.jumpsRemaining -= 1;
          p.jumpBuffer = 0;
          p.squashX = 0.82;
          p.squashY = 1.2;
          audioEngine.playDoubleJump();
          this.spawnBurst(p.x + p.w * 0.5, p.y + p.h, mount?.glowColor ?? '#f8fafc', 7, 130);
        }
      }
    }

    // Move & collide X
    p.x += p.vx * dt;
    p.x = Math.max(0, Math.min(this.level.width - p.w, p.x));
    p.onWall = 0;
    for (const pl of this.level.platforms) {
      if (pl.broken) continue;
      if (aabbOverlap(p.x, p.y + 4, p.w, p.h - 8, pl.x, pl.y, pl.w, pl.h)) {
        if (p.vx > 0) {
          p.x = pl.x - p.w;
          p.onWall = 1;
          p.vx = 0;
        } else if (p.vx < 0) {
          p.x = pl.x + pl.w;
          p.onWall = -1;
          p.vx = 0;
        }
      }
    }

    // Move & collide Y
    const wasGrounded = p.grounded;
    p.grounded = false;
    p.y += p.vy * dt;
    let standingPlatform: Platform | null = null;
    for (const pl of this.level.platforms) {
      if (pl.broken) continue;
      if (aabbOverlap(p.x + 2, p.y, p.w - 4, p.h, pl.x, pl.y, pl.w, pl.h)) {
        if (p.vy >= 0 && p.y + p.h - p.vy * dt <= pl.y + 18) {
          p.y = pl.y - p.h;
          if (!wasGrounded && p.vy > 220) {
            p.squashX = 1.22;
            p.squashY = 0.8;
          }
          p.vy = 0;
          p.grounded = true;
          p.jumpsRemaining = 2 + totalExtraJumps;
          standingPlatform = pl;
          if (pl.kind === 'crumble' && !pl.crumbleTimer) {
            pl.crumbleTimer = 0.65;
          }
        } else if (p.vy < 0 && pl.kind !== 'moving') {
          p.y = pl.y + pl.h;
          p.vy = 0;
        }
      }
    }

    // Carry player on moving platform
    if (standingPlatform && standingPlatform.kind === 'moving') {
      p.x += (standingPlatform.vx ?? 0) * dt;
      p.y += (standingPlatform.vy ?? 0) * dt;
    }

    // Pit fall respawn
    if (p.y > this.level.killY) {
      this.damagePlayer(1, true);
      if (!p.dead) {
        p.x = p.respawnX;
        p.y = p.respawnY;
        p.vx = 0;
        p.vy = 0;
        p.swingAnchor = null;
      }
    }
  }

  private performMeleeHit(): void {
    const p = this.player;
    const suit = getSuit(p.suitId);
    const reach = suit.meleeReach;
    const hitX = p.facing > 0 ? p.x + p.w - 6 : p.x - reach + 6;
    const hitY = p.y - (suit.cosmicWave ? 26 : 4);
    const hitW = reach;
    const hitH = p.h + (suit.cosmicWave ? 52 : 10);

    if (suit.cosmicWave) {
      this.particles.push({
        x: p.x + p.w * 0.5 + p.facing * 26,
        y: p.y + p.h * 0.5,
        vx: 0,
        vy: 0,
        size: 62,
        color: '#e879f9',
        alpha: 0.9,
        life: 0.28,
        maxLife: 0.28,
        gravity: 0,
        kind: 'ring',
      });
    }

    const meleeDmg = suit.meleeDamage + (getBackpack(p.backpackId)?.bonusMeleeDamage ?? 0);
    let hitSomething = false;
    for (const e of this.level.enemies) {
      if (!e.alive) continue;
      if (aabbOverlap(hitX, hitY, hitW, hitH, e.x, e.y, e.w, e.h)) {
        this.damageEnemy(e, meleeDmg);
        hitSomething = true;
      }
    }

    if (this.boss && !this.boss.defeated) {
      if (aabbOverlap(hitX, hitY, hitW, hitH, this.boss.x, this.boss.y, this.boss.w, this.boss.h)) {
        this.damageBoss(meleeDmg);
        hitSomething = true;
      }
    }

    if (hitSomething) {
      this.hitstopTimer = 0.04;
      this.shakeMag = Math.max(this.shakeMag, suit.cosmicWave ? 12 : 8);
      gamepadManager.vibrate(85, 0.35, 0.6);
    }
  }

  private damageEnemy(e: Enemy, amount: number, fromRemote = false): void {
    if (!e.alive) return;
    if (multiplayerManager.isConnected() && !multiplayerManager.isHost() && !fromRemote) {
      multiplayerManager.sendEnemyHit(e.id, amount);
    }
    e.hp -= amount;
    e.flashTimer = 0.14;
    e.vx = this.player.facing * 160;
    this.combo += 1;
    this.comboTimer = 3.2;
    this.score += 50 * Math.min(5, this.combo);

    if (e.hp <= 0) {
      e.alive = false;
      this.score += 150;
      const suit = getSuit(this.player.suitId);
      if (suit.lifeStealEveryKills > 0) {
        this.player.killsTowardHeal += 1;
        if (this.player.killsTowardHeal >= suit.lifeStealEveryKills) {
          this.player.killsTowardHeal = 0;
          if (this.player.hp < this.player.maxHp) {
            this.player.hp += 1;
            this.addFloatingText(this.player.x + 16, this.player.y - 12, '+1 VIE', '#4ade80', 22);
          }
        }
      }
      audioEngine.playEnemyDefeat();
      this.spawnBurst(e.x + e.w * 0.5, e.y + e.h * 0.5, '#facc15', 14, 240);
      this.addFloatingText(
        e.x + e.w * 0.5,
        e.y,
        this.combo >= 3 ? 'POW!' : 'BAM!',
        '#facc15',
        26
      );
    } else {
      audioEngine.playHit();
      this.spawnBurst(e.x + e.w * 0.5, e.y + e.h * 0.5, '#f8fafc', 7, 150);
      this.addFloatingText(e.x + e.w * 0.5, e.y, 'PAF!', '#fef08a', 20);
    }

    if (multiplayerManager.isHost()) {
      multiplayerManager.broadcastEnemySync(e.id, Math.max(0, e.hp), e.alive);
    }
  }

  private damageBoss(amount: number, fromRemote = false): void {
    const b = this.boss;
    if (!b || b.defeated || (b.invulnTimer > 0 && !fromRemote)) return;
    if (multiplayerManager.isConnected() && !multiplayerManager.isHost() && !fromRemote) {
      multiplayerManager.sendBossHit(amount);
    }
    b.hp -= amount;
    b.flashTimer = 0.12;
    this.combo += 1;
    this.comboTimer = 3.4;
    this.score += 100;
    audioEngine.playHit();
    this.spawnBurst(b.x + b.w * 0.5, b.y + b.h * 0.5, '#facc15', 9, 200);
    this.addFloatingText(b.x + b.w * 0.5, b.y - 10, `-${amount}`, '#fde047', 24);

    // Phase escalation
    const ratio = b.hp / b.maxHp;
    if (b.phase === 1 && ratio <= 0.65) {
      b.phase = 2;
      b.invulnTimer = 0.8;
      this.shakeMag = 14;
      audioEngine.playBossRoar();
      gamepadManager.vibrate(240, 0.5, 0.9);
      this.addFloatingText(b.x + b.w * 0.5, b.y - 36, 'PHASE 2 !', '#f43f5e', 34);
    } else if (b.phase === 2 && ratio <= 0.3) {
      b.phase = 3;
      b.invulnTimer = 0.8;
      this.shakeMag = 16;
      audioEngine.playBossRoar();
      gamepadManager.vibrate(280, 0.6, 1.0);
      this.addFloatingText(b.x + b.w * 0.5, b.y - 36, 'RAGE FINALE !', '#a855f7', 36);
    }

    if (b.hp <= 0) {
      b.defeated = true;
      b.hp = 0;
      this.score += 2000;
      this.shakeMag = 22;
      audioEngine.playExplosion();
      audioEngine.playLevelClear();
      gamepadManager.vibrate(400, 0.7, 1.0);
      this.spawnBurst(b.x + b.w * 0.5, b.y + b.h * 0.5, '#f97316', 32, 340);
      this.spawnBurst(b.x + b.w * 0.5, b.y + b.h * 0.5, '#facc15', 22, 260);
      this.level.exit.active = true;
      this.addFloatingText(b.x + b.w * 0.5, b.y - 20, 'VICTOIRE !', '#fde047', 42);
      // Immediately complete boss level after dramatic beat
      const tId = window.setTimeout(() => {
        if (!this.finished) this.completeLevel();
      }, 1500);
      this.pendingTimers.push(tId);
    }

    if (multiplayerManager.isHost()) {
      multiplayerManager.broadcastBossSync(Math.max(0, b.hp), b.phase, b.defeated);
    }
  }

  private damagePlayer(amount: number, fromPit = false): void {
    const p = this.player;
    if (p.dead || (p.invulnTimer > 0 && !fromPit)) return;
    p.hp = Math.max(0, p.hp - amount);
    this.damageTaken += amount;
    p.invulnTimer = 1.25;
    p.flashTimer = 0.25;
    p.spiderSenseTimer = 0;
    this.combo = 0;
    this.shakeMag = 14;
    if (!fromPit) {
      p.vy = -340;
      p.vx = -p.facing * 240;
    }
    audioEngine.playPlayerHurt();
    gamepadManager.vibrate(200, 0.6, 0.9);
    this.spawnBurst(p.x + p.w * 0.5, p.y + p.h * 0.5, '#ef4444', 12, 200);

    if (p.hp <= 0) {
      p.dead = true;
      this.finished = true;
      const tId = window.setTimeout(() => {
        this.callbacks.onPlayerDefeated();
      }, 650);
      this.pendingTimers.push(tId);
    }
  }

  private updatePickups(): void {
    const p = this.player;
    const suit = getSuit(p.suitId);
    const magnetRadius =
      suit.tokenMagnetRadius +
      (getMount(p.mountId)?.magnetBonus ?? 0) +
      (getBackpack(p.backpackId)?.magnetBonus ?? 0);
    const px = p.x + p.w * 0.5;
    const py = p.y + p.h * 0.5;
    for (const pk of this.level.pickups) {
      if (pk.collected) continue;
      const d = dist(px, py, pk.x, pk.y);
      if (pk.kind === 'token' && d < magnetRadius && d > 28) {
        pk.x += ((px - pk.x) / d) * 6.4;
        pk.y += ((py - pk.y) / d) * 6.4;
      }
      if (d < 38) {
        pk.collected = true;
        if (multiplayerManager.isConnected()) {
          multiplayerManager.sendPickupCollected(pk.id);
        }
        audioEngine.playPickup(pk.kind);
        if (pk.kind === 'token') {
          this.tokensCollected += 1;
          this.score += 100;
          this.spawnBurst(pk.x, pk.y, '#fbbf24', 7, 130);
        } else if (pk.kind === 'health') {
          p.hp = Math.min(p.maxHp, p.hp + 2);
          this.addFloatingText(pk.x, pk.y - 12, '+2 VIE', '#4ade80', 22);
          this.spawnBurst(pk.x, pk.y, '#4ade80', 9, 150);
        } else {
          p.webEnergy = p.maxWebEnergy;
          this.addFloatingText(pk.x, pk.y - 12, 'TOILES MAX', '#7dd3fc', 20);
          this.spawnBurst(pk.x, pk.y, '#7dd3fc', 9, 150);
        }
      }
    }
  }

  private updateCheckpoints(): void {
    const p = this.player;
    for (const cp of this.level.checkpoints) {
      if (cp.activated) continue;
      if (aabbOverlap(p.x, p.y, p.w, p.h, cp.x - 28, cp.y - 80, 56, 80)) {
        cp.activated = true;
        p.respawnX = cp.x - p.w * 0.5;
        p.respawnY = cp.y - p.h - 4;
        this.checkpointNotice = 2.0;
        audioEngine.playCheckpoint();
        this.addFloatingText(cp.x, cp.y - 76, 'POINT DE CONTRÔLE', '#38bdf8', 22);
        this.spawnBurst(cp.x, cp.y - 50, '#38bdf8', 14, 180);
      }
    }
  }

  private updateHazards(): void {
    const p = this.player;
    for (const h of this.level.hazards) {
      if (aabbOverlap(p.x + 4, p.y + 4, p.w - 8, p.h - 6, h.x, h.y, h.w, h.h)) {
        this.damagePlayer(1);
      }
    }
  }

  private updateEnemies(dt: number): void {
    const p = this.player;
    const px = p.x + p.w * 0.5;
    const py = p.y + p.h * 0.5;

    for (const e of this.level.enemies) {
      if (!e.alive) continue;
      e.animTime += dt;
      if (e.flashTimer > 0) e.flashTimer -= dt;
      if (e.webbedTimer > 0) e.webbedTimer -= dt;
      if (e.attackCooldown > 0) e.attackCooldown -= dt;

      const slowFactor = e.webbedTimer > 0 ? 0.25 : 1;
      const ex = e.x + e.w * 0.5;
      const ey = e.y + e.h * 0.5;
      const d = dist(px, py, ex, ey);

      if (d < 210 && e.attackCooldown < 0.35 && e.webbedTimer <= 0) {
        if (p.spiderSenseTimer <= 0) audioEngine.playSpiderSense();
        p.spiderSenseTimer = 0.28;
      }

      if (e.kind === 'drone') {
        e.x += e.vx * slowFactor * dt;
        e.y = e.baseY + Math.sin(this.worldTime * 3 + e.animTime) * 18;
        if (e.x < e.patrolMinX) {
          e.x = e.patrolMinX;
          e.vx = Math.abs(e.vx);
        } else if (e.x > e.patrolMaxX) {
          e.x = e.patrolMaxX;
          e.vx = -Math.abs(e.vx);
        }
        e.facing = px >= ex ? 1 : -1;
        if (d < 420 && e.attackCooldown <= 0 && e.webbedTimer <= 0) {
          e.attackCooldown = 2.4;
          const ang = Math.atan2(py - ey, px - ex);
          this.projectiles.push({
            id: this.nextProjectileId++,
            owner: 'enemy',
            kind: 'laser',
            x: ex,
            y: ey,
            vx: Math.cos(ang) * 320,
            vy: Math.sin(ang) * 320,
            radius: 6,
            damage: 1,
            life: 2.2,
            gravity: 0,
          });
        }
      } else if (e.kind === 'turret') {
        e.facing = px >= ex ? 1 : -1;
        if (d < 480 && e.attackCooldown <= 0 && e.webbedTimer <= 0) {
          e.attackCooldown = 2.1;
          const ang = Math.atan2(py - ey, px - ex);
          this.projectiles.push({
            id: this.nextProjectileId++,
            owner: 'enemy',
            kind: 'laser',
            x: ex + e.facing * 18,
            y: ey - 6,
            vx: Math.cos(ang) * 360,
            vy: Math.sin(ang) * 360,
            radius: 6,
            damage: 1,
            life: 2.0,
            gravity: 0,
          });
        }
      } else {
        // Thug & Stalker ground patrol
        e.x += e.vx * slowFactor * dt;
        if (e.x < e.patrolMinX) {
          e.x = e.patrolMinX;
          e.vx = Math.abs(e.vx) || 80;
        } else if (e.x > e.patrolMaxX) {
          e.x = e.patrolMaxX;
          e.vx = -Math.abs(e.vx) || -80;
        }
        e.facing = e.vx >= 0 ? 1 : -1;

        if (e.kind === 'stalker' && d < 250 && e.attackCooldown <= 0 && e.webbedTimer <= 0) {
          e.facing = px >= ex ? 1 : -1;
          e.vx = e.facing * 240;
          e.attackCooldown = 1.8;
        }
      }

      // Contact damage with player (stomp OR mount crush at high speed!)
      if (aabbOverlap(p.x + 4, p.y + 4, p.w - 8, p.h - 6, e.x + 2, e.y + 2, e.w - 4, e.h - 4)) {
        const mount = getMount(p.mountId);
        const mountCrush = Boolean(mount?.crushEnemies && (Math.abs(p.vx) > 250 || p.dashTimer > 0));
        if (mountCrush) {
          const isRocketMount = mount?.id === 'rocket';
          const isUnicornMount = mount?.id === 'unicorn';
          const isFalconMount = mount?.id === 'falcon';
          const isSheepMount = mount?.id === 'lightning_sheep';
          const isDragonMount = mount?.id === 'dragon';
          const isSharkMount = mount?.id === 'shark';
          const isTrexMount = mount?.id === 'trex';
          this.damageEnemy(
            e,
            isRocketMount
              ? 42
              : isUnicornMount
              ? 34
              : isFalconMount
              ? 28
              : isSheepMount
              ? 24
              : isDragonMount
              ? 18
              : isSharkMount
              ? 12
              : isTrexMount
              ? 8
              : 4
          );
          this.addFloatingText(
            e.x + e.w * 0.5,
            e.y - 10,
            isRocketMount
              ? 'FUSÉE!'
              : isUnicornMount
              ? 'MAGIE!'
              : isFalconMount
              ? 'PIQUÉ!'
              : isSheepMount
              ? 'ZAP!'
              : isDragonMount
              ? 'BRÛLE!'
              : isSharkMount
              ? 'CHOMP!'
              : isTrexMount
              ? 'ROAR!'
              : 'BAM!',
            mount!.accent,
            isRocketMount || isUnicornMount || isFalconMount || isSheepMount || isDragonMount || isSharkMount || isTrexMount ? 24 : 20
          );
        } else if (p.vy > 60 && p.y + p.h - p.vy * dt <= e.y + 20) {
          p.vy = -520;
          p.jumpsRemaining = 1;
          this.damageEnemy(e, 2);
        } else if (e.webbedTimer <= 0) {
          this.damagePlayer(1);
        }
      }
    }
  }

  private updateBoss(dt: number): void {
    const b = this.boss;
    if (!b || b.defeated) return;
    const p = this.player;
    const px = p.x + p.w * 0.5;
    const py = p.y + p.h * 0.5;
    const bx = b.x + b.w * 0.5;
    const by = b.y + b.h * 0.5;

    b.animTime += dt;
    if (b.flashTimer > 0) b.flashTimer -= dt;
    if (b.invulnTimer > 0) b.invulnTimer -= dt;
    b.stateTimer -= dt;
    b.facing = px >= bx ? 1 : -1;

    const speedMult = b.phase === 3 ? 1.45 : b.phase === 2 ? 1.22 : 1.0;

    if (b.kind === 'goblin') {
      // Le Bouffon Noir (Aerial Glider Boss)
      if (b.state === 'hover') {
        b.targetX = b.arenaLeft + 140 + ((Math.sin(this.worldTime * 0.9 * speedMult) + 1) * 0.5) * (b.arenaRight - b.arenaLeft - 280);
        b.targetY = 230 + Math.sin(this.worldTime * 2.1) * 45;
        b.x += (b.targetX - bx) * dt * 2.4 * speedMult;
        b.y += (b.targetY - by) * dt * 2.4 * speedMult;

        if (b.stateTimer <= 0) {
          b.state = 'telegraph';
          b.stateTimer = 0.55;
          b.attackIndex = (b.attackIndex + 1) % 3;
          p.spiderSenseTimer = 0.65;
          audioEngine.playSpiderSense();
        }
      } else if (b.state === 'telegraph') {
        if (b.stateTimer <= 0) {
          if (b.attackIndex === 0) {
            b.state = 'bombard';
            b.stateTimer = 1.4;
          } else if (b.attackIndex === 1) {
            b.state = 'swoop';
            b.stateTimer = 1.05;
            b.targetX = px;
            b.targetY = b.arenaFloor - 110;
          } else {
            b.state = 'barrage';
            b.stateTimer = 0.9;
            const shots = b.phase >= 2 ? 5 : 3;
            for (let i = 0; i < shots; i++) {
              const spread = (i - (shots - 1) * 0.5) * 0.24;
              const ang = Math.atan2(py - by, px - bx) + spread;
              this.projectiles.push({
                id: this.nextProjectileId++,
                owner: 'boss',
                kind: 'laser',
                x: bx,
                y: by,
                vx: Math.cos(ang) * 390 * speedMult,
                vy: Math.sin(ang) * 390 * speedMult,
                radius: 8,
                damage: 1,
                life: 2.8,
                gravity: 0,
              });
            }
            audioEngine.playWebShoot();
          }
        }
      } else if (b.state === 'bombard') {
        b.x += Math.sin(this.worldTime * 3.5) * 260 * speedMult * dt;
        b.x = Math.max(b.arenaLeft, Math.min(b.arenaRight - b.w, b.x));
        if (Math.floor((b.stateTimer + dt) * (b.phase >= 2 ? 3.2 : 2.1)) !== Math.floor(b.stateTimer * (b.phase >= 2 ? 3.2 : 2.1))) {
          this.projectiles.push({
            id: this.nextProjectileId++,
            owner: 'boss',
            kind: 'pumpkin',
            x: bx,
            y: by + 24,
            vx: (px - bx) * 0.65,
            vy: -140,
            radius: 13,
            damage: 1,
            life: 2.5,
            gravity: 680,
          });
        }
        if (b.stateTimer <= 0) {
          b.state = 'hover';
          b.stateTimer = 1.35 / speedMult;
        }
      } else if (b.state === 'swoop') {
        b.x += (b.targetX - bx) * dt * 4.5 * speedMult;
        b.y += (b.targetY - by) * dt * 4.5 * speedMult;
        if (b.stateTimer <= 0) {
          b.state = 'hover';
          b.stateTimer = 1.5 / speedMult;
        }
      } else {
        if (b.stateTimer <= 0) {
          b.state = 'hover';
          b.stateTimer = 1.4 / speedMult;
        }
      }
    } else if (b.kind === 'frost') {
      // Le Colosse de Givre (World 3 Snow Final Boss)
      if (b.state === 'idle') {
        b.y += (b.arenaFloor - b.h - b.y) * Math.min(1, dt * 10);
        b.x += Math.sign(px - bx) * 125 * speedMult * dt;
        b.x = Math.max(b.arenaLeft, Math.min(b.arenaRight - b.w, b.x));
        if (b.stateTimer <= 0) {
          b.state = 'telegraph';
          b.stateTimer = 0.52;
          b.attackIndex = (b.attackIndex + 1) % 3;
          p.spiderSenseTimer = 0.65;
          audioEngine.playSpiderSense();
        }
      } else if (b.state === 'telegraph') {
        if (b.stateTimer <= 0) {
          if (b.attackIndex === 0) {
            // Sliding cryo-dash across arena
            b.state = 'swoop';
            b.stateTimer = 0.95;
            b.vx = Math.sign(px - bx) * 560 * speedMult;
            audioEngine.playBossRoar();
          } else if (b.attackIndex === 1) {
            // Fan volley of razor ice shards
            b.state = 'barrage';
            b.stateTimer = 0.95;
            const count = b.phase >= 3 ? 7 : b.phase >= 2 ? 5 : 4;
            for (let i = 0; i < count; i++) {
              const ang = Math.atan2(py - by, px - bx) + (i - (count - 1) * 0.5) * 0.19;
              this.projectiles.push({
                id: this.nextProjectileId++,
                owner: 'boss',
                kind: 'iceshard',
                x: bx,
                y: by - 12,
                vx: Math.cos(ang) * 440 * speedMult,
                vy: Math.sin(ang) * 440 * speedMult,
                radius: 9,
                damage: 1,
                life: 2.6,
                gravity: 40,
              });
            }
            audioEngine.playWebShoot();
          } else {
            // Leaping frost shockwave slam
            b.state = 'leap';
            b.stateTimer = 1.1;
            b.vx = Math.sign(px - bx) * 340 * speedMult;
            b.vy = -740;
          }
        }
      } else if (b.state === 'swoop') {
        b.x += b.vx * dt;
        if (b.x <= b.arenaLeft) {
          b.x = b.arenaLeft;
          b.vx = Math.abs(b.vx) * 0.6;
          this.shakeMag = 10;
        } else if (b.x >= b.arenaRight - b.w) {
          b.x = b.arenaRight - b.w;
          b.vx = -Math.abs(b.vx) * 0.6;
          this.shakeMag = 10;
        }
        this.spawnBurst(bx, b.arenaFloor - 6, '#bae6fd', 1, 90);
        if (b.stateTimer <= 0) {
          b.vx = 0;
          b.state = 'idle';
          b.stateTimer = 1.1 / speedMult;
        }
      } else if (b.state === 'leap') {
        b.vy += 1550 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.x = Math.max(b.arenaLeft, Math.min(b.arenaRight - b.w, b.x));
        if (b.y + b.h >= b.arenaFloor) {
          b.y = b.arenaFloor - b.h;
          b.vy = 0;
          b.vx = 0;
          this.shakeMag = 18;
          this.particles.push({
            x: bx,
            y: b.arenaFloor - 12,
            vx: 0,
            vy: 0,
            size: 72,
            color: '#7dd3fc',
            alpha: 0.95,
            life: 0.4,
            maxLife: 0.4,
            gravity: 0,
            kind: 'ring',
          });
          // Send two ground ice shards left & right on slam
          for (const dir of [-1, 1]) {
            this.projectiles.push({
              id: this.nextProjectileId++,
              owner: 'boss',
              kind: 'iceshard',
              x: bx + dir * 32,
              y: b.arenaFloor - 26,
              vx: dir * 400 * speedMult,
              vy: 0,
              radius: 10,
              damage: 1,
              life: 2.2,
              gravity: 0,
            });
          }
          audioEngine.playExplosion();
          b.state = 'idle';
          b.stateTimer = 1.15 / speedMult;
        }
      } else {
        b.y += (b.arenaFloor - b.h - b.y) * Math.min(1, dt * 8);
        if (b.stateTimer <= 0) {
          b.state = 'idle';
          b.stateTimer = 1.2 / speedMult;
        }
      }
    } else if (b.kind === 'scorpion') {
      // Le Scorpion de Sable (World 4 Desert Final Boss)
      if (b.state === 'idle') {
        b.y += (b.arenaFloor - b.h - b.y) * Math.min(1, dt * 10);
        b.x += Math.sign(px - bx) * 148 * speedMult * dt;
        b.x = Math.max(b.arenaLeft, Math.min(b.arenaRight - b.w, b.x));
        if (b.stateTimer <= 0) {
          b.state = 'telegraph';
          b.stateTimer = 0.48;
          b.attackIndex = (b.attackIndex + 1) % 3;
          p.spiderSenseTimer = 0.65;
          audioEngine.playSpiderSense();
        }
      } else if (b.state === 'telegraph') {
        if (b.stateTimer <= 0) {
          if (b.attackIndex === 0) {
            // Armored claw rush charge
            b.state = 'swoop';
            b.stateTimer = 0.9;
            b.vx = Math.sign(px - bx) * 600 * speedMult;
            audioEngine.playBossRoar();
          } else if (b.attackIndex === 1) {
            // Venomous sandblast stinger barrage
            b.state = 'barrage';
            b.stateTimer = 0.9;
            const shots = b.phase >= 3 ? 6 : b.phase >= 2 ? 5 : 4;
            for (let i = 0; i < shots; i++) {
              const ang = Math.atan2(py - (by - 40), px - bx) + (i - (shots - 1) * 0.5) * 0.18;
              this.projectiles.push({
                id: this.nextProjectileId++,
                owner: 'boss',
                kind: 'sandblast',
                x: bx,
                y: by - 40,
                vx: Math.cos(ang) * 450 * speedMult,
                vy: Math.sin(ang) * 450 * speedMult - 60,
                radius: 10,
                damage: 1,
                life: 2.8,
                gravity: 260,
              });
            }
            audioEngine.playWebShoot();
          } else {
            // Leaping sand shockwave slam
            b.state = 'leap';
            b.stateTimer = 1.05;
            b.vx = Math.sign(px - bx) * 380 * speedMult;
            b.vy = -760;
          }
        }
      } else if (b.state === 'swoop') {
        b.x += b.vx * dt;
        if (b.x <= b.arenaLeft) {
          b.x = b.arenaLeft;
          b.vx = Math.abs(b.vx) * 0.6;
          this.shakeMag = 12;
        } else if (b.x >= b.arenaRight - b.w) {
          b.x = b.arenaRight - b.w;
          b.vx = -Math.abs(b.vx) * 0.6;
          this.shakeMag = 12;
        }
        this.spawnBurst(bx, b.arenaFloor - 6, '#fbbf24', 2, 100);
        if (b.stateTimer <= 0) {
          b.vx = 0;
          b.state = 'idle';
          b.stateTimer = 1.0 / speedMult;
        }
      } else if (b.state === 'leap') {
        b.vy += 1600 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.x = Math.max(b.arenaLeft, Math.min(b.arenaRight - b.w, b.x));
        if (b.y + b.h >= b.arenaFloor) {
          b.y = b.arenaFloor - b.h;
          b.vy = 0;
          b.vx = 0;
          this.shakeMag = 20;
          this.particles.push({
            x: bx,
            y: b.arenaFloor - 12,
            vx: 0,
            vy: 0,
            size: 82,
            color: '#fbbf24',
            alpha: 0.95,
            life: 0.42,
            maxLife: 0.42,
            gravity: 0,
            kind: 'ring',
          });
          for (const dir of [-1, 1]) {
            this.projectiles.push({
              id: this.nextProjectileId++,
              owner: 'boss',
              kind: 'sandblast',
              x: bx + dir * 36,
              y: b.arenaFloor - 26,
              vx: dir * 430 * speedMult,
              vy: 0,
              radius: 11,
              damage: 1,
              life: 2.3,
              gravity: 0,
            });
          }
          audioEngine.playExplosion();
          b.state = 'idle';
          b.stateTimer = 1.05 / speedMult;
        }
      } else {
        b.y += (b.arenaFloor - b.h - b.y) * Math.min(1, dt * 8);
        if (b.stateTimer <= 0) {
          b.state = 'idle';
          b.stateTimer = 1.1 / speedMult;
        }
      }
    } else if (b.kind === 'trex') {
      // Le T-Rex (World 5 Jurassic Final Boss)
      if (b.state === 'idle') {
        b.y += (b.arenaFloor - b.h - b.y) * Math.min(1, dt * 10);
        b.x += Math.sign(px - bx) * 158 * speedMult * dt;
        b.x = Math.max(b.arenaLeft, Math.min(b.arenaRight - b.w, b.x));
        if (b.stateTimer <= 0) {
          b.state = 'telegraph';
          b.stateTimer = 0.48;
          b.attackIndex = (b.attackIndex + 1) % 3;
          p.spiderSenseTimer = 0.7;
          audioEngine.playSpiderSense();
        }
      } else if (b.state === 'telegraph') {
        if (b.stateTimer <= 0) {
          if (b.attackIndex === 0) {
            // Thundering predator jaw charge
            b.state = 'swoop';
            b.stateTimer = 0.92;
            b.vx = Math.sign(px - bx) * 620 * speedMult;
            audioEngine.playBossRoar();
            this.shakeMag = 10;
          } else if (b.attackIndex === 1) {
            // Volcanic meteor roar barrage
            b.state = 'barrage';
            b.stateTimer = 1.0;
            const shots = b.phase >= 3 ? 6 : b.phase >= 2 ? 5 : 4;
            for (let i = 0; i < shots; i++) {
              const ang = Math.atan2(py - (by - 32), px - bx) + (i - (shots - 1) * 0.5) * 0.2;
              this.projectiles.push({
                id: this.nextProjectileId++,
                owner: 'boss',
                kind: 'meteor',
                x: bx + b.facing * 26,
                y: by - 36,
                vx: Math.cos(ang) * 430 * speedMult,
                vy: Math.sin(ang) * 430 * speedMult - 160,
                radius: 13,
                damage: 1,
                life: 3.0,
                gravity: 440,
              });
            }
            audioEngine.playBossRoar();
          } else {
            // Seismic T-Rex stomp leap
            b.state = 'leap';
            b.stateTimer = 1.08;
            b.vx = Math.sign(px - bx) * 390 * speedMult;
            b.vy = -790;
            audioEngine.playBossRoar();
          }
        }
      } else if (b.state === 'swoop') {
        b.x += b.vx * dt;
        if (b.x <= b.arenaLeft) {
          b.x = b.arenaLeft;
          b.vx = Math.abs(b.vx) * 0.55;
          this.shakeMag = 14;
        } else if (b.x >= b.arenaRight - b.w) {
          b.x = b.arenaRight - b.w;
          b.vx = -Math.abs(b.vx) * 0.55;
          this.shakeMag = 14;
        }
        this.spawnBurst(bx, b.arenaFloor - 6, '#f97316', 2, 110);
        if (b.stateTimer <= 0) {
          b.vx = 0;
          b.state = 'idle';
          b.stateTimer = 0.98 / speedMult;
        }
      } else if (b.state === 'leap') {
        b.vy += 1620 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.x = Math.max(b.arenaLeft, Math.min(b.arenaRight - b.w, b.x));
        if (b.y + b.h >= b.arenaFloor) {
          b.y = b.arenaFloor - b.h;
          b.vy = 0;
          b.vx = 0;
          this.shakeMag = 24;
          this.particles.push({
            x: bx,
            y: b.arenaFloor - 12,
            vx: 0,
            vy: 0,
            size: 96,
            color: '#ef4444',
            alpha: 0.95,
            life: 0.45,
            maxLife: 0.45,
            gravity: 0,
            kind: 'ring',
          });
          for (const dir of [-1, 1]) {
            this.projectiles.push({
              id: this.nextProjectileId++,
              owner: 'boss',
              kind: 'meteor',
              x: bx + dir * 42,
              y: b.arenaFloor - 28,
              vx: dir * 450 * speedMult,
              vy: -60,
              radius: 13,
              damage: 1,
              life: 2.4,
              gravity: 180,
            });
          }
          audioEngine.playExplosion();
          b.state = 'idle';
          b.stateTimer = 1.0 / speedMult;
        }
      } else {
        b.y += (b.arenaFloor - b.h - b.y) * Math.min(1, dt * 8);
        if (b.stateTimer <= 0) {
          b.state = 'idle';
          b.stateTimer = 1.05 / speedMult;
        }
      }
    } else if (b.kind === 'venomshark') {
      // Le Requin Venom (World 6 Aquatic Final Boss)
      if (b.state === 'idle') {
        b.y += (b.arenaFloor - b.h - b.y - Math.sin(this.worldTime * 3.2) * 14) * Math.min(1, dt * 8);
        b.x += Math.sign(px - bx) * 175 * speedMult * dt;
        b.x = Math.max(b.arenaLeft, Math.min(b.arenaRight - b.w, b.x));
        if (b.stateTimer <= 0) {
          b.state = 'telegraph';
          b.stateTimer = 0.44;
          b.attackIndex = (b.attackIndex + 1) % 3;
          p.spiderSenseTimer = 0.72;
          audioEngine.playSpiderSense();
        }
      } else if (b.state === 'telegraph') {
        if (b.stateTimer <= 0) {
          if (b.attackIndex === 0) {
            // High-speed torpedo bite dash
            b.state = 'swoop';
            b.stateTimer = 0.9;
            b.vx = Math.sign(px - bx) * 680 * speedMult;
            audioEngine.playBossRoar();
            this.shakeMag = 12;
          } else if (b.attackIndex === 1) {
            // Symbiote tide barrage
            b.state = 'barrage';
            b.stateTimer = 0.95;
            const shots = b.phase >= 3 ? 7 : b.phase >= 2 ? 5 : 4;
            for (let i = 0; i < shots; i++) {
              const ang = Math.atan2(py - by, px - bx) + (i - (shots - 1) * 0.5) * 0.18;
              this.projectiles.push({
                id: this.nextProjectileId++,
                owner: 'boss',
                kind: 'tide',
                x: bx + b.facing * 36,
                y: by - 8,
                vx: Math.cos(ang) * 470 * speedMult,
                vy: Math.sin(ang) * 470 * speedMult,
                radius: 11,
                damage: 1,
                life: 2.8,
                gravity: 60,
              });
            }
            audioEngine.playWebShoot();
          } else {
            // Abyssal breach leap crashing into dual ground tide waves
            b.state = 'leap';
            b.stateTimer = 1.08;
            b.vx = Math.sign(px - bx) * 410 * speedMult;
            b.vy = -810;
            audioEngine.playBossRoar();
          }
        }
      } else if (b.state === 'swoop') {
        b.x += b.vx * dt;
        if (b.x <= b.arenaLeft) {
          b.x = b.arenaLeft;
          b.vx = Math.abs(b.vx) * 0.6;
          this.shakeMag = 15;
        } else if (b.x >= b.arenaRight - b.w) {
          b.x = b.arenaRight - b.w;
          b.vx = -Math.abs(b.vx) * 0.6;
          this.shakeMag = 15;
        }
        this.spawnBurst(bx - Math.sign(b.vx) * 42, by + 12, '#22d3ee', 2, 130);
        if (b.stateTimer <= 0) {
          b.vx = 0;
          b.state = 'idle';
          b.stateTimer = 0.9 / speedMult;
        }
      } else if (b.state === 'leap') {
        b.vy += 1600 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.x = Math.max(b.arenaLeft, Math.min(b.arenaRight - b.w, b.x));
        if (b.y + b.h >= b.arenaFloor) {
          b.y = b.arenaFloor - b.h;
          b.vy = 0;
          b.vx = 0;
          this.shakeMag = 26;
          this.particles.push({
            x: bx,
            y: b.arenaFloor - 12,
            vx: 0,
            vy: 0,
            size: 108,
            color: '#22d3ee',
            alpha: 0.95,
            life: 0.48,
            maxLife: 0.48,
            gravity: 0,
            kind: 'ring',
          });
          for (const dir of [-1, 1]) {
            this.projectiles.push({
              id: this.nextProjectileId++,
              owner: 'boss',
              kind: 'tide',
              x: bx + dir * 48,
              y: b.arenaFloor - 26,
              vx: dir * 490 * speedMult,
              vy: 0,
              radius: 13,
              damage: 1,
              life: 2.4,
              gravity: 0,
            });
          }
          audioEngine.playExplosion();
          b.state = 'idle';
          b.stateTimer = 0.95 / speedMult;
        }
      } else {
        b.y += (b.arenaFloor - b.h - b.y) * Math.min(1, dt * 8);
        if (b.stateTimer <= 0) {
          b.state = 'idle';
          b.stateTimer = 0.98 / speedMult;
        }
      }
    } else if (b.kind === 'dragon') {
      // Le Dragon de Lave (World 7 Volcano Final Boss - 500 PV)
      if (b.state === 'hover') {
        const hoverY = 175 + Math.sin(this.worldTime * 2.8) * 42;
        b.y += (hoverY - b.y) * Math.min(1, dt * 4);
        b.x += Math.sin(this.worldTime * 1.6) * 190 * speedMult * dt;
        b.x = Math.max(b.arenaLeft, Math.min(b.arenaRight - b.w, b.x));
        if (b.stateTimer <= 0) {
          b.state = 'telegraph';
          b.stateTimer = 0.45;
          b.attackIndex = (b.attackIndex + 1) % 3;
          p.spiderSenseTimer = 0.72;
          audioEngine.playSpiderSense();
        }
      } else if (b.state === 'telegraph') {
        if (b.stateTimer <= 0) {
          if (b.attackIndex === 0) {
            // Sweeping Fireball Breath Barrage
            b.state = 'barrage';
            b.stateTimer = 1.0;
            const shots = b.phase >= 3 ? 7 : b.phase >= 2 ? 5 : 4;
            for (let i = 0; i < shots; i++) {
              const ang = Math.atan2(py - by, px - bx) + (i - (shots - 1) * 0.5) * 0.17;
              this.projectiles.push({
                id: this.nextProjectileId++,
                owner: 'boss',
                kind: 'fireball',
                x: bx + b.facing * 52,
                y: by - 14,
                vx: Math.cos(ang) * 490 * speedMult,
                vy: Math.sin(ang) * 490 * speedMult,
                radius: 13,
                damage: 1,
                life: 3.0,
                gravity: 40,
              });
            }
            audioEngine.playBossRoar();
            this.shakeMag = 11;
          } else if (b.attackIndex === 1) {
            // Blazing Sky Swoop across the caldera
            b.state = 'swoop';
            b.stateTimer = 1.05;
            b.vx = Math.sign(px - bx) * 660 * speedMult;
            b.vy = (py - by) * 1.15;
            audioEngine.playBossRoar();
          } else {
            // Volcanic Dive Slam emitting dual magma shockwaves
            b.state = 'slam';
            b.stateTimer = 1.2;
            b.vx = Math.sign(px - bx) * 240 * speedMult;
            b.vy = 780;
            audioEngine.playExplosion();
          }
        }
      } else if (b.state === 'swoop') {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.y = Math.max(95, Math.min(b.arenaFloor - b.h - 20, b.y));
        if (b.x <= b.arenaLeft) {
          b.x = b.arenaLeft;
          b.vx = Math.abs(b.vx) * 0.7;
          this.shakeMag = 14;
        } else if (b.x >= b.arenaRight - b.w) {
          b.x = b.arenaRight - b.w;
          b.vx = -Math.abs(b.vx) * 0.7;
          this.shakeMag = 14;
        }
        this.spawnBurst(bx - Math.sign(b.vx) * 48, by + 6, '#f97316', 2, 130);
        if (b.stateTimer <= 0) {
          b.vx = 0;
          b.vy = 0;
          b.state = 'hover';
          b.stateTimer = 1.05 / speedMult;
        }
      } else if (b.state === 'slam') {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.x = Math.max(b.arenaLeft, Math.min(b.arenaRight - b.w, b.x));
        if (b.y + b.h >= b.arenaFloor) {
          b.y = b.arenaFloor - b.h;
          b.vx = 0;
          b.vy = 0;
          this.shakeMag = 28;
          this.particles.push({
            x: bx,
            y: b.arenaFloor - 12,
            vx: 0,
            vy: 0,
            size: 118,
            color: '#f97316',
            alpha: 0.95,
            life: 0.5,
            maxLife: 0.5,
            gravity: 0,
            kind: 'ring',
          });
          for (const dir of [-1, 1]) {
            this.projectiles.push({
              id: this.nextProjectileId++,
              owner: 'boss',
              kind: 'fireball',
              x: bx + dir * 50,
              y: b.arenaFloor - 28,
              vx: dir * 520 * speedMult,
              vy: 0,
              radius: 14,
              damage: 1,
              life: 2.4,
              gravity: 0,
            });
          }
          audioEngine.playExplosion();
          b.state = 'hover';
          b.stateTimer = 1.15 / speedMult;
        }
      } else {
        if (b.stateTimer <= 0) {
          b.state = 'hover';
          b.stateTimer = 1.0 / speedMult;
        }
      }
    } else if (b.kind === 'zeus') {
      // Zeus, Roi de l'Olympe (World 8 Cloud Final Boss - 500 PV)
      if (b.state === 'hover') {
        const hoverY = 170 + Math.sin(this.worldTime * 2.5) * 38;
        b.y += (hoverY - b.y) * Math.min(1, dt * 4.2);
        b.x += Math.sin(this.worldTime * 1.45) * 205 * speedMult * dt;
        b.x = Math.max(b.arenaLeft, Math.min(b.arenaRight - b.w, b.x));
        if (b.stateTimer <= 0) {
          b.state = 'telegraph';
          b.stateTimer = 0.44;
          b.attackIndex = (b.attackIndex + 1) % 3;
          p.spiderSenseTimer = 0.72;
          audioEngine.playSpiderSense();
        }
      } else if (b.state === 'telegraph') {
        if (b.stateTimer <= 0) {
          if (b.attackIndex === 0) {
            // Olympic Lightning Bolt Barrage
            b.state = 'barrage';
            b.stateTimer = 0.95;
            const shots = b.phase >= 3 ? 7 : b.phase >= 2 ? 5 : 4;
            for (let i = 0; i < shots; i++) {
              const ang = Math.atan2(py - by, px - bx) + (i - (shots - 1) * 0.5) * 0.18;
              this.projectiles.push({
                id: this.nextProjectileId++,
                owner: 'boss',
                kind: 'lightning',
                x: bx + b.facing * 38,
                y: by - 12,
                vx: Math.cos(ang) * 530 * speedMult,
                vy: Math.sin(ang) * 530 * speedMult,
                radius: 12,
                damage: 1,
                life: 2.8,
                gravity: 0,
              });
            }
            this.spawnBurst(bx, by - 10, '#facc15', 10, 180);
            audioEngine.playWebShoot();
            this.shakeMag = 10;
          } else if (b.attackIndex === 1) {
            // Electric Sky Swoop across Olympus
            b.state = 'swoop';
            b.stateTimer = 1.0;
            b.vx = Math.sign(px - bx) * 690 * speedMult;
            b.vy = (py - by) * 1.1;
            audioEngine.playBossRoar();
          } else {
            // Thunder Dive Slam emitting dual lightning shockwaves
            b.state = 'slam';
            b.stateTimer = 1.18;
            b.vx = Math.sign(px - bx) * 260 * speedMult;
            b.vy = 820;
            audioEngine.playExplosion();
          }
        }
      } else if (b.state === 'swoop') {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.y = Math.max(92, Math.min(b.arenaFloor - b.h - 20, b.y));
        if (b.x <= b.arenaLeft) {
          b.x = b.arenaLeft;
          b.vx = Math.abs(b.vx) * 0.72;
          this.shakeMag = 14;
        } else if (b.x >= b.arenaRight - b.w) {
          b.x = b.arenaRight - b.w;
          b.vx = -Math.abs(b.vx) * 0.72;
          this.shakeMag = 14;
        }
        this.spawnBurst(bx - Math.sign(b.vx) * 38, by + 6, '#38bdf8', 2, 145);
        if (b.stateTimer <= 0) {
          b.vx = 0;
          b.vy = 0;
          b.state = 'hover';
          b.stateTimer = 1.0 / speedMult;
        }
      } else if (b.state === 'slam') {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.x = Math.max(b.arenaLeft, Math.min(b.arenaRight - b.w, b.x));
        if (b.y + b.h >= b.arenaFloor) {
          b.y = b.arenaFloor - b.h;
          b.vx = 0;
          b.vy = 0;
          this.shakeMag = 28;
          this.particles.push({
            x: bx,
            y: b.arenaFloor - 12,
            vx: 0,
            vy: 0,
            size: 124,
            color: '#38bdf8',
            alpha: 0.95,
            life: 0.5,
            maxLife: 0.5,
            gravity: 0,
            kind: 'ring',
          });
          this.spawnBurst(bx, b.arenaFloor - 14, '#facc15', 14, 240);
          for (const dir of [-1, 1]) {
            this.projectiles.push({
              id: this.nextProjectileId++,
              owner: 'boss',
              kind: 'lightning',
              x: bx + dir * 48,
              y: b.arenaFloor - 28,
              vx: dir * 560 * speedMult,
              vy: 0,
              radius: 13,
              damage: 1,
              life: 2.3,
              gravity: 0,
            });
          }
          audioEngine.playExplosion();
          b.state = 'hover';
          b.stateTimer = 1.1 / speedMult;
        }
      } else {
        if (b.stateTimer <= 0) {
          b.state = 'hover';
          b.stateTimer = 0.98 / speedMult;
        }
      }
    } else if (b.kind === 'hedgehog') {
      // Le Hérisson Enchanté (World 9 Enchanted Forest Final Boss - 500 PV)
      if (b.state === 'idle') {
        b.y += (b.arenaFloor - b.h - b.y) * Math.min(1, dt * 10);
        b.x += Math.sign(px - bx) * 175 * speedMult * dt;
        b.x = Math.max(b.arenaLeft, Math.min(b.arenaRight - b.w, b.x));
        if (b.stateTimer <= 0) {
          b.state = 'telegraph';
          b.stateTimer = 0.45;
          b.attackIndex = (b.attackIndex + 1) % 3;
          p.spiderSenseTimer = 0.7;
          audioEngine.playSpiderSense();
        }
      } else if (b.state === 'telegraph') {
        b.y += (b.arenaFloor - b.h - b.y) * Math.min(1, dt * 10);
        if (b.stateTimer <= 0) {
          if (b.attackIndex === 0) {
            // Spiky rolling charge across the glade
            b.state = 'swoop';
            b.stateTimer = 1.25;
            b.vx = Math.sign(px - bx) * 670 * speedMult;
            b.vy = 0;
            this.spawnBurst(bx, by + 10, '#f472b6', 10, 175);
            audioEngine.playBossRoar();
          } else if (b.attackIndex === 1) {
            // Fan volley of enchanted quills
            b.state = 'barrage';
            b.stateTimer = 0.95;
            const shots = b.phase >= 3 ? 7 : b.phase >= 2 ? 6 : 5;
            for (let i = 0; i < shots; i++) {
              const ang = Math.atan2(py - by, px - bx) + (i - (shots - 1) * 0.5) * 0.17;
              this.projectiles.push({
                id: this.nextProjectileId++,
                owner: 'boss',
                kind: 'quill',
                x: bx + b.facing * 32,
                y: by - 14,
                vx: Math.cos(ang) * 510 * speedMult,
                vy: Math.sin(ang) * 510 * speedMult,
                radius: 10,
                damage: 1,
                life: 2.6,
                gravity: 0,
              });
            }
            this.spawnBurst(bx, by - 10, '#a7f3d0', 10, 180);
            audioEngine.playWebShoot();
          } else {
            // Enchanted slam leap releasing dual quill waves
            b.state = 'leap';
            b.stateTimer = 1.2;
            b.vx = Math.sign(px - bx) * 390 * speedMult;
            b.vy = -800;
            audioEngine.playBossRoar();
          }
        }
      } else if (b.state === 'swoop') {
        b.y = b.arenaFloor - b.h;
        b.x += b.vx * dt;
        if (b.x <= b.arenaLeft) {
          b.x = b.arenaLeft;
          b.vx = Math.abs(b.vx);
          this.shakeMag = 14;
          this.spawnBurst(b.x + 12, by, '#fde047', 8, 180);
          audioEngine.playExplosion();
        } else if (b.x >= b.arenaRight - b.w) {
          b.x = b.arenaRight - b.w;
          b.vx = -Math.abs(b.vx);
          this.shakeMag = 14;
          this.spawnBurst(b.x + b.w - 12, by, '#fde047', 8, 180);
          audioEngine.playExplosion();
        }
        b.facing = b.vx >= 0 ? 1 : -1;
        this.spawnBurst(bx - b.facing * 34, b.arenaFloor - 14, '#a7f3d0', 2, 130);
        if (b.stateTimer <= 0) {
          b.vx = 0;
          b.state = 'idle';
          b.stateTimer = 0.95 / speedMult;
        }
      } else if (b.state === 'leap') {
        b.vy += 1560 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.x = Math.max(b.arenaLeft, Math.min(b.arenaRight - b.w, b.x));
        if (b.y + b.h >= b.arenaFloor) {
          b.y = b.arenaFloor - b.h;
          b.vy = 0;
          b.vx = 0;
          this.shakeMag = 24;
          this.particles.push({
            x: bx,
            y: b.arenaFloor - 12,
            vx: 0,
            vy: 0,
            size: 112,
            color: '#f472b6',
            alpha: 0.95,
            life: 0.45,
            maxLife: 0.45,
            gravity: 0,
            kind: 'ring',
          });
          this.spawnBurst(bx, b.arenaFloor - 12, '#fde047', 12, 220);
          for (const dir of [-1, 1]) {
            this.projectiles.push({
              id: this.nextProjectileId++,
              owner: 'boss',
              kind: 'quill',
              x: bx + dir * 44,
              y: b.arenaFloor - 26,
              vx: dir * 540 * speedMult,
              vy: 0,
              radius: 11,
              damage: 1,
              life: 2.2,
              gravity: 0,
            });
          }
          audioEngine.playExplosion();
          b.state = 'idle';
          b.stateTimer = 1.05 / speedMult;
        }
      } else {
        b.y += (b.arenaFloor - b.h - b.y) * Math.min(1, dt * 9);
        if (b.stateTimer <= 0) {
          b.state = 'idle';
          b.stateTimer = 1.0 / speedMult;
        }
      }
    } else if (b.kind === 'goblin_elf') {
      // Le Lutin Gobelin (World 10 Christmas Final Boss - 500 PV)
      if (b.state === 'hover') {
        const hoverY = 205 + Math.sin(this.worldTime * 3.1) * 44;
        b.y += (hoverY - b.y) * Math.min(1, dt * 4.5);
        b.x += Math.sin(this.worldTime * 1.9) * 230 * speedMult * dt;
        b.x = Math.max(b.arenaLeft + 40, Math.min(b.arenaRight - b.w - 40, b.x));
        if (b.stateTimer <= 0) {
          b.state = 'telegraph';
          b.stateTimer = 0.45;
          b.attackIndex = (b.attackIndex + 1) % 3;
          b.targetX = px;
          b.targetY = py;
          p.spiderSenseTimer = 0.7;
          audioEngine.playSpiderSense();
        }
      } else if (b.state === 'telegraph') {
        b.y += Math.sin(this.worldTime * 18) * 1.6;
        if (b.stateTimer <= 0) {
          if (b.attackIndex === 0) {
            // Festive glider swoop across the snow cavern!
            b.state = 'swoop';
            b.stateTimer = 1.05;
            const ang = Math.atan2(py - by, px - bx);
            b.vx = Math.cos(ang) * 650 * speedMult;
            b.vy = Math.sin(ang) * 650 * speedMult;
            this.spawnBurst(bx, by, '#ef4444', 10, 190);
            audioEngine.playBossRoar();
          } else if (b.attackIndex === 1) {
            // Fan volley of exploding Christmas ornaments!
            b.state = 'barrage';
            b.stateTimer = 0.95;
            const shots = b.phase >= 3 ? 7 : b.phase >= 2 ? 6 : 5;
            for (let i = 0; i < shots; i++) {
              const ang = Math.atan2(py - by, px - bx) + (i - (shots - 1) * 0.5) * 0.19;
              this.projectiles.push({
                id: this.nextProjectileId++,
                owner: 'boss',
                kind: 'ornament',
                x: bx,
                y: by + 10,
                vx: Math.cos(ang) * 490 * speedMult,
                vy: Math.sin(ang) * 490 * speedMult,
                radius: 12,
                damage: 1,
                life: 2.7,
                gravity: 0,
              });
            }
            this.spawnBurst(bx, by, '#facc15', 10, 180);
            audioEngine.playWebShoot();
          } else {
            // Arcing festive bomb rain!
            b.state = 'bombard';
            b.stateTimer = 1.15;
            const bombs = b.phase >= 3 ? 6 : b.phase >= 2 ? 5 : 4;
            for (let i = 0; i < bombs; i++) {
              this.projectiles.push({
                id: this.nextProjectileId++,
                owner: 'boss',
                kind: 'ornament',
                x: bx,
                y: by + 16,
                vx: (Math.random() - 0.5) * 560,
                vy: -260 - Math.random() * 190,
                radius: 13,
                damage: 1,
                life: 3.1,
                gravity: 610,
              });
            }
            this.spawnBurst(bx, by, '#22c55e', 10, 190);
            audioEngine.playExplosion();
          }
        }
      } else if (b.state === 'swoop') {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.x = Math.max(b.arenaLeft, Math.min(b.arenaRight - b.w, b.x));
        b.y = Math.max(85, Math.min(b.arenaFloor - b.h, b.y));
        if (Math.random() < 0.6) {
          this.spawnBurst(bx, by + 20, Math.random() < 0.5 ? '#ef4444' : '#facc15', 1, 90);
        }
        if (b.stateTimer <= 0) {
          b.vx = 0;
          b.vy = 0;
          b.state = 'hover';
          b.stateTimer = 0.95 / speedMult;
        }
      } else {
        b.y += (210 - b.y) * Math.min(1, dt * 4);
        if (b.stateTimer <= 0) {
          b.state = 'hover';
          b.stateTimer = 0.98 / speedMult;
        }
      }
    } else if (b.kind === 'alien_overlord') {
      // Le Seigneur Alien (World 11 Extraterrestrial Boss - 500 PV)
      if (b.state === 'hover') {
        const hoverY = 195 + Math.sin(this.worldTime * 3.4) * 48;
        b.y += (hoverY - b.y) * Math.min(1, dt * 4.8);
        b.x += Math.sin(this.worldTime * 2.1) * 260 * speedMult * dt;
        b.x = Math.max(b.arenaLeft + 40, Math.min(b.arenaRight - b.w - 40, b.x));
        if (b.stateTimer <= 0) {
          b.state = 'telegraph';
          b.stateTimer = 0.42;
          b.attackIndex = (b.attackIndex + 1) % 3;
          b.targetX = px;
          b.targetY = py;
          p.spiderSenseTimer = 0.72;
          audioEngine.playSpiderSense();
        }
      } else if (b.state === 'telegraph') {
        b.y += Math.sin(this.worldTime * 20) * 1.8;
        if (b.stateTimer <= 0) {
          if (b.attackIndex === 0) {
            // UFO warp swoop across the alien arena!
            b.state = 'swoop';
            b.stateTimer = 1.0;
            const ang = Math.atan2(py - by, px - bx);
            b.vx = Math.cos(ang) * 700 * speedMult;
            b.vy = Math.sin(ang) * 700 * speedMult;
            this.spawnBurst(bx, by, '#a3e635', 12, 210);
            audioEngine.playBossRoar();
          } else if (b.attackIndex === 1) {
            // Fan volley of glowing alien plasma orbs!
            b.state = 'barrage';
            b.stateTimer = 0.92;
            const shots = b.phase >= 3 ? 7 : b.phase >= 2 ? 6 : 5;
            for (let i = 0; i < shots; i++) {
              const ang = Math.atan2(py - by, px - bx) + (i - (shots - 1) * 0.5) * 0.2;
              this.projectiles.push({
                id: this.nextProjectileId++,
                owner: 'boss',
                kind: 'plasma_orb',
                x: bx,
                y: by + 16,
                vx: Math.cos(ang) * 520 * speedMult,
                vy: Math.sin(ang) * 520 * speedMult,
                radius: 12,
                damage: 1,
                life: 2.8,
                gravity: 0,
              });
            }
            this.spawnBurst(bx, by, '#22d3ee', 12, 200);
            audioEngine.playWebShoot();
          } else {
            // Orbital plasma rain from the saucer!
            b.state = 'bombard';
            b.stateTimer = 1.1;
            const bombs = b.phase >= 3 ? 7 : b.phase >= 2 ? 6 : 5;
            for (let i = 0; i < bombs; i++) {
              this.projectiles.push({
                id: this.nextProjectileId++,
                owner: 'boss',
                kind: 'plasma_orb',
                x: bx,
                y: by + 22,
                vx: (Math.random() - 0.5) * 600,
                vy: -240 - Math.random() * 190,
                radius: 13,
                damage: 1,
                life: 3.1,
                gravity: 560,
              });
            }
            this.spawnBurst(bx, by, '#c084fc', 12, 200);
            audioEngine.playExplosion();
          }
        }
      } else if (b.state === 'swoop') {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.x = Math.max(b.arenaLeft, Math.min(b.arenaRight - b.w, b.x));
        b.y = Math.max(85, Math.min(b.arenaFloor - b.h, b.y));
        if (Math.random() < 0.65) {
          this.spawnBurst(bx, by + 20, Math.random() < 0.5 ? '#a3e635' : '#c084fc', 1, 95);
        }
        if (b.stateTimer <= 0) {
          b.vx = 0;
          b.vy = 0;
          b.state = 'hover';
          b.stateTimer = 0.9 / speedMult;
        }
      } else {
        b.y += (200 - b.y) * Math.min(1, dt * 4.2);
        if (b.stateTimer <= 0) {
          b.state = 'hover';
          b.stateTimer = 0.94 / speedMult;
        }
      }
    } else {
      // Le Chasseur Venimeux (World 2 Boss - Ground/Leaping Predator)
      if (b.state === 'idle') {
        b.y += (b.arenaFloor - b.h - b.y) * Math.min(1, dt * 10);
        b.x += Math.sign(px - bx) * 140 * speedMult * dt;
        b.x = Math.max(b.arenaLeft, Math.min(b.arenaRight - b.w, b.x));
        if (b.stateTimer <= 0) {
          b.state = 'telegraph';
          b.stateTimer = 0.5;
          b.attackIndex = (b.attackIndex + 1) % 3;
          p.spiderSenseTimer = 0.65;
          audioEngine.playSpiderSense();
        }
      } else if (b.state === 'telegraph') {
        if (b.stateTimer <= 0) {
          if (b.attackIndex === 0) {
            b.state = 'leap';
            b.stateTimer = 1.05;
            b.vx = Math.sign(px - bx) * 430 * speedMult;
            b.vy = -760;
          } else if (b.attackIndex === 1) {
            b.state = 'barrage';
            b.stateTimer = 1.0;
            const count = b.phase >= 2 ? 5 : 3;
            for (let i = 0; i < count; i++) {
              const ang = Math.atan2(py - by, px - bx) + (i - (count - 1) * 0.5) * 0.22;
              this.projectiles.push({
                id: this.nextProjectileId++,
                owner: 'boss',
                kind: 'tendril',
                x: bx,
                y: by,
                vx: Math.cos(ang) * 420 * speedMult,
                vy: Math.sin(ang) * 420 * speedMult,
                radius: 9,
                damage: 1,
                life: 2.4,
                gravity: 0,
              });
            }
            audioEngine.playBossRoar();
          } else {
            b.state = 'bombard';
            b.stateTimer = 1.25;
            for (let i = 0; i < (b.phase >= 3 ? 6 : 4); i++) {
              this.projectiles.push({
                id: this.nextProjectileId++,
                owner: 'boss',
                kind: 'spore',
                x: bx,
                y: by - 20,
                vx: (Math.random() - 0.5) * 520,
                vy: -360 - Math.random() * 220,
                radius: 10,
                damage: 1,
                life: 2.8,
                gravity: 620,
              });
            }
            audioEngine.playExplosion();
          }
        }
      } else if (b.state === 'leap') {
        b.vy += 1500 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.x = Math.max(b.arenaLeft, Math.min(b.arenaRight - b.w, b.x));
        if (b.y + b.h >= b.arenaFloor) {
          b.y = b.arenaFloor - b.h;
          b.vy = 0;
          b.vx = 0;
          this.shakeMag = 14;
          this.particles.push({
            x: bx,
            y: b.arenaFloor - 12,
            vx: 0,
            vy: 0,
            size: 56,
            color: '#34d399',
            alpha: 0.9,
            life: 0.35,
            maxLife: 0.35,
            gravity: 0,
            kind: 'ring',
          });
          audioEngine.playExplosion();
          b.state = 'idle';
          b.stateTimer = 1.15 / speedMult;
        }
      } else {
        b.y += (b.arenaFloor - b.h - b.y) * Math.min(1, dt * 8);
        if (b.stateTimer <= 0) {
          b.state = 'idle';
          b.stateTimer = 1.25 / speedMult;
        }
      }
    }

    // Contact collision with player (stomp works on top!)
    if (aabbOverlap(p.x + 4, p.y + 4, p.w - 8, p.h - 6, b.x + 8, b.y + 8, b.w - 16, b.h - 14)) {
      if (p.vy > 40 && p.y + p.h - p.vy * dt <= b.y + 24) {
        p.vy = -610;
        p.jumpsRemaining = 1;
        this.damageBoss(2);
      } else {
        this.damagePlayer(1);
      }
    }
  }

  private updateProjectiles(dt: number): void {
    const p = this.player;
    const alive: Projectile[] = [];

    for (const pr of this.projectiles) {
      pr.life -= dt;
      if (pr.life <= 0) continue;
      pr.vy += pr.gravity * dt;
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;

      let hit = false;

      // Ground/platform impact
      for (const pl of this.level.platforms) {
        if (pl.broken) continue;
        if (pr.x > pl.x && pr.x < pl.x + pl.w && pr.y > pl.y && pr.y < pl.y + pl.h) {
          hit = true;
          if (pr.kind === 'pumpkin' || pr.kind === 'meteor') {
            this.spawnBurst(pr.x, pr.y, pr.kind === 'meteor' ? '#ef4444' : '#f97316', 16, 220);
            audioEngine.playExplosion();
            if (dist(pr.x, pr.y, p.x + p.w * 0.5, p.y + p.h * 0.5) < (pr.kind === 'meteor' ? 68 : 76)) {
              this.damagePlayer(1);
            }
          } else if (pr.kind === 'tide') {
            this.spawnBurst(pr.x, pr.y, '#22d3ee', 10, 170);
          } else if (pr.kind === 'lightning') {
            this.spawnBurst(pr.x, pr.y, '#38bdf8', 8, 200);
            this.spawnBurst(pr.x, pr.y, '#facc15', 6, 170);
          } else if (pr.kind === 'quill') {
            this.spawnBurst(pr.x, pr.y, '#a7f3d0', 7, 165);
            this.spawnBurst(pr.x, pr.y, '#f472b6', 5, 145);
          } else if (pr.kind === 'ornament') {
            this.spawnBurst(pr.x, pr.y, '#ef4444', 9, 195);
            this.spawnBurst(pr.x, pr.y, '#facc15', 7, 175);
            audioEngine.playExplosion();
          } else {
            this.spawnBurst(pr.x, pr.y, pr.kind === 'web' ? '#f8fafc' : '#ef4444', 5, 100);
          }
          break;
        }
      }

      if (!hit && pr.owner === 'player') {
        for (const e of this.level.enemies) {
          if (!e.alive) continue;
          if (aabbOverlap(pr.x - pr.radius, pr.y - pr.radius, pr.radius * 2, pr.radius * 2, e.x, e.y, e.w, e.h)) {
            hit = true;
            e.webbedTimer = getSuit(this.player.suitId).webStunSec;
            this.damageEnemy(e, pr.damage);
            break;
          }
        }
        if (!hit && this.boss && !this.boss.defeated) {
          if (
            aabbOverlap(
              pr.x - pr.radius,
              pr.y - pr.radius,
              pr.radius * 2,
              pr.radius * 2,
              this.boss.x,
              this.boss.y,
              this.boss.w,
              this.boss.h
            )
          ) {
            hit = true;
            this.damageBoss(pr.damage);
          }
        }
      } else if (!hit) {
        // Enemy / Boss projectile vs Player
        if (
          aabbOverlap(
            pr.x - pr.radius,
            pr.y - pr.radius,
            pr.radius * 2,
            pr.radius * 2,
            p.x + 4,
            p.y + 4,
            p.w - 8,
            p.h - 6
          )
        ) {
          hit = true;
          this.damagePlayer(pr.damage);
          if (pr.kind === 'pumpkin' || pr.kind === 'meteor') {
            this.spawnBurst(pr.x, pr.y, pr.kind === 'meteor' ? '#ef4444' : '#f97316', 16, 220);
            audioEngine.playExplosion();
          } else if (pr.kind === 'lightning') {
            this.spawnBurst(pr.x, pr.y, '#38bdf8', 10, 210);
            this.spawnBurst(pr.x, pr.y, '#facc15', 8, 190);
            audioEngine.playExplosion();
          } else if (pr.kind === 'quill') {
            this.spawnBurst(pr.x, pr.y, '#a7f3d0', 8, 185);
            this.spawnBurst(pr.x, pr.y, '#f472b6', 7, 165);
          } else if (pr.kind === 'ornament') {
            this.spawnBurst(pr.x, pr.y, '#ef4444', 10, 210);
            this.spawnBurst(pr.x, pr.y, '#22c55e', 8, 185);
            audioEngine.playExplosion();
          }
        }
      }

      if (!hit) alive.push(pr);
    }

    this.projectiles = alive;
  }

  private updateParticles(dt: number): void {
    const alive: Particle[] = [];
    for (const pt of this.particles) {
      pt.life -= dt;
      if (pt.life <= 0) continue;
      pt.vy += pt.gravity * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      alive.push(pt);
    }
    this.particles = alive;
  }

  private updateFloatingTexts(dt: number): void {
    const alive: FloatingText[] = [];
    for (const ft of this.floatingTexts) {
      ft.life -= dt;
      if (ft.life <= 0) continue;
      ft.y += ft.vy * dt;
      alive.push(ft);
    }
    this.floatingTexts = alive;
  }

  private updateCamera(dt: number): void {
    const { w, h } = this.getViewSize();
    const lookAhead = this.player.facing * 95 + this.player.vx * 0.14;
    const tx = this.player.x + lookAhead - w * 0.42;
    const ty = this.player.y - h * 0.56;
    const clampedX = Math.max(0, Math.min(Math.max(0, this.level.width - w), tx));
    const clampedY = Math.max(-140, Math.min(Math.max(-60, this.level.height - h), ty));

    this.camX += (clampedX - this.camX) * Math.min(1, dt * 7.5);
    this.camY += (clampedY - this.camY) * Math.min(1, dt * 5.8);
  }

  private checkExit(): void {
    if (!this.level.exit.active || this.finished) return;
    const p = this.player;
    const ex = this.level.exit;
    if (aabbOverlap(p.x, p.y, p.w, p.h, ex.x, ex.y, ex.w, ex.h)) {
      this.completeLevel();
    }
  }

  private completeLevel(fromRemote = false): void {
    if (this.finished) return;
    this.finished = true;
    if (multiplayerManager.isHost() && !fromRemote) {
      multiplayerManager.broadcastLevelComplete(this.level.id);
    }
    audioEngine.playLevelClear();
    const timeBonus = Math.max(0, Math.round((this.level.parTime - this.elapsed) * 15));
    const finalScore = this.score + timeBonus + (this.damageTaken === 0 ? 500 : 0);
    let stars = 1;
    if (this.tokensCollected >= Math.ceil(this.level.totalTokens * 0.5) || this.elapsed <= this.level.parTime * 1.25) {
      stars = 2;
    }
    if (this.damageTaken <= 1 && this.elapsed <= this.level.parTime * 1.1) {
      stars = 3;
    }

    this.callbacks.onLevelComplete({
      levelId: this.level.id,
      levelName: this.level.name,
      world: this.level.world,
      biome: this.level.biome,
      score: finalScore,
      time: this.elapsed,
      parTime: this.level.parTime,
      tokensFound: this.tokensCollected,
      totalTokens: this.level.totalTokens,
      stars,
      damageTaken: this.damageTaken,
      isBoss: this.level.isBoss,
      isFinalBoss: this.level.id === 110,
    });
  }

  private spawnBurst(x: number, y: number, color: string, count: number, speed: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.65) * speed;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        size: 3 + Math.random() * 4.5,
        color,
        alpha: 0.95,
        life: 0.28 + Math.random() * 0.25,
        maxLife: 0.53,
        gravity: 480,
      });
    }
  }

  private addFloatingText(x: number, y: number, text: string, color: string, size: number): void {
    this.floatingTexts.push({
      x,
      y,
      vy: -58,
      text,
      color,
      size,
      life: 0.72,
      maxLife: 0.72,
    });
  }

  private draw(): void {
    const { w, h } = this.getViewSize();
    const shakeX = this.shakeMag > 0 ? (Math.random() - 0.5) * this.shakeMag : 0;
    const shakeY = this.shakeMag > 0 ? (Math.random() - 0.5) * this.shakeMag : 0;
    const nearest = this.findNearestAnchor();

    this.renderer.render(
      this.ctx,
      w,
      h,
      this.worldTime,
      this.camX,
      this.camY,
      shakeX,
      shakeY,
      this.level,
      this.player,
      this.boss,
      this.projectiles,
      this.particles,
      this.floatingTexts,
      nearest,
      this.remotePlayers
    );
  }

  private emitHud(): void {
    const gp = gamepadManager.getCurrentStatus();
    this.callbacks.onHudUpdate({
      levelId: this.level.id,
      levelName: this.level.name,
      world: this.level.world,
      biome: this.level.biome,
      hp: this.player.hp,
      maxHp: this.player.maxHp,
      webEnergy: Math.round(this.player.webEnergy),
      maxWebEnergy: this.player.maxWebEnergy,
      score: this.score,
      combo: this.combo,
      tokensCollected: this.tokensCollected,
      totalTokens: this.level.totalTokens,
      elapsed: this.elapsed,
      isBoss: this.level.isBoss,
      bossName: this.boss?.name,
      bossSubtitle: this.boss?.subtitle,
      bossHp: this.boss?.hp,
      bossMaxHp: this.boss?.maxHp,
      bossPhase: this.boss?.phase,
      canSwing: Boolean(this.findNearestAnchor()) || Boolean(this.player.swingAnchor),
      spiderSense: this.player.spiderSenseTimer > 0,
      checkpointNotice: this.checkpointNotice,
      gamepadConnected: gp.connected,
      controllerFamily: gp.family,
      suitId: this.player.suitId,
      suitName: getSuit(this.player.suitId).name,
      mountId: this.player.mountId,
      mountName: getMount(this.player.mountId)?.name ?? '',
      backpackId: this.player.backpackId,
      backpackName: getBackpack(this.player.backpackId)?.name ?? '',
    });
  }
}
