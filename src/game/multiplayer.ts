import Peer, { type DataConnection } from 'peerjs';
import type { BackpackId, MountId, RemotePlayerState, SuitId } from './types';

export const MAX_MULTIPLAYER_PLAYERS = 5;
const ROOM_PREFIX = 'spiderman-elrik-v1-';
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const NAME_STORAGE_KEY = 'elrik_mp_nickname';

export const PLAYER_COLORS = ['#f43f5e', '#38bdf8', '#4ade80', '#facc15', '#c084fc'];

export type ConnectionRole = 'none' | 'host' | 'guest';
export type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'error';

export interface MultiplayerMember {
  peerId: string;
  name: string;
  color: string;
  isHost: boolean;
  suitId: SuitId;
  mountId: MountId;
  backpackId: BackpackId;
}

export interface PlayerSyncData {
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
}

export interface ShotEventData {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
}

type NetMessage =
  | {
      type: 'hello';
      name: string;
      suitId: SuitId;
      mountId: MountId;
      backpackId: BackpackId;
    }
  | {
      type: 'welcome';
      yourPeerId: string;
      color: string;
      levelId: number;
      roster: MultiplayerMember[];
    }
  | { type: 'error'; message: string }
  | { type: 'roster'; roster: MultiplayerMember[] }
  | { type: 'profile_update'; peerId: string; suitId: SuitId; mountId: MountId; backpackId: BackpackId; name: string }
  | { type: 'level_start'; levelId: number }
  | { type: 'level_complete'; levelId: number }
  | { type: 'player_state'; peerId: string; state: PlayerSyncData }
  | { type: 'players_sync'; states: Array<{ peerId: string; state: PlayerSyncData }> }
  | { type: 'shot_fired'; peerId: string; shot: ShotEventData }
  | { type: 'pickup_collected'; pickupId: string }
  | { type: 'enemy_hit'; eventId: string; enemyId: string; damage: number }
  | { type: 'enemy_sync'; enemyId: string; hp: number; alive: boolean }
  | { type: 'boss_hit'; eventId: string; damage: number }
  | { type: 'boss_sync'; hp: number; phase: number; defeated: boolean }
  | { type: 'room_closed' };

export interface MultiplayerSnapshot {
  role: ConnectionRole;
  status: ConnectionStatus;
  roomCode: string;
  myPeerId: string;
  myName: string;
  myColor: string;
  selectedLevelId: number;
  members: MultiplayerMember[];
  error: string | null;
  notice: string | null;
}

export interface MultiplayerGameHooks {
  onLevelStart?: (levelId: number) => void;
  onLevelComplete?: (levelId: number) => void;
  onRemotePlayersUpdate?: (players: RemotePlayerState[]) => void;
  onRemoteShot?: (shot: ShotEventData) => void;
  onRemotePickup?: (pickupId: string) => void;
  onRemoteEnemyHit?: (enemyId: string, damage: number) => void;
  onRemoteEnemySync?: (enemyId: string, hp: number, alive: boolean) => void;
  onRemoteBossHit?: (damage: number) => void;
  onRemoteBossSync?: (hp: number, phase: number, defeated: boolean) => void;
}

function generateRoomCode(): string {
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return code;
}

export function normalizeRoomCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
}

export function getRoomCodeFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('room');
  if (!raw) return null;
  const norm = normalizeRoomCode(raw);
  return norm.length >= 4 ? norm : null;
}

export function buildInviteUrl(code: string): string {
  if (typeof window === 'undefined') return code;
  const url = new URL(window.location.href);
  url.searchParams.set('room', normalizeRoomCode(code));
  url.hash = '';
  return url.toString();
}

export function loadNickname(): string {
  try {
    const saved = window.localStorage.getItem(NAME_STORAGE_KEY);
    if (saved && saved.trim().length > 0) return saved.trim().slice(0, 18);
  } catch {
    // ignore storage errors
  }
  return `Spider-${Math.floor(100 + Math.random() * 900)}`;
}

export function saveNickname(name: string): string {
  const clean = name.trim().slice(0, 18) || 'Spider-Héros';
  try {
    window.localStorage.setItem(NAME_STORAGE_KEY, clean);
  } catch {
    // ignore storage errors
  }
  return clean;
}

