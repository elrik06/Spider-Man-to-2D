import { useEffect, useState } from 'react';
import { Backpack, Bike, Check, Coins, Lock, Shirt, ShoppingBag, X } from 'lucide-react';
import { BACKPACKS, type BackpackSpec } from '../game/backpacks';
import { MOUNTS, type MountSpec } from '../game/mounts';
import { isSuitFreePromo, SUITS, type SuitSpec } from '../game/suits';
import type { BackpackId, MountId, SaveData, SuitId } from '../game/types';

type MarketTab = 'tenue' | 'monture' | 'sac';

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

      {suit.id === 'aquaman' && (
        <g fill="none" strokeLinecap="round">
          <circle cx="48" cy="46" r="37" stroke="#22d3ee" strokeWidth="2" strokeDasharray="10 6" />
          <path d="M18 68 L18 18 M11 26 L11 16 M25 26 L25 16 M11 26 L25 26" stroke="#facc15" strokeWidth="3.2" />
        </g>
      )}

      {suit.id === 'zeus' && (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="48" cy="46" r="38" stroke="#facc15" strokeWidth="2.4" strokeDasharray="12 6" />
          <path d="M16 18 L24 34 L16 38 L22 58" stroke="#facc15" strokeWidth="3.2" />
          <path d="M80 18 L72 34 L80 38 L74 58" stroke="#38bdf8" strokeWidth="3" />
          <path d="M26 22 A25 25 0 0 1 70 22" stroke="#facc15" strokeWidth="2.8" />
        </g>
      )}

      {suit.id === 'santa' && (
        <g>
          <circle cx="48" cy="46" r="38" fill="none" stroke="#f8fafc" strokeWidth="2" strokeDasharray="8 6" />
          <circle cx="16" cy="24" r="3" fill="#ffffff" />
          <circle cx="81" cy="22" r="2.6" fill="#e0f2fe" />
          <circle cx="14" cy="54" r="2.4" fill="#e0f2fe" />
          <circle cx="82" cy="56" r="3" fill="#ffffff" />
          <circle cx="28" cy="14" r="2" fill="#fde047" />
          <circle cx="70" cy="13" r="2.2" fill="#fde047" />
        </g>
      )}

      {suit.id === 'spider2027' && (
        <g>
          <circle cx="48" cy="46" r="39" fill="none" stroke="#facc15" strokeWidth="2.2" strokeDasharray="10 5" />
          <circle cx="48" cy="46" r="33" fill="none" stroke="#22d3ee" strokeWidth="1.2" strokeOpacity="0.65" />
          <circle cx="15" cy="24" r="2.8" fill="#fde047" />
          <circle cx="81" cy="24" r="2.6" fill="#22d3ee" />
          <circle cx="13" cy="54" r="2.4" fill="#22d3ee" />
          <circle cx="83" cy="56" r="2.8" fill="#fde047" />
        </g>
      )}

      {suit.id === 'astronaut' && (
        <g>
          <ellipse
            cx="48"
            cy="44"
            rx="40"
            ry="13"
            transform="rotate(-14 48 44)"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.8"
            strokeDasharray="7 5"
          />
          <circle cx="16" cy="22" r="2.6" fill="#fef08a" />
          <circle cx="81" cy="20" r="2.4" fill="#38bdf8" />
          <circle cx="13" cy="56" r="2.1" fill="#a3e635" />
          <circle cx="83" cy="54" r="2.5" fill="#fef08a" />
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
      {suit.id === 'santa' && (
        <g>
          <rect x="30" y="57" width="36" height="7" rx="3.5" fill="#f8fafc" stroke="#070b12" strokeWidth="2" />
          <rect x="26" y="79" width="44" height="7" fill="#0f172a" />
          <rect x="42" y="77.5" width="12" height="10" rx="1.5" fill="#facc15" stroke="#78350f" strokeWidth="1.5" />
        </g>
      )}
      {suit.id === 'spider2027' && (
        <g fill="none" strokeLinecap="round">
          <path d="M31 63 L40 73 L32 85" stroke="#facc15" strokeWidth="2.2" />
          <path d="M65 63 L56 73 L64 85" stroke="#facc15" strokeWidth="2.2" />
          <circle cx="48" cy="73" r="3" fill="#22d3ee" />
        </g>
      )}
      {suit.id === 'astronaut' && (
        <g>
          <rect x="29" y="56" width="38" height="7" rx="3.5" fill="#f97316" stroke="#070b12" strokeWidth="2" />
          <rect x="38" y="66" width="20" height="14" rx="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.6" />
          <circle cx="44" cy="73" r="2.2" fill="#22d3ee" />
          <circle cx="52" cy="73" r="2.2" fill="#f97316" />
        </g>
      )}
      <circle
        cx="48"
        cy="39"
        r={suit.id === 'astronaut' ? 23 : 21}
        fill={suit.id === 'astronaut' ? '#f1f5f9' : suit.primary}
        stroke={
          suit.id === 'cosmic' ||
          suit.id === 'volt' ||
          suit.id === 'phoenix' ||
          suit.id === 'cryo' ||
          suit.id === 'pharaoh' ||
          suit.id === 'omega' ||
          suit.id === 'aquaman' ||
          suit.id === 'zeus' ||
          suit.id === 'santa' ||
          suit.id === 'spider2027' ||
          suit.id === 'astronaut'
            ? suit.accent
            : '#070b12'
        }
        strokeWidth="3"
      />
      {suit.id === 'santa' && (
        <g>
          <path
            d="M27 25 Q40 2 69 18 Q58 24 68 25 Z"
            fill="#dc2626"
            stroke="#070b12"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <rect x="25" y="21" width="46" height="8.5" rx="4.2" fill="#f8fafc" stroke="#070b12" strokeWidth="2.4" />
          <circle cx="71" cy="18" r="5.5" fill="#ffffff" stroke="#070b12" strokeWidth="2.2" />
        </g>
      )}
      {suit.id === 'spider2027' && (
        <g>
          <rect
            x="28"
            y="8"
            width="40"
            height="14"
            rx="5"
            fill="#0f172a"
            stroke="#facc15"
            strokeWidth="2"
          />
          <text
            x="48"
            y="18.2"
            textAnchor="middle"
            fill="#22d3ee"
            fontSize="10.5"
            fontWeight="700"
            fontFamily="monospace"
          >
            2027
          </text>
        </g>
      )}
      {suit.id === 'astronaut' ? (
        <g>
          <ellipse
            cx="48"
            cy="39"
            rx="16.5"
            ry="13"
            fill="#f59e0b"
            stroke="#070b12"
            strokeWidth="2.4"
          />
          <path
            d="M36 35 Q43 28 53 31"
            fill="none"
            stroke="#fef9c3"
            strokeWidth="2.6"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d="M36 39 Q41 34 45 39 Q41 44 36 42 Z"
            fill={suit.eyeColor}
            opacity="0.85"
          />
          <path
            d="M60 39 Q55 34 51 39 Q55 44 60 42 Z"
            fill={suit.eyeColor}
            opacity="0.85"
          />
        </g>
      ) : (
        <>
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
        </>
      )}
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
      ) : mount.id === 'jet' ? (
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
      ) : mount.id === 'trex' ? (
        <g>
          {/* Striped red & blue T-Rex tail */}
          <path
            d="M38 48 L6 42 L34 62 Z"
            fill="#dc2626"
            stroke="#070b12"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <polygon points="18,45 27,47 25,55 17,50" fill="#1e3a8a" />
          {/* Back leg (blue suit + red boot) */}
          <rect x="34" y="54" width="13" height="22" rx="4" fill="#1e3a8a" stroke="#070b12" strokeWidth="2.5" />
          <rect x="34" y="70" width="15" height="7" rx="2" fill="#dc2626" stroke="#070b12" strokeWidth="2" />
          {/* T-Rex torso in Spider-Man suit */}
          <ellipse cx="52" cy="50" rx="22" ry="15" fill="#dc2626" stroke="#070b12" strokeWidth="2.8" />
          <path d="M40 56 Q52 67 66 56" fill="#1e3a8a" />
          {/* Subtle torso web lines */}
          <g stroke="rgba(7,11,18,0.34)" strokeWidth="1.2">
            <line x1="34" y1="45" x2="70" y2="45" />
            <line x1="50" y1="35" x2="50" y2="62" />
          </g>
          {/* Black spider emblem on flank */}
          <ellipse cx="56" cy="48" rx="4" ry="5" fill="#070b12" />
          {/* Front leg */}
          <rect x="49" y="54" width="14" height="23" rx="4" fill="#1e3a8a" stroke="#070b12" strokeWidth="2.5" />
          <rect x="49" y="71" width="16" height="7" rx="2" fill="#dc2626" stroke="#070b12" strokeWidth="2" />
          {/* Tiny red-gloved T-Rex arm */}
          <path d="M68 48 L79 54" stroke="#070b12" strokeWidth="6" strokeLinecap="round" />
          <path d="M68 48 L79 54" stroke="#dc2626" strokeWidth="3.2" strokeLinecap="round" />
          {/* T-Rex head wearing Spider-Man mask */}
          <rect x="62" y="16" width="38" height="22" rx="7" fill="#dc2626" stroke="#070b12" strokeWidth="2.8" />
          {/* Lower roaring jaw + crisp white teeth */}
          <rect x="66" y="38" width="30" height="10" rx="4" fill="#dc2626" stroke="#070b12" strokeWidth="2.6" />
          <polygon points="73,38 77,44 81,38" fill="#ffffff" />
          <polygon points="83,38 87,44 91,38" fill="#ffffff" />
          {/* Mask web grid */}
          <g stroke="rgba(7,11,18,0.36)" strokeWidth="1.2">
            <line x1="80" y1="16" x2="80" y2="38" />
            <line x1="62" y1="27" x2="100" y2="27" />
          </g>
          {/* Expressive angled white Spider-Man eye */}
          <path
            d="M73 25 Q83 17 92 24 Q84 32 73 28 Z"
            fill="#ffffff"
            stroke="#070b12"
            strokeWidth="2.2"
          />
        </g>
      ) : mount.id === 'dragon' ? (
        <g>
          {/* Fiery tail & flame blade */}
          <path
            d="M36 52 L10 60 L20 48 L6 42 L34 45 Z"
            fill="#b91c1c"
            stroke="#070b12"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <polygon points="8,41 18,46 14,55 4,50" fill="#fb923c" />
          {/* Huge flapping crimson & gold wing */}
          <path
            d="M48 44 L18 12 L42 24 L54 8 L64 36 Z"
            fill="#991b1b"
            stroke="#070b12"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M24 18 L48 38 M42 24 L52 38 M52 14 L58 37" stroke="#f59e0b" strokeWidth="2" />
          {/* Dragon torso */}
          <ellipse cx="56" cy="52" rx="26" ry="15" fill="#dc2626" stroke="#070b12" strokeWidth="2.8" />
          {/* Molten gold belly scales */}
          <path d="M36 56 Q56 71 76 56 Z" fill="#f59e0b" />
          <g stroke="#070b12" strokeWidth="1.2" opacity="0.4">
            <line x1="46" y1="57" x2="46" y2="65" />
            <line x1="56" y1="58" x2="56" y2="66" />
            <line x1="66" y1="57" x2="66" y2="65" />
          </g>
          {/* Claws */}
          <path d="M44 63 L38 74 M50 64 L48 75 M68 62 L72 74" stroke="#070b12" strokeWidth="4" strokeLinecap="round" />
          <path d="M44 63 L38 74 M50 64 L48 75 M68 62 L72 74" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
          {/* Dragon armored neck & Spider-Dragon head */}
          <path d="M68 44 L78 24 L94 28 L82 48 Z" fill="#b91c1c" stroke="#070b12" strokeWidth="2.6" />
          <path d="M76 22 L102 28 L98 40 L76 38 Z" fill="#dc2626" stroke="#070b12" strokeWidth="2.6" />
          {/* Horns */}
          <path d="M78 23 L70 9 L83 20 Z" fill="#fbbf24" stroke="#070b12" strokeWidth="2" />
          <path d="M84 22 L82 10 L89 22 Z" fill="#fbbf24" stroke="#070b12" strokeWidth="1.8" />
          {/* Breath of fire */}
          <path d="M100 34 L111 31 L108 38 L112 42 L99 39 Z" fill="#f97316" />
          <path d="M101 35 L107 34 L106 38 L101 38 Z" fill="#fef08a" />
          {/* White glowing Spider-Man dragon eye */}
          <path d="M82 28 Q90 23 96 29 Q90 34 82 31 Z" fill="#ffffff" stroke="#070b12" strokeWidth="2" />
        </g>
      ) : mount.id === 'lightning_sheep' ? (
        <g>
          {/* Electric storm lightning bolts around fleece */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 24 L22 36 L14 42 L20 56" stroke="#facc15" strokeWidth="3" />
            <path d="M44 10 L38 22 L48 24 L42 32" stroke="#38bdf8" strokeWidth="2.8" />
          </g>
          {/* Legs */}
          <rect x="34" y="58" width="9" height="19" rx="4" fill="#0284c7" stroke="#070b12" strokeWidth="2.5" />
          <rect x="54" y="58" width="9" height="19" rx="4" fill="#0284c7" stroke="#070b12" strokeWidth="2.5" />
          {/* Fluffy white electric cloud fleece */}
          <g fill="#f8fafc" stroke="#0284c7" strokeWidth="2.8">
            <circle cx="32" cy="48" r="14" />
            <circle cx="48" cy="40" r="17" />
            <circle cx="64" cy="48" r="14" />
            <circle cx="48" cy="54" r="14" />
          </g>
          {/* Sheep storm-blue head */}
          <ellipse cx="82" cy="42" rx="14" ry="11" fill="#0369a1" stroke="#070b12" strokeWidth="2.8" />
          {/* Curled golden lightning ram horn */}
          <path d="M72 34 A9 9 0 1 1 82 24" fill="none" stroke="#facc15" strokeWidth="4.2" strokeLinecap="round" />
          {/* Spider-Man style glowing cyan eye */}
          <path d="M80 40 Q88 35 94 40 Q88 46 80 43 Z" fill="#e0f2fe" stroke="#070b12" strokeWidth="2" />
        </g>
      ) : mount.id === 'falcon' ? (
        <g>
          {/* Sweeping royal falcon wings */}
          <path
            d="M46 44 Q22 10 8 28 Q26 42 44 48 Z"
            fill="#78350f"
            stroke="#070b12"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M26 52 L6 58 L12 66 L32 58 Z" fill="#92400e" stroke="#070b12" strokeWidth="2.2" />
          {/* Body & cream chest */}
          <ellipse cx="56" cy="48" rx="26" ry="14" fill="#92400e" stroke="#070b12" strokeWidth="2.8" />
          <ellipse cx="64" cy="54" rx="15" ry="7" fill="#fef3c7" />
          {/* Head & golden beak */}
          <ellipse cx="82" cy="36" rx="12" ry="10" fill="#fef3c7" stroke="#070b12" strokeWidth="2.6" />
          <path d="M92 33 L106 38 L94 44 Z" fill="#f59e0b" stroke="#070b12" strokeWidth="2.2" />
          <circle cx="85" cy="35" r="3" fill="#070b12" />
          <circle cx="86" cy="34" r="1.2" fill="#fbbf24" />
          {/* Front golden-tipped wing */}
          <path
            d="M46 50 Q30 28 16 44 Q32 56 54 52 Z"
            fill="#b45309"
            stroke="#070b12"
            strokeWidth="2.6"
          />
        </g>
      ) : mount.id === 'unicorn' ? (
        <g>
          {/* Flowing pastel rainbow tail */}
          <path d="M30 48 Q12 42 6 60" fill="none" stroke="#f472b6" strokeWidth="7" strokeLinecap="round" />
          <path d="M28 50 Q14 48 10 62" fill="none" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
          {/* Legs & golden hooves */}
          <rect x="34" y="56" width="9" height="20" rx="4" fill="#fdf4ff" stroke="#070b12" strokeWidth="2.4" />
          <rect x="54" y="56" width="9" height="20" rx="4" fill="#fdf4ff" stroke="#070b12" strokeWidth="2.4" />
          <rect x="34" y="72" width="10" height="5" rx="2" fill="#fde047" stroke="#070b12" strokeWidth="1.5" />
          <rect x="54" y="72" width="10" height="5" rx="2" fill="#fde047" stroke="#070b12" strokeWidth="1.5" />
          {/* Pearlescent body & neck */}
          <ellipse cx="48" cy="48" rx="24" ry="13" fill="#fdf4ff" stroke="#070b12" strokeWidth="2.6" />
          <path d="M62 44 L72 24 L82 32 L72 50 Z" fill="#fdf4ff" stroke="#070b12" strokeWidth="2.4" />
          {/* Rainbow mane */}
          <path d="M68 24 Q58 32 56 44" fill="none" stroke="#f472b6" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M66 28 Q57 35 55 44" fill="none" stroke="#c084fc" strokeWidth="3" strokeLinecap="round" />
          {/* Head & golden spiral horn */}
          <ellipse cx="80" cy="31" rx="12" ry="8.5" fill="#fdf4ff" stroke="#070b12" strokeWidth="2.4" />
          <polygon points="80,24 98,8 86,27" fill="#fde047" stroke="#070b12" strokeWidth="2" />
          <circle cx="83" cy="30" r="2.8" fill="#a855f7" />
        </g>
      ) : mount.id === 'rocket' ? (
        <g>
          {/* Plasma thruster exhaust */}
          <path d="M24 38 L2 44 L24 50 Z" fill="#f97316" />
          <path d="M24 41 L10 44 L24 47 Z" fill="#fef08a" />
          {/* Crimson stabilizer fins */}
          <path d="M36 33 L18 16 L46 31 Z" fill="#dc2626" stroke="#070b12" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M36 55 L18 72 L46 57 Z" fill="#dc2626" stroke="#070b12" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Rear nozzle */}
          <rect x="20" y="37" width="9" height="14" rx="2" fill="#334155" stroke="#070b12" strokeWidth="2.2" />
          {/* Silver rocket fuselage */}
          <path
            d="M27 32 L72 30 Q92 34 102 44 Q92 54 72 58 L27 56 Z"
            fill="#e2e8f0"
            stroke="#070b12"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Crimson racing stripe & nose cone */}
          <path d="M74 30 Q92 34 102 44 Q92 54 74 58 Z" fill="#dc2626" stroke="#070b12" strokeWidth="2.4" />
          <rect x="34" y="42" width="38" height="4" rx="2" fill="#dc2626" opacity="0.9" />
          {/* Glowing cyan cockpit porthole */}
          <circle cx="58" cy="44" r="9" fill="#38bdf8" stroke="#070b12" strokeWidth="2.6" />
          <path d="M53 40 Q56 37 61 39" fill="none" stroke="#e0f2fe" strokeWidth="2" strokeLinecap="round" />
          {/* Orbit spark dots */}
          <circle cx="14" cy="28" r="2.2" fill="#38bdf8" />
          <circle cx="12" cy="60" r="2" fill="#fde047" />
        </g>
      ) : (
        <g>
          {/* Forked blue Spider-Shark tail fin */}
          <path
            d="M28 48 L6 30 L16 49 L5 68 L30 56 Z"
            fill="#1e3a8a"
            stroke="#070b12"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Crimson dorsal fin */}
          <path
            d="M44 34 L34 12 L62 32 Z"
            fill="#dc2626"
            stroke="#070b12"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Main Spider-Man shark body */}
          <ellipse cx="60" cy="48" rx="38" ry="18" fill="#dc2626" stroke="#070b12" strokeWidth="2.8" />
          <path d="M26 52 Q60 72 94 52 Z" fill="#1e3a8a" />
          {/* Pectoral fin */}
          <path
            d="M62 54 L46 72 L70 58 Z"
            fill="#1e3a8a"
            stroke="#070b12"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Mask web lines */}
          <g stroke="rgba(7,11,18,0.34)" strokeWidth="1.2">
            <line x1="72" y1="30" x2="72" y2="66" />
            <line x1="48" y1="45" x2="98" y2="45" />
          </g>
          {/* Black spider emblem on flank */}
          <ellipse cx="52" cy="46" rx="4" ry="5" fill="#070b12" />
          {/* White grinning shark teeth */}
          <polygon points="72,53 76,60 80,53" fill="#ffffff" />
          <polygon points="81,53 85,60 89,53" fill="#ffffff" />
          {/* Sharp angled white Spider-Man eye */}
          <path
            d="M72 41 Q82 32 92 40 Q83 49 72 44 Z"
            fill="#ffffff"
            stroke="#070b12"
            strokeWidth="2.3"
          />
        </g>
      )}
    </svg>
  );
}

