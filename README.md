# Catch Me If You Can

A collection of intentionally frustrating "bad UI" login experiences, built for a hackathon.

## What is this?

This project explores the concept of "bad UI" - intentionally designed user interfaces that make simple tasks unnecessarily difficult. The twist? You still need to complete the task to proceed!

## The Experiences

### 1. Evasive Button (`/evasive-button`)
The classic login button that doesn't want to be clicked.

**Features:**
- Button bounces around the screen like a DVD logo
- Detects your cursor and speeds away when you get close
- Random "jukes" to throw off your aim
- Visual feedback when the button is fleeing
- **NEW:** Real-time scoring with attempts counter and timer
- **NEW:** Sound effects for movement and success
- **NEW:** Toggleable audio controls

### 2. DVD Corner Hit (`/dvd-corner-hit`)
A tribute to the legendary DVD screensaver. Everyone knows the best moment is when it hits the corner perfectly.

**Features:**
- Logo bounces around, changing color on each edge hit
- Login button is disabled until the logo hits a corner
- Edge hit counter to track your wait
- Corner celebration animation when it finally happens
- **NEW:** Real-time timer and statistics tracking
- **NEW:** Sound effects for bounces, color changes, and corner hits
- **NEW:** Toggleable audio controls

### 3. Shepherd Mode (`/shepherd-mode`)
Herd the sheep (login button) into a pen to capture it.

**Features:**
- **Multiple sheep** to herd (2 sheep total)
- Sheep flee from your cursor like real animals
- Guide them into the corner pen to enable login
- **Moving hazards** that reset sheep positions when touched
- **Enhanced pen visual feedback** with glowing and pulsing effects
- Celebration animation when successfully captured
- Pastoral theme with wooden pen and sheep graphics
- **NEW:** Real-time scoring and statistics
- **NEW:** Sound effects including sheep sounds and success chimes
- **NEW:** Toggleable audio controls

## How to Run

1. Clone this repository
2. Open `index.html` in your browser
3. Choose your frustration!

No build tools, servers, or dependencies required - just pure HTML, CSS, and JavaScript.

## Project Structure

```
catch_me_if_you_can/
├── index.html              # Main hub page
├── holberton-logo.png      # Logo asset
├── shared-utils.js         # Shared scoring and sound systems
├── evasive-button/         # Cursor-evading button
│   ├── index.html
│   ├── styles.css
│   ├── script.js
│   └── holberton-logo.png
├── dvd-corner-hit/         # Wait for the corner hit
│   ├── index.html
│   ├── styles.css
│   ├── script.js
│   └── holberton-logo.png
└── shepherd-mode/          # Sheep herding challenge
    ├── index.html
    ├── styles.css
    ├── script.js
    ├── sheep.jpg
    └── holberton-logo.png
```

## Tech Stack

- HTML5
- CSS3 (animations, flexbox, grid)
- Vanilla JavaScript (ES6+, requestAnimationFrame, Web Audio API)
- **NEW:** Shared utility system for scoring and sound effects

## New Features Added

### Scoring System
- Real-time statistics tracking (time, attempts, completions)
- Performance metrics displayed during gameplay
- Final score summary on completion

### Sound Effects
- Procedurally generated audio using Web Audio API
- Contextual sounds for each game action
- Bounce, success, catch, and ambient sounds
- User-controllable audio toggle

### Enhanced Shepherd Mode
- **Multiple sheep herding** - Capture 2 sheep to win
- **Moving hazards** - Avoid obstacles that reset progress
- **Enhanced pen feedback** - Glowing and pulsing visual effects
- **Improved gameplay balance** - More strategic and engaging

## Configuration

Each experience has tunable parameters in its `script.js`:

**Evasive Button:**
```javascript
CONFIG = {
    baseSpeed: 3,         // Normal drift speed
    maxSpeed: 15,         // Speed cap when fleeing
    detectionRadius: 250, // How far it "sees" your cursor
    panicRadius: 120,     // Triggers panic mode
    jukeChance: 0.015     // Random direction change probability
}
```

**DVD Corner Hit:**
```javascript
CONFIG = {
    speed: 3,              // Bounce speed
    cornerThreshold: 15,   // How close to corner counts as a hit
    colors: [...]          // Color cycle on edge hits
}
```

## Credits

Built for a "Bad UI" hackathon challenge.

Design inspired by the Holberton School intranet login page.
**Shepherd Mode:**
```javascript
CONFIG = {
    baseSpeed: 1.5,           // Normal sheep movement speed
    maxSpeed: 8,              // Speed cap when fleeing
    detectionRadius: 120,     // How far sheep "see" your cursor
    panicRadius: 50,          // Triggers panic mode
    penCaptureThreshold: 30,  // Distance to pen center for capture
    hazardSpeed: 1,           // Speed of moving obstacles
    totalSheep: 2             // Number of sheep to herd
}
```

## Audio Controls

Each game includes a sound toggle button (🔊/🔇) to enable/disable audio effects. The games use the Web Audio API to generate procedural sound effects that enhance the gameplay experience without requiring external audio files.

## Gameplay Tips

### Evasive Button
- Move your cursor slowly to avoid triggering panic mode
- Try to predict the button's movement patterns
- Corner the button against screen edges for easier capture

### DVD Corner Hit
- Be patient - corner hits are rare and random
- Watch the edge hit counter to track progress
- The logo changes color with each bounce for visual interest

### Shepherd Mode
- Use gentle movements to guide sheep toward the pen
- Avoid the moving hazards (⚡🌪️) that reset sheep positions
- Herd both sheep into the pen to complete the challenge
- The pen glows when sheep are nearby to help guide you

## Performance Notes

All games are optimized for smooth 60fps performance using `requestAnimationFrame` and efficient collision detection. The sound system gracefully degrades on browsers without Web Audio API support.