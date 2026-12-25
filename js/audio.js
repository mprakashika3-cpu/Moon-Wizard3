/**
 * Moon Wizard - Procedural Web Audio Sound Effects
 */
(function (global) {
    'use strict';

    const MoonWizard = (global.MoonWizard = global.MoonWizard || {});

    class SoundManager {
        constructor() {
            this.ctx = null;
            this.muted = false;
            this.volume = 1.0;
        }

        setVolume(val) {
            this.volume = Math.max(0, Math.min(1, Number(val)));
        }

        ensureContext() {
            if (this.muted) return null;
            if (!this.ctx) {
                const AudioCtx = global.AudioContext || global.webkitAudioContext;
                if (!AudioCtx) return null;
                this.ctx = new AudioCtx();
            }
            if (this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => {});
            }
            return this.ctx;
        }

        toggleMute() {
            this.muted = !this.muted;
            return this.muted;
        }

        playTone(freq, duration, type = 'sine', volume = 0.12, endFreq = null, delay = 0) {
            const ctx = this.ensureContext();
            if (!ctx) return;

            const start = ctx.currentTime + delay;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, start);
            if (endFreq !== null) {
                osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
            }
            const scaledVol = Math.max(0.001, volume * this.volume);
            gain.gain.setValueAtTime(scaledVol, start);
            gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + duration);
        }

        playClick() {
            this.playTone(540, 0.07, 'triangle', 0.08, 720);
        }

        playJump() {
            this.playTone(230, 0.15, 'triangle', 0.11, 510);
        }

        playMoonlight(active) {
            if (active) {
                this.playTone(392, 0.16, 'sine', 0.1, 660);
                this.playTone(587, 0.22, 'sine', 0.08, 880, 0.05);
            } else {
                this.playTone(520, 0.14, 'sine', 0.07, 260);
            }
        }

        playCrystal() {
            this.playTone(784, 0.1, 'sine', 0.11, 1046);
            this.playTone(1046, 0.18, 'triangle', 0.09, 1568, 0.06);
        }

        playOrb() {
            this.playTone(440, 0.14, 'sine', 0.09, 880);
        }

        playCheckpoint() {
            this.playTone(440, 0.12, 'triangle', 0.1);
            this.playTone(554, 0.12, 'triangle', 0.1, null, 0.08);
            this.playTone(659, 0.24, 'triangle', 0.1, null, 0.16);
        }

        playHurt() {
            this.playTone(190, 0.22, 'sawtooth', 0.11, 75);
        }

        playGuardianFire() {
            this.playTone(320, 0.18, 'sawtooth', 0.06, 150);
        }

        playLevelComplete() {
            const notes = [523, 659, 784, 1046];
            notes.forEach((n, idx) => this.playTone(n, 0.22, 'triangle', 0.1, null, idx * 0.09));
        }

        playVictory() {
            const notes = [523, 659, 784, 1046, 1318, 1568];
            notes.forEach((n, idx) => this.playTone(n, 0.3, 'sine', 0.11, null, idx * 0.1));
        }

        playGameOver() {
            this.playTone(330, 0.22, 'sawtooth', 0.08, 220, 0);
            this.playTone(220, 0.35, 'sawtooth', 0.08, 130, 0.2);
        }
    }

    MoonWizard.audio = new SoundManager();
})(window);