function BackpackPortrait({ pack }: { pack: BackpackSpec }) {
  return (
    <svg viewBox="0 0 96 96" className="w-20 h-20 shrink-0" aria-hidden="true">
      <defs>
        <radialGradient id={`bglow-${pack.id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={pack.glowColor} stopOpacity="0.55" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="48" cy="48" r="44" fill={`url(#bglow-${pack.id})`} />

      {/* Doc Ock 4 mechanical tentacles */}
      {pack.id === 'docock' && (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M30 42 Q12 28 16 14" stroke="#070b12" strokeWidth="7" />
          <path d="M30 42 Q12 28 16 14" stroke="#94a3b8" strokeWidth="4" />
          <path d="M66 42 Q84 28 80 14" stroke="#070b12" strokeWidth="7" />
          <path d="M66 42 Q84 28 80 14" stroke="#94a3b8" strokeWidth="4" />
          <path d="M28 62 Q10 64 12 78" stroke="#070b12" strokeWidth="7" />
          <path d="M28 62 Q10 64 12 78" stroke="#94a3b8" strokeWidth="4" />
          <path d="M68 62 Q86 64 84 78" stroke="#070b12" strokeWidth="7" />
          <path d="M68 62 Q86 64 84 78" stroke="#94a3b8" strokeWidth="4" />
          {/* Yellow claw tips */}
          <circle cx="16" cy="14" r="4" fill="#facc15" stroke="#070b12" strokeWidth="1.5" />
          <circle cx="80" cy="14" r="4" fill="#facc15" stroke="#070b12" strokeWidth="1.5" />
          <circle cx="12" cy="78" r="4" fill="#facc15" stroke="#070b12" strokeWidth="1.5" />
          <circle cx="84" cy="78" r="4" fill="#facc15" stroke="#070b12" strokeWidth="1.5" />
        </g>
      )}

      {/* Venom symbiote tendrils */}
      {pack.id === 'venom' && (
        <g fill="none" stroke="#a855f7" strokeWidth="2.8" strokeLinecap="round">
          <path d="M26 38 Q12 30 16 20" />
          <path d="M70 36 Q84 26 78 18" />
          <path d="M26 68 Q12 76 18 84" />
          <path d="M70 68 Q84 74 80 84" />
        </g>
      )}

      {/* Zeus royal lightning bolts */}
      {pack.id === 'zeus' && (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 18 L24 34 L16 38 L22 56" stroke="#facc15" strokeWidth="3.2" />
          <path d="M78 18 L72 34 L80 38 L74 56" stroke="#38bdf8" strokeWidth="3" />
        </g>
      )}

      {/* Flower backpack emerald leaves */}
      {pack.id === 'flower' && (
        <g fill="#34d399" stroke="#065f46" strokeWidth="2">
          <ellipse cx="20" cy="40" rx="10" ry="5" transform="rotate(-32 20 40)" />
          <ellipse cx="76" cy="40" rx="10" ry="5" transform="rotate(32 76 40)" />
          <ellipse cx="22" cy="64" rx="9" ry="4.5" transform="rotate(24 22 64)" />
          <ellipse cx="74" cy="64" rx="9" ry="4.5" transform="rotate(-24 74 64)" />
        </g>
      )}

      {/* Sac 2027 futuristic golden & cyan firework sparkles */}
      {pack.id === 'pack2027' && (
        <g>
          <circle cx="48" cy="48" r="39" fill="none" stroke="#facc15" strokeWidth="2" strokeDasharray="9 5" />
          <circle cx="17" cy="24" r="2.6" fill="#fde047" />
          <circle cx="79" cy="26" r="2.4" fill="#22d3ee" />
          <circle cx="15" cy="60" r="2.2" fill="#22d3ee" />
          <circle cx="80" cy="62" r="2.6" fill="#fde047" />
          <rect x="30" y="76" width="8" height="6" rx="2" fill="#22d3ee" />
          <rect x="58" y="76" width="8" height="6" rx="2" fill="#22d3ee" />
        </g>
      )}

      {/* Sac Alien bioluminescent tentacles & antennae */}
      {pack.id === 'alien_pack' && (
        <g fill="none" strokeLinecap="round">
          <path d="M36 25 Q26 11 19 16" stroke="#a3e635" strokeWidth="3" />
          <circle cx="19" cy="16" r="3.4" fill="#a3e635" stroke="#070b12" strokeWidth="1.4" />
          <path d="M60 25 Q70 11 77 16" stroke="#a3e635" strokeWidth="3" />
          <circle cx="77" cy="16" r="3.4" fill="#a3e635" stroke="#070b12" strokeWidth="1.4" />
          <path d="M27 56 Q13 58 14 72" stroke="#10b981" strokeWidth="4" />
          <path d="M69 56 Q83 58 82 72" stroke="#10b981" strokeWidth="4" />
          <circle cx="18" cy="36" r="2.4" fill="#4ade80" />
          <circle cx="78" cy="38" r="2.2" fill="#c084fc" />
        </g>
      )}

      {/* Top handle */}
      <path
        d="M38 24 C38 14 58 14 58 24"
        fill="none"
        stroke={pack.secondary}
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* Straps peek */}
      <path d="M27 32 L21 76 M69 32 L75 76" stroke={pack.secondary} strokeWidth="6" strokeLinecap="round" />

      {/* Main backpack shell */}
      <rect
        x="26"
        y="24"
        width="44"
        height="54"
        rx="14"
        fill={pack.primary}
        stroke="#070b12"
        strokeWidth="3"
      />

      {/* Sac 2027 gold top cyber trim */}
      {pack.id === 'pack2027' && (
        <rect x="25" y="23" width="46" height="6" rx="3" fill="none" stroke="#facc15" strokeWidth="2.2" />
      )}

      {/* Gwen neon magenta hood accent */}
      {pack.id === 'gwen' && (
        <path
          d="M28 40 C28 24 68 24 68 40 L68 48 L28 48 Z"
          fill="#0f172a"
          stroke="#f472b6"
          strokeWidth="2.5"
        />
      )}

      {/* Spider-Man web grid */}
      {pack.id === 'spiderman' && (
        <g stroke="rgba(7,11,18,0.34)" strokeWidth="1.3">
          <line x1="48" y1="24" x2="48" y2="78" />
          <line x1="26" y1="42" x2="70" y2="42" />
          <line x1="26" y1="58" x2="70" y2="58" />
        </g>
      )}

      {/* Front pocket */}
      <rect
        x="33"
        y="52"
        width="30"
        height="20"
        rx="6"
        fill={pack.secondary}
        stroke="#070b12"
        strokeWidth="2.5"
      />
      {/* Zipper line */}
      <line x1="36" y1="58" x2="60" y2="58" stroke={pack.accent} strokeWidth="2.2" strokeLinecap="round" />

      {/* Emblem / patch */}
      {pack.id === 'spiderman' ? (
        <ellipse cx="48" cy="39" rx="5.5" ry="6.5" fill="#070b12" />
      ) : pack.id === 'venom' ? (
        <path d="M42 36 L48 45 L54 36 M40 42 L56 42" stroke="#f8fafc" strokeWidth="2.6" strokeLinecap="round" />
      ) : pack.id === 'docock' ? (
        <circle cx="48" cy="39" r="7" fill="#facc15" stroke="#070b12" strokeWidth="2" />
      ) : pack.id === 'gwen' ? (
        <path d="M42 39 L48 33 L54 39 L48 45 Z" fill="#ec4899" stroke="#f8fafc" strokeWidth="1.5" />
      ) : pack.id === 'zeus' ? (
        <path
          d="M50 28 L42 40 L48 40 L44 50 L55 37 L49 37 Z"
          fill="#facc15"
          stroke="#0284c7"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      ) : pack.id === 'flower' ? (
        <g>
          <circle cx="48" cy="32" r="5" fill="#fdf4ff" stroke="#db2777" strokeWidth="1.2" />
          <circle cx="55" cy="38" r="5" fill="#fdf4ff" stroke="#db2777" strokeWidth="1.2" />
          <circle cx="41" cy="38" r="5" fill="#fdf4ff" stroke="#db2777" strokeWidth="1.2" />
          <circle cx="44" cy="44" r="5" fill="#fdf4ff" stroke="#db2777" strokeWidth="1.2" />
          <circle cx="52" cy="44" r="5" fill="#fdf4ff" stroke="#db2777" strokeWidth="1.2" />
          <circle cx="48" cy="38" r="4.5" fill="#fde047" stroke="#065f46" strokeWidth="1.3" />
        </g>
      ) : pack.id === 'pack2027' ? (
        <g>
          <rect x="31" y="32" width="34" height="14" rx="4" fill="#0f172a" stroke="#facc15" strokeWidth="1.8" />
          <text
            x="48"
            y="42.2"
            textAnchor="middle"
            fill="#22d3ee"
            fontSize="10"
            fontWeight="700"
            fontFamily="monospace"
          >
            2027
          </text>
        </g>
      ) : pack.id === 'alien_pack' ? (
        <g>
          <ellipse cx="48" cy="39" rx="11" ry="8.5" fill="#052e16" stroke="#a3e635" strokeWidth="2.2" />
          <ellipse cx="48" cy="39" rx="5.5" ry="6.5" fill="#a3e635" />
          <ellipse cx="48" cy="39" rx="2.2" ry="5" fill="#070b12" />
          <circle cx="46" cy="36.5" r="1.4" fill="#ecfccb" />
        </g>
      ) : (
        <rect x="41" y="34" width="14" height="10" rx="2.5" fill={pack.accent} stroke="#070b12" strokeWidth="2" />
      )}
    </svg>
  );
}

const NOIR_RAIN_DROPS = [
  { left: '8%', top: '4%', delay: '0s', dur: '1.1s' },
  { left: '16%', top: '18%', delay: '0.28s', dur: '0.95s' },
  { left: '24%', top: '8%', delay: '0.52s', dur: '1.2s' },
  { left: '34%', top: '22%', delay: '0.12s', dur: '1.05s' },
  { left: '46%', top: '2%', delay: '0.4s', dur: '0.92s' },
  { left: '58%', top: '14%', delay: '0.68s', dur: '1.12s' },
  { left: '68%', top: '6%', delay: '0.2s', dur: '1.0s' },
  { left: '76%', top: '20%', delay: '0.46s', dur: '1.18s' },
  { left: '86%', top: '10%', delay: '0.08s', dur: '0.98s' },
  { left: '92%', top: '24%', delay: '0.6s', dur: '1.08s' },
];

function NoirMarketIntro({ fading, onSkip }: { fading: boolean; onSkip: () => void }) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Passer l’animation d’entrée du marché"
      onClick={onSkip}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onSkip();
      }}
      className={`absolute inset-0 z-20 flex flex-col items-center justify-center bg-gradient-to-b from-slate-950 via-zinc-950 to-black overflow-hidden cursor-pointer select-none transition-opacity duration-500 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Film-noir diagonal rain streaks */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {NOIR_RAIN_DROPS.map((d, i) => (
          <span
            key={i}
            style={{
              left: d.left,
              top: d.top,
              animationDelay: d.delay,
              animationDuration: d.dur,
            }}
            className="noir-rain-line absolute block w-px h-24 bg-gradient-to-b from-transparent via-slate-300/45 to-transparent rotate-12"
          />
        ))}
      </div>

      {/* Monochrome overhead spotlight cone */}
      <div
        aria-hidden="true"
        className="noir-spotlight pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[480px] h-full bg-gradient-to-b from-slate-200/20 via-slate-400/5 to-transparent [clip-path:polygon(38%_0%,62%_0%,96%_100%,4%_100%)]"
      />

      {/* Fine halftone comic grain */}
      <div aria-hidden="true" className="halftone-overlay pointer-events-none absolute inset-0 opacity-60" />

      {/* Spider-Man Noir swinging in with fedora hat */}
      <div className="noir-swing-in relative flex flex-col items-center">
        {/* Silk web line anchored at top */}
        <div
          aria-hidden="true"
          className="w-0.5 h-24 -mt-24 bg-gradient-to-b from-slate-400/20 via-slate-200/80 to-white"
        />

        <svg viewBox="0 0 240 250" className="w-60 h-60 sm:w-72 sm:h-72 drop-shadow-[0_18px_35px_rgba(0,0,0,0.9)]" aria-hidden="true">
          <defs>
            <radialGradient id="noir-halo" cx="50%" cy="42%" r="48%">
              <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#020617" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="noir-coat" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="55%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>
          </defs>

          <circle cx="120" cy="112" r="96" fill="url(#noir-halo)" />

          {/* Trench coat silhouette & swaying hem */}
          <g className="noir-coat-sway">
            <path
              d="M52 246 L68 148 Q90 128 120 128 Q150 128 172 148 L192 246 Q156 234 120 242 Q84 234 52 246 Z"
              fill="url(#noir-coat)"
              stroke="#020617"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            {/* Coat lapels & noir highlight edge */}
            <path
              d="M84 140 L114 198 L94 198 L72 152 Z"
              fill="#0b1120"
              stroke="#475569"
              strokeWidth="1.6"
            />
            <path
              d="M156 140 L126 198 L146 198 L168 152 Z"
              fill="#0b1120"
              stroke="#475569"
              strokeWidth="1.6"
            />
            {/* Subtle silver chest spider emblem inside coat */}
            <ellipse cx="120" cy="176" rx="8" ry="10" fill="#cbd5e1" opacity="0.82" />
            <g stroke="#cbd5e1" strokeWidth="1.6" strokeLinecap="round" opacity="0.72">
              <path d="M113 172 L102 166 M112 178 L100 180 M114 183 L104 191" />
              <path d="M127 172 L138 166 M128 178 L140 180 M126 183 L136 191" />
            </g>
            {/* Upturned dramatic noir trench collar */}
            <path
              d="M78 142 L68 106 L96 122 L92 146 Z"
              fill="#111827"
              stroke="#64748b"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M162 142 L172 106 L144 122 L148 146 Z"
              fill="#111827"
              stroke="#64748b"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </g>

          {/* Head / Spider-Man Noir matte black mask */}
          <ellipse cx="120" cy="94" rx="34" ry="37" fill="#0f172a" stroke="#475569" strokeWidth="2.4" />
          {/* Subtle noir web lines on mask */}
          <g stroke="rgba(148,163,184,0.22)" strokeWidth="1.2">
            <line x1="120" y1="58" x2="120" y2="130" />
            <line x1="87" y1="95" x2="153" y2="95" />
            <path d="M95 72 Q120 82 145 72" fill="none" />
            <path d="M93 114 Q120 105 147 114" fill="none" />
          </g>

          {/* Expressive glowing white angled Noir eyes */}
          <g className="noir-eye-glow">
            <path
              d="M93 88 Q106 78 115 92 Q105 104 93 96 Z"
              fill="#f8fafc"
              stroke="#020617"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M147 88 Q134 78 125 92 Q135 104 147 96 Z"
              fill="#f8fafc"
              stroke="#020617"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </g>

          {/* Iconic animated Noir fedora hat tipping slightly */}
          <g className="noir-hat-tip">
            {/* Crown */}
            <path
              d="M78 66 L86 24 Q104 16 120 26 Q136 16 154 24 L162 66 Z"
              fill="#111827"
              stroke="#64748b"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Hat band */}
            <path
              d="M80 56 Q120 62 160 56 L162 66 Q120 72 78 66 Z"
              fill="#334155"
              stroke="#020617"
              strokeWidth="1.6"
            />
            {/* Wide dramatic fedora brim */}
            <path
              d="M36 69 Q120 46 204 71 Q166 86 120 82 Q74 86 36 69 Z"
              fill="#090d16"
              stroke="#94a3b8"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          </g>

          {/* Gloved hand raised near fedora brim */}
          <g>
            <path
              d="M168 158 Q186 124 184 82"
              fill="none"
              stroke="#0f172a"
              strokeWidth="16"
              strokeLinecap="round"
            />
            <path
              d="M168 158 Q186 124 184 82"
              fill="none"
              stroke="#475569"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.65"
            />
            <ellipse cx="183" cy="76" rx="11" ry="9" fill="#090d16" stroke="#94a3b8" strokeWidth="2" />
          </g>
        </svg>
      </div>

      {/* Comic Noir greeting */}
      <div className="elrik-fade-up relative text-center px-6 -mt-3" style={{ animationDelay: '0.28s' }}>
        <h3 className="font-display text-4xl sm:text-5xl font-bold tracking-wider text-white comic-text-shadow uppercase">
          Bienvenue au Marché
        </h3>
        <p className="mt-1.5 text-sm text-amber-300/90 font-medium tracking-wide">
          Fais ton choix dans l’ombre…
        </p>
      </div>

      <span className="absolute bottom-4 right-5 text-xs text-slate-400 hover:text-white transition-colors">
        Cliquer pour passer
      </span>
    </div>
  );
}

interface MerchantModalProps {
  save: SaveData;
  onBuyOrEquipSuit: (suitId: SuitId) => void;
  onBuyOrEquipMount: (mountId: MountId) => void;
  onBuyOrEquipBackpack: (backpackId: BackpackId) => void;
  onClose: () => void;
  onContinueNext?: () => void;
  continueLabel?: string;
  navSignal?: { dirX: -1 | 0 | 1; dirY: -1 | 0 | 1; tick: number };
  confirmTick?: number;
  tabSwitchTick?: number;
}

export function MerchantModal({
  save,
  onBuyOrEquipSuit,
  onBuyOrEquipMount,
  onBuyOrEquipBackpack,
  onClose,
  onContinueNext,
  continueLabel,
  navSignal,
  confirmTick = 0,
  tabSwitchTick = 0,
}: MerchantModalProps) {
  const visibleSuits = SUITS.filter((s) => !s.legacyOnly || save.unlockedSuits.includes(s.id));
  const [showNoirIntro, setShowNoirIntro] = useState(true);
  const [noirIntroFading, setNoirIntroFading] = useState(false);
  const [tab, setTab] = useState<MarketTab>('tenue');
  const [focusIdx, setFocusIdx] = useState(() =>
    Math.max(
      0,
      visibleSuits.findIndex((s) => s.id === save.equippedSuit)
    )
  );

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setNoirIntroFading(true), 2200);
    const hideTimer = window.setTimeout(() => setShowNoirIntro(false), 2750);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  const dismissNoirIntro = () => {
    setNoirIntroFading(true);
    window.setTimeout(() => setShowNoirIntro(false), 220);
  };

  const activeCount =
    tab === 'tenue'
      ? visibleSuits.length
      : tab === 'monture'
      ? MOUNTS.length + 1
      : BACKPACKS.length + 1;

  useEffect(() => {
    if (tabSwitchTick === 0) return;
    const order: MarketTab[] = ['tenue', 'monture', 'sac'];
    setTab((prev) => order[(order.indexOf(prev) + 1) % order.length]);
  }, [tabSwitchTick]);

  useEffect(() => {
    if (tab === 'tenue') {
      setFocusIdx(Math.max(0, visibleSuits.findIndex((s) => s.id === save.equippedSuit)));
    } else {
      setFocusIdx(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, save.equippedSuit]);

  useEffect(() => {
    if (!navSignal || navSignal.tick === 0) return;
    setFocusIdx((prev) => {
      let next = prev;
      if (navSignal.dirX !== 0) next = (prev + navSignal.dirX + activeCount) % activeCount;
      if (navSignal.dirY !== 0) {
        const stride = tab === 'monture' ? 2 : 3;
        next = (prev + navSignal.dirY * stride + activeCount) % activeCount;
      }
      return next;
    });
  }, [navSignal, activeCount, tab]);

  useEffect(() => {
    if (confirmTick === 0) return;
    if (showNoirIntro) {
      dismissNoirIntro();
      return;
    }
    if (tab === 'tenue') {
      const target = visibleSuits[focusIdx];
      if (!target) return;
      const owned = save.unlockedSuits.includes(target.id);
      const freePromo = isSuitFreePromo(target);
      const bossLocked =
        !freePromo &&
        Boolean(
          target.unlockAfterLevel &&
            !save.records[target.unlockAfterLevel]?.completed &&
            !(target.unlockAfterLevel === 100 && save.campaignCompleted)
        );
      if (owned || freePromo || (!bossLocked && save.pointsBalance >= target.price)) {
        onBuyOrEquipSuit(target.id);
      }
    } else if (tab === 'monture') {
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
    } else {
      if (focusIdx === 0) {
        onBuyOrEquipBackpack('none');
        return;
      }
      const target = BACKPACKS[focusIdx - 1];
      if (!target) return;
      const owned = save.unlockedBackpacks.includes(target.id);
      if (owned || save.pointsBalance >= target.price) {
        onBuyOrEquipBackpack(target.id);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirmTick]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (showNoirIntro) dismissNoirIntro();
        else onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, showNoirIntro]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-3 sm:p-6">
      <div className="relative w-full max-w-5xl max-h-[92vh] flex flex-col bg-slate-900 border border-white/15 rounded-xl comic-shadow overflow-hidden">
        {showNoirIntro && <NoirMarketIntro fading={noirIntroFading} onSkip={dismissNoirIntro} />}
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
                Dépense tes jetons en tenues, montures et sacs à dos ultra-puissants.
              </p>
            </div>
          </div>

          {/* Three Category Icon Tabs: Tenue, Monture & Sac à dos */}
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
            <button
              type="button"
              onClick={() => setTab('sac')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'sac'
                  ? 'bg-fuchsia-600 text-white shadow'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <Backpack className="w-4 h-4" />
              <span>Sac à dos</span>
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
            {visibleSuits.map((suit, idx) => {
              const owned = save.unlockedSuits.includes(suit.id);
              const equipped = save.equippedSuit === suit.id;
              const freePromo = isSuitFreePromo(suit);
              const bossLocked =
                !freePromo &&
                Boolean(
                  suit.unlockAfterLevel &&
                    !save.records[suit.unlockAfterLevel]?.completed &&
                    !(suit.unlockAfterLevel === 100 && save.campaignCompleted)
                );
              const canAfford = freePromo || (!bossLocked && save.pointsBalance >= suit.price);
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
                        <div className={`text-xs ${freePromo && !owned ? 'text-emerald-300 font-semibold' : 'text-slate-400'}`}>
                          {freePromo
                            ? 'Gratuite jusqu’au 1er janv. 2027'
                            : suit.title}
                        </div>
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
                    ) : bossLocked ? (
                      <button
                        type="button"
                        disabled
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold bg-slate-800 text-slate-400 cursor-not-allowed"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Gratuite · Vaincs Le Lutin Gobelin (Niv. 100)</span>
                      </button>
                    ) : freePromo || suit.price === 0 ? (
                      <button
                        type="button"
                        onClick={() => onBuyOrEquipSuit(suit.id)}
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-colors cursor-pointer"
                      >
                        <Shirt className="w-3.5 h-3.5" />
                        <span>
                          {freePromo ? 'Obtenir gratuitement (jusqu’au 1er janv.)' : 'Obtenir gratuitement'}
                        </span>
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
        ) : tab === 'monture' ? (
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

            {/* Eight Legendary Mounts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
        ) : (
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
            {/* Unequip Backpack row */}
            <div
              onMouseEnter={() => setFocusIdx(0)}
              className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4 transition-all ${
                save.equippedBackpack === 'none'
                  ? 'bg-slate-800/95 border-emerald-400/60'
                  : focusIdx === 0
                  ? 'bg-slate-800/85 border-amber-300/60'
                  : 'bg-slate-950/55 border-white/10'
              }`}
            >
              <div>
                <div className="font-display text-2xl font-bold text-white leading-tight">
                  Sans sac à dos
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Silhouette classique de Spider-Man sans sac équipé.
                </p>
              </div>
              {save.equippedBackpack === 'none' ? (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
                  <Check className="w-4 h-4" />
                  <span>Actif</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onBuyOrEquipBackpack('none')}
                  className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Retirer le sac
                </button>
              )}
            </div>

            {/* Seven Backpacks Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {BACKPACKS.map((pack, i) => {
                const idx = i + 1;
                const owned = save.unlockedBackpacks.includes(pack.id);
                const equipped = save.equippedBackpack === pack.id;
                const canAfford = save.pointsBalance >= pack.price;
                const focused = focusIdx === idx;

                return (
                  <div
                    key={pack.id}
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
                        <BackpackPortrait pack={pack} />
                        <div className="min-w-0">
                          <div className="font-display text-2xl font-bold text-white leading-tight truncate">
                            {pack.name}
                          </div>
                          <div className="text-xs text-slate-400">{pack.title}</div>
                          <div className="mt-1 text-xs font-semibold text-fuchsia-300">
                            {pack.powerName}
                          </div>
                        </div>
                      </div>

                      <p className="mt-3 text-xs text-slate-300 leading-relaxed">{pack.powerDesc}</p>

                      <ul className="mt-3 space-y-1 text-xs text-slate-200 border-t border-white/10 pt-2.5">
                        {pack.perkBullets.map((b) => (
                          <li key={b} className="flex items-start gap-2">
                            <span className="text-fuchsia-400 mt-0.5">•</span>
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/10">
                      {equipped ? (
                        <div className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
                          <Check className="w-4 h-4" />
                          <span>Équipé</span>
                        </div>
                      ) : owned ? (
                        <button
                          type="button"
                          onClick={() => onBuyOrEquipBackpack(pack.id)}
                          className="w-full py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Équiper ce sac
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onBuyOrEquipBackpack(pack.id)}
                          className={`w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold transition-colors tabular-nums ${
                            canAfford
                              ? 'bg-fuchsia-500 hover:bg-fuchsia-400 text-slate-950 cursor-pointer'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          {canAfford ? (
                            <Coins className="w-3.5 h-3.5" />
                          ) : (
                            <Lock className="w-3.5 h-3.5" />
                          )}
                          <span>Acheter · {pack.price.toLocaleString('fr-FR')} jetons</span>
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
            Les points gagnés à chaque niveau s’ajoutent aux jetons · LB / RB à la manette pour changer d’onglet.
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
