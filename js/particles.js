/**
 * Moon Wizard - Magical Particle System
 */
(function (global) {
    'use strict';

    const MoonWizard = (global.MoonWizard = global.MoonWizard || {});

    class ParticleSystem {
        constructor() {
            this.particles = [];
        }

        clear() {
            this.particles.length = 0;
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
            ctx.restore();
        }
    }

    MoonWizard.ParticleSystem = ParticleSystem;
})(window);
