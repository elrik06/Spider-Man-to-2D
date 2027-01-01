export type GamePhase =
  | 'TITLE'
  | 'INTRO'
  | 'LEVEL_SELECT'
  | 'PLAYING'
  | 'PAUSED'
  | 'LEVEL_COMPLETE'
  | 'BIOME_TRANSITION'
  | 'BIOME_TRANSITION_2'
  | 'BIOME_TRANSITION_3'
  | 'BIOME_TRANSITION_4'
  | 'BIOME_TRANSITION_5'
  | 'BIOME_TRANSITION_6'
  | 'BIOME_TRANSITION_7'
  | 'BIOME_TRANSITION_8'
  | 'BIOME_TRANSITION_9'
  | 'BIOME_TRANSITION_10'
  | 'GAME_OVER'
  | 'VICTORY_ENDING';

export type BiomeId = 'city' | 'jungle' | 'snow' | 'desert' | 'jurassic' | 'aquatic' | 'volcano' | 'cloud' | 'forest' | 'christmas' | 'alien';

export type SuitId =
  | 'classic'
  | 'noir'
  | 'iron'
  | 'symbiote'
  | 'volt'
  | 'cosmic'
  | 'phoenix'
  | 'cryo'
  | 'pharaoh'
  | 'omega'
  | 'aquaman'
  | 'zeus'
  | 'santa'
  | 'spider2027'
  | 'astronaut';

export type MountId = 'none' | 'moto' | 'jet' | 'trex' | 'shark' | 'dragon' | 'lightning_sheep' | 'falcon' | 'unicorn' | 'rocket';

export type BackpackId = 'none' | 'normal' | 'spiderman' | 'venom' | 'docock' | 'gwen' | 'zeus' | 'flower' | 'pack2027' | 'alien_pack';

export type PlatformKind =
  | 'roof'
  | 'steel'
  | 'moving'
  | 'crumble'
  | 'ruin'
  | 'moss'
  | 'snowroof'
  | 'ice'
  | 'sandstone'
  | 'dune'
  | 'fossil'
  | 'fern'
  | 'coral'
  | 'kelp'
  | 'obsidian'
  | 'basalt'
  | 'cloud'
  | 'marble'
  | 'mossy_wood'
  | 'mushroom_cap'
  | 'snow_cabin'
  | 'candy_cane'
  | 'alien_rock'
  | 'alien_pad';

export interface Platform {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: PlatformKind;
  /** Moving platform parameters */
  moveAxis?: 'x' | 'y';
  moveRange?: number;
  moveSpeed?: number;
  movePhase?: number;
  baseX: number;
  baseY: number;
  vx?: number;
  vy?: number;
  /** Crumble state */
  crumbleTimer?: number;
  broken?: boolean;
  respawnTimer?: number;
  /** Visual decoration hint */
  decor?:
    | 'watertower'
    | 'antenna'
    | 'billboard'
    | 'crane'
    | 'vines'
    | 'lantern'
    | 'mushrooms'
    | 'pine'
    | 'snowman'
    | 'lampost'
    | 'cactus'
    | 'obelisk'
    | 'banner'
    | 'fern'
    | 'volcano_rock'
    | 'dino_egg'
    | 'coral'
    | 'shell'
    | 'seaweed'
    | 'obsidian_spire'
    | 'volcano_vent'
    | 'ember_pot'
    | 'pillar'
    | 'cloud_puff'
    | 'lightning_rod'
    | 'glow_shroom'
    | 'fairy_lantern'
    | 'rune_stone'
    | 'xmas_tree'
    | 'gift_stack'
    | 'candy_pole'
    | 'alien_shroom'
    | 'alien_crystal'
    | 'ufo_beacon'
    | 'none';
}

export interface SwingAnchor {
  id: string;
  x: number;
  y: number;
  kind: 'lamp' | 'beam' | 'vine' | 'drone' | 'icicle' | 'banner' | 'branch' | 'buoy' | 'chain' | 'thunder_ring' | 'magic_vine' | 'garland_ring' | 'ufo_ring';
}

export interface Hazard {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'electric' | 'thorns' | 'acid' | 'icicles' | 'spikes' | 'lava' | 'jellyfish' | 'lightning_arc' | 'bramble' | 'ice_present' | 'plasma_pool';
  pulseOffset?: number;
}

export interface Pickup {
  id: string;
  x: number;
  y: number;
  kind: 'token' | 'health' | 'web';
  collected: boolean;
  bobOffset: number;
}

export interface Checkpoint {
  id: string;
  x: number;
  y: number;
  activated: boolean;
}

export type EnemyKind = 'drone' | 'thug' | 'turret' | 'stalker';

export interface Enemy {
  id: string;
  kind: EnemyKind;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  patrolMinX: number;
  patrolMaxX: number;
  baseY: number;
  facing: 1 | -1;
  state: 'patrol' | 'alert' | 'windup' | 'attack' | 'stunned';
  stateTimer: number;
  webbedTimer: number;
  attackCooldown: number;
  flashTimer: number;
  alive: boolean;
  animTime: number;
}

export type BossKind = 'goblin' | 'hunter' | 'frost' | 'scorpion' | 'trex' | 'venomshark' | 'dragon' | 'zeus' | 'hedgehog' | 'goblin_elf' | 'alien_overlord';

