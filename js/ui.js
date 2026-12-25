/**
 * Moon Wizard - UI Overlay & Screen Management (Menus, Level Select, Modals, HUD)
 */
(function (global) {
    'use strict';

    const MoonWizard = (global.MoonWizard = global.MoonWizard || {});

    const DEFAULT_LEVEL_PREVIEWS = [
        { id: 1, name: 'Moonlight Awakening', difficulty: 'Easy', desc: 'Awaken lunar magic and reveal hidden forest bridges.' },
        { id: 2, name: 'Shadow Passage', difficulty: 'Easy-Medium', desc: 'Outmaneuver shadow sentinels with timed moonlight.' },
        { id: 3, name: 'Crystal Moon Temple', difficulty: 'Medium', desc: 'Collect arcane crystals across crumbling moonstone.' },
        { id: 4, name: 'Eclipse Challenge', difficulty: 'Medium-Hard', desc: 'Time your leaps between periodic lunar eclipses.' },
        { id: 5, name: 'Shadow Labyrinth', difficulty: 'Hard', desc: 'Plan every drop of lunar energy through the ancient maze.' },
        { id: 6, name: 'Final Lunar Trial', difficulty: 'Very Hard', desc: 'Face the Lunar Guardian and enter the Astral Portal.' }
    ];

    class UIManager {
        constructor(game) {
            this.game = game;
            this.overlayLayer = document.getElementById('overlay-layer');
            this.hud = document.getElementById('hud');
            this.headerMenuBtn = document.getElementById('btn-header-menu');
            this.muteBtn = document.getElementById('btn-mute');
            this.muteIcon = document.getElementById('mute-icon');

            this.hudLevel = document.getElementById('hud-level');
            this.hudLevelName = document.getElementById('hud-level-name');
            this.hudMoonState = document.getElementById('hud-moon-state');
            this.hudEnergyFill = document.getElementById('hud-energy-fill');
            this.hudLives = document.getElementById('hud-lives');
            this.hudCrystals = document.getElementById('hud-crystals');
            this.hudScore = document.getElementById('hud-score');
            this.hudTimer = document.getElementById('hud-timer');
            this.hudTutorial = document.getElementById('hud-tutorial');
            this.hudTutorialText = document.getElementById('hud-tutorial-text');
            this.hudEclipseBanner = document.getElementById('hud-eclipse-banner');
            this.hudEclipseText = document.getElementById('hud-eclipse-text');

            this.bindStaticButtons();
        }

        bindStaticButtons() {
            const pauseBtn = document.getElementById('btn-hud-pause');
            const restartBtn = document.getElementById('btn-hud-restart');
            if (pauseBtn) pauseBtn.addEventListener('click', () => this.game.togglePause && this.game.togglePause());
            if (restartBtn) restartBtn.addEventListener('click', () => this.game.restartLevel && this.game.restartLevel());
            if (this.headerMenuBtn) {
                this.headerMenuBtn.addEventListener('click', () => this.game.returnToMenu && this.game.returnToMenu());
            }
            if (this.muteBtn) {
                this.muteBtn.addEventListener('click', () => {
                    if (MoonWizard.audio) {
                        const muted = MoonWizard.audio.toggleMute();
                        if (this.muteIcon) this.muteIcon.textContent = muted ? '🔇' : '🔊';
                    }
                });
            }
        }

        showHUD(visible) {
            if (!this.hud) return;
            this.hud.classList.toggle('hidden', !visible);
            if (this.headerMenuBtn) this.headerMenuBtn.classList.toggle('hidden', !visible);
        }

        updateMoonlightHUD(moonlight) {
            if (!moonlight) return;
            const pct = Math.round(moonlight.getRatio() * 100);
            if (this.hudEnergyFill) {
                this.hudEnergyFill.style.width = `${pct}%`;
                this.hudEnergyFill.style.opacity = pct < 15 ? '0.6' : '1';
                const isLow = moonlight.mode !== 'unlimited' && pct < 25;
                this.hudEnergyFill.classList.toggle('low-energy', isLow);
            }
            if (this.hudMoonState) {
                if (moonlight.suppressedByEclipse) {
                    this.hudMoonState.textContent = 'ECLIPSED';
                    this.hudMoonState.className = 'moon-badge off';
                } else if (moonlight.active) {
                    this.hudMoonState.textContent = moonlight.mode === 'unlimited' ? 'RADIANT ∞' : 'ACTIVE';
                    this.hudMoonState.className = 'moon-badge on';
                } else {
                    this.hudMoonState.textContent = 'DORMANT';
                    this.hudMoonState.className = 'moon-badge off';
                }
            }
        }

        updateStatsHUD({ lives, maxLives, score, crystals, totalCrystals, elapsed }) {
            if (this.hudLives) {
                const filled = '♥'.repeat(Math.max(0, lives));
                const empty = '♡'.repeat(Math.max(0, (maxLives || 3) - lives));
                this.hudLives.textContent = filled + empty;
            }
            if (this.hudScore) {
                this.hudScore.textContent = String(score);
            }
            if (this.hudCrystals) {
                this.hudCrystals.textContent = `${crystals} / ${totalCrystals}`;
            }
            if (this.hudTimer && elapsed !== undefined) {
                this.hudTimer.textContent = MoonWizard.UTILS.formatTime(elapsed);
            }
        }

        clearOverlay() {
            if (!this.overlayLayer) return;
            this.overlayLayer.innerHTML = '';
            this.overlayLayer.classList.add('hidden');
        }

        renderOverlay(html) {
            if (!this.overlayLayer) return;
            this.overlayLayer.innerHTML = html;
            this.overlayLayer.classList.remove('hidden');
        }

        showMainMenu(saveData) {
            this.showHUD(false);
            const bestScore = (saveData && saveData.bestTotalScore) || 0;
            const unlocked = (saveData && saveData.unlockedLevel) || 1;

            this.renderOverlay(`
                <section class="menu-card main-menu-card" role="dialog" aria-label="Moon Wizard Main Menu">
                    <div class="menu-emblem">☾ ✦ ☽</div>
                    <h2 class="menu-title">MOON WIZARD</h2>
                    <p class="menu-subtitle">Manipulate moonlight to reveal hidden paths through enchanted forests and ancient lunar temples.</p>

                    <div class="menu-stats-strip">
                        <span>Unlocked Trials: <strong>${unlocked} / 6</strong></span>
                        <span>Best Score: <strong>${bestScore}</strong></span>
                    </div>

                    <div class="menu-actions">
                        <button id="btn-start-game" class="btn-primary" type="button">
                            ${unlocked > 1 ? 'Continue Quest (Level ' + unlocked + ')' : 'Start Game'}
                        </button>
                        <button id="btn-new-quest" class="btn-secondary" type="button">Start From Level 1</button>
                        <button id="btn-level-select" class="btn-secondary" type="button">Select Level</button>
                        <button id="btn-settings" class="btn-ghost" type="button">⚙ Settings</button>
                    </div>

                    <div class="menu-guide">
                        <h3>Arcane Controls</h3>
                        <div class="guide-grid">
                            <div><kbd>A</kbd> / <kbd>D</kbd> or Arrows — Move</div>
                            <div><kbd>Space</kbd> — Jump</div>
                            <div><kbd>E</kbd> — Toggle Moonlight</div>
                            <div><kbd>P</kbd> / <kbd>R</kbd> — Pause / Restart</div>
                        </div>
                    </div>
                </section>
            `);

            const startBtn = document.getElementById('btn-start-game');
            const newBtn = document.getElementById('btn-new-quest');
            const selectBtn = document.getElementById('btn-level-select');
            const settingsBtn = document.getElementById('btn-settings');

            if (startBtn) {
                startBtn.addEventListener('click', () => {
                    if (MoonWizard.audio) MoonWizard.audio.playClick();
                    this.game.startLevel(unlocked);
                });
            }
            if (newBtn) {
                newBtn.addEventListener('click', () => {
                    if (MoonWizard.audio) MoonWizard.audio.playClick();
                    this.game.startNewRun();
                });
            }
            if (selectBtn) {
                selectBtn.addEventListener('click', () => {
                    if (MoonWizard.audio) MoonWizard.audio.playClick();
                    this.showLevelSelect(saveData);
                });
            }
            if (settingsBtn) {
                settingsBtn.addEventListener('click', () => {
                    if (MoonWizard.audio) MoonWizard.audio.playClick();
                    this.showSettingsModal(saveData);
                });
            }
        }

        showSettingsModal(saveData) {
            const settings = (saveData && saveData.settings) || { volume: 1, showTutorials: true };
            const volPct = Math.round((settings.volume ?? 1) * 100);
            let confirmReset = false;

            this.renderOverlay(`
                <section class="menu-card modal-card" role="dialog" aria-label="Game Settings">
                    <div class="overlay-header">
                        <h2>Arcane Settings</h2>
                        <button id="btn-settings-back" class="btn-ghost" type="button">← Back</button>
                    </div>
                    <div class="settings-list">
                        <label class="setting-row">
                            <span>SFX Volume (<strong id="settings-vol-label">${volPct}%</strong>)</span>
                            <input id="input-sfx-volume" type="range" min="0" max="100" value="${volPct}" />
                        </label>
                        <label class="setting-row">
                            <span>Show Tutorial Hints</span>
                            <input id="input-show-tutorials" type="checkbox" ${settings.showTutorials !== false ? 'checked' : ''} />
                        </label>
                    </div>
                    <div class="menu-actions" style="margin-top: 18px;">
                        <button id="btn-reset-progress" class="btn-secondary" type="button">Reset Saved Progress</button>
                    </div>
                </section>
            `);

            document.getElementById('btn-settings-back')?.addEventListener('click', () => {
                if (MoonWizard.audio) MoonWizard.audio.playClick();
                this.showMainMenu(this.game.saveData);
            });

            const volInput = document.getElementById('input-sfx-volume');
            const volLabel = document.getElementById('settings-vol-label');
            volInput?.addEventListener('input', (e) => {
                const v = Number(e.target.value) / 100;
                if (volLabel) volLabel.textContent = `${e.target.value}%`;
                this.game.saveData.settings = this.game.saveData.settings || {};
                this.game.saveData.settings.volume = v;
                if (MoonWizard.audio) MoonWizard.audio.setVolume(v);
                this.game.persistSaveData();
            });

            document.getElementById('input-show-tutorials')?.addEventListener('change', (e) => {
                this.game.saveData.settings = this.game.saveData.settings || {};
                this.game.saveData.settings.showTutorials = Boolean(e.target.checked);
                this.game.persistSaveData();
            });

            const resetBtn = document.getElementById('btn-reset-progress');
            resetBtn?.addEventListener('click', () => {
                if (!confirmReset) {
                    confirmReset = true;
                    resetBtn.textContent = 'Click Again to Confirm Reset';
                    return;
                }
                if (MoonWizard.audio) MoonWizard.audio.playClick();
                this.game.resetProgress();
                this.showMainMenu(this.game.saveData);
            });
        }

        showLevelSelect(saveData) {
            this.showHUD(false);
            const unlocked = (saveData && saveData.unlockedLevel) || 1;
            const levelMeta = (MoonWizard.LEVELS && MoonWizard.LEVELS.length ? MoonWizard.LEVELS : DEFAULT_LEVEL_PREVIEWS);
            const scores = (saveData && saveData.levelScores) || {};
            const starsMap = (saveData && saveData.levelStars) || {};
            const timesMap = (saveData && saveData.levelBestTimes) || {};

            const cardsHtml = levelMeta
                .map((lvl) => {
                    const isUnlocked = lvl.id <= unlocked;
                    const best = scores[lvl.id] || 0;
                    const stars = starsMap[lvl.id] || 0;
                    const bestTime = timesMap[lvl.id];
                    const starStr = isUnlocked ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '';
                    const footText = isUnlocked
                        ? (best > 0 ? `Best: ${best}${bestTime !== undefined ? ' · ' + MoonWizard.UTILS.formatTime(bestTime) : ''}` : 'Ready')
                        : '🔒 Locked';
                    return `
                        <button
                            class="level-card ${isUnlocked ? 'unlocked' : 'locked'}"
                            data-level-id="${lvl.id}"
                            type="button"
                            ${isUnlocked ? '' : 'disabled'}
                        >
                            <div class="level-card-top">
                                <span class="level-num">Level ${lvl.id}</span>
                                <span class="level-diff">${lvl.difficulty}</span>
                            </div>
                            <div class="level-card-title">${lvl.name}</div>
                            <p class="level-card-desc">${lvl.desc || lvl.subtitle || ''}</p>
                            <div class="level-card-foot">
                                <span>${footText}</span>
                                ${isUnlocked ? `<span class="level-stars">${starStr}</span>` : ''}
                            </div>
                        </button>
                    `;
                })
                .join('');

            this.renderOverlay(`
                <section class="menu-card level-select-card" role="dialog" aria-label="Level Selection">
                    <div class="overlay-header">
                        <h2>Select Lunar Trial</h2>
                        <button id="btn-back-menu" class="btn-ghost" type="button">← Back</button>
                    </div>
                    <div class="level-grid">${cardsHtml}</div>
                </section>
            `);

            const backBtn = document.getElementById('btn-back-menu');
            if (backBtn) {
                backBtn.addEventListener('click', () => {
                    if (MoonWizard.audio) MoonWizard.audio.playClick();
                    this.game.returnToMenu();
                });
            }

            this.overlayLayer.querySelectorAll('.level-card.unlocked').forEach((btn) => {
                btn.addEventListener('click', () => {
                    if (MoonWizard.audio) MoonWizard.audio.playClick();
                    const id = Number(btn.getAttribute('data-level-id'));
                    this.game.startLevel(id);
                });
            });
        }

        showPauseMenu(levelData, stats) {
            this.renderOverlay(`
                <section class="menu-card modal-card" role="dialog" aria-label="Game Paused">
                    <div class="menu-emblem">☾ PAUSED ☽</div>
                    <h2 class="modal-title">${levelData ? levelData.name : 'Paused'}</h2>
                    <p class="menu-subtitle">Take a breath beneath the stars. Your progress in this trial is held.</p>

                    <div class="modal-stats">
                        <div class="stat-box"><span>Time</span><strong>${MoonWizard.UTILS.formatTime(stats.elapsed)}</strong></div>
                        <div class="stat-box"><span>Score</span><strong>${stats.score}</strong></div>
                        <div class="stat-box"><span>Crystals</span><strong>${stats.crystals} / ${stats.totalCrystals}</strong></div>
                    </div>

                    <div class="menu-actions">
                        <button id="btn-resume-game" class="btn-primary" type="button">Resume (P)</button>
                        <button id="btn-restart-paused" class="btn-secondary" type="button">Restart Level (R)</button>
                        <button id="btn-pause-levels" class="btn-secondary" type="button">Level Select</button>
                        <button id="btn-pause-menu" class="btn-ghost" type="button">Main Menu</button>
                    </div>
                </section>
            `);

            document.getElementById('btn-resume-game')?.addEventListener('click', () => {
                if (MoonWizard.audio) MoonWizard.audio.playClick();
                this.game.togglePause();
            });
            document.getElementById('btn-restart-paused')?.addEventListener('click', () => {
                if (MoonWizard.audio) MoonWizard.audio.playClick();
                this.game.restartLevel();
            });
            document.getElementById('btn-pause-levels')?.addEventListener('click', () => {
                if (MoonWizard.audio) MoonWizard.audio.playClick();
                this.showLevelSelect(this.game.saveData);
            });
            document.getElementById('btn-pause-menu')?.addEventListener('click', () => {
                if (MoonWizard.audio) MoonWizard.audio.playClick();
                this.game.returnToMenu();
            });
        }

        showLevelComplete(levelData, summary) {
            const stars = summary.stars || 1;
            const starStr = '★'.repeat(stars) + '☆'.repeat(3 - stars);
            this.renderOverlay(`
                <section class="menu-card modal-card" role="dialog" aria-label="Level Complete">
                    <div class="menu-emblem">✦ TRIAL COMPLETE ✦</div>
                    <h2 class="modal-title">${levelData.name} Cleared!</h2>
                    <div class="modal-stars" aria-label="${stars} out of 3 stars">${starStr}</div>
                    <p class="menu-subtitle">The Astral Portal resonates with your lunar mastery.${summary.perfectCrystals ? ' <strong style="color: #ffd86b;">★ All Crystals Collected! (+250)</strong>' : ''}</p>

                    <div class="modal-stats">
                        <div class="stat-box"><span>Time</span><strong>${MoonWizard.UTILS.formatTime(summary.elapsed)}</strong></div>
                        <div class="stat-box"><span>Crystals</span><strong>${summary.crystals} / ${summary.totalCrystals}</strong></div>
                        <div class="stat-box"><span>Level Score</span><strong>+${summary.levelTotal}</strong></div>
                    </div>

                    <div class="menu-actions">
                        <button id="btn-next-level" class="btn-primary" type="button">Next Level →</button>
                        <button id="btn-replay-level" class="btn-secondary" type="button">Replay</button>
                        <button id="btn-complete-menu" class="btn-ghost" type="button">Main Menu</button>
                    </div>
                </section>
            `);

            document.getElementById('btn-next-level')?.addEventListener('click', () => {
                if (MoonWizard.audio) MoonWizard.audio.playClick();
                this.game.startLevel(levelData.id + 1);
            });
            document.getElementById('btn-replay-level')?.addEventListener('click', () => {
                if (MoonWizard.audio) MoonWizard.audio.playClick();
                this.game.restartLevel();
            });
            document.getElementById('btn-complete-menu')?.addEventListener('click', () => {
                if (MoonWizard.audio) MoonWizard.audio.playClick();
                this.game.returnToMenu();
            });
        }

        showGameOver(levelData, stats) {
            this.renderOverlay(`
                <section class="menu-card modal-card" role="dialog" aria-label="Game Over">
                    <div class="menu-emblem" style="color: #ff567e;">☾ SHADOW FALLS ☽</div>
                    <h2 class="modal-title">Game Over</h2>
                    <p class="menu-subtitle">The shadows claimed the Moon Wizard in <strong>${levelData ? levelData.name : 'the trial'}</strong>. Rise again!</p>

                    <div class="modal-stats">
                        <div class="stat-box"><span>Time</span><strong>${MoonWizard.UTILS.formatTime(stats.elapsed)}</strong></div>
                        <div class="stat-box"><span>Crystals</span><strong>${stats.crystals} / ${stats.totalCrystals}</strong></div>
                        <div class="stat-box"><span>Score</span><strong>${stats.score}</strong></div>
                    </div>

                    <div class="menu-actions">
                        <button id="btn-retry-level" class="btn-primary" type="button">Retry Level (R)</button>
                        <button id="btn-gameover-levels" class="btn-secondary" type="button">Level Select</button>
                        <button id="btn-gameover-menu" class="btn-ghost" type="button">Main Menu</button>
                    </div>
                </section>
            `);

            document.getElementById('btn-retry-level')?.addEventListener('click', () => {
                if (MoonWizard.audio) MoonWizard.audio.playClick();
                this.game.restartLevel();
            });
            document.getElementById('btn-gameover-levels')?.addEventListener('click', () => {
                if (MoonWizard.audio) MoonWizard.audio.playClick();
                this.showLevelSelect(this.game.saveData);
            });
            document.getElementById('btn-gameover-menu')?.addEventListener('click', () => {
                if (MoonWizard.audio) MoonWizard.audio.playClick();
                this.game.returnToMenu();
            });
        }

        showFinalVictory(summary) {
            this.renderOverlay(`
                <section class="menu-card modal-card victory-card" role="dialog" aria-label="Final Victory">
                    <div class="menu-emblem" style="color: #ffd86b;">☾ ✦ ARCHMAGE OF THE MOON ✦ ☽</div>
                    <h2 class="modal-title">Victory! All 6 Trials Complete</h2>
                    <p class="menu-subtitle">You shattered the Lunar Guardian's seals and restored eternal starlight across the realm.</p>

                    <div class="modal-stats">
                        <div class="stat-box"><span>Final Time</span><strong>${MoonWizard.UTILS.formatTime(summary.elapsed)}</strong></div>
                        <div class="stat-box"><span>Crystals</span><strong>${summary.crystals} / ${summary.totalCrystals}</strong></div>
                        <div class="stat-box"><span>Total Score</span><strong style="color: #ffd86b;">${summary.totalRunScore}</strong></div>
                    </div>

                    <div class="menu-actions">
                        <button id="btn-play-again" class="btn-primary" type="button">Play Again (Level 1)</button>
                        <button id="btn-victory-levels" class="btn-secondary" type="button">Level Select</button>
                        <button id="btn-victory-menu" class="btn-ghost" type="button">Main Menu</button>
                    </div>
                </section>
            `);

            document.getElementById('btn-play-again')?.addEventListener('click', () => {
                if (MoonWizard.audio) MoonWizard.audio.playClick();
                this.game.startNewRun();
            });
            document.getElementById('btn-victory-levels')?.addEventListener('click', () => {
                if (MoonWizard.audio) MoonWizard.audio.playClick();
                this.showLevelSelect(this.game.saveData);
            });
            document.getElementById('btn-victory-menu')?.addEventListener('click', () => {
                if (MoonWizard.audio) MoonWizard.audio.playClick();
                this.game.returnToMenu();
            });
        }
    }

    MoonWizard.UIManager = UIManager;
})(window);
