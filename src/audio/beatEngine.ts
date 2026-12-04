import type { BeatProfile } from '../types/music';

class BeatEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private timerId: number | null = null;
  private step = 0;
  private currentProfile: BeatProfile | null = null;
  private volume = 0.75;
  private isPlaying = false;

  private ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.78;

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      // Pre-build white noise buffer for snares, hi-hats & vinyl crackle
      const sampleRate = this.ctx.sampleRate;
      const buffer = this.ctx.createBuffer(1, sampleRate * 1.5, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Ignore autoplay resume rejection if no gesture yet
      });
    }
    return this.ctx;
  }

  public start(profile: BeatProfile, startStep = 0) {
    this.stop();
    this.currentProfile = profile;
    this.step = startStep % 16;
    this.isPlaying = true;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const stepDurationMs = (60 / profile.bpm / 4) * 1000;
    this.triggerStep(this.step);
    this.step = (this.step + 1) % 16;

    this.timerId = window.setInterval(() => {
      if (!this.isPlaying || !this.currentProfile) return;
      this.triggerStep(this.step);
      this.step = (this.step + 1) % 16;
    }, stepDurationMs);
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  public setVolume(nextVolume: number) {
    this.volume = Math.max(0, Math.min(1, nextVolume));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
    }
  }

  public getFrequencyData(target: Uint8Array<ArrayBuffer>): boolean {
    if (!this.analyser || !this.isPlaying) return false;
    this.analyser.getByteFrequencyData(target);
    return true;
  }

  private triggerStep(step: number) {
    if (!this.ctx || !this.masterGain || !this.currentProfile) return;
    const now = this.ctx.currentTime;
    const p = this.currentProfile;

    // Kick & 808 patterns per style
    const kickSteps =
      p.style === 'boombap' || p.style === 'cypher'
        ? [0, 7, 10]
        : p.style === 'drill'
          ? [0, 6, 11]
          : [0, 3, 10, 14];

    const snareSteps = p.style === 'drill' ? [4, 13] : [4, 12];

    if (kickSteps.includes(step)) {
      this.playKick(now);
      const noteIndex = Math.floor(step / 4) % p.bassNotes.length;
      const bassFreq = p.bassNotes[noteIndex] || 49;
      this.play808Bass(now, bassFreq, p.style === 'drill' && step === 11);
    }

    if (snareSteps.includes(step)) {
      this.playSnare(now, p.style === 'boombap');
    }

    // Hi-hats
    if (p.hatDensity === 3) {
      // Trap fast rolls
      this.playHiHat(now, step % 2 === 0 ? 0.14 : 0.08);
      if (step === 14 || step === 15) {
        this.playHiHat(now + 0.055, 0.07);
      }
    } else if (p.hatDensity === 2) {
      if (step % 2 === 0 || step === 7 || step === 15) {
        this.playHiHat(now, 0.11);
      }
    } else if (step % 2 === 0) {
      this.playHiHat(now, 0.1);
    }

    // Dark minor keys / brass stabs on bar accents
    if (step === 0 || step === 6 || step === 10) {
      const leadIdx = Math.floor(step / 4) % p.leadNotes.length;
      const leadFreq = p.leadNotes[leadIdx] || 329.63;
      this.playDarkSynth(now, leadFreq, p.style);
    }

    // Vinyl dust crackle
    if (p.vinylCrackle > 0.3 && Math.random() < p.vinylCrackle * 0.45) {
      this.playCrackle(now);
    }
  }

  private playKick(time: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.09);
    gain.gain.setValueAtTime(0.65, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.19);
  }

  private play808Bass(time: number, freq: number, slideUp: boolean) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    if (slideUp) {
      osc.frequency.exponentialRampToValueAtTime(freq * 1.45, time + 0.16);
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(190, time);

    gain.gain.setValueAtTime(0.55, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.42);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.44);
  }

  private playSnare(time: number, isAcoustic: boolean) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = isAcoustic ? 'bandpass' : 'highpass';
    filter.frequency.setValueAtTime(isAcoustic ? 1400 : 1850, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.32, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(time);
    noise.stop(time + 0.15);
  }

  private playHiHat(time: number, level: number) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(7500, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(level, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.045);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(time);
    noise.stop(time + 0.05);
  }

  private playDarkSynth(time: number, freq: number, style: BeatProfile['style']) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = style === 'boombap' || style === 'cypher' ? 'triangle' : 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(style === 'boombap' ? 950 : 1400, time);
    filter.frequency.exponentialRampToValueAtTime(320, time + 0.28);

    gain.gain.setValueAtTime(0.11, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.3);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.32);
  }

  private playCrackle(time: number) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(4200, time);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.035, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.015);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(time);
    noise.stop(time + 0.02);
  }
}

export const beatEngine = new BeatEngine();
