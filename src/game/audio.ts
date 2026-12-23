import type { BiomeId } from './types';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicTimer: number | null = null;
  private menuMusicTimer: number | null = null;
  private menuMusicStep = 0;
  private menuMusicActive = false;
  private musicStep = 0;
  private currentBiome: BiomeId | 'boss' | null = null;

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stopMusic();
      this.stopMenuMusic(false);
    } else if (this.menuMusicActive) {
      this.startMenuMusic();
    } else if (this.currentBiome) {
      this.startMusic(this.currentBiome);
    }
  }

  public isMuted(): boolean {
    return this.muted;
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

  public startMusic(mode: BiomeId | 'boss'): void {
    // Always silence menu "Sunflower" music when entering gameplay
    this.stopMenuMusic(true);
    if (this.currentBiome === mode && this.musicTimer !== null) return;
    this.stopMusic();
    this.currentBiome = mode;
    if (this.muted) return;

    const tempoMs =
      mode === 'boss'
        ? 190
        : mode === 'volcano'
        ? 200
        : mode === 'cloud'
        ? 215
        : mode === 'forest'
        ? 230
        : mode === 'city'
        ? 235
        : mode === 'desert'
        ? 220
        : mode === 'jurassic'
        ? 210
        : mode === 'aquatic'
        ? 250
        : mode === 'snow'
        ? 270
        : 300;
    const cityBass = [110, 110, 130.8, 110, 146.8, 130.8, 98, 110];
    const cityLead = [440, 0, 523.25, 0, 587.3, 523.25, 392, 0];
    const jungleBass = [82.4, 0, 98, 82.4, 73.4, 0, 87.3, 98];
    const jungleLead = [329.6, 392, 0, 493.9, 392, 0, 329.6, 293.7];
    const snowBass = [130.8, 0, 146.8, 130.8, 110, 0, 123.5, 130.8];
    const snowLead = [587.3, 659.2, 784, 659.2, 523.2, 0, 659.2, 587.3];
    const desertBass = [110, 110, 116.5, 110, 146.8, 130.8, 116.5, 110];
    const desertLead = [440, 466.2, 554.4, 466.2, 587.3, 554.4, 466.2, 440];
    const jurassicBass = [73.4, 73.4, 82.4, 73.4, 98, 82.4, 65.4, 73.4];
    const jurassicLead = [293.7, 349.2, 0, 440, 392, 349.2, 0, 293.7];
    const aquaticBass = [130.8, 0, 164.8, 0, 146.8, 0, 196, 164.8];
    const aquaticLead = [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 493.88, 523.25];
    const volcanoBass = [82.4, 82.4, 92.5, 82.4, 110, 92.5, 73.4, 82.4];
    const volcanoLead = [329.6, 369.99, 440, 0, 493.88, 440, 369.99, 329.6];
    const cloudBass = [146.83, 0, 174.61, 0, 196, 174.61, 130.81, 146.83];
    const cloudLead = [587.33, 698.46, 880, 0, 783.99, 698.46, 523.25, 587.33];
    const forestBass = [164.81, 0, 196.0, 0, 220.0, 196.0, 146.83, 164.81];
    const forestLead = [659.25, 783.99, 880.0, 987.77, 783.99, 659.25, 587.33, 659.25];
    const bossBass = [98, 98, 116.5, 98, 130.8, 98, 116.5, 87.3];
    const bossLead = [392, 466.2, 523.2, 466.2, 587.3, 523.2, 466.2, 349.2];

    this.musicTimer = window.setInterval(() => {
      if (this.muted) return;
      const idx = this.musicStep % 8;
      if (mode === 'city') {
        this.tone(cityBass[idx], cityBass[idx], 0.18, 'triangle', 0.025);
        if (cityLead[idx] > 0) this.tone(cityLead[idx], cityLead[idx], 0.16, 'sine', 0.015);
      } else if (mode === 'jungle') {
        if (jungleBass[idx] > 0) this.tone(jungleBass[idx], jungleBass[idx] * 0.98, 0.28, 'sine', 0.03);
        if (jungleLead[idx] > 0) this.tone(jungleLead[idx], jungleLead[idx] * 1.01, 0.25, 'triangle', 0.016);
      } else if (mode === 'snow') {
        if (snowBass[idx] > 0) this.tone(snowBass[idx], snowBass[idx], 0.24, 'sine', 0.022);
        if (snowLead[idx] > 0) this.tone(snowLead[idx], snowLead[idx] * 1.005, 0.22, 'sine', 0.015);
      } else if (mode === 'desert') {
        this.tone(desertBass[idx], desertBass[idx] * 0.99, 0.2, 'triangle', 0.024);
        if (desertLead[idx] > 0) this.tone(desertLead[idx], desertLead[idx], 0.18, 'triangle', 0.016);
      } else if (mode === 'jurassic') {
        this.tone(jurassicBass[idx], jurassicBass[idx] * 0.94, 0.22, 'triangle', 0.032);
        if (idx % 2 === 0) this.tone(92, 54, 0.11, 'sine', 0.035);
        if (jurassicLead[idx] > 0) this.tone(jurassicLead[idx], jurassicLead[idx] * 1.01, 0.17, 'sawtooth', 0.013);
      } else if (mode === 'aquatic') {
        if (aquaticBass[idx] > 0) this.tone(aquaticBass[idx], aquaticBass[idx] * 1.01, 0.34, 'sine', 0.028);
        if (aquaticLead[idx] > 0) this.tone(aquaticLead[idx], aquaticLead[idx] * 1.02, 0.3, 'sine', 0.016);
        if (idx === 3 || idx === 7) this.tone(880, 1320, 0.11, 'sine', 0.01);
      } else if (mode === 'volcano') {
        this.tone(volcanoBass[idx], volcanoBass[idx] * 0.95, 0.2, 'sawtooth', 0.022);
        if (idx % 2 === 0) this.tone(76, 42, 0.12, 'sine', 0.038);
        if (volcanoLead[idx] > 0) this.tone(volcanoLead[idx], volcanoLead[idx] * 1.01, 0.16, 'triangle', 0.016);
      } else if (mode === 'cloud') {
        if (cloudBass[idx] > 0) this.tone(cloudBass[idx], cloudBass[idx], 0.26, 'triangle', 0.026);
        if (cloudLead[idx] > 0) {
          this.tone(cloudLead[idx], cloudLead[idx] * 1.006, 0.22, 'sine', 0.018);
          if (idx === 2 || idx === 6) this.tone(cloudLead[idx] * 1.5, cloudLead[idx] * 1.5, 0.12, 'sine', 0.008);
        }
      } else if (mode === 'forest') {
        if (forestBass[idx] > 0) this.tone(forestBass[idx], forestBass[idx] * 1.004, 0.28, 'sine', 0.025);
        if (forestLead[idx] > 0) {
          this.tone(forestLead[idx], forestLead[idx] * 1.008, 0.24, 'triangle', 0.017);
          if (idx === 1 || idx === 3 || idx === 7) {
            this.tone(forestLead[idx] * 2, forestLead[idx] * 2, 0.1, 'sine', 0.006);
          }
        }
      } else {
        this.tone(bossBass[idx], bossBass[idx] * 0.96, 0.16, 'sawtooth', 0.022);
        if (idx % 2 === 0) this.tone(bossLead[idx], bossLead[idx], 0.14, 'square', 0.012);
      }
      this.musicStep++;
    }, tempoMs);
  }

  /**
   * "Sunflower" — Chill sunny synth-pop soundtrack played ONLY on the menu.
   * Stops automatically as soon as gameplay begins.
   */
  public startMenuMusic(): void {
    this.menuMusicActive = true;
    this.stopMusic();
    if (this.menuMusicTimer !== null || this.muted) return;

    // 16-step sunny chill-pop groove (~90 BPM eighth-notes = 330ms per step)
    const chords: number[][] = [
      [293.66, 369.99, 440.0], // Dmaj feel
      [293.66, 369.99, 440.0],
      [246.94, 293.66, 369.99], // Bm7 feel
      [246.94, 293.66, 369.99],
      [196.0, 246.94, 293.66], // Gmaj feel
      [196.0, 246.94, 293.66],
      [220.0, 277.18, 329.63], // A feel
      [220.0, 277.18, 329.63],
    ];
    const bassLine = [146.83, 0, 146.83, 185.0, 123.47, 0, 123.47, 146.83, 98.0, 0, 98.0, 123.47, 110.0, 0, 110.0, 138.59];
    const melody = [
      587.33, 659.25, 739.99, 0,
      659.25, 587.33, 493.88, 0,
      587.33, 659.25, 587.33, 493.88,
      440.0, 0, 554.37, 659.25,
    ];

    this.menuMusicTimer = window.setInterval(() => {
      if (this.muted || !this.menuMusicActive) return;
      const step = this.menuMusicStep % 16;

      // Soft warm chord pluck on bar starts
      if (step % 2 === 0) {
        const ch = chords[Math.floor(step / 2)];
        ch.forEach((n, i) => {
          this.tone(n, n, 0.56, 'sine', 0.016, i * 0.018);
        });
      }

      // Bouncy chill bassline
      if (bassLine[step] > 0) {
        this.tone(bassLine[step], bassLine[step] * 0.99, 0.28, 'triangle', 0.032);
      }

      // Bright sunny lead melody ("Sunflower" hook vibe)
      if (melody[step] > 0) {
        this.tone(melody[step], melody[step] * 1.004, 0.26, 'triangle', 0.024);
        this.tone(melody[step] * 2, melody[step] * 2, 0.14, 'sine', 0.006);
      }

      // Gentle lo-fi kick / hi-hat pulse
      if (step % 4 === 0) {
        this.tone(110, 42, 0.12, 'sine', 0.036);
      }
      if (step % 4 === 2) {
        this.noise(0.055, 0.018, 4200);
      }

      this.menuMusicStep++;
    }, 330);
  }

  public stopMenuMusic(clearActive = true): void {
    if (clearActive) this.menuMusicActive = false;
    if (this.menuMusicTimer !== null) {
      window.clearInterval(this.menuMusicTimer);
      this.menuMusicTimer = null;
    }
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const audioEngine = new AudioEngine();
