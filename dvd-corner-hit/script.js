// ============================================
// CONFIGURATION
// ============================================
const CONFIG = {
    speed: 3,
    logoWidth: 150,
    logoHeight: 65, // DVD logo aspect ratio
    cornerThreshold: 20,
    // Colors with their corresponding CSS filter values
    colors: [
        { name: 'Red', filter: 'brightness(0) saturate(100%) invert(27%) sepia(94%) saturate(2256%) hue-rotate(337deg) brightness(91%) contrast(95%)' },
        { name: 'Orange', filter: 'brightness(0) saturate(100%) invert(68%) sepia(52%) saturate(512%) hue-rotate(342deg) brightness(99%) contrast(92%)' },
        { name: 'Yellow', filter: 'brightness(0) saturate(100%) invert(83%) sepia(46%) saturate(405%) hue-rotate(357deg) brightness(103%) contrast(87%)' },
        { name: 'Green', filter: 'brightness(0) saturate(100%) invert(55%) sepia(82%) saturate(392%) hue-rotate(107deg) brightness(96%) contrast(87%)' },
        { name: 'Cyan', filter: 'brightness(0) saturate(100%) invert(67%) sepia(97%) saturate(1664%) hue-rotate(152deg) brightness(101%) contrast(101%)' },
        { name: 'Blue', filter: 'brightness(0) saturate(100%) invert(35%) sepia(96%) saturate(1399%) hue-rotate(200deg) brightness(94%) contrast(93%)' },
        { name: 'Purple', filter: 'brightness(0) saturate(100%) invert(43%) sepia(96%) saturate(1839%) hue-rotate(243deg) brightness(96%) contrast(91%)' },
        { name: 'Pink', filter: 'brightness(0) saturate(100%) invert(51%) sepia(95%) saturate(1752%) hue-rotate(305deg) brightness(99%) contrast(94%)' },
        { name: 'White', filter: 'brightness(0) saturate(100%) invert(100%)' },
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
    edgeHits: 0,
    gameStarted: false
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
        this.statsDisplay = document.getElementById('statsDisplay');
        this.soundToggle = document.getElementById('soundToggle');
        this.corners = document.querySelectorAll('.corner');

        this.bounds = this.calculateBounds();
        this.running = false;

        // Initialize scoring and sound
        this.scoreTracker = new ScoreTracker('DVD Corner Hit');
        this.soundEffects = new SoundEffects();

        this.bindEvents();
        this.startStatsUpdate();
    }

    calculateBounds() {
        return {
            minX: 0,
            maxX: window.innerWidth - CONFIG.logoWidth,
            minY: 0,
            maxY: window.innerHeight - CONFIG.logoHeight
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
            if (!state.gameStarted) {
                // First click - start the DVD game
                this.startGame();
            } else if (state.cornerHit) {
                // Corner was hit - allow login
                this.onLogin();
            }
        });

        // Sound toggle
        this.soundToggle.addEventListener('click', () => {
            const enabled = this.soundEffects.toggle();
            this.soundToggle.textContent = enabled ? '🔊 Sound ON' : '🔇 Sound OFF';
            this.soundToggle.classList.toggle('muted', !enabled);
        });
    }

    startGame() {
        state.gameStarted = true;
        this.running = true;

        // Start scoring
        this.scoreTracker.start();

        // Show DVD logo
        this.logo.classList.add('active');

        // Show corner indicators
        this.corners.forEach(c => c.style.display = 'block');

        // Show hit counter and stats
        this.hitCounter.style.display = 'block';
        this.statsDisplay.style.display = 'block';

        // Update button and instruction
        this.loginBtn.textContent = 'Waiting for DVD logo to hit corner...';
        this.loginBtn.classList.remove('enabled');
        this.loginBtn.classList.add('waiting');
        this.instruction.textContent = 'Watch the DVD logo bounce around. When it hits a corner, you can log in!';

        // Initialize position and start animation
        this.initializePosition();
        this.gameLoop();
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
            this.soundEffects.playBounce();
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
        this.soundEffects.playColorChange();
    }

    applyColor() {
        const colorObj = CONFIG.colors[state.currentColorIndex];
        const img = this.logo.querySelector('img');
        img.style.filter = colorObj.filter;
    }

    updateHitCounter() {
        this.hitCounter.textContent = `Edge hits: ${state.edgeHits} | Waiting for corner hit...`;
    }

    onCornerHit(corner) {
        state.cornerHit = true;

        // Celebrate!
        const cornerEl = document.querySelector(`.corner.${corner}`);
        cornerEl.classList.add('hit', 'celebrating');

        // Play celebration sound
        this.soundEffects.playCornerHit();

        // Update UI
        this.loginBtn.classList.remove('waiting');
        this.loginBtn.classList.add('enabled');
        this.loginBtn.disabled = false;
        this.loginBtn.textContent = 'Log in';
        this.instruction.textContent = 'CORNER HIT! You can now log in!';
        this.instruction.classList.add('success');
        this.hitCounter.textContent = `Corner hit after ${state.edgeHits} edge bounces!`;

        // Flash all corners
        this.corners.forEach(c => c.classList.add('hit'));
    }

    onLogin() {
        this.running = false;
        this.loginBtn.textContent = 'Logging in...';

        // Complete scoring
        const finalScore = this.scoreTracker.complete();
        this.soundEffects.playSuccess();

        setTimeout(() => {
            const message = `Login successful!\n\nStats:\n- Time: ${this.scoreTracker.formatTime(finalScore.time)}\n- Edge bounces: ${state.edgeHits}`;
            alert(message);
        }, 500);
    }

    startStatsUpdate() {
        setInterval(() => {
            if (state.gameStarted && !state.cornerHit) {
                const stats = this.scoreTracker.getStats();
                this.statsDisplay.textContent = `Time: ${this.scoreTracker.formatTime(stats.time)} | Edge hits: ${state.edgeHits}`;
            }
        }, 1000);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.dvd = new DVDLogo();
});
