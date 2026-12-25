/**
 * Moon Wizard - Global Constants, Theme Palette, and Math/Collision Helpers
 */
(function (global) {
    'use strict';

    const MoonWizard = (global.MoonWizard = global.MoonWizard || {});

    MoonWizard.CONFIG = {
        CANVAS_WIDTH: 1200,
        CANVAS_HEIGHT: 675,
        GRAVITY: 1450,
        MAX_FALL_SPEED: 820,
        PLAYER_SPEED: 285,
        PLAYER_ACCEL: 2200,
        PLAYER_FRICTION: 1900,
        JUMP_FORCE: -565,
        COYOTE_TIME: 0.1,
        JUMP_BUFFER: 0.1,
        MAX_LIVES: 3,
        MAX_ENERGY: 100,
        CRYSTAL_SCORE: 150,
        CRYSTAL_COMBO_WINDOW: 4.5,
        PERFECT_CRYSTAL_BONUS: 250,
        LEVEL_CLEAR_BONUS: 500,
        STORAGE_KEY: 'moon_wizard_save_v1'
    };

    MoonWizard.PALETTE = {
        skyTop: '#070618',
        skyMid: '#151238',
        skyBottom: '#261b54',
        moonCore: '#f4f0ff',
        moonGlow: 'rgba(182, 160, 255, 0.35)',
        arcanePurple: '#9d6cff',
        lunarCyan: '#6de6ff',
        crystalGold: '#ffd86b',
        dangerCrimson: '#ff4f79',
        platformStone: '#2c2754',
        platformHighlight: '#544a96',
        hiddenPlatform: 'rgba(122, 226, 255, 0.88)'
    };

    MoonWizard.UTILS = {
        clamp(value, min, max) {
            return Math.max(min, Math.min(max, value));
        },
        lerp(a, b, t) {
            return a + (b - a) * t;
        },
        aabbIntersects(a, b) {
            return (
                a.x < b.x + b.w &&
                a.x + a.w > b.x &&
                a.y < b.y + b.h &&
                a.y + a.h > b.y
            );
        },
        circleRectIntersects(cx, cy, cr, rect) {
            const closestX = MoonWizard.UTILS.clamp(cx, rect.x, rect.x + rect.w);
            const closestY = MoonWizard.UTILS.clamp(cy, rect.y, rect.y + rect.h);
            const dx = cx - closestX;
            const dy = cy - closestY;
            return dx * dx + dy * dy <= cr * cr;
        },
        formatTime(seconds) {
            const total = Math.max(0, Math.floor(seconds));
            const mins = Math.floor(total / 60);
            const secs = total % 60;
            return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        }
    };
})(window);
