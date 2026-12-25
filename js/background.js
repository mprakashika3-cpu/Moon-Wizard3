/**
 * Moon Wizard - Fantasy Moonlit Background & Parallax Environments
 */
(function (global) {
    'use strict';

    const MoonWizard = (global.MoonWizard = global.MoonWizard || {});

    const THEMES = {
        forest: {
            skyTop: '#060518',
            skyMid: '#14113a',
            skyBottom: '#291c5c',
            mountainFar: '#16123a',
            mountainNear: '#1d1649',
            foliage: '#100d2d',
            accent: 'rgba(109, 230, 255, 0.12)'
        },
        passage: {
            skyTop: '#050616',
            skyMid: '#13163b',
            skyBottom: '#23184a',
            mountainFar: '#141438',
            mountainNear: '#19143d',
            foliage: '#0d0c28',
            accent: 'rgba(157, 108, 255, 0.14)'
        },
        temple: {
            skyTop: '#07051a',
            skyMid: '#1b1448',
            skyBottom: '#331d66',
            mountainFar: '#1d1546',
            mountainNear: '#261a57',
            foliage: '#150e36',
            accent: 'rgba(255, 216, 107, 0.12)'
        },
        eclipse: {
            skyTop: '#090314',
            skyMid: '#210c38',
            skyBottom: '#37144b',
            mountainFar: '#1d0d33',
            mountainNear: '#271042',
            foliage: '#150826',
            accent: 'rgba(255, 86, 126, 0.14)'
        },
        labyrinth: {
            skyTop: '#040412',
            skyMid: '#111033',
            skyBottom: '#1c174b',
            mountainFar: '#121030',
            mountainNear: '#18143e',
            foliage: '#0b0a24',
            accent: 'rgba(109, 230, 255, 0.12)'
        },
        sanctuary: {
            skyTop: '#060318',
            skyMid: '#1e124d',
            skyBottom: '#381e74',
            mountainFar: '#221552',
            mountainNear: '#2c1966',
            foliage: '#160d3b',
            accent: 'rgba(182, 160, 255, 0.18)'
        }
    };

    class BackgroundRenderer {
        constructor(width, height) {
            this.width = width;
            this.height = height;
            this.stars = this.createStars(110);
            this.motes = this.createMotes(34);
            this.clouds = this.createClouds(7);
            this.shootingStars = [];
            this.shootingStarTimer = 2.5;
            this.moonPulse = 0;
        }

        createStars(count) {
            const stars = [];
            for (let i = 0; i < count; i++) {
                stars.push({
                    x: Math.random() * this.width,
                    y: Math.random() * (this.height * 0.72),
                    r: 0.7 + Math.random() * 1.9,
                    phase: Math.random() * Math.PI * 2,
                    speed: 1.1 + Math.random() * 2.2,
                    tint: i % 5 === 0 ? '#6de6ff' : i % 3 === 0 ? '#d8c7ff' : '#ffffff'
                });
            }
            return stars;
        }

        createMotes(count) {
            const motes = [];
            for (let i = 0; i < count; i++) {
                motes.push({
                    x: Math.random() * this.width,
                    y: Math.random() * this.height,
                    vx: -12 + Math.random() * 24,
                    vy: -18 - Math.random() * 18,
                    r: 1.5 + Math.random() * 2.8,
                    phase: Math.random() * Math.PI * 2
                });
            }
            return motes;
        }

        createClouds(count) {
            const clouds = [];
            for (let i = 0; i < count; i++) {
                clouds.push({
                    x: (i / count) * this.width,
                    y: 70 + (i % 3) * 65,
                    w: 220 + (i % 4) * 70,
                    h: 36 + (i % 3) * 14,
                    speed: 6 + (i % 3) * 4
                });
            }
            return clouds;
        }

        update(dt) {
            this.moonPulse += dt;
            for (const c of this.clouds) {
                c.x += c.speed * dt;
                if (c.x - c.w * 0.5 > this.width) {
                    c.x = -c.w * 0.5;
                }
            }
            for (const m of this.motes) {
                m.x += m.vx * dt;
                m.y += m.vy * dt;
                m.phase += dt * 2.4;
                if (m.y < -10) {
                    m.y = this.height + 10;
                    m.x = Math.random() * this.width;
                }
                if (m.x < -10) m.x = this.width + 10;
                if (m.x > this.width + 10) m.x = -10;
            }

            this.shootingStarTimer -= dt;
            if (this.shootingStarTimer <= 0) {
                this.shootingStarTimer = 3.5 + Math.random() * 4.5;
                this.shootingStars.push({
                    x: 180 + Math.random() * (this.width - 220),
                    y: 25 + Math.random() * 140,
                    vx: -420 - Math.random() * 180,
                    vy: 150 + Math.random() * 90,
                    life: 0.55,
                    maxLife: 0.55
                });
            }
            for (let i = this.shootingStars.length - 1; i >= 0; i--) {
                const s = this.shootingStars[i];
                s.life -= dt;
                s.x += s.vx * dt;
                s.y += s.vy * dt;
                if (s.life <= 0) {
                    this.shootingStars.splice(i, 1);
                }
            }
        }

        render(ctx, cameraX, options = {}) {
            const themeName = options.theme || 'forest';
            const theme = THEMES[themeName] || THEMES.forest;
            const moonlightActive = Boolean(options.moonlightActive);
            const eclipseFactor = options.eclipseFactor || 0; // 0 = bright moon, 1 = full eclipse

            // 1. Sky gradient
            const grad = ctx.createLinearGradient(0, 0, 0, this.height);
            grad.addColorStop(0, theme.skyTop);
            grad.addColorStop(0.55, theme.skyMid);
            grad.addColorStop(1, theme.skyBottom);
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, this.width, this.height);

            // 2. Twinkling stars
            for (const s of this.stars) {
                const twinkle = 0.45 + 0.55 * Math.sin(this.moonPulse * s.speed + s.phase);
                const sx = ((s.x - cameraX * 0.04) % this.width + this.width) % this.width;
                ctx.globalAlpha = twinkle * (1 - eclipseFactor * 0.35);
                ctx.fillStyle = s.tint;
                ctx.beginPath();
                ctx.arc(sx, s.y, s.r, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;

            // 2b. Shooting stars
            ctx.save();
            for (const s of this.shootingStars) {
                const alpha = Math.max(0, s.life / s.maxLife);
                ctx.globalAlpha = alpha * 0.85;
                ctx.strokeStyle = '#dff9ff';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(s.x, s.y);
                ctx.lineTo(s.x - s.vx * 0.08, s.y - s.vy * 0.08);
                ctx.stroke();
            }
            ctx.restore();

            // 3. Great Moon + Moonlight Halo + Eclipse Shadow
            const moonX = 960 - (cameraX * 0.03) % 180;
            const moonY = 128;
            const haloRadius = moonlightActive ? 155 + Math.sin(this.moonPulse * 3) * 10 : 105;

            const halo = ctx.createRadialGradient(moonX, moonY, 32, moonX, moonY, haloRadius);
            if (eclipseFactor > 0.35) {
                halo.addColorStop(0, 'rgba(255, 86, 126, 0.36)');
                halo.addColorStop(1, 'rgba(255, 86, 126, 0)');
            } else if (moonlightActive) {
                halo.addColorStop(0, 'rgba(109, 230, 255, 0.45)');
                halo.addColorStop(0.5, 'rgba(157, 108, 255, 0.22)');
                halo.addColorStop(1, 'rgba(109, 230, 255, 0)');
            } else {
                halo.addColorStop(0, 'rgba(216, 200, 255, 0.25)');
                halo.addColorStop(1, 'rgba(157, 108, 255, 0)');
            }
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(moonX, moonY, haloRadius, 0, Math.PI * 2);
            ctx.fill();

            ctx.save();
            ctx.fillStyle = eclipseFactor > 0.5 ? '#ffb5c9' : '#f5f1ff';
            ctx.beginPath();
            ctx.arc(moonX, moonY, 46, 0, Math.PI * 2);
            ctx.fill();

            // Subtle moon craters
            ctx.fillStyle = 'rgba(165, 152, 212, 0.28)';
            ctx.beginPath();
            ctx.arc(moonX - 14, moonY - 10, 9, 0, Math.PI * 2);
            ctx.arc(moonX + 16, moonY + 12, 12, 0, Math.PI * 2);
            ctx.arc(moonX + 8, moonY - 18, 5, 0, Math.PI * 2);
            ctx.fill();

            // Eclipse shadow disc sliding across moon
            if (eclipseFactor > 0.01) {
                const offset = (1 - eclipseFactor) * 86;
                ctx.fillStyle = '#090415';
                ctx.beginPath();
                ctx.arc(moonX - offset, moonY, 45, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();

            // 4. Drifting misty nebula clouds
            ctx.save();
            for (const c of this.clouds) {
                ctx.fillStyle = theme.accent;
                ctx.beginPath();
                ctx.ellipse(c.x, c.y, c.w * 0.5, c.h * 0.5, 0, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();

            // 5. Parallax distant mountains
            this.drawMountainLayer(ctx, cameraX * 0.14, 410, 145, 220, theme.mountainFar);
            this.drawMountainLayer(ctx, cameraX * 0.26, 480, 115, 175, theme.mountainNear);

            // 6. Theme-specific architectural or forest silhouettes
            if (themeName === 'temple' || themeName === 'labyrinth' || themeName === 'sanctuary') {
                this.drawTempleSilhouettes(ctx, cameraX * 0.38, theme.foliage);
            } else {
                this.drawForestSilhouettes(ctx, cameraX * 0.38, theme.foliage);
            }

            // 7. Ambient arcane fireflies / motes
            ctx.save();
            for (const m of this.motes) {
                const alpha = 0.25 + 0.45 * Math.abs(Math.sin(m.phase));
                ctx.globalAlpha = alpha;
                ctx.fillStyle = moonlightActive ? '#6de6ff' : '#c79dff';
                ctx.beginPath();
                ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();

            // 8. Moonlight beam wash or Eclipse darkness vignette
            if (moonlightActive && eclipseFactor < 0.5) {
                ctx.save();
                ctx.fillStyle = 'rgba(109, 230, 255, 0.05)';
                ctx.fillRect(0, 0, this.width, this.height);
                const beamGrad = ctx.createLinearGradient(moonX, moonY, moonX - 380, this.height);
                beamGrad.addColorStop(0, 'rgba(109, 230, 255, 0.09)');
                beamGrad.addColorStop(1, 'rgba(109, 230, 255, 0)');
                ctx.fillStyle = beamGrad;
                ctx.beginPath();
                ctx.moveTo(moonX - 24, moonY + 20);
                ctx.lineTo(moonX + 34, moonY + 20);
                ctx.lineTo(moonX - 240, this.height);
                ctx.lineTo(moonX - 520, this.height);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            }
            if (eclipseFactor > 0.05) {
                ctx.save();
                ctx.fillStyle = `rgba(5, 2, 14, ${eclipseFactor * 0.62})`;
                ctx.fillRect(0, 0, this.width, this.height);
                ctx.restore();
            }
        }

        drawMountainLayer(ctx, offset, baseY, peakHeight, span, color) {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.moveTo(0, this.height);
            const startIdx = Math.floor(offset / span) - 1;
            const count = Math.ceil(this.width / span) + 3;
            for (let i = startIdx; i < startIdx + count; i++) {
                const x = i * span - offset;
                const hMod = ((Math.abs(i * 37) % 5) / 4) * 0.45 + 0.55;
                ctx.lineTo(x, baseY);
                ctx.lineTo(x + span * 0.5, baseY - peakHeight * hMod);
            }
            ctx.lineTo(this.width + span, baseY);
            ctx.lineTo(this.width + span, this.height);
            ctx.closePath();
            ctx.fill();
        }

        drawForestSilhouettes(ctx, offset, color) {
            ctx.fillStyle = color;
            const spacing = 110;
            const startIdx = Math.floor(offset / spacing) - 1;
            const count = Math.ceil(this.width / spacing) + 3;
            for (let i = startIdx; i < startIdx + count; i++) {
                const x = i * spacing - offset;
                const treeH = 120 + (Math.abs(i * 53) % 70);
                const baseY = this.height;
                ctx.fillRect(x + 20, baseY - treeH * 0.45, 10, treeH * 0.45);
                ctx.beginPath();
                ctx.moveTo(x + 25, baseY - treeH);
                ctx.lineTo(x - 10, baseY - treeH * 0.35);
                ctx.lineTo(x + 60, baseY - treeH * 0.35);
                ctx.closePath();
                ctx.fill();

                ctx.beginPath();
                ctx.moveTo(x + 25, baseY - treeH * 0.78);
                ctx.lineTo(x - 18, baseY - treeH * 0.18);
                ctx.lineTo(x + 68, baseY - treeH * 0.18);
                ctx.closePath();
                ctx.fill();
            }
        }

        drawTempleSilhouettes(ctx, offset, color) {
            ctx.fillStyle = color;
            const spacing = 190;
            const startIdx = Math.floor(offset / spacing) - 1;
            const count = Math.ceil(this.width / spacing) + 3;
            for (let i = startIdx; i < startIdx + count; i++) {
                const x = i * spacing - offset;
                const colH = 150 + (Math.abs(i * 41) % 90);
                const baseY = this.height;
                // Ancient pillars & broken lintel
                ctx.fillRect(x, baseY - colH, 24, colH);
                ctx.fillRect(x + 64, baseY - colH * 0.85, 24, colH * 0.85);
                ctx.fillRect(x - 8, baseY - colH - 14, 104, 16);
                // Glowing faint rune on column
                ctx.fillStyle = 'rgba(157, 108, 255, 0.22)';
                ctx.fillRect(x + 9, baseY - colH + 26, 6, 22);
                ctx.fillStyle = color;
            }
        }
    }

    MoonWizard.BackgroundRenderer = BackgroundRenderer;
})(window);
