// Web Audio API sound generation for Dino Chase

class AudioEngine {
  constructor() {
    this.audioContext = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.backgroundMusic = null;
    this.isPlaying = false;

    // Load saved audio settings
    this.musicEnabled = localStorage.getItem('dinoAudioMusic') !== 'false';
    this.sfxEnabled = localStorage.getItem('dinoAudioSFX') !== 'false';
    this.masterVolume = parseFloat(localStorage.getItem('dinoAudioVolume') || '0.5');

    this.init();
  }

  init() {
    if (this.audioContext) return;
    
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    this.audioContext = new AudioContext();
    
    this.masterGain = this.audioContext.createGain();
    this.masterGain.gain.value = this.masterVolume;
    this.masterGain.connect(this.audioContext.destination);

    this.musicGain = this.audioContext.createGain();
    this.musicGain.gain.value = this.musicEnabled ? 0.3 : 0;
    this.musicGain.connect(this.masterGain);

    this.sfxGain = this.audioContext.createGain();
    this.sfxGain.gain.value = this.sfxEnabled ? 0.4 : 0;
    this.sfxGain.connect(this.masterGain);
  }

  resumeContext() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }

  setMasterVolume(value) {
    this.masterVolume = Math.max(0, Math.min(1, value));
    if (this.masterGain) this.masterGain.gain.value = this.masterVolume;
    localStorage.setItem('dinoAudioVolume', this.masterVolume);
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = enabled;
    if (this.musicGain) this.musicGain.gain.value = enabled ? 0.3 : 0;
    localStorage.setItem('dinoAudioMusic', enabled);
  }

  setSFXEnabled(enabled) {
    this.sfxEnabled = enabled;
    if (this.sfxGain) this.sfxGain.gain.value = enabled ? 0.4 : 0;
    localStorage.setItem('dinoAudioSFX', enabled);
  }

  playNote(frequency, duration, type = 'sine', gain = 0.1) {
    if (!this.audioContext) this.init();
    if (!this.sfxEnabled) return;

    const now = this.audioContext.currentTime;
    const osc = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    osc.type = type;
    osc.frequency.value = frequency;
    gainNode.gain.setValueAtTime(gain, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gainNode);
    gainNode.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + duration);
  }

  // Sound effects
  playTypo() {
    // Descending bwoop
    this.playNote(262, 0.04, 'square', 0.2); // C4
    this.playNote(196, 0.04, 'square', 0.2); // G3
  }

  playCorrect() {
    // Bright ding
    this.playNote(880, 0.05, 'triangle', 0.15); // A5
  }

  playWinFanfare() {
    // Ascending arpeggio
    const now = this.audioContext.currentTime;
    const notes = [
      { freq: 262, time: 0, dur: 0.1 },     // C4
      { freq: 330, time: 0.1, dur: 0.1 },   // E4
      { freq: 392, time: 0.2, dur: 0.1 },   // G4
      { freq: 523, time: 0.3, dur: 0.15 },  // C5
      { freq: 659, time: 0.45, dur: 0.15 }, // E5
      { freq: 784, time: 0.6, dur: 0.3 }    // G5
    ];

    notes.forEach(note => {
      const osc = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      osc.type = 'square';
      osc.frequency.value = note.freq;
      gainNode.gain.setValueAtTime(0.1, now + note.time);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + note.time + note.dur);
      osc.connect(gainNode);
      gainNode.connect(this.sfxGain);
      osc.start(now + note.time);
      osc.stop(now + note.time + note.dur);
    });
  }

  playLose() {
    // Descending wah-wah-wah (plays after the chomp sequence)
    const notes = [
      { freq: 392, time: 0,    dur: 0.18 },
      { freq: 330, time: 0.18, dur: 0.18 },
      { freq: 262, time: 0.36, dur: 0.28 }
    ];
    const t0 = this.audioContext.currentTime;
    notes.forEach(note => {
      const osc = this.audioContext.createOscillator();
      const g = this.audioContext.createGain();
      osc.type = 'sine';
      osc.frequency.value = note.freq;
      g.gain.setValueAtTime(0.15, t0 + note.time);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + note.time + note.dur);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t0 + note.time);
      osc.stop(t0 + note.time + note.dur);
    });
  }

  // Rex charges — rising rush noise
  playChompLunge() {
    if (!this.audioContext) this.init();
    const now = this.audioContext.currentTime;

    // Rising rumble: sine sweep E2→B2
    const osc = this.audioContext.createOscillator();
    const g = this.audioContext.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(82, now);
    osc.frequency.linearRampToValueAtTime(246, now + 0.28);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.32);

    // Short filtered noise rush
    this._noiseShot(0.22, 0.14, now);
  }

  // The big CHOMP — bone crunch + low boom
  playChomp() {
    if (!this.audioContext) this.init();
    const now = this.audioContext.currentTime;

    // Low impact boom
    const boom = this.audioContext.createOscillator();
    const boomG = this.audioContext.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(60, now);
    boom.frequency.exponentialRampToValueAtTime(20, now + 0.25);
    boomG.gain.setValueAtTime(0.55, now);
    boomG.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    boom.connect(boomG);
    boomG.connect(this.sfxGain);
    boom.start(now);
    boom.stop(now + 0.32);

    // Crunch noise burst — loud and sharp
    this._noiseShot(0.6, 0.12, now);
    // Second crunch slightly after (bones snapping)
    this._noiseShot(0.4, 0.08, now + 0.06);
    this._noiseShot(0.3, 0.07, now + 0.13);

    // Descending squeal (the victim)
    const squeal = this.audioContext.createOscillator();
    const squealG = this.audioContext.createGain();
    squeal.type = 'square';
    squeal.frequency.setValueAtTime(880, now);
    squeal.frequency.exponentialRampToValueAtTime(110, now + 0.18);
    squealG.gain.setValueAtTime(0.12, now);
    squealG.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    squeal.connect(squealG);
    squealG.connect(this.sfxGain);
    squeal.start(now);
    squeal.stop(now + 0.22);
  }

  // Helper: short noise burst
  _noiseShot(gainVal, duration, startTime) {
    const len = Math.ceil(this.audioContext.sampleRate * duration);
    const buf = this.audioContext.createBuffer(1, len, this.audioContext.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.audioContext.createBufferSource();
    src.buffer = buf;
    const g = this.audioContext.createGain();
    g.gain.setValueAtTime(gainVal, startTime);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    src.connect(g);
    g.connect(this.sfxGain);
    src.start(startTime);
  }

  playRexRoar() {
    // Low rumble + noise burst
    const now = this.audioContext.currentTime;
    this.playNote(82, 0.5, 'sine', 0.2); // Low E2

    // Noise
    const noise = this.audioContext.createBufferSource();
    const buffer = this.audioContext.createBuffer(1, this.audioContext.sampleRate * 0.3, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < buffer.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noise.buffer = buffer;
    const noiseGain = this.audioContext.createGain();
    noiseGain.gain.setValueAtTime(0.15, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    noise.connect(noiseGain);
    noiseGain.connect(this.sfxGain);
    noise.start(now);
  }

  playClickSound() {
    this.playNote(880, 0.03, 'square', 0.1); // A5
  }

  playCountdown() {
    // Tick tick tick DING
    const now = this.audioContext.currentTime;
    this.playNote(330, 0.08, 'square', 0.1); // E4 - tick
    this.playNote(330, 0.08, 'square', 0.1); // E4 - tick
    this.playNote(330, 0.08, 'square', 0.1); // E4 - tick
    this.playNote(659, 0.15, 'square', 0.12); // E5 - ding
  }

  playHeartbeat() {
    // Low pulse
    this.playNote(82, 0.15, 'sine', 0.15); // Low E2
  }

  startBackgroundMusic() {
    if (this.isPlaying) return;
    this.isPlaying = true;

    const loop = () => {
      if (!this.isPlaying) return;
      this.playMusicPhrase();
      requestAnimationFrame(() => {
        setTimeout(loop, 1900); // 1.9 second loop
      });
    };
    loop();
  }

  stopBackgroundMusic() {
    this.isPlaying = false;
  }

  playMusicPhrase() {
    if (!this.audioContext) this.init();
    if (!this.musicEnabled) return;

    const now = this.audioContext.currentTime;

    // Simple 4/4 chiptune melody
    const melody = [
      { freq: 262, dur: 0.2 },  // C4
      { freq: 330, dur: 0.2 },  // E4
      { freq: 392, dur: 0.2 },  // G4
      { freq: 330, dur: 0.2 },  // E4
      { freq: 262, dur: 0.2 },  // C4
      { freq: 196, dur: 0.2 },  // G3
      { freq: 262, dur: 0.3 },  // C4
      { freq: 392, dur: 0.3 }   // G4
    ];

    let time = 0;
    melody.forEach((note) => {
      const osc = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      osc.type = 'square';
      osc.frequency.value = note.freq;
      gainNode.gain.setValueAtTime(0.05, now + time);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + time + note.dur);
      osc.connect(gainNode);
      gainNode.connect(this.musicGain);
      osc.start(now + time);
      osc.stop(now + time + note.dur);
      time += note.dur;
    });

    // Bass line
    const bass = [
      { freq: 131, dur: 0.4 },  // C3
      { freq: 131, dur: 0.4 },  // C3
      { freq: 98, dur: 0.4 },   // G2
      { freq: 131, dur: 0.4 }   // C3
    ];

    time = 0;
    bass.forEach((note) => {
      const osc = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      osc.type = 'triangle';
      osc.frequency.value = note.freq;
      gainNode.gain.setValueAtTime(0.04, now + time);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + time + note.dur);
      osc.connect(gainNode);
      gainNode.connect(this.musicGain);
      osc.start(now + time);
      osc.stop(now + time + note.dur);
      time += note.dur;
    });
  }

  playDangerLayer() {
    // Add extra tension layer when Rex is close
    // Increased percussion/hi-hat simulation
    if (!this.audioContext) this.init();

    const now = this.audioContext.currentTime;
    const noise = this.audioContext.createBufferSource();
    const buffer = this.audioContext.createBuffer(1, this.audioContext.sampleRate * 0.1, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < buffer.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noise.buffer = buffer;
    const noiseGain = this.audioContext.createGain();
    noiseGain.gain.setValueAtTime(0.1, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    noise.connect(noiseGain);
    noiseGain.connect(this.musicGain);
    noise.start(now);
  }
}
