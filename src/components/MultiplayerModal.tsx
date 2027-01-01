import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Crown,
  Link2,
  Loader2,
  LogOut,
  Play,
  Users,
  Wifi,
  X,
} from 'lucide-react';
import {
  buildInviteUrl,
  MAX_MULTIPLAYER_PLAYERS,
  multiplayerManager,
  normalizeRoomCode,
  type MultiplayerSnapshot,
} from '../game/multiplayer';
import { getSuit } from '../game/suits';
import type { SaveData } from '../game/types';

interface MultiplayerModalProps {
  mp: MultiplayerSnapshot;
  save: SaveData;
  initialJoinCode?: string | null;
  onStartAsHost: (levelId: number) => void;
  onClose: () => void;
}

export function MultiplayerModal({
  mp,
  save,
  initialJoinCode,
  onStartAsHost,
  onClose,
}: MultiplayerModalProps) {
  const [tab, setTab] = useState<'host' | 'join'>(
    mp.role === 'guest' || Boolean(initialJoinCode) ? 'join' : 'host'
  );
  const [nickname, setNickname] = useState(mp.myName);
  const [joinCode, setJoinCode] = useState(initialJoinCode ? normalizeRoomCode(initialJoinCode) : '');
  const [levelId, setLevelId] = useState<number>(mp.selectedLevelId || Math.max(1, save.unlockedLevel));
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (initialJoinCode && mp.role === 'none') {
      setTab('join');
      setJoinCode(normalizeRoomCode(initialJoinCode));
    }
  }, [initialJoinCode, mp.role]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const profile = {
    suitId: save.equippedSuit,
    mountId: save.equippedMount,
    backpackId: save.equippedBackpack,
  };

  const handleCopyCode = async () => {
    if (!mp.roomCode) return;
    try {
      await navigator.clipboard.writeText(mp.roomCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handleCopyInviteLink = async () => {
    if (!mp.roomCode) return;
    try {
      await navigator.clipboard.writeText(buildInviteUrl(mp.roomCode));
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleCreateRoom = () => {
    multiplayerManager.createRoom(nickname, profile, levelId);
  };

  const handleJoinRoom = () => {
    multiplayerManager.joinRoom(joinCode, nickname, profile);
  };

  const handleLaunchGame = () => {
    multiplayerManager.startLevelAsHost(levelId);
    onStartAsHost(levelId);
  };

  const isInRoom = mp.status === 'connected' && mp.role !== 'none';
  const isConnecting = mp.status === 'connecting';

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-white/15 comic-shadow overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-white/10 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/35 flex items-center justify-center text-sky-300">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold tracking-wide text-white leading-none">
                Multijoueur P2P (jusqu’à 5)
              </h2>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
                <Wifi className="w-3 h-3 text-emerald-400" />
                <span>WebRTC PeerJS automatique · Sans serveur dédié</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Nickname input */}
          <div>
            <label htmlFor="mp-nickname" className="block text-xs font-semibold text-slate-300 mb-1.5">
              Ton pseudo
            </label>
            <input
              id="mp-nickname"
              type="text"
              maxLength={18}
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value);
                if (isInRoom) multiplayerManager.setNickname(e.target.value);
              }}
              placeholder="Spider-Héros"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-white/15 focus:border-sky-400 focus:outline-none text-sm text-white placeholder-slate-500"
            />
          </div>

          {/* Connected Room Lobby View */}
          {isInRoom ? (
            <div className="space-y-4">
              {/* Shareable code card */}
              <div className="rounded-xl bg-slate-950/90 border border-amber-400/35 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-amber-300/90 font-semibold">
                      Code du salon ({mp.role === 'host' ? 'Hôte' : 'Invité'})
                    </div>
                    <div className="font-mono text-3xl font-extrabold tracking-[0.22em] text-white mt-0.5 select-all">
                      {mp.roomCode}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleCopyCode()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold cursor-pointer transition-colors"
                    >
                      {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedCode ? 'Copié !' : 'Copier'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCopyInviteLink()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                      <span>{copiedLink ? 'Lien copié !' : 'Lien d’invite'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Player Roster */}
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-2">
                  <span>Joueurs dans le salon</span>
                  <span className="font-mono text-emerald-300">
                    {mp.members.length} / {MAX_MULTIPLAYER_PLAYERS}
                  </span>
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {mp.members.map((m) => (
                    <div
                      key={m.peerId}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-950/70 border border-white/10"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: m.color }}
                        />
                        <span className="text-sm font-semibold text-white truncate">
                          {m.name}
                          {m.peerId === mp.myPeerId ? ' (toi)' : ''}
                        </span>
                        {m.isHost && (
                          <Crown className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-label="Hôte" />
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {getSuit(m.suitId).name}
                      </span>
                    </div>
                  ))}
                  {mp.members.length < MAX_MULTIPLAYER_PLAYERS && (
                    <div className="px-3 py-2 rounded-lg border border-dashed border-white/10 text-xs text-slate-500 text-center">
                      {MAX_MULTIPLAYER_PLAYERS - mp.members.length}{' '}
                      {MAX_MULTIPLAYER_PLAYERS - mp.members.length > 1
                        ? 'places libres — partage le code !'
                        : 'place libre — partage le code !'}
                    </div>
                  )}
                </div>
              </div>

              {/* Host Level Choice + Launch */}
              {mp.role === 'host' ? (
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between gap-3">
                    <label htmlFor="mp-level" className="text-xs font-semibold text-slate-300">
                      Niveau à lancer
                    </label>
                    <input
                      id="mp-level"
                      type="number"
                      min={1}
                      max={110}
                      value={levelId}
                      onChange={(e) => {
                        const v = Math.max(1, Math.min(110, Number(e.target.value) || 1));
                        setLevelId(v);
                        multiplayerManager.setSelectedLevelId(v);
                      }}
                      className="w-24 px-3 py-1.5 rounded-lg bg-slate-950 border border-white/15 text-sm font-mono text-white text-center"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleLaunchGame}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold cursor-pointer transition-colors comic-shadow"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>
                      Lancer le niveau {levelId} ({mp.members.length}{' '}
                      {mp.members.length > 1 ? 'joueurs' : 'joueur'})
                    </span>
                  </button>
                </div>
              ) : (
                <div className="px-4 py-3 rounded-xl bg-sky-500/15 border border-sky-400/30 text-xs text-sky-200 flex items-center gap-2.5">
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  <span>
                    Connecté ! En attente que l’hôte lance le niveau…
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => multiplayerManager.leaveRoom()}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-slate-800 hover:bg-rose-950/60 border border-white/10 hover:border-rose-500/35 text-slate-300 hover:text-rose-200 text-xs font-semibold cursor-pointer transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Quitter le salon</span>
              </button>
            </div>
          ) : (
            /* Create / Join Tabs */
            <>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-950 border border-white/10">
                <button
                  type="button"
                  onClick={() => setTab('host')}
                  className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    tab === 'host'
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Créer un salon (Hôte)
                </button>
                <button
                  type="button"
                  onClick={() => setTab('join')}
                  className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    tab === 'join'
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Rejoindre un salon
                </button>
              </div>

              {tab === 'host' ? (
                <div className="space-y-4">
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Crée un salon Peer-to-Peer WebRTC instantané. Un code unique sera généré pour inviter jusqu’à{' '}
                    <strong className="text-white">4 amis</strong> (5 joueurs au total) directement depuis le navigateur.
                  </p>
                  <button
                    type="button"
                    disabled={isConnecting}
                    onClick={handleCreateRoom}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 text-sm font-bold cursor-pointer transition-colors"
                  >
                    {isConnecting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Création du salon WebRTC…</span>
                      </>
                    ) : (
                      <>
                        <Users className="w-4 h-4" />
                        <span>Créer un salon et générer le code</span>
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label htmlFor="mp-code" className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Code du salon de ton ami
                    </label>
                    <input
                      id="mp-code"
                      type="text"
                      value={joinCode}
                      onChange={(e) => setJoinCode(normalizeRoomCode(e.target.value))}
                      placeholder="Ex. K7M9QX"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-white/15 focus:border-sky-400 focus:outline-none text-center font-mono text-xl tracking-[0.2em] uppercase text-white placeholder-slate-600"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={isConnecting || joinCode.length < 4}
                    onClick={handleJoinRoom}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-sm font-bold cursor-pointer transition-colors"
                  >
                    {isConnecting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Connexion au salon {joinCode}…</span>
                      </>
                    ) : (
                      <>
                        <Wifi className="w-4 h-4" />
                        <span>Rejoindre la partie</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </>
          )}

          {/* Error / Status feedback */}
          {mp.error && (
            <div className="px-3.5 py-2.5 rounded-lg bg-rose-500/15 border border-rose-400/35 text-xs text-rose-200">
              {mp.error}
            </div>
          )}
          {mp.notice && !mp.error && (
            <div className="px-3.5 py-2 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-xs text-emerald-200">
              {mp.notice}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
