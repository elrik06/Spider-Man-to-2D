import { buildShuffledOrder, SUNO_TRACKS, type SunoTrack } from './sunoPlaylist';
import type { BiomeId } from './types';

export interface MusicSnapshot {
  track: SunoTrack;
  trackNumber: number; // 1-based index in original list
  shuffleStep: number; // 1-based position in current shuffled cycle
  totalTracks: number;
  playing: boolean;
  enabled: boolean;
}

class AudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicEnabled = true;
  private shuffleOrder: number[] = buildShuffledOrder(SUNO_TRACKS.length);
  private shufflePos = 0;
  private listeners = new Set<(snap: MusicSnapshot) => void>();

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.emitMusicState();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    this.emitMusicState();
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public getCurrentTrack(): SunoTrack {
    return SUNO_TRACKS[this.shuffleOrder[this.shufflePos] ?? 0];
  }

  public getMusicSnapshot(): MusicSnapshot {
    const trackIdx = this.shuffleOrder[this.shufflePos] ?? 0;
    return {
      track: SUNO_TRACKS[trackIdx],
      trackNumber: trackIdx + 1,
      shuffleStep: this.shufflePos + 1,
      totalTracks: SUNO_TRACKS.length,
      playing: !this.muted && this.musicEnabled,
      enabled: this.musicEnabled,
    };
  }

  public onTrackChange(listener: (snap: MusicSnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.getMusicSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emitMusicState(): void {
    const snap = this.getMusicSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  public startPlaylist(): void {
    // Official Suno embed player handles audio decryption/playback directly.
    this.emitMusicState();
  }

  public nextTrack(): void {
    const currentIdx = this.shuffleOrder[this.shufflePos] ?? 0;
    this.shufflePos += 1;
    if (this.shufflePos >= this.shuffleOrder.length) {
      this.shuffleOrder = buildShuffledOrder(SUNO_TRACKS.length, currentIdx);
      this.shufflePos = 0;
    }
    this.musicEnabled = true;
    this.emitMusicState();
    this.playUiSelect();
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  private tone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume = 0.08,
    delay = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freq), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private noise(duration: number, volume = 0.06, cutoff = 1200): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = cutoff;
    filter.Q.value = 1.2;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  }

  public playJump(): void {
    this.tone(240, 520, 0.12, 'triangle', 0.09);
  }

  public playDoubleJump(): void {
    this.tone(360, 740, 0.14, 'sine', 0.08);
  }

  public playWebShoot(): void {
    this.noise(0.09, 0.09, 2800);
    this.tone(920, 260, 0.09, 'sawtooth', 0.05);
  }

  public playSwing(): void {
    this.noise(0.16, 0.07, 1600);
    this.tone(480, 180, 0.18, 'triangle', 0.06);
  }

  public playMelee(): void {
    this.noise(0.08, 0.1, 900);
    this.tone(220, 95, 0.1, 'square', 0.05);
  }

  public playHit(): void {
    this.tone(180, 70, 0.11, 'square', 0.075);
    this.noise(0.06, 0.06, 700);
  }

  public playEnemyDefeat(): void {
    this.tone(320, 110, 0.18, 'sawtooth', 0.07);
    this.tone(540, 80, 0.22, 'triangle', 0.06, 0.04);
  }

  public playPlayerHurt(): void {
    this.tone(190, 65, 0.24, 'sawtooth', 0.12);
    this.noise(0.14, 0.08, 520);
  }

  public playDash(): void {
    this.noise(0.12, 0.08, 2100);
    this.tone(340, 180, 0.12, 'sine', 0.06);
  }

  public playPickup(kind: 'token' | 'health' | 'web'): void {
    if (kind === 'health') {
      this.tone(523, 659, 0.1, 'sine', 0.08);
      this.tone(659, 784, 0.14, 'sine', 0.08, 0.08);
    } else if (kind === 'web') {
      this.tone(620, 920, 0.11, 'triangle', 0.07);
    } else {
      this.tone(740, 987, 0.09, 'sine', 0.07);
      this.tone(987, 1174, 0.12, 'sine', 0.06, 0.05);
    }
  }

  public playCheckpoint(): void {
    this.tone(440, 554, 0.12, 'triangle', 0.08);
    this.tone(554, 659, 0.12, 'triangle', 0.08, 0.09);
    this.tone(659, 880, 0.22, 'triangle', 0.08, 0.18);
  }

  public playExplosion(): void {
    this.noise(0.28, 0.13, 420);
    this.tone(140, 38, 0.28, 'sawtooth', 0.11);
  }

  public playSpiderSense(): void {
    this.tone(880, 1320, 0.08, 'sine', 0.05);
    this.tone(1320, 880, 0.08, 'sine', 0.04, 0.07);
  }

  public playBossRoar(): void {
    this.tone(160, 58, 0.45, 'sawtooth', 0.11);
    this.tone(240, 72, 0.42, 'square', 0.05, 0.06);
  }

  public playLevelClear(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.tone(n, n * 1.02, 0.22, 'triangle', 0.09, i * 0.11);
    });
  }

  public playUiSelect(): void {
    this.tone(520, 680, 0.06, 'sine', 0.05);
  }

  public startMusic(_mode: BiomeId | 'boss'): void {
    // Keep the shuffled Suno playlist running seamlessly across levels
    this.startPlaylist();
  }

  public startMenuMusic(): void {
    this.startPlaylist();
  }

  public stopMenuMusic(_clearActive = true): void {
    // Intentionally keep the Suno playlist playing smoothly between menu & gameplay
  }

  public stopMusic(): void {
    // Pausing is controlled explicitly by mute / music toggle so tracks don't reset on screen switches
  }
}

export const audioEngine = new AudioEngine();