const ICE_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
  ],
};

class MultiplayerManager {
  private peer: Peer | null = null;
  private hostConn: DataConnection | null = null;
  private guestConns = new Map<string, DataConnection>();
  private role: ConnectionRole = 'none';
  private status: ConnectionStatus = 'idle';
  private roomCode = '';
  private myPeerId = '';
  private myName = 'Spider-Héros';
  private myColor = PLAYER_COLORS[0];
  private selectedLevelId = 1;
  private members: MultiplayerMember[] = [];
  private remoteStates = new Map<string, RemotePlayerState>();
  private latestStatesByPeer = new Map<string, PlayerSyncData>();
  private seenHitEvents = new Set<string>();
  private seenPickups = new Set<string>();
  private error: string | null = null;
  private notice: string | null = null;
  private syncTimer: number | null = null;
  private statusListeners = new Set<(snap: MultiplayerSnapshot) => void>();
  private hooks: MultiplayerGameHooks = {};
  private currentProfile: { suitId: SuitId; mountId: MountId; backpackId: BackpackId } = {
    suitId: 'classic',
    mountId: 'none',
    backpackId: 'none',
  };

  constructor() {
    if (typeof window !== 'undefined') {
      this.myName = loadNickname();
    }
  }

  public setHooks(hooks: MultiplayerGameHooks): void {
    this.hooks = hooks;
  }

