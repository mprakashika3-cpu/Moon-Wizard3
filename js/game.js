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
        }

        render() {
            const ctx = this.ctx;
            const grad = ctx.createLinearGradient(0, 0, 0, this.height);
            grad.addColorStop(0, MoonWizard.PALETTE.skyTop);
            grad.addColorStop(0.55, MoonWizard.PALETTE.skyMid);
            grad.addColorStop(1, MoonWizard.PALETTE.skyBottom);
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, this.width, this.height);

            // Crescent moon placeholder check before dedicated background module
            ctx.save();
            ctx.fillStyle = MoonWizard.PALETTE.moonCore;
            ctx.shadowColor = MoonWizard.PALETTE.moonGlow;
            ctx.shadowBlur = 32;
            ctx.beginPath();
            ctx.arc(980, 130, 48, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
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
