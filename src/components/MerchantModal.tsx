import { useEffect, useState } from 'react';
import { Bike, Check, Coins, Lock, Shirt, ShoppingBag, X } from 'lucide-react';
import { MOUNTS, type MountSpec } from '../game/mounts';
import { SUITS, type SuitSpec } from '../game/suits';
import type { MountId, SaveData, SuitId } from '../game/types';

type MarketTab = 'tenue' | 'monture';

function SuitPortrait({ suit }: { suit: SuitSpec }) {
  return (
    <svg viewBox="0 0 96 96" className="w-20 h-20 shrink-0" aria-hidden="true">
      <defs>
        <radialGradient id={`glow-${suit.id}`} cx="50%" cy="48%" r="50%">
          <stop offset="0%" stopColor={suit.auraColor ?? suit.secondary} stopOpacity="0.6" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="48" cy="48" r="44" fill={`url(#glow-${suit.id})`} />

      {suit.id === 'iron' && (
        <g stroke="#070b12" strokeWidth="5" strokeLinecap="round">
          <path d="M28 58 L10 38 L18 16" fill="none" />
          <path d="M68 58 L86 38 L78 16" fill="none" />
          <path d="M28 58 L10 38 L18 16" fill="none" stroke="#facc15" strokeWidth="2.5" />
          <path d="M68 58 L86 38 L78 16" fill="none" stroke="#facc15" strokeWidth="2.5" />
        </g>
      )}

      {suit.id === 'volt' && (
        <g stroke="#7dd3fc" strokeWidth="2" fill="none" strokeLinecap="round">
          <path d="M16 34 L26 42 L18 52" />
          <path d="M80 34 L70 42 L78 52" />
        </g>
      )}

      {suit.id === 'phoenix' && (
        <g fill="#fb923c" stroke="#fde047" strokeWidth="1.5">
          <path d="M24 62 L6 38 L20 26 L30 50 Z" />
          <path d="M72 62 L90 38 L76 26 L66 50 Z" />
        </g>
      )}

      {suit.id === 'cryo' && (
        <g fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1.5">
          <polygon points="18,28 24,36 18,44 12,36" />
          <polygon points="78,28 84,36 78,44 72,36" />
          <polygon points="48,6 54,14 48,22 42,14" />
        </g>
      )}

      {suit.id === 'pharaoh' && (
        <g stroke="#fde047" strokeWidth="3" fill="none">
          <path d="M22 40 A26 26 0 0 1 74 40" />
          <polygon points="48,8 54,20 42,20" fill="#fde047" stroke="#070b12" strokeWidth="1.5" />
        </g>
      )}

      {suit.id === 'omega' && (
        <g fill="none">
          <circle cx="48" cy="46" r="39" stroke="#fbbf24" strokeWidth="2.5" />
          <circle cx="48" cy="46" r="33" stroke="#f43f5e" strokeWidth="1.8" strokeDasharray="8 6" />
        </g>
      )}

      <path
        d="M22 86 C22 64 32 58 48 58 C64 58 74 64 74 86 Z"
        fill={suit.secondary}
        stroke="#070b12"
        strokeWidth="3"
      />
      <path
        d="M32 60 L64 60 L58 86 L38 86 Z"
        fill={suit.primary}
        stroke="#070b12"
        strokeWidth="2.5"
      />
      <ellipse
        cx="48"
        cy="73"
        rx={suit.id === 'symbiote' ? 7 : 5}
        ry={suit.id === 'symbiote' ? 8 : 6}
        fill={suit.emblemColor}
      />
      <circle
        cx="48"
        cy="39"
        r="21"
        fill={suit.primary}
        stroke={
          suit.id === 'cosmic' ||
          suit.id === 'volt' ||
          suit.id === 'phoenix' ||
          suit.id === 'cryo' ||
          suit.id === 'pharaoh' ||
          suit.id === 'omega'
            ? suit.accent
            : '#070b12'
        }
        strokeWidth="3"
      />
      <g stroke="rgba(7,11,18,0.32)" strokeWidth="1.2">
        <line x1="48" y1="18" x2="48" y2="60" />
        <line x1="27" y1="39" x2="69" y2="39" />
      </g>
      <path
        d="M33 36 Q40 28 45 36 Q40 45 33 41 Z"
        fill={suit.eyeColor}
        stroke="#070b12"
        strokeWidth="2.4"
      />
      <path
        d="M63 36 Q56 28 51 36 Q56 45 63 41 Z"
        fill={suit.eyeColor}
        stroke="#070b12"
        strokeWidth="2.4"
      />
    </svg>
  );
}

