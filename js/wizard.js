/**
 * Moon Wizard - Original Animated Wizard Character
 */
(function (global) {
    'use strict';

    const MoonWizard = (global.MoonWizard = global.MoonWizard || {});

    class Wizard {
        constructor(x = 80, y = 480) {
            this.x = x;
            this.y = y;
            this.w = 30;
            this.h = 48;
            this.vx = 0;
            this.vy = 0;
            this.facing = 1; // 1 = right, -1 = left
            this.grounded = false;
            this.coyoteTimer = 0;
            this.jumpBufferTimer = 0;
            this.walkCycle = 0;
            this.castGlow = 0;
            this.invulnTimer = 0;
            this.animTime = 0;
            this.scaleX = 1;
            this.scaleY = 1;
            this.standingPlatform = null;
        }

        reset(x, y) {
            this.x = x;
            this.y = y;
            this.vx = 0;
            this.vy = 0;
            this.facing = 1;
            this.grounded = false;
            this.coyoteTimer = 0;
            this.jumpBufferTimer = 0;
            this.walkCycle = 0;
            this.invulnTimer = 0;
            this.scaleX = 1;
            this.scaleY = 1;
            this.standingPlatform = null;
        }

        updatePhysics(dt, moveDir, jumpPressed, platforms, worldWidth, moonlightActive, jumpHeld = true) {
            const cfg = MoonWizard.CONFIG;

            // Carry wizard with moving platform if standing on one
            if (this.grounded && this.standingPlatform) {
                if (this.standingPlatform.dx) this.x += this.standingPlatform.dx;
                if (this.standingPlatform.dy) this.y += this.standingPlatform.dy;
            }

            this.applyHorizontalInput(dt, moveDir);

            // Coyote time & jump buffer
            if (this.grounded) {
                this.coyoteTimer = cfg.COYOTE_TIME;
            } else {
                this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
            }

            if (jumpPressed) {
                this.jumpBufferTimer = cfg.JUMP_BUFFER;
            } else {
                this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
            }

            let jumped = false;
            if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
                this.vy = cfg.JUMP_FORCE;
                this.grounded = false;
                this.coyoteTimer = 0;
                this.jumpBufferTimer = 0;
                this.scaleX = 0.85;
                this.scaleY = 1.18;
                jumped = true;
            }

            // Variable jump height: cut upward velocity if jump key is released early
            if (!jumpHeld && this.vy < -160) {
                this.vy = Math.max(-160, this.vy * Math.pow(0.08, dt));
            }

            // Gravity
            this.vy = Math.min(cfg.MAX_FALL_SPEED, this.vy + cfg.GRAVITY * dt);

            // Horizontal move & collision
            this.x += this.vx * dt;
            if (this.x < 0) {
                this.x = 0;
                this.vx = 0;
            } else if (this.x + this.w > worldWidth) {
                this.x = worldWidth - this.w;
                this.vx = 0;
            }

            for (const p of platforms) {
                if (!p.isSolid(moonlightActive)) continue;
                if (MoonWizard.UTILS.aabbIntersects(this, p)) {
                    if (this.vx > 0) {
                        this.x = p.x - this.w;
                        this.vx = 0;
                    } else if (this.vx < 0) {
                        this.x = p.x + p.w;
                        this.vx = 0;
                    }
                }
            }

            // Vertical move & collision
            const wasGrounded = this.grounded;
            this.grounded = false;
            this.standingPlatform = null;
            this.y += this.vy * dt;

            for (const p of platforms) {
                if (!p.isSolid(moonlightActive)) continue;
                if (MoonWizard.UTILS.aabbIntersects(this, p)) {
                    if (this.vy > 0) {
                        this.y = p.y - this.h;
                        this.vy = 0;
                        this.grounded = true;
                        this.standingPlatform = p;
                        if (p.triggerStep) p.triggerStep();
                    } else if (this.vy < 0) {
                        this.y = p.y + p.h;
                        this.vy = 0;
                    }
                }
            }

            const landed = !wasGrounded && this.grounded;
            if (landed) {
                this.scaleX = 1.18;
                this.scaleY = 0.84;
            }
            this.scaleX = MoonWizard.UTILS.lerp(this.scaleX, 1, Math.min(1, dt * 14));
            this.scaleY = MoonWizard.UTILS.lerp(this.scaleY, 1, Math.min(1, dt * 14));
            this.updateAnimation(dt, moonlightActive);
            return { jumped, landed };
        }

        updateAnimation(dt, moonlightActive) {
            this.animTime += dt;
            if (this.invulnTimer > 0) {
                this.invulnTimer = Math.max(0, this.invulnTimer - dt);
            }
            if (Math.abs(this.vx) > 15 && this.grounded) {
                this.walkCycle += dt * 11;
            } else {
                this.walkCycle = 0;
            }
            const targetGlow = moonlightActive ? 1 : 0;
            this.castGlow = MoonWizard.UTILS.lerp(this.castGlow, targetGlow, Math.min(1, dt * 10));
        }

        applyHorizontalInput(dt, moveDir) {
            const cfg = MoonWizard.CONFIG;
            if (moveDir !== 0) {
                this.facing = moveDir;
                this.vx += moveDir * cfg.PLAYER_ACCEL * dt;
                this.vx = MoonWizard.UTILS.clamp(this.vx, -cfg.PLAYER_SPEED, cfg.PLAYER_SPEED);
            } else {
                const decel = cfg.PLAYER_FRICTION * dt;
                if (Math.abs(this.vx) <= decel) {
                    this.vx = 0;
                } else {
                    this.vx -= Math.sign(this.vx) * decel;
                }
            }
        }

        render(ctx, cameraX, moonlightActive) {
            // Invulnerability blink
            if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 16) % 2 === 0) {
                return;
            }

            const cx = this.x - cameraX + this.w * 0.5;
            const bottomY = this.y + this.h;
            const hover = this.grounded ? Math.abs(Math.sin(this.walkCycle)) * -2.2 : -1.5;
            const lean = MoonWizard.UTILS.clamp(this.vx / 285, -1, 1) * 0.1;

            ctx.save();
            ctx.translate(cx, bottomY + hover);
            ctx.scale(this.facing * this.scaleX, this.scaleY);
            ctx.rotate(lean);

            // Soft moonlight aura around wizard when active
            if (this.castGlow > 0.05) {
                const aura = ctx.createRadialGradient(0, -24, 6, 0, -24, 46);
                aura.addColorStop(0, `rgba(109, 230, 255, ${0.32 * this.castGlow})`);
                aura.addColorStop(0.6, `rgba(157, 108, 255, ${0.16 * this.castGlow})`);
                aura.addColorStop(1, 'rgba(109, 230, 255, 0)');
                ctx.fillStyle = aura;
                ctx.beginPath();
                ctx.arc(0, -24, 46, 0, Math.PI * 2);
                ctx.fill();
            }

            // Boots (walk cycle)
            const stride = this.grounded ? Math.sin(this.walkCycle) * 5 : 3;
            ctx.fillStyle = '#1b1438';
            ctx.beginPath();
            ctx.roundRect(-8 + stride, -7, 8, 7, 3);
            ctx.roundRect(1 - stride, -7, 8, 7, 3);
            ctx.fill();

            // Flowing cloak / robe
            const capeFlare = Math.min(10, Math.abs(this.vx) * 0.03) + Math.sin(this.animTime * 4) * 1.5;
            ctx.fillStyle = '#3b287c';
            ctx.beginPath();
            ctx.moveTo(-9 - capeFlare, -4);
            ctx.quadraticCurveTo(-13 - capeFlare * 0.5, -22, -7, -33);
            ctx.lineTo(8, -33);
            ctx.quadraticCurveTo(13, -18, 10, -4);
            ctx.closePath();
            ctx.fill();

            // Inner tunic & gold arcane trim
            ctx.fillStyle = '#5338a8';
            ctx.beginPath();
            ctx.moveTo(-7, -5);
            ctx.lineTo(-5, -31);
            ctx.lineTo(6, -31);
            ctx.lineTo(8, -5);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = '#ffd86b';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(-7, -6);
            ctx.lineTo(8, -6);
            ctx.stroke();

            // Wizard Scarf / Collar
            ctx.fillStyle = '#6de6ff';
            ctx.beginPath();
            ctx.roundRect(-8, -34, 17, 5, 2.5);
            ctx.fill();

            // Head / Face (shadowed mystique with glowing arcane eyes)
            ctx.fillStyle = '#140f2c';
            ctx.beginPath();
            ctx.arc(1, -38, 8.5, 0, Math.PI * 2);
            ctx.fill();

            // Glowing eyes
            ctx.fillStyle = moonlightActive ? '#7cf2ff' : '#ffd86b';
            ctx.shadowColor = moonlightActive ? '#6de6ff' : '#ffd86b';
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.arc(4.5, -38.5, 1.8, 0, Math.PI * 2);
            ctx.arc(0.2, -38.5, 1.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;

            // Pointed Starry Wizard Hat
            ctx.fillStyle = '#2d1e63';
            ctx.beginPath();
            ctx.ellipse(1, -43, 15, 3.8, -0.06, 0, Math.PI * 2);
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(-9, -43);
            ctx.quadraticCurveTo(-5, -57, -12, -62);
            ctx.quadraticCurveTo(2, -59, 9, -43);
            ctx.closePath();
            ctx.fill();

            // Hat gold ribbon + crescent
            ctx.strokeStyle = '#ffd86b';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-8, -44);
            ctx.lineTo(8, -44);
            ctx.stroke();

            ctx.fillStyle = '#ffd86b';
            ctx.beginPath();
            ctx.arc(1, -50, 2.4, 0, Math.PI * 2);
            ctx.fill();

            // Moon Staff (held forward)
            const staffBob = this.grounded ? Math.sin(this.walkCycle) * 1.5 : -2;
            ctx.save();
            ctx.translate(11, -18 + staffBob);
            ctx.rotate(0.14);

            // Staff shaft
            ctx.strokeStyle = '#8b634b';
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(0, 14);
            ctx.lineTo(0, -24);
            ctx.stroke();

            // Crescent cradle at top of staff
            ctx.strokeStyle = '#ffd86b';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(0, -28, 6, 0.35 * Math.PI, 1.65 * Math.PI);
            ctx.stroke();

            // Glowing Moon Crystal Orb
            const orbRadius = moonlightActive ? 5.2 + Math.sin(this.animTime * 8) * 0.7 : 3.8;
            ctx.fillStyle = moonlightActive ? '#9df5ff' : '#cbb8ff';
            ctx.shadowColor = moonlightActive ? '#6de6ff' : '#9d6cff';
            ctx.shadowBlur = moonlightActive ? 18 : 7;
            ctx.beginPath();
            ctx.arc(1, -28, orbRadius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            ctx.restore();
        }
    }

    MoonWizard.Wizard = Wizard;
})(window);
