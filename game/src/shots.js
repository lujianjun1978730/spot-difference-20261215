// Twinlight Trail — deterministic screenshot presets (?shot=cover&seed=7).
// A preset freezes the clock and animation phase, pre-finds some differences
// and sets the HUD, so screenshots/ are exact renders of real game states:
// two near-identical pictures, markers on what is found, several differences
// still hiding, and the remaining counter in the HUD.

export const SHOTS = {
  // Cover: Dawn Harbor mid-play — 3 found and ringed on both panels, 6 to go.
  cover: {
    screen: 'play', level: 0, found: ['sail', 'sign', 'cat'],
    score: 840, streak: 3, mistakes: 0, hintsLeft: 3, timeLeft: 161,
    message: 'Nice eye! Six differences still hide in the dawn.',
  },
  // Market Street mid-play — 4 found, 5 to go, streak building.
  market: {
    screen: 'play', level: 2, found: ['awning', 'balloon', 'hat', 'apples'],
    score: 1320, streak: 4, mistakes: 1, hintsLeft: 3, timeLeft: 187,
    message: 'Four down. The market is still keeping secrets…',
  },
  // Observatory Night with a hint pulsing and the magnifier lens open.
  lens: {
    screen: 'play', level: 4, found: ['ring', 'sign'],
    score: 610, streak: 2, mistakes: 0, hintsLeft: 2, timeLeft: 228,
    hintId: 'telescope', lens: { side: 1, x: 358, y: 312 },
    message: 'Hint spent — follow the pulsing rings, zoom with the lens.',
    cursor: { side: 1, x: 358, y: 312 },
  },
  // The campaign map: six scenes, stars earned, the garden still locked.
  map: {
    screen: 'map', unlocked: 5,
    stars: [3, 3, 2, 2, 1, 0],
    best: [2140, 1980, 2260, 2010, 1740, 0],
  },
};