  public onStatusChange(listener: (snap: MultiplayerSnapshot) => void): () => void {
    this.statusListeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  public getSnapshot(): MultiplayerSnapshot {
    return {
      role: this.role,
      status: this.status,
      roomCode: this.roomCode,
      myPeerId: this.myPeerId,
      myName: this.myName,
      myColor: this.myColor,
      selectedLevelId: this.selectedLevelId,
      members: this.members.map((m) => ({ ...m })),
      error: this.error,
      notice: this.notice,
    };
  }

  public isConnected(): boolean {
    return this.status === 'connected' && this.role !== 'none';
  }

  public isHost(): boolean {
    return this.role === 'host' && this.status === 'connected';
  }

  public setNickname(name: string): void {
    this.myName = saveNickname(name);
    if (this.isConnected()) {
      this.updateProfile(this.currentProfile.suitId, this.currentProfile.mountId, this.currentProfile.backpackId);
    }
    this.emitStatus();
  }

  public setSelectedLevelId(levelId: number): void {
    this.selectedLevelId = Math.max(1, Math.min(100, levelId));
    this.emitStatus();
  }

  public updateProfile(suitId: SuitId, mountId: MountId, backpackId: BackpackId): void {
    this.currentProfile = { suitId, mountId, backpackId };
    if (!this.isConnected()) return;
    const msg: NetMessage = {
      type: 'profile_update',
      peerId: this.myPeerId,
      suitId,
      mountId,
      backpackId,
      name: this.myName,
    };
    if (this.role === 'host') {
      this.members = this.members.map((m) =>
        m.peerId === this.myPeerId ? { ...m, suitId, mountId, backpackId, name: this.myName } : m
      );
      this.broadcastFromHost({ type: 'roster', roster: this.members });
      this.emitStatus();
    } else if (this.hostConn && this.hostConn.open) {
      this.hostConn.send(msg);
    }
  }

  private emitStatus(): void {
    const snap = this.getSnapshot();
    this.statusListeners.forEach((fn) => fn(snap));
  }

  private setNotice(text: string): void {
    this.notice = text;
    this.emitStatus();
    window.setTimeout(() => {
      if (this.notice === text) {
        this.notice = null;
        this.emitStatus();
      }
    }, 3500);
  }

  private nextAvailableColor(): string {
    const used = new Set(this.members.map((m) => m.color));
    return PLAYER_COLORS.find((c) => !used.has(c)) ?? PLAYER_COLORS[this.members.length % PLAYER_COLORS.length];
  }

  private broadcastFromHost(msg: NetMessage, excludePeerId?: string): void {
    this.guestConns.forEach((conn, peerId) => {
      if (peerId === excludePeerId) return;
      if (conn.open) {
        conn.send(msg);
      }
    });
  }

  private startHostSyncLoop(): void {
    this.stopSyncLoop();
    this.syncTimer = window.setInterval(() => {
      if (!this.isHost()) return;
      const states: Array<{ peerId: string; state: PlayerSyncData }> = [];
      this.latestStatesByPeer.forEach((state, peerId) => {
        states.push({ peerId, state });
      });
      if (states.length > 0) {
        this.broadcastFromHost({ type: 'players_sync', states });
      }
    }, 50); // 20 Hz WebRTC P2P sync
  }

  private stopSyncLoop(): void {
    if (this.syncTimer !== null) {
      window.clearInterval(this.syncTimer);
      this.syncTimer = null;
    }
  }

  private pushRemotePlayersToGame(): void {
    const now = performance.now();
    const list: RemotePlayerState[] = [];
    this.remoteStates.forEach((rp) => {
      if (rp.peerId === this.myPeerId) return;
      if (now - rp.lastUpdated > 5000) return;
      list.push(rp);
    });
    this.hooks.onRemotePlayersUpdate?.(list);
  }

  private upsertRemoteState(peerId: string, state: PlayerSyncData): void {
    if (peerId === this.myPeerId) return;
    const member = this.members.find((m) => m.peerId === peerId);
    if (!member) return;
    this.remoteStates.set(peerId, {
      peerId,
      name: member.name,
      color: member.color,
      isHost: member.isHost,
      ...state,
      lastUpdated: performance.now(),
    });
    this.pushRemotePlayersToGame();
  }

  public createRoom(
    nickname: string,
    profile: { suitId: SuitId; mountId: MountId; backpackId: BackpackId },
    levelId: number,
    retryCount = 0
  ): void {
    this.leaveRoom(false);
    this.myName = saveNickname(nickname);
    this.currentProfile = profile;
    this.selectedLevelId = Math.max(1, Math.min(100, levelId));
    this.role = 'host';
    this.status = 'connecting';
    this.error = null;
    this.notice = null;
    this.seenHitEvents.clear();
    this.seenPickups.clear();

    const code = generateRoomCode();
    this.roomCode = code;
    this.emitStatus();

    const peerId = `${ROOM_PREFIX}${code}`;
    const peer = new Peer(peerId, {
      debug: 0,
      config: ICE_CONFIG,
    });
    this.peer = peer;

    peer.on('open', (id) => {
      this.myPeerId = id;
      this.myColor = PLAYER_COLORS[0];
      this.status = 'connected';
      this.members = [
        {
          peerId: id,
          name: this.myName,
          color: this.myColor,
          isHost: true,
          ...this.currentProfile,
        },
      ];
      this.startHostSyncLoop();
      this.setNotice(`Salon ${code} ouvert ! Partage ce code à tes amis.`);
      this.emitStatus();
    });

    peer.on('connection', (conn) => {
      this.handleIncomingGuest(conn);
    });

    peer.on('error', (err) => {
      if (err.type === 'unavailable-id' && retryCount < 4) {
        this.createRoom(this.myName, this.currentProfile, this.selectedLevelId, retryCount + 1);
        return;
      }
      this.status = 'error';
      this.error =
        err.type === 'network' || err.type === 'server-error'
          ? 'Impossible de joindre le relais WebRTC PeerJS. Vérifie ta connexion Internet.'
          : `Erreur réseau (${err.type}). Réessaie dans un instant.`;
      this.emitStatus();
    });

    peer.on('disconnected', () => {
      if (this.peer && !this.peer.destroyed) {
        this.peer.reconnect();
      }
    });
  }

  private handleIncomingGuest(conn: DataConnection): void {
    conn.on('open', () => {
      if (this.members.length >= MAX_MULTIPLAYER_PLAYERS) {
        conn.send({
          type: 'error',
          message: `Salon complet (${MAX_MULTIPLAYER_PLAYERS} joueurs maximum).`,
        } satisfies NetMessage);
        window.setTimeout(() => conn.close(), 250);
        return;
      }
    });

    conn.on('data', (raw) => {
      const msg = raw as NetMessage;
      if (!msg || typeof msg !== 'object') return;

      if (msg.type === 'hello') {
        if (this.members.length >= MAX_MULTIPLAYER_PLAYERS) {
          conn.send({
            type: 'error',
            message: `Salon complet (${MAX_MULTIPLAYER_PLAYERS} joueurs maximum).`,
          } satisfies NetMessage);
          window.setTimeout(() => conn.close(), 250);
          return;
        }
        const assignedColor = this.nextAvailableColor();
        const newMember: MultiplayerMember = {
          peerId: conn.peer,
          name: (msg.name || 'Spider-Ami').slice(0, 18),
          color: assignedColor,
          isHost: false,
          suitId: msg.suitId,
          mountId: msg.mountId,
          backpackId: msg.backpackId,
        };
        this.guestConns.set(conn.peer, conn);
        this.members = [...this.members.filter((m) => m.peerId !== conn.peer), newMember];
        conn.send({
          type: 'welcome',
          yourPeerId: conn.peer,
          color: assignedColor,
          levelId: this.selectedLevelId,
          roster: this.members,
        } satisfies NetMessage);
        this.broadcastFromHost({ type: 'roster', roster: this.members }, conn.peer);
        this.setNotice(`${newMember.name} a rejoint le salon (${this.members.length}/${MAX_MULTIPLAYER_PLAYERS})`);
      } else if (msg.type === 'profile_update') {
        this.members = this.members.map((m) =>
          m.peerId === conn.peer
            ? { ...m, name: msg.name.slice(0, 18), suitId: msg.suitId, mountId: msg.mountId, backpackId: msg.backpackId }
            : m
        );
        this.broadcastFromHost({ type: 'roster', roster: this.members });
        this.emitStatus();
      } else if (msg.type === 'player_state') {
        this.latestStatesByPeer.set(conn.peer, msg.state);
        this.upsertRemoteState(conn.peer, msg.state);
      } else if (msg.type === 'shot_fired') {
        this.broadcastFromHost(msg, conn.peer);
        this.hooks.onRemoteShot?.(msg.shot);
      } else if (msg.type === 'pickup_collected') {
        if (!this.seenPickups.has(msg.pickupId)) {
          this.seenPickups.add(msg.pickupId);
          this.broadcastFromHost(msg, conn.peer);
          this.hooks.onRemotePickup?.(msg.pickupId);
        }
      } else if (msg.type === 'enemy_hit') {
        if (!this.seenHitEvents.has(msg.eventId)) {
          this.seenHitEvents.add(msg.eventId);
          this.hooks.onRemoteEnemyHit?.(msg.enemyId, msg.damage);
        }
      } else if (msg.type === 'boss_hit') {
        if (!this.seenHitEvents.has(msg.eventId)) {
          this.seenHitEvents.add(msg.eventId);
          this.hooks.onRemoteBossHit?.(msg.damage);
        }
      }
    });

    const removeGuest = () => {
      const leaving = this.members.find((m) => m.peerId === conn.peer);
      this.guestConns.delete(conn.peer);
      this.latestStatesByPeer.delete(conn.peer);
      this.remoteStates.delete(conn.peer);
      this.members = this.members.filter((m) => m.peerId !== conn.peer);
      this.broadcastFromHost({ type: 'roster', roster: this.members });
      this.pushRemotePlayersToGame();
      if (leaving) {
        this.setNotice(`${leaving.name} a quitté le salon.`);
      } else {
        this.emitStatus();
      }
    };

    conn.on('close', removeGuest);
    conn.on('error', removeGuest);
  }

  public joinRoom(
    rawCode: string,
    nickname: string,
    profile: { suitId: SuitId; mountId: MountId; backpackId: BackpackId }
  ): void {
    const code = normalizeRoomCode(rawCode);
    if (code.length < 4) {
      this.status = 'error';
      this.error = 'Entre un code de salon valide (ex. K7M9QX).';
      this.emitStatus();
      return;
    }

    this.leaveRoom(false);
    this.myName = saveNickname(nickname);
    this.currentProfile = profile;
    this.roomCode = code;
    this.role = 'guest';
    this.status = 'connecting';
    this.error = null;
    this.notice = null;
    this.seenHitEvents.clear();
    this.seenPickups.clear();
    this.emitStatus();

    const peer = new Peer({
      debug: 0,
      config: ICE_CONFIG,
    });
    this.peer = peer;

    let welcomeReceived = false;
    const timeoutId = window.setTimeout(() => {
      if (!welcomeReceived && this.status === 'connecting') {
        this.status = 'error';
        this.error = `Salon « ${code} » introuvable ou inaccessible. Vérifie le code avec l’hôte.`;
        this.emitStatus();
      }
    }, 10000);

    peer.on('open', (id) => {
      this.myPeerId = id;
      const targetHostId = `${ROOM_PREFIX}${code}`;
      const conn = peer.connect(targetHostId, { reliable: true });
      this.hostConn = conn;

      conn.on('open', () => {
        conn.send({
          type: 'hello',
          name: this.myName,
          ...this.currentProfile,
        } satisfies NetMessage);
      });

      conn.on('data', (raw) => {
        const msg = raw as NetMessage;
        if (!msg || typeof msg !== 'object') return;

        if (msg.type === 'welcome') {
          welcomeReceived = true;
          window.clearTimeout(timeoutId);
          this.myPeerId = msg.yourPeerId;
          this.myColor = msg.color;
          this.selectedLevelId = msg.levelId;
          this.members = msg.roster;
          this.status = 'connected';
          this.setNotice(`Connecté au salon ${code} ! En attente de l’hôte…`);
          this.emitStatus();
        } else if (msg.type === 'error') {
          window.clearTimeout(timeoutId);
          this.status = 'error';
          this.error = msg.message;
          this.leaveRoom(false, true);
          this.emitStatus();
        } else if (msg.type === 'roster') {
          this.members = msg.roster;
          const activeIds = new Set(msg.roster.map((m) => m.peerId));
          this.remoteStates.forEach((_v, k) => {
            if (!activeIds.has(k)) this.remoteStates.delete(k);
          });
          this.pushRemotePlayersToGame();
          this.emitStatus();
        } else if (msg.type === 'level_start') {
          this.selectedLevelId = msg.levelId;
          this.seenHitEvents.clear();
          this.seenPickups.clear();
          this.emitStatus();
          this.hooks.onLevelStart?.(msg.levelId);
        } else if (msg.type === 'level_complete') {
          this.hooks.onLevelComplete?.(msg.levelId);
        } else if (msg.type === 'players_sync') {
          for (const entry of msg.states) {
            this.upsertRemoteState(entry.peerId, entry.state);
          }
        } else if (msg.type === 'shot_fired') {
          if (msg.peerId !== this.myPeerId) {
            this.hooks.onRemoteShot?.(msg.shot);
          }
        } else if (msg.type === 'pickup_collected') {
          if (!this.seenPickups.has(msg.pickupId)) {
            this.seenPickups.add(msg.pickupId);
            this.hooks.onRemotePickup?.(msg.pickupId);
          }
        } else if (msg.type === 'enemy_sync') {
          this.hooks.onRemoteEnemySync?.(msg.enemyId, msg.hp, msg.alive);
        } else if (msg.type === 'boss_sync') {
          this.hooks.onRemoteBossSync?.(msg.hp, msg.phase, msg.defeated);
        } else if (msg.type === 'room_closed') {
          this.leaveRoom(false);
          this.error = 'L’hôte a fermé le salon.';
          this.status = 'error';
          this.emitStatus();
        }
      });

      conn.on('close', () => {
        window.clearTimeout(timeoutId);
        if (this.role === 'guest' && this.status === 'connected') {
          this.leaveRoom(false);
          this.error = 'Connexion perdue avec l’hôte.';
          this.status = 'error';
          this.emitStatus();
        }
      });
    });

    peer.on('error', (err) => {
      window.clearTimeout(timeoutId);
      this.status = 'error';
      if (err.type === 'peer-unavailable') {
        this.error = `Aucun salon trouvé avec le code « ${code} ».`;
      } else {
        this.error = `Connexion WebRTC impossible (${err.type}).`;
      }
      this.emitStatus();
    });
  }

  public startLevelAsHost(levelId: number): void {
    if (!this.isHost()) return;
    this.selectedLevelId = levelId;
    this.seenHitEvents.clear();
    this.seenPickups.clear();
    this.broadcastFromHost({ type: 'level_start', levelId });
    this.emitStatus();
  }

  public broadcastLevelComplete(levelId: number): void {
    if (!this.isHost()) return;
    this.broadcastFromHost({ type: 'level_complete', levelId });
  }

  public sendLocalState(state: PlayerSyncData): void {
    if (!this.isConnected()) return;
    if (this.role === 'host') {
      this.latestStatesByPeer.set(this.myPeerId, state);
    } else if (this.hostConn && this.hostConn.open) {
      this.hostConn.send({
        type: 'player_state',
        peerId: this.myPeerId,
        state,
      } satisfies NetMessage);
    }
  }

  public sendShotFired(shot: ShotEventData): void {
    if (!this.isConnected()) return;
    const msg: NetMessage = { type: 'shot_fired', peerId: this.myPeerId, shot };
    if (this.role === 'host') {
      this.broadcastFromHost(msg);
    } else if (this.hostConn && this.hostConn.open) {
      this.hostConn.send(msg);
    }
  }

  public sendPickupCollected(pickupId: string): void {
    if (!this.isConnected() || this.seenPickups.has(pickupId)) return;
    this.seenPickups.add(pickupId);
    const msg: NetMessage = { type: 'pickup_collected', pickupId };
    if (this.role === 'host') {
      this.broadcastFromHost(msg);
    } else if (this.hostConn && this.hostConn.open) {
      this.hostConn.send(msg);
    }
  }

  public sendEnemyHit(enemyId: string, damage: number): void {
    if (!this.isConnected()) return;
    if (this.role === 'guest' && this.hostConn && this.hostConn.open) {
      const eventId = `${this.myPeerId}-${performance.now()}-${Math.random()}`;
      this.hostConn.send({ type: 'enemy_hit', eventId, enemyId, damage } satisfies NetMessage);
    }
  }

  public broadcastEnemySync(enemyId: string, hp: number, alive: boolean): void {
    if (!this.isHost()) return;
    this.broadcastFromHost({ type: 'enemy_sync', enemyId, hp, alive });
  }

  public sendBossHit(damage: number): void {
    if (!this.isConnected()) return;
    if (this.role === 'guest' && this.hostConn && this.hostConn.open) {
      const eventId = `${this.myPeerId}-${performance.now()}-${Math.random()}`;
      this.hostConn.send({ type: 'boss_hit', eventId, damage } satisfies NetMessage);
    }
  }

  public broadcastBossSync(hp: number, phase: number, defeated: boolean): void {
    if (!this.isHost()) return;
    this.broadcastFromHost({ type: 'boss_sync', hp, phase, defeated });
  }

  public clearLevelEvents(): void {
    this.seenHitEvents.clear();
    this.seenPickups.clear();
  }

  public leaveRoom(emit = true, preserveError = false): void {
    this.stopSyncLoop();
    if (this.role === 'host') {
      this.broadcastFromHost({ type: 'room_closed' });
    }
    this.guestConns.forEach((conn) => {
      try {
        conn.close();
      } catch {
        // ignore
      }
    });
    this.guestConns.clear();
    if (this.hostConn) {
      try {
        this.hostConn.close();
      } catch {
        // ignore
      }
      this.hostConn = null;
    }
    if (this.peer) {
      try {
        this.peer.destroy();
      } catch {
        // ignore
      }
      this.peer = null;
    }
    this.role = 'none';
    if (!preserveError) {
      this.status = 'idle';
      this.error = null;
    }
    this.roomCode = '';
    this.myPeerId = '';
    this.members = [];
    this.remoteStates.clear();
    this.latestStatesByPeer.clear();
    this.seenHitEvents.clear();
    this.seenPickups.clear();
    this.hooks.onRemotePlayersUpdate?.([]);
    if (emit) this.emitStatus();
  }
}

export const multiplayerManager = new MultiplayerManager();
