
class AudioManager {
  ctx: AudioContext | null = null;
  masterGain: GainNode | null = null;
  isMuted: boolean = false;
  bgmInterval: number | null = null;
  isPlaying: boolean = false;

  init() {
    if (this.ctx) return;
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    this.ctx = new AudioContextClass();
    this.masterGain = this.ctx.createGain();
    this.masterGain.connect(this.ctx.destination);
    this.setMute(this.isMuted);
  }

  resume() {
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMute(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain) {
      // Smooth transition to avoid clicking
      const now = this.ctx?.currentTime || 0;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(muted ? 0 : 0.4, now + 0.1);
    }
  }

  // --- Sound Effects ---

  playCollect() {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;
    
    // High pitched "ding"
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.masterGain!);
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, t);
    osc.frequency.exponentialRampToValueAtTime(1600, t + 0.1);
    
    gain.gain.setValueAtTime(0.5, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);
    
    osc.start(t);
    osc.stop(t + 0.3);

    // Complementary harmonic
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.connect(gain2);
    gain2.connect(this.masterGain!);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(1200, t);
    osc2.frequency.linearRampToValueAtTime(2400, t + 0.1);
    gain2.gain.setValueAtTime(0.1, t);
    gain2.gain.linearRampToValueAtTime(0.01, t + 0.1);
    osc2.start(t);
    osc2.stop(t + 0.1);
  }

  playCrash() {
    if (!this.ctx || this.isMuted) return;
    const t = this.ctx.currentTime;
    
    // White Noise Buffer
    const bufferSize = this.ctx.sampleRate * 0.5; // 0.5 sec
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    
    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.setValueAtTime(800, t);
    noiseFilter.frequency.exponentialRampToValueAtTime(100, t + 0.4);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(1, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, t + 0.4);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.masterGain!);
    
    noise.start(t);

    // Deep Impact Thud
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.masterGain!);
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(10, t + 0.3);
    
    gain.gain.setValueAtTime(0.8, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);
    
    osc.start(t);
    osc.stop(t + 0.3);
  }

  // --- Background Music (Simple Synthwave Loop) ---

  startMusic() {
    if (this.isPlaying || !this.ctx) return;
    this.isPlaying = true;
    
    // We schedule notes in a lookahead. 
    // For simplicity in this constraints, we use a setInterval triggering notes.
    // In a pro engine we'd use strict lookahead scheduling.
    
    let step = 0;
    const bpm = 120;
    const stepTime = (60 / bpm) * 1000 / 4; // 16th notes

    this.bgmInterval = window.setInterval(() => {
      if (!this.ctx || this.isMuted) return;
      
      const t = this.ctx.currentTime;
      const lookahead = 0.1; 

      // Kick Drum (Every beat: 0, 4, 8, 12)
      if (step % 4 === 0) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.connect(g);
        g.connect(this.masterGain!);
        osc.frequency.setValueAtTime(150, t + lookahead);
        osc.frequency.exponentialRampToValueAtTime(0.01, t + lookahead + 0.5);
        g.gain.setValueAtTime(0.7, t + lookahead);
        g.gain.exponentialRampToValueAtTime(0.01, t + lookahead + 0.5);
        osc.start(t + lookahead);
        osc.stop(t + lookahead + 0.5);
      }

      // Bassline (Offbeat driving: 2, 6, 10, 14)
      if (step % 4 === 2) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.connect(g);
        g.connect(this.masterGain!);
        osc.type = 'sawtooth';
        
        // Simple progression C - Eb - F - C
        const measure = Math.floor(step / 16) % 4;
        let freq = 65.41; // C2
        if (measure === 1) freq = 77.78; // Eb2
        if (measure === 2) freq = 87.31; // F2
        
        osc.frequency.setValueAtTime(freq, t + lookahead);
        
        // Lowpass filter for "plucky" bass
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, t + lookahead);
        filter.frequency.exponentialRampToValueAtTime(200, t + lookahead + 0.2);
        
        osc.disconnect();
        osc.connect(filter);
        filter.connect(g);

        g.gain.setValueAtTime(0.3, t + lookahead);
        g.gain.linearRampToValueAtTime(0.01, t + lookahead + 0.2);
        osc.start(t + lookahead);
        osc.stop(t + lookahead + 0.2);
      }

      // Hi-Hat (Every off 16th: 2, 6, 10, 14, and sometimes 1,3,5...)
      if (step % 2 === 0) {
         // Simple noise tick
         const osc = this.ctx.createOscillator();
         const g = this.ctx.createGain();
         osc.type = 'square'; // poor man's noise
         osc.connect(g);
         g.connect(this.masterGain!);
         // High filter for hat
         const filter = this.ctx.createBiquadFilter();
         filter.type = 'highpass';
         filter.frequency.value = 5000;
         osc.disconnect();
         osc.connect(filter);
         filter.connect(g);

         g.gain.setValueAtTime(0.05, t + lookahead);
         g.gain.exponentialRampToValueAtTime(0.01, t + lookahead + 0.05);
         osc.start(t + lookahead);
         osc.stop(t + lookahead + 0.05);
      }

      step++;
    }, stepTime);
  }

  stopMusic() {
    this.isPlaying = false;
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }
}

export const audioManager = new AudioManager();
