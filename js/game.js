/**
 * Moon Wizard - Core Game Loop & Canvas Bootstrap
 */
(function (global) {
    'use strict';

    const MoonWizard = (global.MoonWizard = global.MoonWizard || {});

    class Game {
        constructor(canvas) {
            this.canvas = canvas;
            this.ctx = canvas.getContext('2d');
            this.width = MoonWizard.CONFIG.CANVAS_WIDTH;
            this.height = MoonWizard.CONFIG.CANVAS_HEIGHT;
            this.lastTimestamp = 0;
            this.elapsed = 0;
            this.running = false;
            this.state = 'MENU';
            this.saveData = { unlockedLevel: 1, bestTotalScore: 0, levelScores: {} };
            this.background = MoonWizard.BackgroundRenderer
                ? new MoonWizard.BackgroundRenderer(this.width, this.height)
                : null;
            this.input = MoonWizard.InputManager ? new MoonWizard.InputManager() : null;
            this.particles = MoonWizard.ParticleSystem ? new MoonWizard.ParticleSystem() : null;
            this.moonlight = MoonWizard.MoonlightSystem ? new MoonWizard.MoonlightSystem() : null;
            this.wizard = MoonWizard.Wizard ? new MoonWizard.Wizard(100, 500) : null;
            this.platforms = MoonWizard.Platform
                ? [
                      new MoonWizard.Platform({ x: 0, y: 600, w: 380, h: 75, type: 'solid' }),
                      new MoonWizard.Platform({ x: 430, y: 540, w: 150, h: 22, type: 'hidden' }),
                      new MoonWizard.Platform({ x: 640, y: 470, w: 160, h: 22, type: 'hidden' }),
                      new MoonWizard.Platform({ x: 860, y: 540, w: 340, h: 135, type: 'solid' })
                  ]
                : [];
            this.ui = MoonWizard.UIManager ? new MoonWizard.UIManager(this) : null;
        }

        start() {
            this.running = true;
            if (this.ui) {
                this.ui.showMainMenu(this.saveData);
            }
            this.lastTimestamp = performance.now();
            requestAnimationFrame((ts) => this.loop(ts));
        }

        startNewRun() {
            this.startLevel(1);
        }

        startLevel(levelId) {
            this.currentLevelId = levelId;
            this.state = 'PLAYING';
            if (this.ui) {
                this.ui.clearOverlay();
                this.ui.showHUD(true);
            }
        }

        returnToMenu() {
            this.state = 'MENU';
            if (this.ui) {
                this.ui.showMainMenu(this.saveData);
            }
        }

        loop(timestamp) {
            if (!this.running) return;
            const rawDt = (timestamp - this.lastTimestamp) / 1000;
            this.lastTimestamp = timestamp;
            const dt = Math.min(rawDt, 0.05);

            this.update(dt);
            this.render();

            requestAnimationFrame((ts) => this.loop(ts));
        }

        update(dt) {
            this.elapsed += dt;
            if (this.background) {
                this.background.update(dt);
            }
            if (this.wizard && this.state === 'PLAYING' && this.input) {
                if (this.input.wasMoonlightPressed() && this.moonlight) {
                    const prev = this.moonlight.active;
                    const toggled = this.moonlight.toggle();
                    if (toggled && !prev && this.moonlight.active && this.particles) {
                        for (const p of this.platforms) {
                            if (p.type === 'hidden') this.particles.emitPlatformReveal(p);
                        }
                    }
                }
                if (this.moonlight) {
                    this.moonlight.update(dt, 0);
                }
                const moonOn = this.moonlight ? this.moonlight.active : false;
                for (const p of this.platforms) {
                    p.update(dt, moonOn);
                }
                const moveDir = this.input.getMoveDirection();
                const jumpPressed = this.input.wasJumpPressed();
                const events = this.wizard.updatePhysics(
                    dt,
                    moveDir,
                    jumpPressed,
                    this.platforms,
                    this.width,
                    moonOn
                );
                if (this.particles) {
                    if (events && (events.jumped || events.landed)) {
                        this.particles.emitStepDust(this.wizard.x + this.wizard.w * 0.5, this.wizard.y + this.wizard.h);
                    }
                    this.particles.update(dt);
                }
                if (this.ui) {
                    this.ui.updateMoonlightHUD(this.moonlight);
                }
            }
            if (this.input) {
                this.input.endFrame();
            }
        }

        render() {
            const ctx = this.ctx;
            const moonOn = this.state === 'PLAYING' && this.moonlight ? this.moonlight.active : Math.sin(this.elapsed) > 0;
            if (this.background) {
                this.background.render(ctx, 0, {
                    theme: 'forest',
                    moonlightActive: moonOn,
                    eclipseFactor: 0
                });
            }
            if (this.state === 'PLAYING') {
                if (this.moonlight) {
                    this.moonlight.renderWave(ctx, this.wizard, 0);
                }
                for (const p of this.platforms) {
                    p.render(ctx, 0, moonOn, this.elapsed);
                }
                if (this.particles) {
                    this.particles.render(ctx, 0);
                }
                if (this.wizard) {
                    this.wizard.render(ctx, 0, moonOn);
                }
            }
        }
    }

    MoonWizard.Game = Game;

    global.addEventListener('DOMContentLoaded', () => {
        const canvas = document.getElementById('game-canvas');
        if (!canvas) return;
        const game = new Game(canvas);
        MoonWizard.instance = game;
        game.start();
    });
})(window);
