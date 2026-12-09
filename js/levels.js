/**
 * Moon Wizard - Level Definitions (Levels 1 through 6)
 */
(function (global) {
    'use strict';

    const MoonWizard = (global.MoonWizard = global.MoonWizard || {});

    MoonWizard.LEVELS = [
        {
            id: 1,
            name: 'Moonlight Awakening',
            difficulty: 'Easy',
            subtitle: 'Awaken lunar magic and reveal hidden forest bridges.',
            theme: 'forest',
            worldWidth: 1680,
            energyMode: 'unlimited',
            maxEnergy: 100,
            hasTimerPressure: false,
            spawn: { x: 70, y: 520 },
            portal: { x: 1575, y: 286 },
            tutorials: [
                { minX: 0, maxX: 400, text: 'Welcome! Use A / D or Arrow Keys to move and Space to jump.' },
                { minX: 400, maxX: 900, text: 'Press E to activate Moonlight and reveal the hidden lunar bridge!' },
                { minX: 900, maxX: 1680, text: 'Climb the moonlit steps and step into the Astral Portal. Take your time!' }
            ],
            platforms: [
                { x: 0, y: 580, w: 380, h: 95, type: 'solid', style: 'stone' },
                { x: 380, y: 520, w: 120, h: 24, type: 'solid', style: 'stone' },
                { x: 560, y: 480, w: 150, h: 22, type: 'hidden' },
                { x: 760, y: 480, w: 210, h: 24, type: 'solid', style: 'stone' },
                { x: 1015, y: 420, w: 140, h: 22, type: 'hidden' },
                { x: 1200, y: 360, w: 145, h: 22, type: 'hidden' },
                { x: 1390, y: 360, w: 290, h: 315, type: 'solid', style: 'stone' }
            ],
            crystals: [],
            blockers: [],
            hazards: [],
            checkpoints: [],
            moonOrbs: []
        },
        {
            id: 2,
            name: 'Shadow Passage',
            difficulty: 'Easy-Medium',
            subtitle: 'Outmaneuver shadow sentinels with timed moonlight.',
            theme: 'passage',
            worldWidth: 2040,
            energyMode: 'recharge',
            maxEnergy: 100,
            drainRate: 21,
            rechargeRate: 20,
            hasTimerPressure: true,
            spawn: { x: 60, y: 520 },
            portal: { x: 1925, y: 271 },
            tutorials: [
                { minX: 0, maxX: 420, text: 'Moonlight now drains energy while active! Toggle E off on safe ground to recharge.' }
            ],
            platforms: [
                { x: 0, y: 580, w: 340, h: 95, type: 'solid', style: 'stone' },
                { x: 390, y: 515, w: 135, h: 22, type: 'solid', style: 'stone' },
                { x: 585, y: 465, w: 130, h: 22, type: 'hidden' },
                { x: 775, y: 465, w: 230, h: 24, type: 'solid', style: 'stone' },
                { x: 1065, y: 405, w: 120, h: 22, type: 'hidden' },
                { x: 1265, y: 360, w: 135, h: 22, type: 'hidden' },
                { x: 1460, y: 410, w: 200, h: 24, type: 'solid', style: 'stone' },
                { x: 1715, y: 345, w: 115, h: 22, type: 'hidden' },
                { x: 1875, y: 345, w: 165, h: 330, type: 'solid', style: 'stone' }
            ],
            crystals: [],
            blockers: [
                { x: 790, y: 427, endX: 960, endY: 427, speed: 95, kind: 'wraith' },
                { x: 1210, y: 270, endX: 1210, endY: 420, speed: 90, kind: 'sentinel' }
            ],
            hazards: [
                { x: 205, y: 564, w: 48, h: 16 },
                { x: 1535, y: 394, w: 48, h: 16 }
            ],
            checkpoints: [],
            moonOrbs: []
        }
    ];
})(window);
