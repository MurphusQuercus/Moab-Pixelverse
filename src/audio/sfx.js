window.MoabMap = window.MoabMap || {};

(function (ns) {
  const MUTE_KEY = 'moab_pixel_map_muted_v1';

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = this._loadMuted();
      this.lastHoverAt = 0;
      this.masterGain = null;
    }

    _loadMuted() {
      try {
        return localStorage.getItem(MUTE_KEY) === '1';
      } catch {
        return false;
      }
    }

    _saveMuted() {
      try {
        localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
      } catch {
        // ignore storage errors
      }
    }

    _ensureCtx() {
      if (this.muted) return null;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.28;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    isMuted() {
      return this.muted;
    }

    toggleMute() {
      this.muted = !this.muted;
      this._saveMuted();
      if (!this.muted) {
        this.playClick();
      }
      return this.muted;
    }

    // Play a clean shaped chiptune/woodblock note
    _note(freq, startOffset, duration, opts) {
      const ctx = this._ensureCtx();
      if (!ctx || !this.masterGain) return;

      const o = opts || {};
      const type = o.type || 'triangle';
      const vol = typeof o.vol === 'number' ? o.vol : 0.4;
      const endFreq = o.endFreq || freq;
      const now = ctx.currentTime + (startOffset || 0);

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + Math.min(0.012, duration * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    // Soft filtered noise puff (for breezy quick-jump whoosh or wood tap)
    _noise(startOffset, duration, filterFreq, vol) {
      const ctx = this._ensureCtx();
      if (!ctx || !this.masterGain) return;

      const now = ctx.currentTime + (startOffset || 0);
      const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterFreq || 900, now);
      filter.frequency.exponentialRampToValueAtTime((filterFreq || 900) * 1.5, now + duration);
      filter.Q.value = 1.4;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol || 0.14, now + duration * 0.3);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(now);
      src.stop(now + duration + 0.02);
    }

    // 1. Subtle Stardew inventory-style wooden pip on building hover
    playHover() {
      const now = performance.now();
      if (now - this.lastHoverAt < 65) return;
      this.lastHoverAt = now;
      this._note(620, 0, 0.038, { type: 'triangle', vol: 0.16, endFreq: 740 });
    }

    // 2. Crisp wooden UI button click
    playClick() {
      this._note(340, 0, 0.045, { type: 'triangle', vol: 0.28, endFreq: 220 });
      this._note(780, 0.005, 0.03, { type: 'sine', vol: 0.14 });
    }

    // 3. Menu parchment page-flip / tab click
    playMenuTab() {
      this._noise(0, 0.05, 1800, 0.12);
      this._note(520, 0.01, 0.055, { type: 'triangle', vol: 0.22, endFreq: 660 });
    }

    // 4. Opening a Restaurant vs Food Truck card!
    playOpenSpot(spot) {
      if (spot && spot.type === 'food-truck') {
        // Fun cheerful food-truck double-toot + service bell ding!
        this._note(440, 0, 0.075, { type: 'square', vol: 0.11, endFreq: 466 });
        this._note(587.33, 0.085, 0.09, { type: 'square', vol: 0.11 });
        this._note(1174.66, 0.14, 0.28, { type: 'sine', vol: 0.28 });
        this._note(1760, 0.145, 0.22, { type: 'triangle', vol: 0.10 });
      } else {
        // Cozy wooden café door chime (warm Stardew pentatonic triad C5 -> E5 -> G5)
        this._note(260, 0, 0.045, { type: 'triangle', vol: 0.22, endFreq: 180 });
        this._note(523.25, 0.03, 0.14, { type: 'triangle', vol: 0.30 });
        this._note(659.25, 0.095, 0.16, { type: 'triangle', vol: 0.30 });
        this._note(783.99, 0.16, 0.26, { type: 'sine', vol: 0.28 });
      }
    }

    // 5. Gentle wooden tuck-away when closing card or Guide
    playClose() {
      this._note(440, 0, 0.07, { type: 'triangle', vol: 0.22, endFreq: 330 });
      this._note(293.66, 0.055, 0.1, { type: 'triangle', vol: 0.20, endFreq: 240 });
    }

    // 6. Heart favorite / unfavorite sparkle!
    playFavorite(isSaved) {
      if (isSaved) {
        const arp = [523.25, 659.25, 783.99, 1046.5];
        arp.forEach((f, idx) => {
          this._note(f, idx * 0.055, 0.22, { type: idx === 3 ? 'sine' : 'triangle', vol: 0.28 });
        });
      } else {
        this._note(440, 0, 0.08, { type: 'triangle', vol: 0.22 });
        this._note(329.63, 0.065, 0.12, { type: 'triangle', vol: 0.20 });
      }
    }

    // 7. Quick-jump breezy desert glide
    playQuickJump() {
      this._noise(0, 0.22, 650, 0.14);
      this._note(392.0, 0.02, 0.12, { type: 'triangle', vol: 0.22, endFreq: 523.25 });
      this._note(587.33, 0.1, 0.18, { type: 'sine', vol: 0.22 });
    }

    // 8. Zoom ticks
    playZoom(zoomIn) {
      if (zoomIn) {
        this._note(480, 0, 0.055, { type: 'triangle', vol: 0.20, endFreq: 660 });
      } else {
        this._note(560, 0, 0.055, { type: 'triangle', vol: 0.20, endFreq: 400 });
      }
    }

    // 9. Atmospheric Time-of-Day sound cues!
    playTimeSwitch(time) {
      if (time === 'morning') {
        // Cheerful desert songbird morning trill
        this._note(880, 0, 0.07, { type: 'sine', vol: 0.24, endFreq: 1175 });
        this._note(1046.5, 0.08, 0.07, { type: 'sine', vol: 0.24, endFreq: 1318 });
        this._note(1318.5, 0.16, 0.18, { type: 'sine', vol: 0.26 });
      } else if (time === 'noon') {
        // Bright sunlit major triad
        [523.25, 659.25, 783.99].forEach((f, i) => {
          this._note(f, i * 0.035, 0.22, { type: 'triangle', vol: 0.22 });
        });
      } else if (time === 'sunset') {
        // Warm golden-hour desert guitar/marimba chord
        [329.63, 392.0, 493.88, 587.33].forEach((f, i) => {
          this._note(f, i * 0.06, 0.34, { type: 'triangle', vol: 0.22 });
        });
      } else if (time === 'night') {
        // Twinkling starry night celesta chime
        [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
          this._note(f, i * 0.07, 0.38, { type: 'sine', vol: 0.18 });
        });
      }
    }
  }

  ns.sfx = new SoundEngine();
})(window.MoabMap);
