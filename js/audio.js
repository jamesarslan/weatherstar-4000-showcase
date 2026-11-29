// Web Audio smooth-jazz / elevator-funk loop synthesizer.
// No external samples: a mellow chord-pad + gentle bass line + soft brush
// rhythm, all generated procedurally. Play/Mute and volume controls.
class RetroAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.playing = false;
    this.volume = 0.4;
    this._timer = null;
    this._step = 0;
  }
  _ensure() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.volume;
    // Gentle lowpass for a "broadcast" warmth.
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3200;
    this.master.connect(lp);
    lp.connect(this.ctx.destination);
  }
  setVolume(v) {
    this.volume = v;
    if (this.master) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
  }
  // A ii-V-I-vi-ish loop in C major, mellow.
  static CHORDS = [
    [261.63, 329.63, 392.00, 493.88], // Cmaj7
    [220.00, 261.63, 329.63, 392.00], // Bm7 (ii)
    [196.00, 246.94, 293.66, 392.00], // Am (vi)
    [220.00, 277.18, 329.63, 440.00], // B7 (V)
  ];
  static BASS = [130.81, 110.00, 98.00, 110.00];
  _note(freq, t0, dur, type, gain) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g); g.connect(this.master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  _tick() {
    if (!this.playing) return;
    const spb = 0.55; // seconds per 8th-note
    const now = this.ctx.currentTime;
    const chord = RetroAudio.CHORDS[(this._step / 4) % RetroAudio.CHORDS.length | 0];
    const beat = this._step % 4;
    // Chord pad on each 4-step bar boundary (every 4 eighth notes = a beat of chord).
    if (beat === 0) {
      chord.forEach(f => this._note(f, now, spb * 4, 'sine', 0.12));
      this._note(RetroAudio.BASS[(this._step / 4) % RetroAudio.BASS.length | 0], now, spb * 4, 'triangle', 0.18);
    }
    // Soft "brush" tick on off-beats (lowpass noise burst).
    if (beat % 2 === 1) {
      const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.05, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      const src = this.ctx.createBufferSource(); src.buffer = buf;
      const hp = this.ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 6000;
      const g = this.ctx.createGain(); g.gain.value = 0.04;
      src.connect(hp); hp.connect(g); g.connect(this.master);
      src.start(now);
    }
    this._step++;
    this._timer = setTimeout(() => this._tick(), spb * 1000);
  }
  play() {
    this._ensure();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (this.playing) return;
    this.playing = true;
    this._tick();
  }
  pause() {
    this.playing = false;
    if (this._timer) { clearTimeout(this._timer); this._timer = null; }
  }
  toggle() {
    if (this.playing) this.pause(); else this.play();
    return this.playing;
  }
  get isPlaying() { return this.playing; }
}

// Text-to-speech announcer (Web Speech API).
class RetroAnnouncer {
  constructor() { this.enabled = false; }
  setEnabled(v) { this.enabled = v; }
  speak(text) {
    if (!this.enabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.0; u.pitch = 0.9; u.volume = 1;
    const vs = window.speechSynthesis.getVoices();
    const en = vs.find(v => /en/i.test(v.lang));
    if (en) u.voice = en;
    window.speechSynthesis.speak(u);
  }
  stop() { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); }
}

window.RetroAudio = RetroAudio;
window.RetroAnnouncer = RetroAnnouncer;
