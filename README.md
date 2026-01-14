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

### 2. DVD Corner Hit (`/dvd-corner-hit`)
A tribute to the legendary DVD screensaver. Everyone knows the best moment is when it hits the corner perfectly.

**Features:**
- Logo bounces around, changing color on each edge hit
- Login button is disabled until the logo hits a corner
- Edge hit counter to track your wait
- Corner celebration animation when it finally happens

### 3. Shepherd Mode (`/shepherd-mode`)
*Coming Soon!*

Herd the login button into a pen to capture it.

**Planned Features:**
- Guide the button into a corner pen
- Button bounces off page elements
- Hazards that reset the button's position
- Only clickable once trapped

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
├── evasive-button/         # Cursor-evading button
│   ├── index.html
│   ├── styles.css
│   └── script.js
├── dvd-corner-hit/         # Wait for the corner hit
│   ├── index.html
│   ├── styles.css
│   └── script.js
└── shepherd-mode/          # Coming soon
    └── index.html
```

## Tech Stack

- HTML5
- CSS3 (animations, flexbox, grid)
- Vanilla JavaScript (ES6+, requestAnimationFrame)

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
