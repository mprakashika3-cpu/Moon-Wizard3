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
            this.saveData = this.loadSaveData();
            this.transitionAlpha = 0;
            this.victoryBurstTimer = 0;
            this.shakeTimer = 0;
            this.background = MoonWizard.BackgroundRenderer
                ? new MoonWizard.BackgroundRenderer(this.width, this.height)
                : null;
            this.input = MoonWizard.InputManager ? new MoonWizard.InputManager() : null;
            this.particles = MoonWizard.ParticleSystem ? new MoonWizard.ParticleSystem() : null;
            this.moonlight = MoonWizard.MoonlightSystem ? new MoonWizard.MoonlightSystem() : null;
            this.eclipse = null;
            this.wizard = MoonWizard.Wizard ? new MoonWizard.Wizard(100, 500) : null;
            this.platforms = [];
            this.crystals = [];
            this.blockers = [];
            this.hazards = [];
            this.checkpoints = [];
            this.moonOrbs = [];
            this.guardian = null;
            this.activeRespawn = null;
            this.portal = null;
            this.crystalsCollected = 0;
            this.crystalStreak = 0;
            this.crystalComboTimer = 0;
            this.lives = MoonWizard.CONFIG.MAX_LIVES;
            this.levelScore = 0;
            this.totalRunScore = 0;
            this.levelTimer = 0;
            this.currentLevel = null;
            this.cameraX = 0;
            this.ui = MoonWizard.UIManager ? new MoonWizard.UIManager(this) : null;
        }

        loadSaveData() {
            const fallback = {
                unlockedLevel: 1,
                bestTotalScore: 0,
                levelScores: {},
                levelStars: {},
                levelBestTimes: {},
                settings: { volume: 1, showTutorials: true }
            };
            try {
                const raw = global.localStorage.getItem(MoonWizard.CONFIG.STORAGE_KEY);
                if (!raw) return fallback;
                const parsed = JSON.parse(raw);
                const settings = parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {};
                const loaded = {
                    unlockedLevel: MoonWizard.UTILS.clamp(Number(parsed.unlockedLevel) || 1, 1, 6),
                    bestTotalScore: Number(parsed.bestTotalScore) || 0,
                    levelScores: parsed.levelScores && typeof parsed.levelScores === 'object' ? parsed.levelScores : {},
                    levelStars: parsed.levelStars && typeof parsed.levelStars === 'object' ? parsed.levelStars : {},
                    levelBestTimes: parsed.levelBestTimes && typeof parsed.levelBestTimes === 'object' ? parsed.levelBestTimes : {},
                    settings: {
                        volume: settings.volume !== undefined ? MoonWizard.UTILS.clamp(Number(settings.volume), 0, 1) : 1,
                        showTutorials: settings.showTutorials !== undefined ? Boolean(settings.showTutorials) : true
                    }
                };
                if (MoonWizard.audio) MoonWizard.audio.setVolume(loaded.settings.volume);
                return loaded;
            } catch (_) {
                return fallback;
            }
        }

        resetProgress() {
            this.saveData = {
                unlockedLevel: 1,
                bestTotalScore: 0,
                levelScores: {},
                levelStars: {},
                levelBestTimes: {},
                settings: this.saveData.settings || { volume: 1, showTutorials: true }
            };
            this.persistSaveData();
        }

        persistSaveData() {
            try {
                global.localStorage.setItem(MoonWizard.CONFIG.STORAGE_KEY, JSON.stringify(this.saveData));
            } catch (_) {
                // Ignore storage errors in restricted browsing modes
            }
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
            this.totalRunScore = 0;
            this.startLevel(1);
        }

        startLevel(levelId) {
            const levels = MoonWizard.LEVELS || [];
            const levelData = levels.find((l) => l.id === levelId) || levels[0];
            if (!levelData) return;

            this.currentLevel = levelData;
            this.currentLevelId = levelData.id;
            this.platforms = levelData.platforms.map((cfg) => new MoonWizard.Platform(cfg));
            this.crystals = (levelData.crystals || []).map((cfg) => new MoonWizard.Crystal(cfg));
            this.crystalsCollected = 0;
            this.crystalStreak = 0;
            this.crystalComboTimer = 0;
            this.lives = MoonWizard.CONFIG.MAX_LIVES;
            this.levelScore = 0;
            this.levelTimer = 0;
            this.blockers = (levelData.blockers || []).map((cfg) => new MoonWizard.MovingBlocker(cfg));
            this.hazards = (levelData.hazards || []).map((cfg) => new MoonWizard.Hazard(cfg));
            this.checkpoints = (levelData.checkpoints || []).map((cfg) => new MoonWizard.Checkpoint(cfg));
            this.moonOrbs = (levelData.moonOrbs || []).map((cfg) => new MoonWizard.MoonOrb(cfg));
            this.guardian =
                levelData.guardian && MoonWizard.LunarGuardian
                    ? new MoonWizard.LunarGuardian(levelData.guardian)
                    : null;
            this.activeRespawn = { x: levelData.spawn.x, y: levelData.spawn.y };
            this.portal = new MoonWizard.Portal(levelData.portal.x, levelData.portal.y);
            if (this.moonlight) {
                this.moonlight.configure(levelData);
            }
            this.eclipse = MoonWizard.EclipseCycle ? new MoonWizard.EclipseCycle(levelData.eclipse) : null;
            if (this.wizard) {
                this.wizard.reset(levelData.spawn.x, levelData.spawn.y);
            }
            if (this.particles) {
                this.particles.clear();
            }
            this.cameraX = 0;
            this.transitionAlpha = 1;
            this.state = 'PLAYING';
            if (this.ui) {
                this.ui.clearOverlay();
                this.ui.showHUD(true);
                if (this.ui.hudLevel) this.ui.hudLevel.textContent = `${levelData.id} / 6`;
                if (this.ui.hudLevelName) this.ui.hudLevelName.textContent = levelData.name;
                this.ui.updateMoonlightHUD(this.moonlight);
                this.ui.updateStatsHUD({
                    lives: this.lives,
                    maxLives: MoonWizard.CONFIG.MAX_LIVES,
                    score: this.totalRunScore + this.levelScore,
                    crystals: this.crystalsCollected,
                    totalCrystals: this.crystals.length,
                    elapsed: this.levelTimer
                });
                if (this.ui.hudEclipseBanner) this.ui.hudEclipseBanner.classList.add('hidden');
            }
        }

        restartLevel() {
            if (this.currentLevelId) {
                this.startLevel(this.currentLevelId);
            }
        }

        togglePause() {
            if (this.state === 'PLAYING') {
                this.state = 'PAUSED';
                if (this.input) this.input.clearAll();
                if (this.ui) {
                    this.ui.showPauseMenu(this.currentLevel, {
                        elapsed: this.levelTimer,
                        score: this.totalRunScore + this.levelScore,
                        crystals: this.crystalsCollected,
                        totalCrystals: this.crystals.length
                    });
                }
            } else if (this.state === 'PAUSED') {
                this.state = 'PLAYING';
                if (this.ui) this.ui.clearOverlay();
            }
        }

        respawnPlayer() {
            if (!this.currentLevel || !this.wizard) return;
            this.lives = Math.max(0, this.lives - 1);
            this.shakeTimer = 0.28;
            if (this.lives <= 0) {
                if (MoonWizard.audio) MoonWizard.audio.playGameOver();
                this.state = 'GAME_OVER';
                if (this.input) this.input.clearAll();
                if (this.ui) {
                    this.ui.updateStatsHUD({
                        lives: 0,
                        maxLives: MoonWizard.CONFIG.MAX_LIVES,
                        score: this.totalRunScore + this.levelScore,
                        crystals: this.crystalsCollected,
                        totalCrystals: this.crystals.length,
                        elapsed: this.levelTimer
                    });
                    this.ui.showGameOver(this.currentLevel, {
                        elapsed: this.levelTimer,
                        crystals: this.crystalsCollected,
                        totalCrystals: this.crystals.length,
                        score: this.totalRunScore + this.levelScore
                    });
                }
                return;
            }
            if (MoonWizard.audio) MoonWizard.audio.playHurt();
            const spawn = this.activeRespawn || this.currentLevel.spawn;
            this.wizard.reset(spawn.x, spawn.y);
            this.wizard.invulnTimer = 1.4;
            for (const p of this.platforms) {
                if (p.type === 'disappearing') {
                    p.state = 'intact';
                    p.timer = 0;
                }
            }
            if (this.moonlight) {
                this.moonlight.deactivate();
                this.moonlight.restoreFull();
            }
            if (this.particles) {
                this.particles.emitText(spawn.x + 15, spawn.y - 12, `${this.lives} ${this.lives === 1 ? 'LIFE' : 'LIVES'} LEFT`, '#ff6c96');
            }
            this.cameraX = MoonWizard.UTILS.clamp(
                spawn.x - this.width * 0.35,
                0,
                Math.max(0, this.currentLevel.worldWidth - this.width)
            );
        }

        completeCurrentLevel() {
            if (!this.currentLevel) return;
            const timeBonus = Math.max(0, Math.round(300 - this.levelTimer * 3));
            const lifeBonus = this.lives * 100;
            const perfectCrystals = this.crystals.length > 0 && this.crystalsCollected === this.crystals.length;
            const crystalBonus = perfectCrystals ? MoonWizard.CONFIG.PERFECT_CRYSTAL_BONUS : 0;
            const levelTotal = this.levelScore + MoonWizard.CONFIG.LEVEL_CLEAR_BONUS + timeBonus + lifeBonus + crystalBonus;
            this.totalRunScore += levelTotal;

            const prevBest = this.saveData.levelScores[this.currentLevel.id] || 0;
            if (levelTotal > prevBest) {
                this.saveData.levelScores[this.currentLevel.id] = levelTotal;
            }
            let stars = 1;
            if (this.lives >= 2) stars += 1;
            if ((this.crystals.length === 0 && this.levelTimer <= 45) || perfectCrystals) stars += 1;
            const prevStars = this.saveData.levelStars[this.currentLevel.id] || 0;
            if (stars > prevStars) {
                this.saveData.levelStars[this.currentLevel.id] = stars;
            }
            const prevTime = this.saveData.levelBestTimes[this.currentLevel.id];
            if (prevTime === undefined || this.levelTimer < prevTime) {
                this.saveData.levelBestTimes[this.currentLevel.id] = Math.round(this.levelTimer);
            }
            if (this.currentLevel.id < 6 && this.saveData.unlockedLevel < this.currentLevel.id + 1) {
                this.saveData.unlockedLevel = this.currentLevel.id + 1;
            }
            if (this.totalRunScore > this.saveData.bestTotalScore) {
                this.saveData.bestTotalScore = this.totalRunScore;
            }
            this.persistSaveData();
            if (this.input) this.input.clearAll();

            const summary = {
                elapsed: this.levelTimer,
                crystals: this.crystalsCollected,
                totalCrystals: this.crystals.length,
                perfectCrystals,
                stars,
                levelTotal,
                totalRunScore: this.totalRunScore
            };

            if (this.currentLevel.id >= 6) {
                this.state = 'VICTORY';
                this.victoryBurstTimer = 0;
                if (MoonWizard.audio) MoonWizard.audio.playVictory();
                if (this.ui) this.ui.showFinalVictory(summary);
            } else {
                this.state = 'LEVEL_COMPLETE';
                if (MoonWizard.audio) MoonWizard.audio.playLevelComplete();
                if (this.ui) this.ui.showLevelComplete(this.currentLevel, summary);
            }
        }

        returnToMenu() {
            this.state = 'MENU';
            if (this.input) this.input.clearAll();
            if (this.ui) {
                if (this.ui.hudTutorial) this.ui.hudTutorial.classList.add('hidden');
                if (this.ui.hudEclipseBanner) this.ui.hudEclipseBanner.classList.add('hidden');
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
            if (this.transitionAlpha > 0) {
                this.transitionAlpha = Math.max(0, this.transitionAlpha - dt * 2.2);
            }
            if (this.shakeTimer > 0) {
                this.shakeTimer = Math.max(0, this.shakeTimer - dt);
            }
            if (this.background) {
                this.background.update(dt);
            }

            if (this.state === 'VICTORY' && this.particles) {
                this.victoryBurstTimer -= dt;
                if (this.victoryBurstTimer <= 0) {
                    this.victoryBurstTimer = 0.45;
                    const fx = this.cameraX + 140 + Math.random() * (this.width - 280);
                    const fy = 110 + Math.random() * 240;
                    const palette = ['#6de6ff', '#ffd86b', '#c6a6ff', '#ff80b5'];
                    const color = palette[Math.floor(Math.random() * palette.length)];
                    this.particles.emitBurst(fx, fy, color, 26, 200, 1.0);
                }
                this.particles.update(dt);
            }

            if (this.input) {
                if (this.input.wasPausePressed() && (this.state === 'PLAYING' || this.state === 'PAUSED')) {
                    this.togglePause();
                }
                if (this.input.wasRestartPressed() && (this.state === 'PLAYING' || this.state === 'PAUSED' || this.state === 'GAME_OVER')) {
                    this.restartLevel();
                    this.input.endFrame();
                    return;
                }
            }

            if (this.wizard && this.state === 'PLAYING' && this.input && this.currentLevel) {
                this.levelTimer += dt;
                if (this.input.wasMoonlightPressed() && this.moonlight) {
                    const prev = this.moonlight.active;
                    const toggled = this.moonlight.toggle();
                    if (toggled && MoonWizard.audio) {
                        MoonWizard.audio.playMoonlight(this.moonlight.active);
                    }
                    if (toggled && !prev && this.moonlight.active && this.particles) {
                        for (const p of this.platforms) {
                            if (p.type === 'hidden') this.particles.emitPlatformReveal(p);
                        }
                    }
                }
                if (this.eclipse) {
                    this.eclipse.update(dt);
                }
                const eclipseFactor = this.eclipse ? this.eclipse.factor : 0;
                if (this.moonlight) {
                    this.moonlight.update(dt, eclipseFactor);
                }
                if (this.ui && this.ui.hudEclipseBanner && this.ui.hudEclipseText) {
                    const banner = this.eclipse ? this.eclipse.getBannerText() : '';
                    if (banner) {
                        this.ui.hudEclipseBanner.classList.remove('hidden');
                        this.ui.hudEclipseText.textContent = banner;
                    } else {
                        this.ui.hudEclipseBanner.classList.add('hidden');
                    }
                }
                const moonOn = this.moonlight ? this.moonlight.active : false;
                for (const p of this.platforms) {
                    p.update(dt, moonOn);
                }
                for (const b of this.blockers) {
                    b.update(dt);
                }
                for (const orb of this.moonOrbs) {
                    orb.update(dt);
                }
                const moveDir = this.input.getMoveDirection();
                const jumpPressed = this.input.wasJumpPressed();
                const jumpHeld = this.input.isJumpHeld ? this.input.isJumpHeld() : true;
                const events = this.wizard.updatePhysics(
                    dt,
                    moveDir,
                    jumpPressed,
                    this.platforms,
                    this.currentLevel.worldWidth,
                    moonOn,
                    jumpHeld
                );

                // Blocker & hazard collision check
                let hitHazard = false;
                if (this.wizard.invulnTimer <= 0) {
                    for (const b of this.blockers) {
                        if (MoonWizard.UTILS.aabbIntersects(this.wizard, b.getHitbox())) {
                            hitHazard = true;
                            break;
                        }
                    }
                    if (!hitHazard) {
                        for (const h of this.hazards) {
                            if (MoonWizard.UTILS.aabbIntersects(this.wizard, h.getHitbox())) {
                                hitHazard = true;
                                break;
                            }
                        }
                    }
                }
                if (hitHazard || this.wizard.y > this.height + 60) {
                    this.respawnPlayer();
                }

                // Collect magical crystals
                if (this.crystalComboTimer > 0) {
                    this.crystalComboTimer = Math.max(0, this.crystalComboTimer - dt);
                    if (this.crystalComboTimer === 0) {
                        this.crystalStreak = 0;
                    }
                }
                for (const c of this.crystals) {
                    if (c.checkCollect(this.wizard)) {
                        this.crystalsCollected += 1;
                        this.crystalStreak = this.crystalComboTimer > 0 ? Math.min(3, this.crystalStreak + 1) : 1;
                        this.crystalComboTimer = MoonWizard.CONFIG.CRYSTAL_COMBO_WINDOW;
                        const gained = MoonWizard.CONFIG.CRYSTAL_SCORE * this.crystalStreak;
                        this.levelScore += gained;
                        if (MoonWizard.audio) MoonWizard.audio.playCrystal();
                        if (this.moonlight) this.moonlight.restore(25);
                        if (this.particles) {
                            this.particles.emitBurst(c.x, c.y, '#ffd86b', 16, 150, 0.55);
                            const label = this.crystalStreak > 1 ? `STREAK x${this.crystalStreak} +${gained}` : `+${gained}`;
                            this.particles.emitText(c.x, c.y - 14, label, '#ffd86b');
                        }
                    }
                }

                // Collect Moon Orbs (restore lunar energy)
                for (const orb of this.moonOrbs) {
                    if (orb.checkCollect(this.wizard)) {
                        if (MoonWizard.audio) MoonWizard.audio.playOrb();
                        if (this.moonlight) this.moonlight.restore(45);
                        if (this.particles) {
                            this.particles.emitBurst(orb.x, orb.y, '#6de6ff', 14, 140, 0.5);
                            this.particles.emitText(orb.x, orb.y - 12, '+ENERGY', '#6de6ff');
                        }
                    }
                }

                // Checkpoints
                for (const cp of this.checkpoints) {
                    if (cp.checkActivate(this.wizard)) {
                        this.activeRespawn = { x: cp.x, y: cp.y + cp.h - this.wizard.h };
                        this.levelScore += 100;
                        if (MoonWizard.audio) MoonWizard.audio.playCheckpoint();
                        if (this.moonlight) this.moonlight.restoreFull();
                        if (this.particles) {
                            this.particles.emitBurst(cp.x + cp.w * 0.5, cp.y + 16, '#6de6ff', 20, 160, 0.65);
                            this.particles.emitText(cp.x + cp.w * 0.5, cp.y - 12, 'CHECKPOINT +100', '#6de6ff');
                        }
                    }
                }

                // Lunar Guardian (Level 6)
                if (this.guardian) {
                    const gEvents = this.guardian.update(dt, this.wizard, this.elapsed);
                    if (gEvents.firedBolt && MoonWizard.audio) {
                        MoonWizard.audio.playGuardianFire();
                    }
                    if (gEvents.sealBroken) {
                        this.levelScore += 250;
                        if (MoonWizard.audio) MoonWizard.audio.playCrystal();
                        if (this.particles) {
                            this.particles.emitBurst(this.wizard.x + this.wizard.w * 0.5, this.wizard.y, '#ffd86b', 22, 180, 0.7);
                            this.particles.emitText(this.wizard.x + 15, this.wizard.y - 16, 'SEAL SHATTERED +250', '#ffd86b');
                        }
                    }
                    if (gEvents.guardianDefeated && this.particles) {
                        this.levelScore += 400;
                        if (MoonWizard.audio) MoonWizard.audio.playCheckpoint();
                        this.particles.emitBurst(this.guardian.x, this.guardian.y, '#6de6ff', 42, 240, 1.0);
                        this.particles.emitText(this.guardian.x, this.guardian.y - 25, 'GUARDIAN DEFEATED!', '#6de6ff');
                    }
                    if (gEvents.hitPlayer) {
                        this.respawnPlayer();
                    }
                }

                // Smooth camera follow
                const targetCam = MoonWizard.UTILS.clamp(
                    this.wizard.x + this.wizard.w * 0.5 - this.width * 0.38,
                    0,
                    Math.max(0, this.currentLevel.worldWidth - this.width)
                );
                this.cameraX = MoonWizard.UTILS.lerp(this.cameraX, targetCam, Math.min(1, dt * 8));

                // Tutorial banner update
                if (this.ui && this.ui.hudTutorial && this.ui.hudTutorialText) {
                    const showTuts = !this.saveData.settings || this.saveData.settings.showTutorials !== false;
                    const tut = showTuts
                        ? (this.currentLevel.tutorials || []).find(
                              (t) => this.wizard.x >= t.minX && this.wizard.x <= t.maxX
                          )
                        : null;
                    if (tut) {
                        this.ui.hudTutorial.classList.remove('hidden');
                        this.ui.hudTutorialText.textContent = tut.text;
                    } else {
                        this.ui.hudTutorial.classList.add('hidden');
                    }
                }

                // Check portal reach (unlocked unless guardian still holds seals)
                const portalOpen = !this.guardian || this.guardian.defeated;
                if (portalOpen && this.portal && MoonWizard.UTILS.aabbIntersects(this.wizard, this.portal)) {
                    this.completeCurrentLevel();
                }

                if (this.particles) {
                    if (events && events.jumped && MoonWizard.audio) {
                        MoonWizard.audio.playJump();
                    }
                    if (events && (events.jumped || events.landed)) {
                        this.particles.emitStepDust(this.wizard.x + this.wizard.w * 0.5, this.wizard.y + this.wizard.h);
                    }
                    if (moonOn && (Math.abs(this.wizard.vx) > 40 || !this.wizard.grounded) && Math.random() < 0.45) {
                        const staffX = this.wizard.x + this.wizard.w * 0.5 + this.wizard.facing * 14;
                        const staffY = this.wizard.y + 6;
                        this.particles.emitStaffSparkle(staffX, staffY);
                    }
                    if (this.wizard.grounded && Math.abs(this.wizard.vx) > 180 && Math.random() < 0.22) {
                        this.particles.emitStepDust(this.wizard.x + this.wizard.w * 0.5, this.wizard.y + this.wizard.h);
                    }
                    this.particles.update(dt);
                }
                if (this.ui) {
                    this.ui.updateMoonlightHUD(this.moonlight);
                    this.ui.updateStatsHUD({
                        lives: this.lives,
                        maxLives: MoonWizard.CONFIG.MAX_LIVES,
                        score: this.totalRunScore + this.levelScore,
                        crystals: this.crystalsCollected,
                        totalCrystals: this.crystals.length,
                        elapsed: this.levelTimer
                    });
                }
            }
            if (this.input) {
                this.input.endFrame();
            }
        }

        render() {
            const ctx = this.ctx;
            const shakeX = this.shakeTimer > 0 ? (Math.random() - 0.5) * 10 : 0;
            const shakeY = this.shakeTimer > 0 ? (Math.random() - 0.5) * 10 : 0;
            ctx.save();
            ctx.translate(shakeX, shakeY);
            const moonOn = this.state === 'PLAYING' && this.moonlight ? this.moonlight.active : Math.sin(this.elapsed) > 0;
            const theme = (this.currentLevel && this.currentLevel.theme) || 'forest';
            const eclipseFactor = this.state === 'PLAYING' && this.eclipse ? this.eclipse.factor : 0;
            if (this.background) {
                this.background.render(ctx, this.cameraX, {
                    theme,
                    moonlightActive: moonOn,
                    eclipseFactor
                });
            }
            if (this.state === 'PLAYING' || this.state === 'PAUSED' || this.state === 'LEVEL_COMPLETE' || this.state === 'GAME_OVER' || this.state === 'VICTORY') {
                if (this.moonlight) {
                    this.moonlight.renderWave(ctx, this.wizard, this.cameraX);
                }
                for (const p of this.platforms) {
                    p.render(ctx, this.cameraX, moonOn, this.elapsed);
                }
                for (const h of this.hazards) {
                    h.render(ctx, this.cameraX, this.elapsed);
                }
                for (const cp of this.checkpoints) {
                    cp.render(ctx, this.cameraX, this.elapsed);
                }
                for (const orb of this.moonOrbs) {
                    orb.render(ctx, this.cameraX, this.elapsed);
                }
                for (const c of this.crystals) {
                    c.render(ctx, this.cameraX, this.elapsed);
                }
                for (const b of this.blockers) {
                    b.render(ctx, this.cameraX, this.elapsed);
                }
                if (this.guardian) {
                    this.guardian.render(ctx, this.cameraX, this.elapsed, this.portal);
                }
                if (this.portal) {
                    this.portal.render(ctx, this.cameraX, this.elapsed);
                }
                if (this.particles) {
                    this.particles.render(ctx, this.cameraX);
                }
                if (this.wizard && this.state !== 'GAME_OVER') {
                    this.wizard.render(ctx, this.cameraX, moonOn);
                }
            }

            if (this.transitionAlpha > 0) {
                ctx.save();
                ctx.fillStyle = `rgba(6, 5, 20, ${this.transitionAlpha})`;
                ctx.fillRect(0, 0, this.width, this.height);
                ctx.restore();
            }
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
