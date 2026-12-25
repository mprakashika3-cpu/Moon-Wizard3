/**
 * Moon Wizard - Moonlight Activation & Lunar Energy System
 */
(function (global) {
    'use strict';

    const MoonWizard = (global.MoonWizard = global.MoonWizard || {});

    class MoonlightSystem {
        constructor() {
            this.active = false;
            this.energy = MoonWizard.CONFIG.MAX_ENERGY;
            this.maxEnergy = MoonWizard.CONFIG.MAX_ENERGY;
            this.mode = 'unlimited'; // 'unlimited' | 'recharge' | 'limited'
            this.drainRate = 18;
            this.rechargeRate = 16;
            this.suppressedByEclipse = false;
            this.pulseWave = 0;
        }

        configure(levelConfig) {
            this.active = false;
            this.maxEnergy = (levelConfig && levelConfig.maxEnergy) || MoonWizard.CONFIG.MAX_ENERGY;
            this.energy = this.maxEnergy;
            this.mode = (levelConfig && levelConfig.energyMode) || 'unlimited';
            this.drainRate = (levelConfig && levelConfig.drainRate) || 18;
            this.rechargeRate = (levelConfig && levelConfig.rechargeRate) || 16;
            this.suppressedByEclipse = false;
            this.pulseWave = 0;
        }

        toggle() {
            if (this.suppressedByEclipse && !this.active) {
                return false;
            }
            if (!this.active) {
                if (this.mode !== 'unlimited' && this.energy < 8) {
                    return false;
                }
                this.active = true;
                this.pulseWave = 1;
                return true;
            }
            this.active = false;
            return true;
        }

        deactivate() {
            this.active = false;
        }

        restore(amount) {
            this.energy = Math.min(this.maxEnergy, this.energy + amount);
        }

        restoreFull() {
            this.energy = this.maxEnergy;
        }

        update(dt, eclipseFactor = 0) {
            if (this.pulseWave > 0) {
                this.pulseWave = Math.max(0, this.pulseWave - dt * 2.5);
            }

            // Full eclipse temporarily suppresses moonlight
            this.suppressedByEclipse = eclipseFactor >= 0.88;
            if (this.suppressedByEclipse && this.active) {
                this.active = false;
            }

            if (this.mode === 'unlimited') {
                this.energy = this.maxEnergy;
                return;
            }

            if (this.active) {
                const eclipseDrain = eclipseFactor > 0.45 ? 1.5 : 1;
                this.energy -= this.drainRate * eclipseDrain * dt;
                if (this.energy <= 0) {
                    this.energy = 0;
                    this.active = false;
                }
            } else if (this.mode === 'recharge') {
                this.energy = Math.min(this.maxEnergy, this.energy + this.rechargeRate * dt);
            }
        }

        getRatio() {
            return this.maxEnergy > 0 ? this.energy / this.maxEnergy : 0;
        }

        renderWave(ctx, wizard, cameraX) {
            if (!wizard) return;
            const wx = wizard.x - cameraX + wizard.w * 0.5;
            const wy = wizard.y + wizard.h * 0.45;

            if (this.pulseWave > 0) {
                const r = (1 - this.pulseWave) * 240 + 20;
                ctx.save();
                ctx.strokeStyle = `rgba(109, 230, 255, ${this.pulseWave * 0.7})`;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(wx, wy, r, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
            }

            if (this.active) {
                ctx.save();
                const lantern = ctx.createRadialGradient(wx, wy, 10, wx, wy, 190);
                lantern.addColorStop(0, 'rgba(109, 230, 255, 0.14)');
                lantern.addColorStop(0.6, 'rgba(157, 108, 255, 0.06)');
                lantern.addColorStop(1, 'rgba(109, 230, 255, 0)');
                ctx.fillStyle = lantern;
                ctx.beginPath();
                ctx.arc(wx, wy, 190, 0, Math.PI * 2);
                ctx.fill();

                // Directional staff illumination arc
                const dir = wizard.facing || 1;
                const staffX = wx + dir * 13;
                const staffY = wizard.y + 4;
                const cone = ctx.createRadialGradient(staffX, staffY, 6, staffX + dir * 65, staffY + 18, 125);
                cone.addColorStop(0, 'rgba(157, 245, 255, 0.22)');
                cone.addColorStop(1, 'rgba(109, 230, 255, 0)');
                ctx.fillStyle = cone;
                ctx.beginPath();
                ctx.moveTo(staffX, staffY);
                ctx.arc(staffX, staffY, 130, dir > 0 ? -0.42 : Math.PI - 0.42, dir > 0 ? 0.55 : Math.PI + 0.55);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            }
        }
    }

    class EclipseCycle {
        constructor(config) {
            this.enabled = Boolean(config && config.enabled);
            this.clearDuration = (config && config.clearDuration) || 7.5;
            this.warnDuration = (config && config.warnDuration) || 2.5;
            this.darkDuration = (config && config.darkDuration) || 3.0;
            this.timer = 0;
            this.factor = 0;
            this.phase = 'clear'; // 'clear' | 'warning' | 'eclipse'
        }

        reset() {
            this.timer = 0;
            this.factor = 0;
            this.phase = 'clear';
        }

        update(dt) {
            if (!this.enabled) {
                this.factor = 0;
                this.phase = 'clear';
                return;
            }
            const total = this.clearDuration + this.warnDuration + this.darkDuration;
            this.timer = (this.timer + dt) % total;

            if (this.timer < this.clearDuration) {
                this.phase = 'clear';
                this.factor = Math.max(0, this.factor - dt * 2.5);
            } else if (this.timer < this.clearDuration + this.warnDuration) {
                this.phase = 'warning';
                const t = (this.timer - this.clearDuration) / this.warnDuration;
                this.factor = 0.15 + t * 0.45;
            } else {
                this.phase = 'eclipse';
                const elapsedDark = this.timer - (this.clearDuration + this.warnDuration);
                if (elapsedDark > this.darkDuration - 0.6) {
                    this.factor = Math.max(0.2, 1 - (elapsedDark - (this.darkDuration - 0.6)) / 0.6 * 0.8);
                } else {
                    this.factor = Math.min(1, this.factor + dt * 4);
                }
            }
        }

        getBannerText() {
            if (!this.enabled || this.phase === 'clear') return '';
            if (this.phase === 'warning') {
                const left = Math.ceil(this.clearDuration + this.warnDuration - this.timer);
                return `Lunar Eclipse approaching in ${left}s — reach solid ground!`;
            }
            const left = Math.ceil(this.clearDuration + this.warnDuration + this.darkDuration - this.timer);
            return `TOTAL ECLIPSE (${left}s) — Moonlight temporarily suppressed!`;
        }
    }

    MoonWizard.MoonlightSystem = MoonlightSystem;
    MoonWizard.EclipseCycle = EclipseCycle;
})(window);
