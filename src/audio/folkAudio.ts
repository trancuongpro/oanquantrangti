// Procedural Vietnamese folk pentatonic audio + village birdsong + game SFX + fireworks
class FolkAudioEngine {
  private ctx: AudioContext | null = null;
  private isEnabled = true;
  private bgmPlaying = false;
  private melodyTimer: number | null = null;
  private birdTimer: number | null = null;
  private stepIndex = 0;

  // Vietnamese pentatonic scale (Hò - Xự - Xang - Xê - Cống -> C5, D5, E5, G5, A5, C6)
  private readonly pentatonicNotes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  private readonly folkPhrase = [
    0, 2, 3, 4, 3, 2, 1, 0,
    2, 3, 4, 5, 4, 3, 2, 3,
    4, 2, 3, 1, 0, 1, 2, 0,
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlockAndStartBgm(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (this.isEnabled && !this.bgmPlaying) {
      this.startBgmLoop();
    }
  }

  public setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
    if (enabled) {
      const ctx = this.ensureContext();
      if (ctx && !this.bgmPlaying) {
        this.startBgmLoop();
      }
    } else {
      this.stopBgmLoop();
    }
  }

  public getEnabled(): boolean {
    return this.isEnabled;
  }

  private startBgmLoop(): void {
    if (this.bgmPlaying || !this.isEnabled) return;
    this.bgmPlaying = true;

    const scheduleNote = () => {
      if (!this.bgmPlaying || !this.isEnabled) return;
      const ctx = this.ensureContext();
      if (ctx && ctx.state === 'running') {
        const noteIdx = this.folkPhrase[this.stepIndex % this.folkPhrase.length];
        const freq = this.pentatonicNotes[noteIdx];
        this.playDanTranhPluck(ctx, freq, 0.038);

        // Soft low drone on downbeats
        if (this.stepIndex % 4 === 0) {
          this.playDanBauWarm(ctx, freq / 2, 0.022);
        }
        this.stepIndex += 1;
      }
      const nextDelay = this.stepIndex % 8 === 0 ? 920 : 540;
      this.melodyTimer = window.setTimeout(scheduleNote, nextDelay);
    };

    const scheduleBird = () => {
      if (!this.bgmPlaying || !this.isEnabled) return;
      const ctx = this.ensureContext();
      if (ctx && ctx.state === 'running') {
        this.playBirdChirp(ctx);
      }
      const delay = 2600 + Math.random() * 3400;
      this.birdTimer = window.setTimeout(scheduleBird, delay);
    };

    scheduleNote();
    this.birdTimer = window.setTimeout(scheduleBird, 1200);
  }

  private stopBgmLoop(): void {
    this.bgmPlaying = false;
    if (this.melodyTimer !== null) {
      clearTimeout(this.melodyTimer);
      this.melodyTimer = null;
    }
    if (this.birdTimer !== null) {
      clearTimeout(this.birdTimer);
      this.birdTimer = null;
    }
  }

  private playDanTranhPluck(ctx: AudioContext, freq: number, volume: number): void {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    harm.type = 'sine';
    harm.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1900, now);
    filter.frequency.exponentialRampToValueAtTime(650, now + 0.9);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.25, now);

    osc.connect(filter);
    harm.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    harm.start(now);
    osc.stop(now + 1.2);
    harm.stop(now + 1.2);
  }

  private playDanBauWarm(ctx: AudioContext, freq: number, volume: number): void {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.98, now);
    osc.frequency.linearRampToValueAtTime(freq, now + 0.18);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.55);
  }

  private playBirdChirp(ctx: AudioContext): void {
    const chirps = 2 + Math.floor(Math.random() * 2);
    const baseTime = ctx.currentTime;
    for (let i = 0; i < chirps; i++) {
      const start = baseTime + i * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const baseFreq = 2400 + Math.random() * 1100;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, start);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.38, start + 0.045);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, start + 0.095);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.018, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.11);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.12);
    }
  }

  public playSelect(): void {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.06);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playPickup(): void {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.09);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playBeanDrop(step = 0): void {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const pitch = this.pentatonicNotes[step % this.pentatonicNotes.length];
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch * 0.9, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.55, now + 0.055);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  public playCapture(points: number): void {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = points >= 5 ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 783.99, 880.0];
    notes.forEach((f, idx) => {
      const start = ctx.currentTime + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.1, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  }

  public playFireworkBoom(): void {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Low boom thud
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(140, now);
    subOsc.frequency.exponentialRampToValueAtTime(38, now + 0.42);
    subGain.gain.setValueAtTime(0.28, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
    subOsc.connect(subGain);
    subGain.connect(ctx.destination);
    subOsc.start(now);
    subOsc.stop(now + 0.55);

    // Noise burst ("đùng")
    const bufferSize = ctx.sampleRate * 0.55;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.14));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(850, now);
    filter.frequency.exponentialRampToValueAtTime(160, now + 0.5);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.24, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.54);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);

    // Sparkle crackles
    for (let k = 0; k < 4; k++) {
      const sparkTime = now + 0.12 + k * 0.06 + Math.random() * 0.04;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1400 + Math.random() * 1400, sparkTime);
      gain.gain.setValueAtTime(0.035, sparkTime);
      gain.gain.exponentialRampToValueAtTime(0.001, sparkTime + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(sparkTime);
      osc.stop(sparkTime + 0.07);
    }
  }
}

export const folkAudio = new FolkAudioEngine();
