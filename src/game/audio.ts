import type { BiomeId } from './types';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private currentBiome: BiomeId | 'boss' | null = null;

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stopMusic();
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
    if (this.currentBiome === mode && this.musicTimer !== null) return;
    this.stopMusic();
    this.currentBiome = mode;
    if (this.muted) return;

    const tempoMs =
      mode === 'boss'
        ? 190
        : mode === 'city'
        ? 235
        : mode === 'desert'
        ? 220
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
      } else {
        this.tone(bossBass[idx], bossBass[idx] * 0.96, 0.16, 'sawtooth', 0.022);
        if (idx % 2 === 0) this.tone(bossLead[idx], bossLead[idx], 0.14, 'square', 0.012);
      }
      this.musicStep++;
    }, tempoMs);
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const audioEngine = new AudioEngine();