function MountPortrait({ mount }: { mount: MountSpec }) {
  return (
    <svg viewBox="0 0 112 88" className="w-28 h-22 shrink-0" aria-hidden="true">
      <defs>
        <radialGradient id={`mglow-${mount.id}`} cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor={mount.glowColor} stopOpacity="0.55" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="56" cy="48" rx="50" ry="34" fill={`url(#mglow-${mount.id})`} />

      {mount.id === 'moto' ? (
        <g>
          {/* Exhaust Flame */}
          <path d="M22 50 L4 56 L22 61 Z" fill="#f97316" />
          <path d="M22 52 L11 56 L22 59 Z" fill="#fef08a" />
          {/* Wheels */}
          <circle cx="30" cy="60" r="14" fill="#0f172a" stroke="#070b12" strokeWidth="3.5" />
          <circle cx="30" cy="60" r="7" fill="none" stroke="#fbbf24" strokeWidth="2.5" />
          <circle cx="82" cy="60" r="14" fill="#0f172a" stroke="#070b12" strokeWidth="3.5" />
          <circle cx="82" cy="60" r="7" fill="none" stroke="#fbbf24" strokeWidth="2.5" />
          {/* Body */}
          <path
            d="M22 54 L38 35 L72 35 L92 52 L84 61 L26 61 Z"
            fill="#dc2626"
            stroke="#070b12"
            strokeWidth="3"
          />
          <rect x="44" y="40" width="24" height="9" rx="3" fill="#1d4ed8" />
          <path d="M58 29 L70 29 L76 36 L60 36 Z" fill="#0f172a" />
          <circle cx="89" cy="51" r="4.5" fill="#fef08a" />
        </g>
      ) : (
        <g>
          {/* Supersonic Thruster */}
          <path d="M26 43 L4 49 L26 55 Z" fill="#38bdf8" />
          <path d="M26 46 L12 49 L26 52 Z" fill="#e0f2fe" />
          {/* Upper & Lower Swept Wings */}
          <path d="M36 42 L18 18 L52 34 Z" fill="#0f172a" stroke="#06b6d4" strokeWidth="2.5" />
          <path d="M38 56 L22 76 L54 58 Z" fill="#0f172a" stroke="#06b6d4" strokeWidth="2.5" />
          {/* Main Hover-Glider Body */}
          <path
            d="M20 45 L46 34 L82 34 L102 49 L80 60 L26 60 Z"
            fill="#0f172a"
            stroke="#06b6d4"
            strokeWidth="3"
          />
          {/* Crimson Nose & Cockpit */}
          <path d="M62 39 L94 49 L62 54 Z" fill="#f43f5e" />
          <ellipse cx="52" cy="46" rx="10" ry="5" fill="#38bdf8" opacity="0.85" />
        </g>
      )}
    </svg>
  );
}

interface MerchantModalProps {
  save: SaveData;
  onBuyOrEquipSuit: (suitId: SuitId) => void;
  onBuyOrEquipMount: (mountId: MountId) => void;
  onClose: () => void;
  onContinueNext?: () => void;
  continueLabel?: string;
  navSignal?: { dirX: -1 | 0 | 1; dirY: -1 | 0 | 1; tick: number };
  confirmTick?: number;
}

