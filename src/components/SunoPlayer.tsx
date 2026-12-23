import { ChevronDown, ExternalLink, Music, Shuffle, SkipForward } from 'lucide-react';
import type { MusicSnapshot } from '../game/audio';

interface SunoPlayerProps {
  musicState: MusicSnapshot;
  muted: boolean;
  /** Whether the full mini-player panel is visually shown (iframe stays mounted so audio never stops!) */
  expanded: boolean;
  /** Hide completely during full-screen intro splash without unmounting audio */
  hiddenForIntro?: boolean;
  onToggleExpand: () => void;
  onNextTrack: () => void;
}

export function SunoPlayer({
  musicState,
  muted,
  expanded,
  hiddenForIntro = false,
  onToggleExpand,
  onNextTrack,
}: SunoPlayerProps) {
  const { track, shuffleStep, totalTracks } = musicState;
  const visible = expanded && !hiddenForIntro && !muted;

  return (
    <div
      aria-hidden={hiddenForIntro}
      className={`fixed bottom-4 right-4 z-40 w-[min(372px,calc(100vw-2rem))] rounded-xl bg-slate-950/92 border border-amber-400/40 backdrop-blur-md comic-shadow overflow-hidden transition-all duration-250 ${
        visible
          ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
          : 'opacity-0 translate-y-6 scale-95 pointer-events-none'
      }`}
    >
      {/* Sleek Player Header */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-white/10 bg-slate-900/80">
        <div className="flex items-center gap-2 min-w-0">
          <Music className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate leading-tight">
              {track.title}
            </div>
            <div className="flex items-center gap-1 text-[10px] text-amber-200/80 leading-tight mt-0.5">
              <Shuffle className="w-2.5 h-2.5 shrink-0" />
              <span>
                Aléatoire {shuffleStep}/{totalTracks} · Appuie sur ▶
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onNextTrack}
            title="Musique suivante (aléatoire)"
            aria-label="Musique suivante"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 text-[11px] font-semibold transition-colors cursor-pointer"
          >
            <SkipForward className="w-3.5 h-3.5" />
            <span>Suivante</span>
          </button>
          <a
            href={track.shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Ouvrir sur Suno"
            aria-label="Ouvrir sur Suno"
            className="w-7 h-7 flex items-center justify-center rounded-md bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={onToggleExpand}
            title="Réduire le lecteur (la musique continue)"
            aria-label="Réduire le lecteur"
            className="w-7 h-7 flex items-center justify-center rounded-md bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Official Suno Embed Player (decrypts and plays Suno's real protected audio) */}
      {!muted && (
        <div className="w-full h-[150px] bg-black">
          <iframe
            key={track.id}
            src={track.embedUrl}
            title={`Lecteur Suno : ${track.title}`}
            width="100%"
            height="150"
            allow="autoplay; encrypted-media; clipboard-write; picture-in-picture"
            loading="eager"
            className="block w-full h-[150px] border-0 bg-black"
          />
        </div>
      )}
    </div>
  );
}
