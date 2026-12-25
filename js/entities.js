/**
 * Moon Wizard - World Platforms, Obstacles, Collectibles, Checkpoints, Portal, and Guardian
 */
(function (global) {
    'use strict';

    const MoonWizard = (global.MoonWizard = global.MoonWizard || {});

    class Platform {
        constructor(config) {
            this.x = config.x;
            this.y = config.y;
            this.w = config.w;
            this.h = config.h || 22;
            this.type = config.type || 'solid'; // 'solid' | 'hidden' | 'disappearing'
            this.style = config.style || 'stone'; // 'stone' | 'temple' | 'obsidian'
            this.revealAlpha = this.type === 'hidden' ? 0 : 1;

            // Disappearing platform state
            this.crumbleDelay = config.crumbleDelay || 0.75;
            this.respawnDelay = config.respawnDelay || 2.8;
            this.state = 'intact'; // 'intact' | 'shaking' | 'gone'
            this.timer = 0;

            // Moving platform state
            this.startX = config.x;
            this.startY = config.y;
            this.endX = config.endX !== undefined ? config.endX : config.x;
            this.endY = config.endY !== undefined ? config.endY : config.y;
            this.speed = config.speed || 70;
            this.moveProgress = 0;
            this.moveDir = 1;
            this.dx = 0;
            this.dy = 0;
        }

        isSolid(moonlightActive) {
            if (this.type === 'solid' || this.type === 'moving') return true;
            if (this.type === 'hidden') return moonlightActive;
            if (this.type === 'disappearing') return this.state !== 'gone';
            return true;
        }

        triggerStep() {
            if (this.type === 'disappearing' && this.state === 'intact') {
                this.state = 'shaking';
                this.timer = this.crumbleDelay;
            }
        }

        update(dt, moonlightActive) {
            if (this.type === 'hidden') {
                const target = moonlightActive ? 1 : 0.14;
                this.revealAlpha = MoonWizard.UTILS.lerp(this.revealAlpha, target, Math.min(1, dt * 10));
            } else if (this.type === 'disappearing') {
                if (this.state === 'shaking') {
                    this.timer -= dt;
                    if (this.timer <= 0) {
                        this.state = 'gone';
                        this.timer = this.respawnDelay;
                    }
                } else if (this.state === 'gone') {
                    this.timer -= dt;
                    if (this.timer <= 0) {
                        this.state = 'intact';
                    }
                }
            } else if (this.type === 'moving') {
                const prevX = this.x;
                const prevY = this.y;
                const dist = Math.hypot(this.endX - this.startX, this.endY - this.startY);
                if (dist >= 1) {
                    this.moveProgress += (this.speed / dist) * this.moveDir * dt;
                    if (this.moveProgress >= 1) {
                        this.moveProgress = 1;
                        this.moveDir = -1;
                    } else if (this.moveProgress <= 0) {
                        this.moveProgress = 0;
                        this.moveDir = 1;
                    }
                    this.x = MoonWizard.UTILS.lerp(this.startX, this.endX, this.moveProgress);
                    this.y = MoonWizard.UTILS.lerp(this.startY, this.endY, this.moveProgress);
                }
                this.dx = this.x - prevX;
                this.dy = this.y - prevY;
            }
        }

        render(ctx, cameraX, moonlightActive, elapsed) {
            const screenX = this.x - cameraX;
            if (screenX + this.w < -60 || screenX > MoonWizard.CONFIG.CANVAS_WIDTH + 60) return;

            if (this.type === 'hidden') {
                this.renderHidden(ctx, screenX, moonlightActive, elapsed);
                return;
            }
            if (this.type === 'disappearing') {
                this.renderDisappearing(ctx, screenX, elapsed);
                return;
            }

            // Solid platform
            ctx.save();
            const grad = ctx.createLinearGradient(screenX, this.y, screenX, this.y + this.h);
            if (this.style === 'temple') {
                grad.addColorStop(0, '#4d3a8a');
                grad.addColorStop(1, '#24184a');
            } else if (this.style === 'obsidian') {
                grad.addColorStop(0, '#2c264a');
                grad.addColorStop(1, '#120e24');
            } else {
                grad.addColorStop(0, '#39326b');
                grad.addColorStop(1, '#1c173d');
            }
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.roundRect(screenX, this.y, this.w, this.h, 6);
            ctx.fill();

            // Glowing arcane top rim
            ctx.fillStyle = this.style === 'temple' ? '#ffd86b' : '#7b68d8';
            ctx.fillRect(screenX + 4, this.y, Math.max(0, this.w - 8), 3);

            // Subtle stone brick seams
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
            ctx.lineWidth = 1;
            for (let bx = screenX + 32; bx < screenX + this.w - 10; bx += 32) {
                ctx.beginPath();
                ctx.moveTo(bx, this.y + 4);
                ctx.lineTo(bx, this.y + this.h - 3);
                ctx.stroke();
            }
            ctx.restore();
        }

        renderHidden(ctx, screenX, moonlightActive, elapsed) {
            ctx.save();
            const shimmer = 0.85 + 0.15 * Math.sin(elapsed * 4 + this.x * 0.03);
            if (moonlightActive || this.revealAlpha > 0.25) {
                const strength = moonlightActive ? this.revealAlpha * shimmer : this.revealAlpha * 0.7;
                ctx.globalAlpha = strength;
                ctx.shadowColor = '#6de6ff';
                ctx.shadowBlur = 18 * this.revealAlpha;
                const expand = (1 - this.revealAlpha) * 6;
                const grad = ctx.createLinearGradient(screenX, this.y, screenX + this.w, this.y + this.h);
                grad.addColorStop(0, 'rgba(109, 230, 255, 0.88)');
                grad.addColorStop(0.5, 'rgba(166, 134, 255, 0.88)');
                grad.addColorStop(1, 'rgba(109, 230, 255, 0.88)');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.roundRect(screenX + expand, this.y, Math.max(8, this.w - expand * 2), this.h, 7);
                ctx.fill();

                ctx.strokeStyle = '#e6fbff';
                ctx.lineWidth = 2;
                ctx.stroke();

                // Lunar runes along platform
                ctx.shadowBlur = 0;
                ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
                for (let rx = screenX + 18; rx < screenX + this.w - 14; rx += 26) {
                    const pulse = 1.6 + 0.9 * Math.sin(elapsed * 5 + rx * 0.1);
                    ctx.beginPath();
                    ctx.arc(rx, this.y + this.h * 0.5, pulse, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
            if (!moonlightActive) {
                // Faint ghostly dotted outline hinting a hidden moon platform exists
                ctx.globalAlpha = 0.28 + 0.08 * Math.sin(elapsed * 2.5 + this.x * 0.02);
                ctx.strokeStyle = '#7adfff';
                ctx.lineWidth = 1.5;
                ctx.setLineDash([6, 6]);
                ctx.beginPath();
                ctx.roundRect(screenX, this.y, this.w, this.h, 6);
                ctx.stroke();
            }
            ctx.restore();
        }

        renderDisappearing(ctx, screenX, elapsed) {
            if (this.state === 'gone') {
                ctx.save();
                ctx.globalAlpha = 0.2;
                ctx.strokeStyle = '#ffd86b';
                ctx.setLineDash([4, 6]);
                ctx.beginPath();
                ctx.roundRect(screenX, this.y, this.w, this.h, 6);
                ctx.stroke();
                ctx.restore();
                return;
            }
            const shakeX = this.state === 'shaking' ? Math.sin(elapsed * 55) * 3 : 0;
            const shakeY = this.state === 'shaking' ? Math.cos(elapsed * 45) * 1.5 : 0;
            ctx.save();
            ctx.globalAlpha = this.state === 'shaking' ? 0.72 : 0.95;
            ctx.fillStyle = this.state === 'shaking' ? '#8f589e' : '#58428f';
            ctx.beginPath();
            ctx.roundRect(screenX + shakeX, this.y + shakeY, this.w, this.h, 6);
            ctx.fill();
            ctx.strokeStyle = this.state === 'shaking' ? '#ff93b4' : '#ffd86b';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.restore();
        }
    }

    class Portal {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.w = 54;
            this.h = 74;
        }

        render(ctx, cameraX, elapsed) {
            const screenX = this.x - cameraX;
            if (screenX + this.w < -80 || screenX > MoonWizard.CONFIG.CANVAS_WIDTH + 80) return;

            const cx = screenX + this.w * 0.5;
            const cy = this.y + this.h * 0.5;

            ctx.save();
            // Outer aura
            const aura = ctx.createRadialGradient(cx, cy, 8, cx, cy, 56);
            aura.addColorStop(0, 'rgba(109, 230, 255, 0.75)');
            aura.addColorStop(0.55, 'rgba(157, 108, 255, 0.4)');
            aura.addColorStop(1, 'rgba(157, 108, 255, 0)');
            ctx.fillStyle = aura;
            ctx.beginPath();
            ctx.arc(cx, cy, 56, 0, Math.PI * 2);
            ctx.fill();

            // Stone archway frame
            ctx.strokeStyle = '#c8b4ff';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.ellipse(cx, cy, 24, 34, 0, 0, Math.PI * 2);
            ctx.stroke();

            // Swirling portal vortex
            const swirlGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 26);
            swirlGrad.addColorStop(0, '#ffffff');
            swirlGrad.addColorStop(0.45, '#6de6ff');
            swirlGrad.addColorStop(1, '#582ec9');
            ctx.fillStyle = swirlGrad;
            ctx.beginPath();
            ctx.ellipse(cx, cy, 20, 30, 0, 0, Math.PI * 2);
            ctx.fill();

            // Orbiting runes
            for (let i = 0; i < 4; i++) {
                const a = elapsed * 2.4 + (i * Math.PI) / 2;
                const rx = cx + Math.cos(a) * 28;
                const ry = cy + Math.sin(a) * 38;
                ctx.fillStyle = '#ffd86b';
                ctx.beginPath();
                ctx.arc(rx, ry, 2.8, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }
    }

    class MovingBlocker {
        constructor(config) {
            this.x = config.x;
            this.y = config.y;
            this.w = config.w || 34;
            this.h = config.h || 38;
            this.startX = config.x;
            this.startY = config.y;
            this.endX = config.endX !== undefined ? config.endX : config.x;
            this.endY = config.endY !== undefined ? config.endY : config.y;
            this.speed = config.speed || 100;
            this.phase = config.phase || 0;
            this.progress = 0;
            this.dir = 1;
            this.kind = config.kind || 'wraith'; // 'wraith' | 'sentinel'
        }

        update(dt) {
            const dx = this.endX - this.startX;
            const dy = this.endY - this.startY;
            const dist = Math.hypot(dx, dy);
            if (dist < 1) return;

            this.progress += (this.speed / dist) * this.dir * dt;
            if (this.progress >= 1) {
                this.progress = 1;
                this.dir = -1;
            } else if (this.progress <= 0) {
                this.progress = 0;
                this.dir = 1;
            }
            this.x = MoonWizard.UTILS.lerp(this.startX, this.endX, this.progress);
            this.y = MoonWizard.UTILS.lerp(this.startY, this.endY, this.progress);
        }

        getHitbox() {
            return {
                x: this.x + 4,
                y: this.y + 4,
                w: this.w - 8,
                h: this.h - 6
            };
        }

        render(ctx, cameraX, elapsed) {
            const screenX = this.x - cameraX;
            if (screenX + this.w < -60 || screenX > MoonWizard.CONFIG.CANVAS_WIDTH + 60) return;

            const cx = screenX + this.w * 0.5;
            const cy = this.y + this.h * 0.5 + Math.sin(elapsed * 5 + this.phase) * 3;

            // Faint patrol path indicator
            const sx1 = this.startX - cameraX + this.w * 0.5;
            const sy1 = this.startY + this.h * 0.5;
            const sx2 = this.endX - cameraX + this.w * 0.5;
            const sy2 = this.endY + this.h * 0.5;
            if (Math.hypot(sx2 - sx1, sy2 - sy1) > 4) {
                ctx.save();
                ctx.strokeStyle = 'rgba(255, 79, 121, 0.22)';
                ctx.lineWidth = 1.5;
                ctx.setLineDash([4, 6]);
                ctx.beginPath();
                ctx.moveTo(sx1, sy1);
                ctx.lineTo(sx2, sy2);
                ctx.stroke();
                ctx.restore();
            }

            ctx.save();
            // Crimson-violet shadow aura
            const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, 28);
            aura.addColorStop(0, 'rgba(255, 79, 121, 0.5)');
            aura.addColorStop(1, 'rgba(120, 20, 70, 0)');
            ctx.fillStyle = aura;
            ctx.beginPath();
            ctx.arc(cx, cy, 28, 0, Math.PI * 2);
            ctx.fill();

            // Shadow entity body
            ctx.fillStyle = this.kind === 'sentinel' ? '#2c113b' : '#1b0b29';
            ctx.strokeStyle = '#ff4f79';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(cx, cy - this.h * 0.48);
            ctx.lineTo(cx + this.w * 0.45, cy + this.h * 0.15);
            ctx.lineTo(cx + this.w * 0.25, cy + this.h * 0.46);
            ctx.lineTo(cx, cy + this.h * 0.3);
            ctx.lineTo(cx - this.w * 0.25, cy + this.h * 0.46);
            ctx.lineTo(cx - this.w * 0.45, cy + this.h * 0.15);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Glowing menacing eyes
            ctx.fillStyle = '#ff6d94';
            ctx.beginPath();
            ctx.arc(cx - 5, cy - 3, 2.3, 0, Math.PI * 2);
            ctx.arc(cx + 5, cy - 3, 2.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    class Hazard {
        constructor(config) {
            this.x = config.x;
            this.y = config.y;
            this.w = config.w || 48;
            this.h = config.h || 16;
            this.kind = config.kind || 'thorns';
        }

        getHitbox() {
            return {
                x: this.x + 4,
                y: this.y + 4,
                w: this.w - 8,
                h: this.h - 4
            };
        }

        render(ctx, cameraX, elapsed) {
            const screenX = this.x - cameraX;
            if (screenX + this.w < -60 || screenX > MoonWizard.CONFIG.CANVAS_WIDTH + 60) return;

            ctx.save();
            const spikeW = 12;
            const count = Math.max(2, Math.floor(this.w / spikeW));
            const actualW = this.w / count;
            const pulse = 0.75 + 0.25 * Math.sin(elapsed * 6 + this.x * 0.05);

            ctx.fillStyle = '#260b2c';
            ctx.strokeStyle = `rgba(255, 79, 121, ${pulse})`;
            ctx.lineWidth = 2;

            for (let i = 0; i < count; i++) {
                const sx = screenX + i * actualW;
                ctx.beginPath();
                ctx.moveTo(sx, this.y + this.h);
                ctx.lineTo(sx + actualW * 0.5, this.y);
                ctx.lineTo(sx + actualW, this.y + this.h);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            }
            ctx.restore();
        }
    }

    class Crystal {
        constructor(config) {
            this.x = config.x;
            this.y = config.y;
            this.r = 12;
            this.collected = false;
            this.phase = Math.random() * Math.PI * 2;
        }

        checkCollect(wizard) {
            if (this.collected) return false;
            if (MoonWizard.UTILS.circleRectIntersects(this.x, this.y, this.r + 6, wizard)) {
                this.collected = true;
                return true;
            }
            return false;
        }

        render(ctx, cameraX, elapsed) {
            if (this.collected) return;
            const screenX = this.x - cameraX;
            if (screenX < -40 || screenX > MoonWizard.CONFIG.CANVAS_WIDTH + 40) return;

            const bobY = this.y + Math.sin(elapsed * 3.8 + this.phase) * 5;
            ctx.save();
            ctx.translate(screenX, bobY);

            // Outer glow
            const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
            glow.addColorStop(0, 'rgba(255, 216, 107, 0.65)');
            glow.addColorStop(0.55, 'rgba(109, 230, 255, 0.35)');
            glow.addColorStop(1, 'rgba(109, 230, 255, 0)');
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(0, 0, 22, 0, Math.PI * 2);
            ctx.fill();

            // Diamond crystal facets
            ctx.fillStyle = '#6de6ff';
            ctx.strokeStyle = '#ffd86b';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, -13);
            ctx.lineTo(10, 0);
            ctx.lineTo(0, 13);
            ctx.lineTo(-10, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Inner highlight facet
            ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
            ctx.beginPath();
            ctx.moveTo(0, -9);
            ctx.lineTo(4, -1);
            ctx.lineTo(0, 4);
            ctx.lineTo(-4, -1);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
    }

    class Checkpoint {
        constructor(config) {
            this.x = config.x;
            this.y = config.y;
            this.w = 28;
            this.h = 56;
            this.activated = false;
        }

        checkActivate(wizard) {
            if (this.activated) return false;
            if (MoonWizard.UTILS.aabbIntersects(this, wizard)) {
                this.activated = true;
                return true;
            }
            return false;
        }

        render(ctx, cameraX, elapsed) {
            const screenX = this.x - cameraX;
            if (screenX + this.w < -60 || screenX > MoonWizard.CONFIG.CANVAS_WIDTH + 60) return;

            const cx = screenX + this.w * 0.5;
            ctx.save();

            // Obelisk base & pillar
            ctx.fillStyle = '#2d2457';
            ctx.strokeStyle = this.activated ? '#6de6ff' : '#7a6bb8';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(cx - 12, this.y + this.h);
            ctx.lineTo(cx - 8, this.y + 14);
            ctx.lineTo(cx, this.y);
            ctx.lineTo(cx + 8, this.y + 14);
            ctx.lineTo(cx + 12, this.y + this.h);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Crystal flame / rune at apex
            const glowColor = this.activated ? '#6de6ff' : '#9d6cff';
            const pulse = this.activated ? 7 + Math.sin(elapsed * 6) * 1.5 : 4;
            ctx.fillStyle = this.activated ? '#c6fbff' : '#8b77cc';
            ctx.shadowColor = glowColor;
            ctx.shadowBlur = this.activated ? 18 : 6;
            ctx.beginPath();
            ctx.arc(cx, this.y + 16, pulse, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    class MoonOrb {
        constructor(config) {
            this.x = config.x;
            this.y = config.y;
            this.r = 12;
            this.cooldown = 0;
            this.respawnTime = config.respawnTime || 4.0;
        }

        update(dt) {
            if (this.cooldown > 0) {
                this.cooldown = Math.max(0, this.cooldown - dt);
            }
        }

        checkCollect(wizard) {
            if (this.cooldown > 0) return false;
            if (MoonWizard.UTILS.circleRectIntersects(this.x, this.y, this.r + 6, wizard)) {
                this.cooldown = this.respawnTime;
                return true;
            }
            return false;
        }

        render(ctx, cameraX, elapsed) {
            const screenX = this.x - cameraX;
            if (screenX < -40 || screenX > MoonWizard.CONFIG.CANVAS_WIDTH + 40) return;

            ctx.save();
            if (this.cooldown > 0) {
                ctx.globalAlpha = 0.25;
                ctx.strokeStyle = '#6de6ff';
                ctx.setLineDash([3, 4]);
                ctx.beginPath();
                ctx.arc(screenX, this.y, 10, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
                return;
            }

            const pulse = 1 + 0.14 * Math.sin(elapsed * 5 + this.x * 0.05);
            const glow = ctx.createRadialGradient(screenX, this.y, 2, screenX, this.y, 20 * pulse);
            glow.addColorStop(0, '#ffffff');
            glow.addColorStop(0.45, 'rgba(109, 230, 255, 0.85)');
            glow.addColorStop(1, 'rgba(109, 230, 255, 0)');
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(screenX, this.y, 20 * pulse, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#bff8ff';
            ctx.beginPath();
            ctx.arc(screenX, this.y, 7 * pulse, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    class LunarGuardian {
        constructor(config) {
            this.homeX = config.x;
            this.homeY = config.y;
            this.x = config.x;
            this.y = config.y;
            this.r = 34;
            this.seals = (config.seals || []).map((s) => ({ x: s.x, y: s.y, broken: false }));
            this.bolts = [];
            this.fireTimer = 2.0;
            this.fireInterval = config.fireInterval || 2.5;
            this.chargeGlow = 0;
            this.defeated = false;
            this.defeatAnim = 0;
        }

        getRemainingSeals() {
            return this.seals.filter((s) => !s.broken).length;
        }

        update(dt, wizard, elapsed) {
            if (this.defeated) {
                this.defeatAnim = Math.min(1, this.defeatAnim + dt * 1.5);
                this.bolts.length = 0;
                return { sealBroken: false, guardianDefeated: false, hitPlayer: false };
            }

            // Hover in celestial figure-8 above arena
            this.x = this.homeX + Math.sin(elapsed * 1.15) * 110;
            this.y = this.homeY + Math.sin(elapsed * 2.3) * 26;

            let sealBroken = false;
            let guardianDefeated = false;

            // Check wizard touching Lunar Seals
            for (const s of this.seals) {
                if (!s.broken && MoonWizard.UTILS.circleRectIntersects(s.x, s.y, 18, wizard)) {
                    s.broken = true;
                    sealBroken = true;
                    if (this.getRemainingSeals() === 0) {
                        this.defeated = true;
                        guardianDefeated = true;
                    }
                }
            }

            // Fire shadow crescent bolts when wizard is near arena
            let firedBolt = false;
            if (!this.defeated && wizard.x > this.homeX - 450) {
                this.fireTimer -= dt;
                this.chargeGlow = this.fireTimer < 0.55 ? 1 - this.fireTimer / 0.55 : 0;
                if (this.fireTimer <= 0) {
                    this.fireTimer = this.fireInterval;
                    this.chargeGlow = 0;
                    firedBolt = true;
                    const dx = wizard.x + wizard.w * 0.5 - this.x;
                    const dy = wizard.y + wizard.h * 0.5 - this.y;
                    const len = Math.max(1, Math.hypot(dx, dy));
                    const speed = 250;
                    this.bolts.push({
                        x: this.x,
                        y: this.y,
                        vx: (dx / len) * speed,
                        vy: (dy / len) * speed,
                        r: 9,
                        life: 4.5
                    });
                }
            }

            // Update bolts & check hit
            let hitPlayer = false;
            for (let i = this.bolts.length - 1; i >= 0; i--) {
                const b = this.bolts[i];
                b.x += b.vx * dt;
                b.y += b.vy * dt;
                b.life -= dt;
                if (b.life <= 0) {
                    this.bolts.splice(i, 1);
                    continue;
                }
                if (
                    wizard.invulnTimer <= 0 &&
                    MoonWizard.UTILS.circleRectIntersects(b.x, b.y, b.r - 2, wizard)
                ) {
                    hitPlayer = true;
                    this.bolts.splice(i, 1);
                }
            }

            return { sealBroken, guardianDefeated, hitPlayer, firedBolt };
        }

        render(ctx, cameraX, elapsed, portal) {
            // Render Lunar Seals
            for (const s of this.seals) {
                if (s.broken) continue;
                const sx = s.x - cameraX;
                if (sx < -50 || sx > MoonWizard.CONFIG.CANVAS_WIDTH + 50) continue;
                const sy = s.y + Math.sin(elapsed * 4 + s.x) * 4;
                ctx.save();
                const glow = ctx.createRadialGradient(sx, sy, 2, sx, sy, 24);
                glow.addColorStop(0, 'rgba(255, 86, 126, 0.85)');
                glow.addColorStop(1, 'rgba(157, 108, 255, 0)');
                ctx.fillStyle = glow;
                ctx.beginPath();
                ctx.arc(sx, sy, 24, 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = '#ffd86b';
                ctx.fillStyle = '#ff4f79';
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.arc(sx, sy, 11, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                // Seal resonance pulse ring
                const ringR = 14 + ((elapsed * 18 + s.x) % 14);
                ctx.globalAlpha = Math.max(0, 1 - (ringR - 14) / 14) * 0.55;
                ctx.strokeStyle = '#ff85a6';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.arc(sx, sy, ringR, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
            }

            // Portal Seal Barrier if Guardian alive
            if (!this.defeated && portal) {
                const px = portal.x - cameraX + portal.w * 0.5;
                const py = portal.y + portal.h * 0.5;
                ctx.save();
                ctx.strokeStyle = 'rgba(255, 79, 121, 0.85)';
                ctx.lineWidth = 3;
                ctx.setLineDash([7, 5]);
                ctx.beginPath();
                ctx.arc(px, py, 44, 0, Math.PI * 2);
                ctx.stroke();
                ctx.fillStyle = '#ffd5e0';
                ctx.font = 'bold 12px Segoe UI, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(`SEALED (${this.getRemainingSeals()} LEFT)`, px, portal.y - 12);
                ctx.restore();
            }

            // Render Bolts
            for (const b of this.bolts) {
                const bx = b.x - cameraX;
                ctx.save();
                ctx.fillStyle = '#ff567e';
                ctx.shadowColor = '#ff4f79';
                ctx.shadowBlur = 14;
                ctx.beginPath();
                ctx.arc(bx, b.y, b.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#fff0f5';
                ctx.beginPath();
                ctx.arc(bx, b.y, b.r * 0.45, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            if (this.defeated && this.defeatAnim >= 1) return;

            // Render Guardian Construct
            const gx = this.x - cameraX;
            if (gx < -120 || gx > MoonWizard.CONFIG.CANVAS_WIDTH + 120) return;

            ctx.save();
            ctx.globalAlpha = this.defeated ? 1 - this.defeatAnim : 1;
            ctx.translate(gx, this.y);

            // Outer celestial halo
            const aura = ctx.createRadialGradient(0, 0, 12, 0, 0, 62);
            aura.addColorStop(0, 'rgba(157, 108, 255, 0.55)');
            aura.addColorStop(0.6, 'rgba(255, 79, 121, 0.3)');
            aura.addColorStop(1, 'rgba(255, 79, 121, 0)');
            ctx.fillStyle = aura;
            ctx.beginPath();
            ctx.arc(0, 0, 62, 0, Math.PI * 2);
            ctx.fill();

            // Orbiting rune ring
            ctx.strokeStyle = '#ffd86b';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(0, 0, 44, 16, Math.sin(elapsed * 1.4) * 0.35, 0, Math.PI * 2);
            ctx.stroke();

            // Armored crescent core
            ctx.fillStyle = '#241145';
            ctx.strokeStyle = '#ff6d94';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(0, -36);
            ctx.lineTo(30, -8);
            ctx.lineTo(20, 30);
            ctx.lineTo(0, 20);
            ctx.lineTo(-20, 30);
            ctx.lineTo(-30, -8);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Guardian Crown & Eye
            ctx.fillStyle = '#ffd86b';
            ctx.beginPath();
            ctx.arc(0, -4, 9, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ff3b6b';
            ctx.beginPath();
            ctx.arc(0, -4, 4.5, 0, Math.PI * 2);
            ctx.fill();

            // Charge telegraph ring before firing bolt
            if (this.chargeGlow > 0.05) {
                ctx.strokeStyle = `rgba(255, 110, 150, ${0.4 + this.chargeGlow * 0.6})`;
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.arc(0, -4, 14 + (1 - this.chargeGlow) * 18, 0, Math.PI * 2);
                ctx.stroke();
            }

            ctx.restore();
        }
    }

    MoonWizard.Platform = Platform;
    MoonWizard.Portal = Portal;
    MoonWizard.MovingBlocker = MovingBlocker;
    MoonWizard.Hazard = Hazard;
    MoonWizard.Crystal = Crystal;
    MoonWizard.Checkpoint = Checkpoint;
    MoonWizard.MoonOrb = MoonOrb;
    MoonWizard.LunarGuardian = LunarGuardian;
})(window);
