/**
 * Moon Wizard - Magical Particle System
 */
(function (global) {
    'use strict';

    const MoonWizard = (global.MoonWizard = global.MoonWizard || {});

    class ParticleSystem {
        constructor() {
            this.particles = [];
            this.popups = [];
        }

        clear() {
            this.particles.length = 0;
            this.popups.length = 0;
        }

        emitText(x, y, text, color = '#ffd86b') {
            this.popups.push({
                x,
                y,
                text,
                color,
                life: 1.0,
                maxLife: 1.0
            });
        }

        emitBurst(x, y, color, count = 14, speed = 130, life = 0.6) {
            for (let i = 0; i < count; i++) {
                const angle = Math.random() * Math.PI * 2;
                const mag = (0.3 + Math.random() * 0.7) * speed;
                this.particles.push({
                    x,
                    y,
                    vx: Math.cos(angle) * mag,
                    vy: Math.sin(angle) * mag - 25,
                    life,
                    maxLife: life,
                    r: 2 + Math.random() * 3,
                    color,
                    gravity: 90
                });
            }
        }

        emitPlatformReveal(platform) {
            const count = Math.max(8, Math.floor(platform.w / 16));
            for (let i = 0; i < count; i++) {
                const px = platform.x + (i / count) * platform.w + Math.random() * 14;
                const py = platform.y + Math.random() * platform.h;
                this.particles.push({
                    x: px,
                    y: py,
                    vx: (Math.random() - 0.5) * 40,
                    vy: -25 - Math.random() * 45,
                    life: 0.55 + Math.random() * 0.25,
                    maxLife: 0.8,
                    r: 2 + Math.random() * 2.5,
                    color: i % 2 === 0 ? '#6de6ff' : '#c6a6ff',
                    gravity: -10
                });
            }
        }

        emitStepDust(x, y) {
            for (let i = 0; i < 5; i++) {
                this.particles.push({
                    x: x + (Math.random() - 0.5) * 14,
                    y,
                    vx: (Math.random() - 0.5) * 55,
                    vy: -15 - Math.random() * 30,
                    life: 0.35,
                    maxLife: 0.35,
                    r: 1.8 + Math.random() * 1.8,
                    color: '#a99ee6',
                    gravity: 40
                });
            }
        }

        emitStaffSparkle(x, y) {
            this.particles.push({
                x: x + (Math.random() - 0.5) * 6,
                y: y + (Math.random() - 0.5) * 6,
                vx: (Math.random() - 0.5) * 28,
                vy: -10 - Math.random() * 24,
                life: 0.42,
                maxLife: 0.42,
                r: 1.6 + Math.random() * 1.6,
                color: Math.random() > 0.4 ? '#6de6ff' : '#ffd86b',
                gravity: -8
            });
        }

        update(dt) {
            for (let i = this.particles.length - 1; i >= 0; i--) {
                const p = this.particles[i];
                p.life -= dt;
                if (p.life <= 0) {
                    this.particles.splice(i, 1);
                    continue;
                }
                p.vy += p.gravity * dt;
                p.x += p.vx * dt;
                p.y += p.vy * dt;
            }
            for (let i = this.popups.length - 1; i >= 0; i--) {
                const pop = this.popups[i];
                pop.life -= dt;
                pop.y -= 32 * dt;
                if (pop.life <= 0) {
                    this.popups.splice(i, 1);
                }
            }
        }

        render(ctx, cameraX) {
            ctx.save();
            for (const p of this.particles) {
                const alpha = Math.max(0, p.life / p.maxLife);
                ctx.globalAlpha = alpha;
                ctx.fillStyle = p.color;
                ctx.shadowColor = p.color;
                ctx.shadowBlur = 8;
                ctx.beginPath();
                ctx.arc(p.x - cameraX, p.y, p.r * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.shadowBlur = 0;
            ctx.font = 'bold 14px Segoe UI, sans-serif';
            ctx.textAlign = 'center';
            for (const pop of this.popups) {
                ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
                ctx.fillStyle = pop.color;
                ctx.fillText(pop.text, pop.x - cameraX, pop.y);
            }
            ctx.restore();
        }
    }

    MoonWizard.ParticleSystem = ParticleSystem;
})(window);
