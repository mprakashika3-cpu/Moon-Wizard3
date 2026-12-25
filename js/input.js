/**
 * Moon Wizard - Keyboard Input Handler
 */
(function (global) {
    'use strict';

    const MoonWizard = (global.MoonWizard = global.MoonWizard || {});

    const PREVENT_DEFAULT_KEYS = new Set([
        'Space',
        'ArrowLeft',
        'ArrowRight',
        'ArrowUp',
        'ArrowDown'
    ]);

    class InputManager {
        constructor() {
            this.held = new Set();
            this.pressedThisFrame = new Set();

            this._onKeyDown = (e) => this.handleKeyDown(e);
            this._onKeyUp = (e) => this.handleKeyUp(e);
            this._onBlur = () => this.clearAll();

            global.addEventListener('keydown', this._onKeyDown);
            global.addEventListener('keyup', this._onKeyUp);
            global.addEventListener('blur', this._onBlur);

            this.bindTouchControls();
        }

        bindTouchControls() {
            const bindings = [
                ['btn-touch-left', 'ArrowLeft'],
                ['btn-touch-right', 'ArrowRight'],
                ['btn-touch-jump', 'Space'],
                ['btn-touch-moon', 'KeyE']
            ];
            for (const [id, code] of bindings) {
                const el = document.getElementById(id);
                if (!el) continue;
                const down = (e) => {
                    e.preventDefault();
                    this.setVirtualKey(code, true);
                };
                const up = (e) => {
                    e.preventDefault();
                    this.setVirtualKey(code, false);
                };
                el.addEventListener('pointerdown', down);
                el.addEventListener('pointerup', up);
                el.addEventListener('pointercancel', up);
                el.addEventListener('pointerleave', up);
            }
        }

        setVirtualKey(code, isDown) {
            if (isDown) {
                if (!this.held.has(code)) {
                    this.pressedThisFrame.add(code);
                }
                this.held.add(code);
            } else {
                this.held.delete(code);
            }
        }

        handleKeyDown(e) {
            if (PREVENT_DEFAULT_KEYS.has(e.code)) {
                e.preventDefault();
            }
            if (!e.repeat && !this.held.has(e.code)) {
                this.pressedThisFrame.add(e.code);
            }
            this.held.add(e.code);
        }

        handleKeyUp(e) {
            this.held.delete(e.code);
        }

        clearAll() {
            this.held.clear();
            this.pressedThisFrame.clear();
        }

        endFrame() {
            this.pressedThisFrame.clear();
        }

        isHeld(code) {
            return this.held.has(code);
        }

        wasPressed(code) {
            return this.pressedThisFrame.has(code);
        }

        getMoveDirection() {
            const left = this.isHeld('KeyA') || this.isHeld('ArrowLeft');
            const right = this.isHeld('KeyD') || this.isHeld('ArrowRight');
            if (left && !right) return -1;
            if (right && !left) return 1;
            return 0;
        }

        wasJumpPressed() {
            return (
                this.wasPressed('Space') ||
                this.wasPressed('KeyW') ||
                this.wasPressed('ArrowUp')
            );
        }

        isJumpHeld() {
            return (
                this.isHeld('Space') ||
                this.isHeld('KeyW') ||
                this.isHeld('ArrowUp')
            );
        }

        wasMoonlightPressed() {
            return this.wasPressed('KeyE');
        }

        wasPausePressed() {
            return this.wasPressed('KeyP');
        }

        wasRestartPressed() {
            return this.wasPressed('KeyR');
        }
    }

    MoonWizard.InputManager = InputManager;
})(window);
