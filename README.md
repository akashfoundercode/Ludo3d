# 3D Ludo (React + Vite + Three.js)

## Run it
Needs Node.js 20.19+ or 22.12+.

    npm install
    npm run dev        # open the printed address (the Network one works on your phone)
    npm test           # rules tests, including 300 simulated games
    npm run build      # production files in dist/
    npm run preview    # serve the production build

## Folders
    src/
      App.jsx, main.jsx      screen layout and entry point
      assets/                background, generated sounds (models are code)
      components/game/       board, cells, homes, centre, pawns, dice, player panels
      components/ui/         header, bottom controls, settings, winner dialog
      hooks/                 useGame (timing), useDice, useBot, useSounds
      store/gameStore.js     Zustand state and turn flow
      game/                  constants, board path, rules, moves, bot, winner (no React)
      utils/                 3D coordinates, helpers, sound player
      styles/index.css       Tailwind v4 (no config file needed)
    tests/rules.test.js
    scripts/make-sounds.mjs  regenerates the sound files

## Rules used
- Turns go clockwise: Red, Green, Yellow, Blue. Blue moves first.
- A 6 brings a token out. A 6 or a capture gives another turn.
- Safe squares are the 4 stars and the 4 coloured start squares.
- An exact roll is needed to reach the centre.
- Landing on opponents on an unsafe square sends all of them there home.
- No penalty for three sixes in a row. The first player with all 4 home wins.

## Players
By default you are Blue against three bots. In Settings each colour can be a
Person, Bot or Empty; "2 players vs Bot" matches the reference screenshot.
# Ludo3d