export function MerchantModal({
  save,
  onBuyOrEquipSuit,
  onBuyOrEquipMount,
  onClose,
  onContinueNext,
  continueLabel,
  navSignal,
  confirmTick = 0,
}: MerchantModalProps) {
  const [tab, setTab] = useState<MarketTab>('tenue');
  const [focusIdx, setFocusIdx] = useState(() =>
    Math.max(
      0,
      SUITS.findIndex((s) => s.id === save.equippedSuit)
    )
  );

  const activeCount = tab === 'tenue' ? SUITS.length : MOUNTS.length + 1;

  useEffect(() => {
    if (tab === 'tenue') {
      setFocusIdx(Math.max(0, SUITS.findIndex((s) => s.id === save.equippedSuit)));
    } else {
      setFocusIdx(0);
    }
  }, [tab, save.equippedSuit]);

  useEffect(() => {
    if (!navSignal || navSignal.tick === 0) return;
    setFocusIdx((prev) => {
      let next = prev;
      if (navSignal.dirX !== 0) next = (prev + navSignal.dirX + activeCount) % activeCount;
      if (navSignal.dirY !== 0) {
        const stride = tab === 'tenue' ? 3 : 1;
        next = (prev + navSignal.dirY * stride + activeCount) % activeCount;
      }
      return next;
    });
  }, [navSignal, activeCount, tab]);

  useEffect(() => {
    if (confirmTick === 0) return;
    if (tab === 'tenue') {
      const target = SUITS[focusIdx];
      if (!target) return;
      const owned = save.unlockedSuits.includes(target.id);
      if (owned || save.pointsBalance >= target.price) {
        onBuyOrEquipSuit(target.id);
      }
    } else {
      if (focusIdx === 0) {
        onBuyOrEquipMount('none');
        return;
      }
      const target = MOUNTS[focusIdx - 1];
      if (!target) return;
      const owned = save.unlockedMounts.includes(target.id);
      if (owned || save.pointsBalance >= target.price) {
        onBuyOrEquipMount(target.id);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirmTick]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-3 sm:p-6">
      <div className="w-full max-w-5xl max-h-[92vh] flex flex-col bg-slate-900 border border-white/15 rounded-xl comic-shadow overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-3xl font-bold tracking-wide text-white leading-none">
                Le Marché
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Dépense tes jetons en nouvelles tenues et montures ultra-puissantes.
              </p>
            </div>
          </div>

          {/* Two Category Icon Tabs: Tenue & Monture */}
          <div className="flex items-center gap-2 bg-slate-950/75 p-1.5 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={() => setTab('tenue')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'tenue'
                  ? 'bg-rose-600 text-white shadow'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <Shirt className="w-4 h-4" />
              <span>Tenue</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('monture')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'monture'
                  ? 'bg-amber-500 text-slate-950 shadow'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <Bike className="w-4 h-4" />
              <span>Monture</span>
            </button>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-slate-950/80 border border-amber-400/30 rounded-lg px-4 py-2">
              <Coins className="w-4 h-4 text-amber-300" />
              <span className="font-mono text-base font-bold text-amber-300 tabular-nums">
                {save.pointsBalance.toLocaleString('fr-FR')} jetons
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer la boutique"
              className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Active Tab Content */}
        {tab === 'tenue' ? (
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SUITS.map((suit, idx) => {
              const owned = save.unlockedSuits.includes(suit.id);
              const equipped = save.equippedSuit === suit.id;
              const canAfford = save.pointsBalance >= suit.price;
              const focused = idx === focusIdx;

              return (
                <div
                  key={suit.id}
                  onMouseEnter={() => setFocusIdx(idx)}
                  className={`flex flex-col justify-between rounded-xl border p-4 transition-all duration-150 ${
                    equipped
                      ? 'bg-slate-800/95 border-emerald-400/60'
                      : focused
                      ? 'bg-slate-800/85 border-amber-300/60'
                      : 'bg-slate-950/55 border-white/10 hover:border-white/25'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <SuitPortrait suit={suit} />
                      <div className="min-w-0">
                        <div className="font-display text-2xl font-bold text-white leading-tight truncate">
                          {suit.name}
                        </div>
                        <div className="text-xs text-slate-400">{suit.title}</div>
                        <div className="mt-1 text-xs font-semibold text-amber-300">
                          {suit.powerName}
                        </div>
                      </div>
                    </div>

                    <p className="mt-3 text-xs text-slate-300 leading-relaxed">{suit.powerDesc}</p>

                    <ul className="mt-3 space-y-1 text-xs text-slate-200 border-t border-white/10 pt-2.5">
                      {suit.perkBullets.map((b) => (
                        <li key={b} className="flex items-start gap-2">
                          <span className="text-emerald-400 mt-0.5">•</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/10">
                    {equipped ? (
                      <div className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
                        <Check className="w-4 h-4" />
                        <span>Équipée</span>
                      </div>
                    ) : owned ? (
                      <button
                        type="button"
                        onClick={() => onBuyOrEquipSuit(suit.id)}
                        className="w-full py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Équiper cette tenue
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyOrEquipSuit(suit.id)}
                        className={`w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold transition-colors tabular-nums ${
                          canAfford
                            ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {canAfford ? (
                          <Coins className="w-3.5 h-3.5" />
                        ) : (
                          <Lock className="w-3.5 h-3.5" />
                        )}
                        <span>Acheter · {suit.price.toLocaleString('fr-FR')} jetons</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
            {/* On-foot / Unequip row */}
            <div
              onMouseEnter={() => setFocusIdx(0)}
              className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4 transition-all ${
                save.equippedMount === 'none'
                  ? 'bg-slate-800/95 border-emerald-400/60'
                  : focusIdx === 0
                  ? 'bg-slate-800/85 border-amber-300/60'
                  : 'bg-slate-950/55 border-white/10'
              }`}
            >
              <div>
                <div className="font-display text-2xl font-bold text-white leading-tight">
                  À pied (Sans monture)
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Agilité classique de Spider-Man sans véhicule équipé.
                </p>
              </div>
              {save.equippedMount === 'none' ? (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
                  <Check className="w-4 h-4" />
                  <span>Actif</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onBuyOrEquipMount('none')}
                  className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Retirer la monture
                </button>
              )}
            </div>

            {/* Two Legendary Mounts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {MOUNTS.map((mount, i) => {
                const idx = i + 1;
                const owned = save.unlockedMounts.includes(mount.id);
                const equipped = save.equippedMount === mount.id;
                const canAfford = save.pointsBalance >= mount.price;
                const focused = focusIdx === idx;

                return (
                  <div
                    key={mount.id}
                    onMouseEnter={() => setFocusIdx(idx)}
                    className={`flex flex-col justify-between rounded-xl border p-5 transition-all duration-150 ${
                      equipped
                        ? 'bg-slate-800/95 border-emerald-400/60'
                        : focused
                        ? 'bg-slate-800/85 border-amber-300/60'
                        : 'bg-slate-950/60 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        <MountPortrait mount={mount} />
                        <div>
                          <div className="font-display text-3xl font-bold text-white leading-tight">
                            {mount.name}
                          </div>
                          <div className="text-xs text-slate-400">{mount.title}</div>
                          <div className="mt-1.5 text-sm font-semibold text-amber-300">
                            {mount.powerName}
                          </div>
                        </div>
                      </div>

                      <p className="mt-4 text-sm text-slate-300 leading-relaxed">
                        {mount.powerDesc}
                      </p>

                      <ul className="mt-4 space-y-1.5 text-xs text-slate-200 border-t border-white/10 pt-3">
                        {mount.perkBullets.map((b) => (
                          <li key={b} className="flex items-start gap-2">
                            <span className="text-amber-400 mt-0.5">•</span>
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 pt-3 border-t border-white/10">
                      {equipped ? (
                        <div className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-emerald-500/20 text-emerald-300 text-sm font-semibold">
                          <Check className="w-4 h-4" />
                          <span>Monture équipée</span>
                        </div>
                      ) : owned ? (
                        <button
                          type="button"
                          onClick={() => onBuyOrEquipMount(mount.id)}
                          className="w-full py-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold transition-colors cursor-pointer"
                        >
                          Équiper cette monture
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onBuyOrEquipMount(mount.id)}
                          className={`w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold transition-colors tabular-nums ${
                            canAfford
                              ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          {canAfford ? (
                            <Coins className="w-4 h-4" />
                          ) : (
                            <Lock className="w-4 h-4" />
                          )}
                          <span>Acheter · {mount.price.toLocaleString('fr-FR')} jetons</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-t border-white/10 bg-slate-950/60">
          <span className="text-xs text-slate-400">
            Les points gagnés à chaque niveau s’ajoutent automatiquement à ton solde de jetons.
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Fermer
            </button>
            {onContinueNext && (
              <button
                type="button"
                onClick={onContinueNext}
                className="px-6 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {continueLabel ?? 'Continuer'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
