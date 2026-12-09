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
        }
    ];
})(window);
