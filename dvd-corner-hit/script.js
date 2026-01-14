// ============================================
// CONFIGURATION
// ============================================
const CONFIG = {
    speed: 3,
    logoSize: 100,
    cornerThreshold: 15,
    colors: [
        '#e63946', // Red
        '#f4a261', // Orange
        '#e9c46a', // Yellow
        '#2a9d8f', // Teal
        '#264653', // Dark blue
        '#9b5de5', // Purple
        '#f15bb5', // Pink
        '#00bbf9', // Cyan
        '#00f5d4', // Mint
    ]
};

// ============================================
// STATE
// ============================================
const state = {
    x: 100,
    y: 100,
    vx: CONFIG.speed,
    vy: CONFIG.speed,
    currentColorIndex: 0,
    cornerHit: false,
    edgeHits: 0
};

// ============================================
// DVD LOGO CLASS
// ============================================
class DVDLogo {
    constructor() {
        this.logo = document.getElementById('dvdLogo');
        this.loginBtn = document.getElementById('loginBtn');
        this.instruction = document.getElementById('instruction');
        this.hitCounter = document.getElementById('hitCounter');
        this.corners = document.querySelectorAll('.corner');

        this.bounds = this.calculateBounds();
        this.running = true;

        this.initializePosition();
        this.bindEvents();
        this.gameLoop();
    }

    calculateBounds() {
        return {
            minX: 0,
            maxX: window.innerWidth - CONFIG.logoSize,
            minY: 0,
            maxY: window.innerHeight - CONFIG.logoSize
        };
    }

    initializePosition() {
        // Start from a random position
        state.x = Math.random() * (this.bounds.maxX - 100) + 50;
        state.y = Math.random() * (this.bounds.maxY - 100) + 50;

        // Random initial direction
        state.vx = Math.random() < 0.5 ? CONFIG.speed : -CONFIG.speed;
        state.vy = Math.random() < 0.5 ? CONFIG.speed : -CONFIG.speed;

        this.applyColor();
    }

    bindEvents() {
        window.addEventListener('resize', () => {
            this.bounds = this.calculateBounds();
            // Keep logo in bounds
            state.x = Math.max(0, Math.min(this.bounds.maxX, state.x));
            state.y = Math.max(0, Math.min(this.bounds.maxY, state.y));
        });

        this.loginBtn.addEventListener('click', () => {
            if (state.cornerHit) {
                this.onLogin();
            }
        });
    }

    gameLoop() {
        if (!this.running) return;

        this.update();
        requestAnimationFrame(() => this.gameLoop());
    }

    update() {
        // Move logo
        state.x += state.vx;
        state.y += state.vy;

        let hitEdge = false;
        let hitCorner = false;

        // Check horizontal bounds
        if (state.x <= this.bounds.minX) {
            state.x = this.bounds.minX;
            state.vx = Math.abs(state.vx);
            hitEdge = true;

            // Check corners
            if (state.y <= CONFIG.cornerThreshold) {
                hitCorner = 'top-left';
            } else if (state.y >= this.bounds.maxY - CONFIG.cornerThreshold) {
                hitCorner = 'bottom-left';
            }
        } else if (state.x >= this.bounds.maxX) {
            state.x = this.bounds.maxX;
            state.vx = -Math.abs(state.vx);
            hitEdge = true;

            // Check corners
            if (state.y <= CONFIG.cornerThreshold) {
                hitCorner = 'top-right';
            } else if (state.y >= this.bounds.maxY - CONFIG.cornerThreshold) {
                hitCorner = 'bottom-right';
            }
        }

        // Check vertical bounds
        if (state.y <= this.bounds.minY) {
            state.y = this.bounds.minY;
            state.vy = Math.abs(state.vy);
            hitEdge = true;

            // Check corners
            if (state.x <= CONFIG.cornerThreshold) {
                hitCorner = 'top-left';
            } else if (state.x >= this.bounds.maxX - CONFIG.cornerThreshold) {
                hitCorner = 'top-right';
            }
        } else if (state.y >= this.bounds.maxY) {
            state.y = this.bounds.maxY;
            state.vy = -Math.abs(state.vy);
            hitEdge = true;

            // Check corners
            if (state.x <= CONFIG.cornerThreshold) {
                hitCorner = 'bottom-left';
            } else if (state.x >= this.bounds.maxX - CONFIG.cornerThreshold) {
                hitCorner = 'bottom-right';
            }
        }

        // Handle edge hit - change color
        if (hitEdge) {
            state.edgeHits++;
            this.changeColor();
            this.updateHitCounter();
        }

        // Handle corner hit - enable login!
        if (hitCorner && !state.cornerHit) {
            this.onCornerHit(hitCorner);
        }

        // Apply position
        this.logo.style.left = `${state.x}px`;
        this.logo.style.top = `${state.y}px`;
    }

    changeColor() {
        state.currentColorIndex = (state.currentColorIndex + 1) % CONFIG.colors.length;
        this.applyColor();
    }

    applyColor() {
        const color = CONFIG.colors[state.currentColorIndex];
        this.logo.style.color = color;

        // Apply color filter to the image
        const img = this.logo.querySelector('img');
        img.style.filter = `drop-shadow(0 0 15px ${color})`;

        // Tint the image using CSS filter
        // We'll use a combination of filters to colorize
        const hue = this.getHueFromColor(color);
        img.style.filter = `drop-shadow(0 0 20px ${color}) hue-rotate(${hue}deg) saturate(1.5)`;
    }

    getHueFromColor(hexColor) {
        // Convert hex to hue rotation (approximate)
        const colorHues = {
            '#e63946': 0,      // Red
            '#f4a261': 30,     // Orange
            '#e9c46a': 45,     // Yellow
            '#2a9d8f': 170,    // Teal
            '#264653': 200,    // Dark blue
            '#9b5de5': 270,    // Purple
            '#f15bb5': 320,    // Pink
            '#00bbf9': 195,    // Cyan
            '#00f5d4': 165,    // Mint
        };
        return colorHues[hexColor] || 0;
    }

    updateHitCounter() {
        this.hitCounter.textContent = `Edge hits: ${state.edgeHits} | Waiting for corner hit...`;
    }

    onCornerHit(corner) {
        state.cornerHit = true;

        // Celebrate!
        const cornerEl = document.querySelector(`.corner.${corner}`);
        cornerEl.classList.add('hit', 'celebrating');

        // Update UI
        this.loginBtn.classList.add('enabled');
        this.loginBtn.disabled = false;
        this.instruction.textContent = 'CORNER HIT! You can now log in!';
        this.instruction.classList.add('success');
        this.hitCounter.textContent = `Corner hit after ${state.edgeHits} edge bounces!`;

        // Flash all corners
        this.corners.forEach(c => c.classList.add('hit'));
    }

    onLogin() {
        this.running = false;
        this.loginBtn.textContent = 'Logging in...';

        setTimeout(() => {
            alert('Login successful! (This is a demo)');
        }, 500);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.dvd = new DVDLogo();
});
