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
                ctx.restore();
            }
        }
    }

    MoonWizard.MoonlightSystem = MoonlightSystem;
})(window);
