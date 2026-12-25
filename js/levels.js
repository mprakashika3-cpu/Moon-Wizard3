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
        },
        {
            id: 3,
            name: 'Crystal Moon Temple',
            difficulty: 'Medium',
            subtitle: 'Collect arcane crystals across crumbling moonstone.',
            theme: 'temple',
            worldWidth: 2320,
            energyMode: 'recharge',
            maxEnergy: 100,
            drainRate: 24,
            rechargeRate: 16,
            hasTimerPressure: true,
            spawn: { x: 60, y: 520 },
            portal: { x: 2195, y: 261 },
            tutorials: [
                { minX: 0, maxX: 480, text: 'Crumbling violet stones vanish after you step on them — keep moving and gather crystals!' }
            ],
            platforms: [
                { x: 0, y: 580, w: 300, h: 95, type: 'solid', style: 'temple' },
                { x: 360, y: 520, w: 120, h: 22, type: 'disappearing', crumbleDelay: 0.75 },
                { x: 540, y: 480, w: 160, h: 24, type: 'solid', style: 'temple' },
                // Upper hidden path
                { x: 750, y: 410, w: 120, h: 22, type: 'hidden' },
                { x: 930, y: 345, w: 130, h: 22, type: 'hidden' },
                { x: 1120, y: 395, w: 120, h: 22, type: 'disappearing', crumbleDelay: 0.7 },
                // Lower temple path
                { x: 760, y: 525, w: 165, h: 24, type: 'solid', style: 'temple' },
                { x: 985, y: 500, w: 130, h: 22, type: 'hidden' },
                { x: 1170, y: 470, w: 90, h: 22, type: 'solid', style: 'temple' },
                // Convergence & final climb
                { x: 1300, y: 440, w: 220, h: 26, type: 'solid', style: 'temple' },
                { x: 1550, y: 385, endX: 1625, endY: 385, w: 115, h: 22, type: 'moving', style: 'temple', speed: 55 },
                { x: 1755, y: 335, w: 115, h: 22, type: 'disappearing', crumbleDelay: 0.7 },
                { x: 1930, y: 335, w: 115, h: 22, type: 'hidden' },
                { x: 2100, y: 335, w: 220, h: 340, type: 'solid', style: 'temple' }
            ],
            crystals: [
                { x: 420, y: 475 },
                { x: 995, y: 300 },
                { x: 1050, y: 455 },
                { x: 1445, y: 395 },
                { x: 1812, y: 290 }
            ],
            blockers: [
                { x: 770, y: 487, endX: 890, endY: 487, speed: 85, kind: 'wraith' },
                { x: 1895, y: 245, endX: 1895, endY: 385, speed: 95, kind: 'sentinel' }
            ],
            hazards: [
                { x: 1345, y: 424, w: 44, h: 16 }
            ],
            checkpoints: [],
            moonOrbs: []
        },
        {
            id: 4,
            name: 'Eclipse Challenge',
            difficulty: 'Medium-Hard',
            subtitle: 'Time your leaps between periodic lunar eclipses.',
            theme: 'eclipse',
            worldWidth: 2500,
            energyMode: 'recharge',
            maxEnergy: 100,
            drainRate: 25,
            rechargeRate: 18,
            hasTimerPressure: true,
            eclipse: { enabled: true, clearDuration: 7.5, warnDuration: 2.5, darkDuration: 3.0 },
            spawn: { x: 60, y: 520 },
            portal: { x: 2385, y: 251 },
            tutorials: [
                { minX: 0, maxX: 460, text: 'Watch the Eclipse Banner! During Total Eclipse, hidden platforms vanish until light returns.' }
            ],
            platforms: [
                { x: 0, y: 580, w: 260, h: 95, type: 'solid', style: 'obsidian' },
                { x: 325, y: 520, w: 92, h: 22, type: 'hidden' },
                { x: 480, y: 455, w: 88, h: 22, type: 'hidden' },
                { x: 630, y: 455, w: 170, h: 24, type: 'solid', style: 'obsidian' },
                { x: 865, y: 395, w: 95, h: 22, type: 'disappearing', crumbleDelay: 0.65 },
                { x: 1025, y: 340, w: 86, h: 22, type: 'hidden' },
                { x: 1180, y: 395, w: 200, h: 24, type: 'solid', style: 'obsidian' },
                { x: 1445, y: 345, w: 88, h: 22, type: 'hidden' },
                { x: 1600, y: 290, w: 86, h: 22, type: 'hidden' },
                { x: 1750, y: 335, w: 175, h: 24, type: 'solid', style: 'obsidian' },
                { x: 1990, y: 285, w: 88, h: 22, type: 'hidden' },
                { x: 2140, y: 325, w: 92, h: 22, type: 'disappearing', crumbleDelay: 0.65 },
                { x: 2290, y: 325, w: 210, h: 350, type: 'solid', style: 'obsidian' }
            ],
            crystals: [
                { x: 371, y: 475 },
                { x: 912, y: 350 },
                { x: 1280, y: 330 },
                { x: 1643, y: 245 },
                { x: 2034, y: 240 }
            ],
            blockers: [
                { x: 640, y: 417, endX: 765, endY: 417, speed: 140, kind: 'wraith' },
                { x: 1135, y: 245, endX: 1135, endY: 410, speed: 145, kind: 'sentinel' },
                { x: 1760, y: 297, endX: 1890, endY: 297, speed: 155, kind: 'wraith' }
            ],
            hazards: [
                { x: 1255, y: 379, w: 46, h: 16 }
            ],
            checkpoints: [],
            moonOrbs: []
        },
        {
            id: 5,
            name: 'Shadow Labyrinth',
            difficulty: 'Hard',
            subtitle: 'Plan every drop of lunar energy through the ancient maze.',
            theme: 'labyrinth',
            worldWidth: 2780,
            energyMode: 'limited',
            maxEnergy: 100,
            drainRate: 20,
            rechargeRate: 0,
            hasTimerPressure: true,
            spawn: { x: 60, y: 520 },
            portal: { x: 2675, y: 231 },
            tutorials: [
                { minX: 0, maxX: 460, text: 'Limited Lunar Energy! Moonlight will not passively recharge — gather Cyan Moon Orbs & Crystals!' }
            ],
            platforms: [
                { x: 0, y: 580, w: 260, h: 95, type: 'solid', style: 'obsidian' },
                { x: 315, y: 520, w: 110, h: 22, type: 'hidden' },
                { x: 485, y: 455, w: 120, h: 24, type: 'solid', style: 'obsidian' },
                // Maze Branch 1 - Upper & Lower
                { x: 660, y: 390, w: 110, h: 22, type: 'hidden' },
                { x: 825, y: 335, w: 130, h: 22, type: 'disappearing', crumbleDelay: 0.65 },
                { x: 655, y: 530, w: 185, h: 24, type: 'solid', style: 'obsidian' },
                { x: 895, y: 465, w: 100, h: 22, type: 'hidden' },
                // Checkpoint 1 Sanctuary
                { x: 1015, y: 400, w: 200, h: 26, type: 'solid', style: 'obsidian' },
                // Maze Branch 2 - Separated by suspended rune barrier (clear upper & lower routes)
                { x: 1365, y: 365, w: 40, h: 32, type: 'solid', style: 'obsidian' },
                { x: 1255, y: 335, w: 100, h: 22, type: 'hidden' },
                { x: 1420, y: 285, w: 125, h: 22, type: 'solid', style: 'obsidian' },
                { x: 1595, y: 350, w: 90, h: 22, type: 'hidden' },
                { x: 1275, y: 485, w: 100, h: 22, type: 'hidden' },
                { x: 1445, y: 485, w: 135, h: 22, type: 'disappearing', crumbleDelay: 0.65 },
                // Checkpoint 2 Sanctuary
                { x: 1650, y: 430, w: 190, h: 26, type: 'solid', style: 'obsidian' },
                // Final Gauntlet
                { x: 1905, y: 375, w: 95, h: 22, type: 'hidden' },
                { x: 2065, y: 320, w: 95, h: 22, type: 'disappearing', crumbleDelay: 0.65 },
                { x: 2225, y: 360, w: 145, h: 24, type: 'solid', style: 'obsidian' },
                { x: 2430, y: 305, w: 95, h: 22, type: 'hidden' },
                { x: 2590, y: 305, w: 190, h: 370, type: 'solid', style: 'obsidian' }
            ],
            crystals: [
                { x: 715, y: 345 },
                { x: 745, y: 485 },
                { x: 1512, y: 440 },
                { x: 1482, y: 240 },
                { x: 2335, y: 315 }
            ],
            blockers: [
                { x: 665, y: 492, endX: 800, endY: 492, speed: 125, kind: 'wraith' },
                { x: 1425, y: 247, endX: 1515, endY: 247, speed: 110, kind: 'wraith' },
                { x: 1410, y: 390, endX: 1410, endY: 540, speed: 130, kind: 'sentinel' },
                { x: 2028, y: 230, endX: 2028, endY: 395, speed: 140, kind: 'sentinel' }
            ],
            hazards: [
                { x: 2270, y: 344, w: 46, h: 16 }
            ],
            checkpoints: [
                { x: 1100, y: 344 },
                { x: 1730, y: 374 }
            ],
            moonOrbs: [
                { x: 890, y: 295 },
                { x: 1165, y: 365 },
                { x: 1795, y: 395 },
                { x: 2245, y: 325 }
            ]
        },
        {
            id: 6,
            name: 'Final Lunar Trial',
            difficulty: 'Very Hard',
            subtitle: 'Shatter the Lunar Guardian seals and enter the Astral Portal.',
            theme: 'sanctuary',
            worldWidth: 2960,
            energyMode: 'limited',
            maxEnergy: 100,
            drainRate: 22,
            rechargeRate: 0,
            hasTimerPressure: true,
            eclipse: { enabled: true, clearDuration: 9.0, warnDuration: 2.5, darkDuration: 2.5 },
            spawn: { x: 60, y: 520 },
            portal: { x: 2850, y: 406 },
            tutorials: [
                { minX: 0, maxX: 460, text: 'The Final Lunar Trial combines every magic! Manage energy, eclipses, and crumbling bridges.' },
                { minX: 2050, maxX: 2960, text: 'Lunar Guardian Arena! Touch all 3 Crimson Seals to shatter the Portal barrier!' }
            ],
            platforms: [
                { x: 0, y: 580, w: 240, h: 95, type: 'solid', style: 'temple' },
                { x: 300, y: 520, w: 92, h: 22, type: 'hidden' },
                { x: 455, y: 460, w: 92, h: 22, type: 'disappearing', crumbleDelay: 0.65 },
                { x: 610, y: 410, w: 165, h: 24, type: 'solid', style: 'temple' },
                { x: 840, y: 355, w: 88, h: 22, type: 'hidden' },
                { x: 995, y: 305, w: 90, h: 22, type: 'disappearing', crumbleDelay: 0.65 },
                { x: 1150, y: 385, w: 210, h: 26, type: 'solid', style: 'temple' },
                { x: 1425, y: 330, w: 88, h: 22, type: 'hidden' },
                { x: 1580, y: 280, w: 88, h: 22, type: 'hidden' },
                { x: 1735, y: 345, w: 90, h: 22, type: 'disappearing', crumbleDelay: 0.65 },
                { x: 1890, y: 405, w: 155, h: 24, type: 'solid', style: 'temple' },
                // Final Guardian Sanctuary Arena
                { x: 2110, y: 480, w: 850, h: 195, type: 'solid', style: 'temple' },
                { x: 2260, y: 405, w: 115, h: 22, type: 'hidden' },
                { x: 2465, y: 340, w: 120, h: 22, type: 'disappearing', crumbleDelay: 0.85 },
                { x: 2665, y: 405, w: 115, h: 22, type: 'hidden' }
            ],
            crystals: [
                { x: 501, y: 415 },
                { x: 1040, y: 260 },
                { x: 1624, y: 235 },
                { x: 2490, y: 295 },
                { x: 2752, y: 360 }
            ],
            blockers: [
                { x: 620, y: 372, endX: 735, endY: 372, speed: 150, kind: 'wraith' },
                { x: 1390, y: 235, endX: 1390, endY: 400, speed: 150, kind: 'sentinel' },
                { x: 1900, y: 367, endX: 2010, endY: 367, speed: 160, kind: 'wraith' }
            ],
            hazards: [
                { x: 1170, y: 369, w: 40, h: 16 },
                { x: 2420, y: 464, w: 42, h: 16 },
                { x: 2640, y: 464, w: 42, h: 16 }
            ],
            checkpoints: [
                { x: 1235, y: 329 },
                { x: 2140, y: 424 }
            ],
            moonOrbs: [
                { x: 755, y: 375 },
                { x: 1325, y: 350 },
                { x: 2210, y: 445 },
                { x: 2530, y: 445 }
            ],
            guardian: {
                x: 2530,
                y: 215,
                fireInterval: 2.5,
                seals: [
                    { x: 2318, y: 360 },
                    { x: 2530, y: 295 },
                    { x: 2722, y: 360 }
                ]
            }
        }
    ];
})(window);