export interface Boss {
  kind: BossKind;
  name: string;
  subtitle: string;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  phase: 1 | 2 | 3;
  facing: 1 | -1;
  state: 'idle' | 'hover' | 'telegraph' | 'swoop' | 'bombard' | 'leap' | 'slam' | 'barrage' | 'stunned';
  stateTimer: number;
  attackIndex: number;
  flashTimer: number;
  invulnTimer: number;
  arenaLeft: number;
  arenaRight: number;
  arenaFloor: number;
  animTime: number;
  targetX: number;
  targetY: number;
  defeated: boolean;
}

export interface Projectile {
  id: number;
  owner: 'player' | 'enemy' | 'boss';
  kind: 'web' | 'laser' | 'pumpkin' | 'spore' | 'tendril' | 'iceshard' | 'sandblast' | 'meteor' | 'tide' | 'fireball' | 'lightning' | 'quill' | 'ornament' | 'plasma_orb';
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  life: number;
  gravity: number;
  exploded?: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  kind?: 'spark' | 'smoke' | 'web' | 'leaf' | 'ring' | 'afterimage';
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export interface ExitPortal {
  x: number;
  y: number;
  w: number;
  h: number;
  active: boolean;
}

export interface LevelDef {
  id: number; // 1..110
  world: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;
  biome: BiomeId;
  name: string;
  subtitle: string;
  isBoss: boolean;
  bossKind?: BossKind;
  width: number;
  height: number;
  killY: number;
  spawnX: number;
  spawnY: number;
  platforms: Platform[];
  anchors: SwingAnchor[];
  hazards: Hazard[];
  pickups: Pickup[];
  checkpoints: Checkpoint[];
  enemies: Enemy[];
  exit: ExitPortal;
  parTime: number;
  totalTokens: number;
  bossSpawn?: { x: number; y: number; arenaLeft: number; arenaRight: number; arenaFloor: number };
}

export interface PlayerState {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  webEnergy: number;
  maxWebEnergy: number;
  grounded: boolean;
  onWall: -1 | 0 | 1;
  coyoteTimer: number;
  jumpBuffer: number;
  jumpsRemaining: number;
  dashTimer: number;
  dashCooldown: number;
  invulnTimer: number;
  attackTimer: number;
  attackCooldown: number;
  comboStep: number;
  shootCooldown: number;
  swingAnchor: SwingAnchor | null;
  swingLength: number;
  swingCooldown: number;
  wallJumpLock: number;
  spiderSenseTimer: number;
  animTime: number;
  flashTimer: number;
  dead: boolean;
  respawnX: number;
  respawnY: number;
  squashX: number;
  squashY: number;
  suitId: SuitId;
  mountId: MountId;
  backpackId: BackpackId;
  killsTowardHeal: number;
  crouching: boolean;
  aimUpTimer: number;
}

export interface LevelRecord {
  completed: boolean;
  stars: number; // 0..3
  bestScore: number;
  bestTime: number;
  tokensFound: number;
  totalTokens: number;
}

export interface SaveData {
  unlockedLevel: number; // 1..100
  records: Record<number, LevelRecord>;
  totalScore: number;
  pointsBalance: number;
  unlockedSuits: SuitId[];
  equippedSuit: SuitId;
  unlockedMounts: MountId[];
  equippedMount: MountId;
  unlockedBackpacks: BackpackId[];
  equippedBackpack: BackpackId;
  muted: boolean;
  campaignCompleted: boolean;
}

export type ControllerFamily = 'none' | 'xbox' | 'playstation' | 'nintendo' | 'generic';

export interface GamepadStatus {
  connected: boolean;
  id: string;
  family: ControllerFamily;
  name: string;
  pressedButtons: number[];
  leftStick: { x: number; y: number };
}

export interface InputSnapshot {
  moveX: number; // -1..1
  moveY: number; // -1..1
  jumpHeld: boolean;
  jumpPressed: boolean;
  swingHeld: boolean;
  swingPressed: boolean;
  shootPressed: boolean;
  shootHeld: boolean;
  meleePressed: boolean;
  dashPressed: boolean;
  pausePressed: boolean;
  confirmPressed: boolean;
  backPressed: boolean;
  navX: -1 | 0 | 1;
  navY: -1 | 0 | 1;
}

export interface HudSnapshot {
  levelId: number;
  levelName: string;
  world: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;
  biome: BiomeId;
  hp: number;
  maxHp: number;
  webEnergy: number;
  maxWebEnergy: number;
  score: number;
  combo: number;
  tokensCollected: number;
  totalTokens: number;
  elapsed: number;
  isBoss: boolean;
  bossName?: string;
  bossSubtitle?: string;
  bossHp?: number;
  bossMaxHp?: number;
  bossPhase?: number;
  canSwing: boolean;
  spiderSense: boolean;
  checkpointNotice: number;
  gamepadConnected: boolean;
  controllerFamily: ControllerFamily;
  suitId: SuitId;
  suitName: string;
  mountId: MountId;
  mountName: string;
  backpackId: BackpackId;
  backpackName: string;
}

export interface LevelSummary {
  levelId: number;
  levelName: string;
  world: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;
  biome: BiomeId;
  score: number;
  time: number;
  parTime: number;
  tokensFound: number;
  totalTokens: number;
  stars: number;
  damageTaken: number;
  isBoss: boolean;
  isFinalBoss: boolean;
}

export interface RemotePlayerState {
  peerId: string;
  name: string;
  color: string;
  isHost: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  suitId: SuitId;
  mountId: MountId;
  backpackId: BackpackId;
  grounded: boolean;
  crouching: boolean;
  aimUpTimer: number;
  attackTimer: number;
  comboStep: number;
  dashTimer: number;
  animTime: number;
  dead: boolean;
  swingX: number | null;
  swingY: number | null;
  lastUpdated: number;
}
